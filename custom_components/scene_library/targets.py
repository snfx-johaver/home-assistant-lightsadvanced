"""Resolve registry targets deterministically, expanding groups without cycles."""

import logging

_LOGGER = logging.getLogger(__name__)


def resolve(target, states, entities, devices, areas, zones):
    """Resolve selectors with union semantics, then apply order and exclusions."""
    selectors = {"area_id", "floor_id", "label_id", "zone_id", "entity_id", "device_id"}
    if not target or not selectors.intersection(target):
        raise ValueError("A target is required")
    selected = []
    exclusions = set(target.get("exclude", []))
    order = target.get("order", [])

    def values(value):
        return value if isinstance(value, list) else [value] if value else []

    for entity_id, state in states.items():
        if not entity_id.startswith("light."):
            continue
        entity = entities.get(entity_id, {})
        device = devices.get(entity.get("device_id"), {})
        area = entity.get("area_id") or device.get("area_id")
        labels = set(entity.get("labels", [])) | set(device.get("labels", []))
        area_data = areas.get(area, {})
        labels.update(area_data.get("labels", []))
        if (
            entity_id in values(target.get("entity_id"))
            or entity.get("device_id") in values(target.get("device_id"))
            or area in values(target.get("area_id"))
            or area_data.get("floor_id") in values(target.get("floor_id"))
            or labels.intersection(values(target.get("label_id")))
        ):
            selected.append(entity_id)
    for zone_id in values(target.get("zone_id")):
        zone = zones.get(zone_id)
        if zone is None:
            raise ValueError(f"Unknown zone: {zone_id}")
        exclusions.update(zone.get("exclude", []))
        order = order or zone.get("order", [])
        zone_target = {key: value for key, value in zone.items() if key in selectors}
        if "zone_id" in zone_target:
            raise ValueError("Nested zones are not supported")
        selected.extend(resolve(zone_target, states, entities, devices, areas, {}))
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
            if not isinstance(members, (list, tuple)):
                _LOGGER.warning("Cannot expand light group %s: invalid member list", entity_id)
                return
            for member in members:
                if isinstance(member, str) and member.startswith("light."):
                    expand(member)
        elif entity_id.startswith("light."):
            expanded.append(entity_id)

    for entity_id in selected:
        expand(entity_id)
    rank = {light: index for index, light in enumerate(order)}
    return sorted(expanded, key=lambda light: (rank.get(light, len(rank)), light))


class TargetResolver:
    def __init__(self, hass, store):
        self.hass = hass
        self.store = store

    def snapshots(self):
        from homeassistant.helpers import area_registry, device_registry, entity_registry

        entities = {
            entry.entity_id: {
                "area_id": entry.area_id, "device_id": entry.device_id, "labels": entry.labels
            }
            for entry in entity_registry.async_get(self.hass).entities.values()
        }
        devices = {
            entry.id: {"area_id": entry.area_id, "labels": entry.labels}
            for entry in device_registry.async_get(self.hass).devices.values()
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
        from .saved import target_key
        settings = self.store.data["targetSettings"].get(target_key(target),{})
        return resolve(settings|target, *self.snapshots(), self.store.data["targets"])

    def list(self):
        from homeassistant.helpers import floor_registry,label_registry
        _, _, _, areas = self.snapshots()
        result = [
            {"id": area_id, "name": area["name"], "target": {"area_id": area_id},
             "lights": self.resolve({"area_id": area_id}), "picture": area["picture"]}
            for area_id, area in areas.items()
        ]
        result += [
            {"id": zone_id, "name": zone.get("name", zone_id),
             "target": {"zone_id": zone_id}, "lights": self.resolve({"zone_id": zone_id})}
            for zone_id, zone in self.store.data["targets"].items()
        ]
        result += [
            {"id":f"floor:{floor.floor_id}","name":floor.name,"target":{"floor_id":floor.floor_id},
             "lights":self.resolve({"floor_id":floor.floor_id})}
            for floor in floor_registry.async_get(self.hass).async_list_floors()
        ]
        result += [
            {"id":f"label:{label.label_id}","name":label.name,"target":{"label_id":label.label_id},
             "lights":self.resolve({"label_id":label.label_id})}
            for label in label_registry.async_get(self.hass).async_list_labels()
        ]
        from .saved import target_key
        for target in result:
            target["settings"] = self.store.data["targetSettings"].get(target_key(target["target"]),{})
        return [target for target in result if target["lights"]]
