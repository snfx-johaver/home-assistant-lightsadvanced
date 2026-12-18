"""Saved-scene mutations shared by websocket and automation services."""

import hashlib
import json
import math
from uuid import uuid4

import voluptuous as vol

from .engine.colour import hex_rgb
from .runners.effects import NAMES

_UNSET = object()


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
    palette = list(dict.fromkeys(light["colour"] for light in lights.values() if light.get("colour")))
    return palette[:6] or ["#ffd5a1"]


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
    selectors = {key:value for key,value in target.items() if key in
                 ("area_id","floor_id","label_id","zone_id","entity_id","device_id")}
    if not selectors:
        raise ValueError("A target is required")
    normalised = {key:sorted(value) if isinstance(value,list) else value
                  for key,value in selectors.items()}
    return hashlib.sha256(json.dumps(normalised,sort_keys=True).encode()).hexdigest()[:16]


async def save_scene(runtime, target, scene, *, name=None, dynamic=False, custom=None):
    if not runtime.targets.resolve(target):
        raise ValueError("Target has no lights")
    if custom is None and scene not in runtime.catalog.by_id:
        raise ValueError("Unknown catalogue scene")
    identifier = f"{target_key(target)}-{scene}"
    value = {"id":identifier,"scene":scene,"target":target,"dynamic":dynamic}
    existing = runtime.store.data["savedScenes"].get(identifier,{})
    value.update({key:existing[key] for key in ("brightness","brightness_mode","speed","order") if key in existing})
    if name:
        value["name"] = name
    if custom:
        value["custom"] = custom
    runtime.store.data["savedScenes"][identifier] = value
    await runtime.store.async_save()
    return value


async def update_scene(runtime, identifier, target, *, name, dynamic, uploads=None, lights=None,
                       brightness=_UNSET, brightness_mode=_UNSET, speed=_UNSET):
    saved = runtime.store.data["savedScenes"].get(identifier)
    if saved is None:
        raise ValueError("Unknown saved scene")
    if target_key(saved["target"]) != target_key(target):
        raise ValueError("Saved scene belongs to a different target")
    if not isinstance(name, str) or len(name.strip()) > 80:
        raise ValueError("Scene name must be at most 80 characters")
    if not isinstance(dynamic, bool):
        raise ValueError("Dynamic must be a boolean")
    playback = validate_playback_options({
        key:value for key,value in {"brightness":brightness,"brightness_mode":brightness_mode,"speed":speed}.items()
        if value is not _UNSET
    })
    custom = saved.get("custom")
    if lights is not None:
        if not isinstance(custom, dict):
            raise ValueError("Only custom scenes support per-light editing")
        validated = validate_lights(lights,runtime.targets.resolve(saved["target"]))
        custom = {**custom,"lights":validated,"palette":light_palette(validated)}
    if dynamic:
        scene = custom or runtime.activator.scene(identifier)
        if scene.get("type") != "effect" and not scene.get("palette"):
            raise ValueError("Dynamic playback requires a palette")
    if uploads is not None:
        if not isinstance(uploads, dict) or set(uploads) != {"thumb", "card"}:
            raise ValueError("Both photo sizes are required")
        if any(not isinstance(identifier, str) or
               runtime.store.data["uploads"].get(identifier, {}).get("kind") != kind
               for kind, identifier in uploads.items()):
            raise ValueError("Unknown upload")

    updated = {**saved, "dynamic": dynamic}
    for key,value in playback.items():
        if value is None:
            updated.pop(key,None)
        else:
            updated[key] = value
    if name.strip():
        updated["name"] = name.strip()
    else:
        updated.pop("name", None)
    if uploads is not None:
        updated["uploads"] = dict(uploads)
    if lights is not None:
        updated["custom"] = custom
    runtime.store.data["savedScenes"][identifier] = updated
    await runtime.store.async_save()
    return updated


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
