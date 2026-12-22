"""Resolve registry targets deterministically, expanding groups without cycles."""

import logging

_LOGGER = logging.getLogger(__name__)
GROUP_MEMBER_TYPES = (list, tuple, set, frozenset)
ALL_ROOMS = "__scene_library_all__"


def is_all_rooms(target):
    return target.get("zone_id") == ALL_ROOMS


def _values(value):
    return value if isinstance(value, list) else [value] if value else []


def area_guard(runtime, target):
    """Check current area membership without taking a full registry snapshot."""
    areas = set(_values(target.get("area_id")))
    on_only = is_all_rooms(target)
    if not areas and set(target).intersection({"zone_id","floor_id","label_id","entity_id","device_id"}) == {"zone_id"}:
        zones = runtime.store.data["targets"]
        scopes = [_values(zones.get(zone, {}).get("area_id")) for zone in _values(target["zone_id"])]
        if scopes and all(scopes):
            areas.update(area for scope in scopes for area in scope)
    if not areas and not on_only:
        return None

    def permits(light):
        from homeassistant.helpers import device_registry, entity_registry

        if on_only and not runtime.hass.states.is_state(light, "on"):
            return False
        entity = entity_registry.async_get(runtime.hass).async_get(light)
        if entity is None:
            return False
        area = entity.area_id
        if not area and entity.device_id:
            device = device_registry.async_get(runtime.hass).async_get(entity.device_id)
            area = device.area_id if device is not None else None
        if areas:
            return area in areas
        from homeassistant.helpers import area_registry
        return area is not None and area_registry.async_get(runtime.hass).async_get_area(area) is not None

    return permits


def resolve(target, states, entities, devices, areas, zones, *, invalid_group=None):
    """Resolve selectors, keeping every expanded light inside any selected areas."""
    selectors = {"area_id", "floor_id", "label_id", "zone_id", "entity_id", "device_id"}
    if not target or not selectors.intersection(target):
        raise ValueError("A target is required")
    selected = []
    exclusions = set(target.get("exclude", []))
    order = target.get("order", [])

    area_ids = _values(target.get("area_id"))
    if "area_id" in target and (not area_ids or any(not isinstance(area,str) or not area for area in area_ids)):
        raise ValueError("A target is required")
    selected_areas = set(area_ids)

    def registered_area(entity, device):
        return entity.get("area_id") or device.get("area_id")

    for entity_id, state in states.items():
        if not entity_id.startswith("light."):
            continue
        entity = entities.get(entity_id, {})
        device = devices.get(entity.get("device_id"), {})
        area = registered_area(entity, device)
        labels = set(entity.get("labels", [])) | set(device.get("labels", []))
        area_data = areas.get(area, {})
        labels.update(area_data.get("labels", []))
        if (
            entity_id in _values(target.get("entity_id"))
            or entity.get("device_id") in _values(target.get("device_id"))
            or area in selected_areas
            or area_data.get("floor_id") in _values(target.get("floor_id"))
            or labels.intersection(_values(target.get("label_id")))
        ):
            selected.append(entity_id)
    for zone_id in _values(target.get("zone_id")):
        zone = zones.get(zone_id)
        if zone is None:
            raise ValueError(f"Unknown zone: {zone_id}")
        exclusions.update(zone.get("exclude", []))
        order = order or zone.get("order", [])
        zone_target = {key: value for key, value in zone.items() if key in selectors}
        if "zone_id" in zone_target:
            raise ValueError("Nested zones are not supported")
        selected.extend(resolve(zone_target, states, entities, devices, areas, {},
                                invalid_group=invalid_group))
    expanded = []
    seen = set()

    def expand(entity_id):
        if entity_id in seen or entity_id in exclusions:
            return
        seen.add(entity_id)
        if entity_id not in states:
            return
        attributes = states[entity_id]
        if "entity_id" in attributes:
            members = attributes["entity_id"]
            if not isinstance(members, GROUP_MEMBER_TYPES):
                if invalid_group is not None:
                    invalid_group(entity_id)
                return
            for member in members:
                if isinstance(member, str) and member.startswith("light."):
                    expand(member)
        elif entity_id.startswith("light."):
            entity = entities.get(entity_id, {})
            device = devices.get(entity.get("device_id"), {})
            if not selected_areas or registered_area(entity, device) in selected_areas:
                expanded.append(entity_id)

    for entity_id in selected:
        expand(entity_id)
    rank = {light: index for index, light in enumerate(order)}
    return sorted(expanded, key=lambda light: (rank.get(light, len(rank)), light))


class TargetResolver:
    def __init__(self, hass, store):
        self.hass = hass
        self.store = store
        self._warned_groups = set()

    def snapshots(self):
        from homeassistant.helpers import area_registry, device_registry, entity_registry

        entities = {
            entry.entity_id: {
                "area_id": entry.area_id, "device_id": entry.device_id, "labels": entry.labels
            }
            for entry in entity_registry.async_get(self.hass).entities.values()
        }
        registry = device_registry.async_get(self.hass)
        device_ids = {entity["device_id"] for entity in entities.values() if entity["device_id"]}
        devices = {
            entry.id: {"area_id": entry.area_id, "labels": entry.labels}
            for device_id in device_ids
            if (entry := registry.async_get(device_id)) is not None
        }
        areas = {
            entry.id: {
                "area_id": entry.id, "name": entry.name, "floor_id": entry.floor_id,
                "labels": entry.labels, "icon": entry.icon, "picture": entry.picture,
            }
            for entry in area_registry.async_get(self.hass).async_list_areas()
        }
        states = {state.entity_id: state.attributes for state in self.hass.states.async_all("light")}
        return states, entities, devices, areas

    def resolve(self, target):
        return self._resolve(target, self.snapshots())

    def room_groups(self, target, snapshots=None):
        if snapshots is None:
            snapshots = self.snapshots()
        areas = snapshots[3]
        selected = set(_values(target.get("area_id")))
        if "area_id" in target and (not selected or not selected.issubset(areas)):
            raise ValueError("Unknown target")
        return [
            {"id": area_id, "name": area["name"], "icon": area["icon"],
             "lights": lights}
            for area_id, area in areas.items() if not selected or area_id in selected
            if (lights := self._resolve({"area_id": area_id}, snapshots))
        ]

    def name(self, target):
        if is_all_rooms(target):
            language = (self.hass.config.language or "en").lower()
            return "Alles" if language.startswith("nl") else "All"
        if len(target) == 1:
            selector, identifier = next(iter(target.items()))
            if isinstance(identifier, str):
                if selector == "zone_id":
                    zone = self.store.data["targets"].get(identifier, {})
                    return zone.get("name", identifier)
                from homeassistant.helpers import area_registry, floor_registry, label_registry

                if selector == "area_id":
                    entry = area_registry.async_get(self.hass).async_get_area(identifier)
                elif selector == "floor_id":
                    entry = floor_registry.async_get(self.hass).async_get_floor(identifier)
                elif selector == "label_id":
                    entry = label_registry.async_get(self.hass).async_get_label(identifier)
                else:
                    entry = None
                if entry is not None:
                    return entry.name
        fallback = target.get("area_id", target.get("zone_id"))
        return fallback if isinstance(fallback, str) else "Lighting"

    def _invalid_group(self, light):
        if light not in self._warned_groups:
            self._warned_groups.add(light)
            _LOGGER.warning("Cannot expand light group %s: invalid member list", light)

    def _resolve(self, target, snapshots):
        if is_all_rooms(target):
            excluded = set(target.get("exclude", []))
            return list(dict.fromkeys(light for room in self.room_groups(target, snapshots)
                                      for light in room["lights"]
                                      if light not in excluded and self.hass.states.is_state(light, "on")))
        from .saved import target_key
        settings = self.store.data["targetSettings"].get(target_key(target),{})
        merged = settings|target
        if "exclude" in settings and "exclude" in target:
            merged["exclude"] = [*settings["exclude"], *target["exclude"]]
        return resolve(merged, *snapshots, self.store.data["targets"],
                       invalid_group=self._invalid_group)

    def list(self):
        from homeassistant.helpers import floor_registry,label_registry
        snapshots = self.snapshots()
        _, _, _, areas = snapshots
        result = [
            {"id": area_id, "name": area["name"], "target": {"area_id": area_id},
             "lights": self._resolve({"area_id": area_id}, snapshots), "picture": area["picture"],
             "icon": area["icon"]}
            for area_id, area in areas.items()
        ]
        result += [
            {"id": zone_id, "name": zone.get("name", zone_id),
             "target": {"zone_id": zone_id}, "lights": self._resolve({"zone_id": zone_id}, snapshots)}
            for zone_id, zone in self.store.data["targets"].items()
        ]
        result += [
            {"id":f"floor:{floor.floor_id}","name":floor.name,"target":{"floor_id":floor.floor_id},
             "lights":self._resolve({"floor_id":floor.floor_id}, snapshots)}
            for floor in floor_registry.async_get(self.hass).async_list_floors()
        ]
        result += [
            {"id":f"label:{label.label_id}","name":label.name,"target":{"label_id":label.label_id},
             "lights":self._resolve({"label_id":label.label_id}, snapshots)}
            for label in label_registry.async_get(self.hass).async_list_labels()
        ]
        from .saved import target_key
        for target in result:
            target["settings"] = self.store.data["targetSettings"].get(target_key(target["target"]),{})
        groups = [room for room in result[:len(areas)] if room["lights"]]
        all_rooms = {
            "id": ALL_ROOMS, "name": self.name({"zone_id": ALL_ROOMS}), "target": {"zone_id": ALL_ROOMS},
            "icon": "mdi:home-lightbulb-outline", "groups": groups,
            "lights": list(dict.fromkeys(light for room in groups for light in room["lights"])),
        }
        return [all_rooms, *(target for target in result if target["lights"])]
