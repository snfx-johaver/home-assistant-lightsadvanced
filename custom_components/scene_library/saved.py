"""Saved-scene mutations shared by websocket and automation services."""

import hashlib
import json
import logging
import math
from uuid import uuid4

import voluptuous as vol

from .const import FIXED_ARTWORK_SCENES
from .engine.colour import hex_rgb
from .runners.effects import NAMES
from .targets import is_all_rooms

_LOGGER = logging.getLogger(__name__)
TARGET_SELECTORS = ("area_id","floor_id","label_id","zone_id","entity_id","device_id")
PLAYBACK_KEYS = ("dynamic", "brightness", "brightness_mode", "speed")


def validate_playback_options(options):
    result = {}
    if "brightness" in options:
        value = options["brightness"]
        if value is not None and (isinstance(value, bool) or not isinstance(value, (int, float))
                                  or not math.isfinite(value) or not 0 <= value <= 100):
            raise ValueError("Brightness must be between 0 and 100")
        result["brightness"] = value
    if "brightness_mode" in options:
        if options["brightness_mode"] not in ("scene", "keep", "only_on"):
            raise ValueError("Invalid brightness mode")
        result["brightness_mode"] = options["brightness_mode"]
    if "speed" in options:
        speed = options["speed"]
        if isinstance(speed, bool) or not isinstance(speed, int) or not 1 <= speed <= 5:
            raise ValueError("Speed must be an integer between 1 and 5")
        result["speed"] = speed
    return result


LIGHT_SCHEMA = vol.Schema({
    vol.Optional("colour"):str,vol.Optional("kelvin"):vol.All(int,vol.Range(min=1000,max=10000)),
    vol.Optional("brightness",default=70):vol.All(vol.Coerce(float),vol.Range(min=0,max=100)),
    vol.Optional("effect"):vol.In(NAMES),
})


def validate_lights(lights, allowed_lights):
    result = vol.Schema({str:LIGHT_SCHEMA})(lights)
    if not result or set(result)-set(allowed_lights):
        raise ValueError("Custom scene contains lights outside its target")
    for light in result.values():
        if colour:=light.get("colour"):
            hex_rgb(colour)
    return result


def light_palette(lights):
    palette = list(dict.fromkeys(light["colour"] for light in lights.values() if light and light.get("colour")))
    return palette[:6] or ["#ffd5a1"]


def validate_slots(slots):
    slots = vol.Schema(vol.All([vol.Any(None, LIGHT_SCHEMA)], vol.Length(max=256)))(slots)
    if not any(slot is not None for slot in slots):
        raise ValueError("A scene needs at least one light slot")
    for slot in slots:
        if slot and (colour := slot.get("colour")):
            hex_rgb(colour)
    return slots


def custom_definition(name, slots, *, identifier=None, uploads=None):
    return {
        "id": identifier or f"custom-{uuid4().hex}", "name": {"en": name, "nl": name},
        "type": "photo" if uploads else "custom", "category": "custom", "style": "custom",
        "lightSlots": slots, "brightness": 70, "palette": light_palette(dict(enumerate(slots))),
        "image": {"query": "", "files": {}}, "moods": [], "occasions": [],
        "roomFit": [], "fanFavourite": False, **({"uploads": uploads} if uploads else {}),
    }


def ordered_slots(runtime, target, settings):
    try:
        order = runtime.targets.resolve(slot_target(target))
    except ValueError:
        _LOGGER.warning("Legacy scene target is no longer available; using stored light order")
        order = []
    ordered = list(dict.fromkeys([*order, *settings]))
    last = max((index for index, light in enumerate(ordered) if light in settings), default=-1)
    return [settings.get(light) for light in ordered[:last + 1]]


def slot_target(target):
    return {key: value for key, value in target.items() if key != "exclude"}


def portable_definition(runtime, saved, base):
    """Lift one legacy room scene into a portable catalogue definition."""
    identifier = saved["scene"]
    custom = saved.get("custom")
    if custom:
        slots = ordered_slots(runtime, saved["target"], custom.get("lights", {}))
        base = custom_definition(custom["name"]["en"], slots, identifier=identifier,
                                 uploads=custom.get("uploads"))
        base["name"] = custom["name"]
        base["palette"] = custom.get("palette", base["palette"])
    result = dict(base)
    if name := saved.get("name"):
        result["name"] = {"en": name, "nl": name}
    if saved.get("uploads") and result.get("base_id", identifier) not in FIXED_ARTWORK_SCENES:
        result["uploads"] = saved["uploads"]
    defaults = {key: saved[key] for key in PLAYBACK_KEYS
                if key in saved and (key != "dynamic" or saved[key])}
    if defaults:
        result["playback"] = defaults
    if not custom and result != base:
        result["base_id"] = base.get("base_id", identifier)
        fingerprint = hashlib.sha256(json.dumps(result, sort_keys=True).encode()).hexdigest()[:20]
        result["id"] = f"variant-{fingerprint}"
    return result


def migrate_room_scenes(runtime):
    definitions = runtime.store.data["catalogScenes"]
    changed = False
    for saved in runtime.store.data["savedScenes"].values():
        identifier = saved["scene"]
        base = runtime.catalog.by_id.get(identifier)
        if not saved.get("custom") and (base is None or not (
            {"name", "uploads", "brightness", "brightness_mode", "speed"}.intersection(saved)
            or saved.get("dynamic")
        )):
            continue
        scene = portable_definition(runtime, saved, base)
        if saved.get("custom") or scene["id"] != identifier:
            definitions[scene["id"]] = scene
            saved["scene"] = scene["id"]
        for key in (*PLAYBACK_KEYS, "name", "uploads", "custom"):
            saved.pop(key, None)
        changed = True
    return changed


def set_scene_categories(catalog, definition, categories):
    allowed = {scene["category"] for scene in catalog.bundled.values()}
    if not isinstance(categories, list) or len(categories)>len(allowed) or any(
        not isinstance(category, str) or category not in allowed for category in categories
    ):
        raise vol.Invalid("Invalid scene categories")
    selected = list(dict.fromkeys(category for category in categories if category != definition["category"]))
    if selected:
        definition["categories"] = selected
    else:
        definition.pop("categories", None)


def set_scene_tags(catalog, definition, field, values):
    allowed = ({scene["style"] for scene in catalog.bundled.values()} if field == "styles"
               else {value for scene in catalog.bundled.values() for value in scene[field]})
    if not isinstance(values, list) or len(values)>len(allowed) or any(
        not isinstance(value, str) or value not in allowed for value in values
    ):
        raise vol.Invalid(f"Invalid scene {field}")
    definition[field] = list(dict.fromkeys(values))


async def save_catalog_scene(runtime, *, identifier=None, name, slots=None, uploads=None, playback=None,
                             categories=None, moods=None, occasions=None, styles=None, room_default=None):
    name = name.strip()
    if not 1 <= len(name) <= 80:
        raise ValueError("Scene name must be between 1 and 80 characters")
    if identifier is None:
        definition = custom_definition(name, validate_slots(slots or []))
    else:
        existing = runtime.catalog.by_id.get(identifier)
        if existing is None:
            raise ValueError("Unknown catalogue scene")
        definition = dict(existing)
        if name != definition["name"]["en"]:
            definition["name"] = {"en": name, "nl": name}
        if slots is not None:
            if definition["type"] not in ("custom", "photo"):
                raise ValueError("Only custom scenes support per-light editing")
            validated = validate_slots(slots)
            definition["lightSlots"] = validated
            definition["palette"] = light_palette(dict(enumerate(validated)))
    if categories is not None:
        set_scene_categories(runtime.catalog, definition, categories)
    for field, values in (("moods", moods), ("occasions", occasions), ("styles", styles)):
        if values is not None:
            set_scene_tags(runtime.catalog, definition, field, values)
    if uploads is not None:
        validate_scene_uploads(runtime, {"scene": definition.get("base_id", definition["id"])}, uploads)
        definition["uploads"] = dict(uploads)
        if definition["type"] == "custom":
            definition["type"] = "photo"
    if playback is not None:
        validated = definition.get("playback", {}) | validate_playback_options(playback)
        if "dynamic" in playback:
            validated["dynamic"] = playback["dynamic"]
        if validated.get("dynamic") and definition["type"] != "effect" and not definition.get("palette"):
            raise ValueError("Dynamic playback requires a palette")
        definition["playback"] = validated
    add_to_rooms = (room_default is True and not definition.get("roomDefault")
                    and definition["id"] not in runtime.catalog.bundled_default_ids)
    deploy_now = add_to_rooms and runtime.options["starter_set"]
    rooms = [room["target"] for room in runtime.targets.list() if "area_id" in room["target"]] if deploy_now else []
    if room_default is True:
        definition["roomDefault"] = True
    elif room_default is False:
        definition.pop("roomDefault", None)
    runtime.store.data["catalogScenes"][definition["id"]] = definition
    if add_to_rooms:
        if deploy_now:
            for room in rooms:
                ensure_scene_links(runtime, room, (definition["id"],))
        else:
            runtime.store.data.setdefault("pendingRoomDefaults", []).append(definition["id"])
    elif room_default is False:
        pending = runtime.store.data.get("pendingRoomDefaults", [])
        if definition["id"] in pending:
            pending.remove(definition["id"])
    await runtime.store.async_save()
    return definition


def validate_custom(custom,allowed_lights,uploads):
    schema = vol.Schema({
        vol.Required("name"):{"en":vol.All(str,vol.Length(min=1,max=80)),"nl":vol.All(str,vol.Length(min=1,max=80))},
        vol.Optional("type",default="custom"):vol.In(("custom","photo")),
        vol.Required("lights"):{str:LIGHT_SCHEMA},
        vol.Optional("uploads"):{vol.In(("thumb","card")):str},
    })
    result = schema(custom)
    result["lights"] = validate_lights(result["lights"],allowed_lights)
    for kind,identifier in result.get("uploads",{}).items():
        if uploads.get(identifier,{}).get("kind")!=kind:
            raise ValueError("Unknown upload")
    result.update(id=f"custom-{uuid4().hex}",brightness=70,palette=light_palette(result["lights"]),
                  image={"files":{}},category="custom")
    return result


def target_key(target):
    selectors = {key:value for key,value in target.items() if key in TARGET_SELECTORS}
    if not selectors:
        raise ValueError("A target is required")
    normalised = {key:sorted(value) if isinstance(value,list) else value
                  for key,value in selectors.items()}
    return hashlib.sha256(json.dumps(normalised,sort_keys=True).encode()).hexdigest()[:16]


def scene_target(runtime, identifier, target):
    """Keep saved scenes bound to their stored selectors and exclusions."""
    saved = runtime.store.data.get("savedScenes",{}).get(identifier)
    if saved is None:
        return target

    def selectors(value):
        return {key:sorted(set(items if isinstance(items,list) else [items]))
                for key in TARGET_SELECTORS if (items:=value.get(key))}

    original = saved["target"]
    if selectors(original) != selectors(target):
        raise ValueError("Saved scene belongs to a different target")
    if not target.get("exclude"):
        return original
    return {**original,"exclude":list(dict.fromkeys([*original.get("exclude",[]),*target["exclude"]]))}


def ensure_scene_links(runtime, target, scenes):
    if not is_all_rooms(target) and not runtime.targets.resolve(target):
        raise ValueError("Target has no lights")
    catalogue = runtime.catalog.by_id
    if any(scene not in catalogue for scene in scenes):
        raise ValueError("Unknown catalogue scene")
    key = target_key(target)
    room_scenes = runtime.store.data["savedScenes"]
    existing = {}
    for saved in room_scenes.values():
        if target_key(saved["target"]) == key:
            existing.setdefault(saved["scene"], saved)
    links, added = [], []
    for scene in scenes:
        if scene not in existing:
            identifier = f"{key}-{scene}"
            if identifier in room_scenes:
                identifier = f"{identifier}-{uuid4().hex[:8]}"
            value = {"id":identifier,"scene":scene,"target":target}
            existing[scene] = room_scenes[identifier] = value
            added.append(value)
        links.append(existing[scene])
    return links, added


async def save_scene(runtime, target, scene):
    links, added = ensure_scene_links(runtime, target, (scene,))
    if added:
        await runtime.store.async_save()
    return links[0]


def validate_scene_uploads(runtime, saved, uploads):
    scene = saved.get("scene")
    if scene in FIXED_ARTWORK_SCENES:
        raise ValueError("This scene's artwork cannot be changed")
    if not isinstance(uploads, dict) or set(uploads) != {"thumb", "card"}:
        raise ValueError("Both photo sizes are required")
    if any(not isinstance(identifier, str) or
           runtime.store.data["uploads"].get(identifier, {}).get("kind") != kind
           for kind, identifier in uploads.items()):
        raise ValueError("Unknown upload")


async def delete_scene(runtime, identifier, *, target=None):
    saved = runtime.store.data["savedScenes"].get(identifier)
    if saved is None:
        raise ValueError("Unknown saved scene")
    if target is not None and target_key(saved["target"]) != target_key(target):
        raise ValueError("Saved scene belongs to a different target")
    del runtime.store.data["savedScenes"][identifier]
    await runtime.store.async_save()


async def reorder_scene(runtime, identifier, target, direction):
    scenes = runtime.store.data["savedScenes"]
    selected = scenes.get(identifier)
    key = target_key(target)
    if selected is None or target_key(selected["target"]) != key:
        raise ValueError("Scene is not saved in this target")
    if direction not in ("up", "down"):
        raise ValueError("Invalid reorder direction")
    ordered = [scene for scene in scenes.values() if target_key(scene["target"]) == key]
    ordered.sort(key=lambda scene: scene.get("order", float("inf")))
    index = next(index for index, scene in enumerate(ordered) if scene["id"] == identifier)
    other = index + (-1 if direction == "up" else 1)
    if not 0 <= other < len(ordered):
        raise ValueError("Scene cannot be moved further")
    ordered[index], ordered[other] = ordered[other], ordered[index]
    for position, scene in enumerate(ordered):
        scene["order"] = position
    await runtime.store.async_save()
