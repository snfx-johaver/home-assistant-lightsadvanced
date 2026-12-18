"""Saved-scene mutations shared by websocket and automation services."""

import hashlib
import json
from uuid import uuid4

import voluptuous as vol

from .engine.colour import hex_rgb
from .runners.effects import NAMES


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
    if name:
        value["name"] = name
    if custom:
        value["custom"] = custom
    runtime.store.data["savedScenes"][identifier] = value
    await runtime.store.async_save()
    return value


async def update_scene(runtime, identifier, target, *, name, dynamic, uploads=None, lights=None):
    saved = runtime.store.data["savedScenes"].get(identifier)
    if saved is None:
        raise ValueError("Unknown saved scene")
    if target_key(saved["target"]) != target_key(target):
        raise ValueError("Saved scene belongs to a different target")
    if not isinstance(name, str) or len(name.strip()) > 80:
        raise ValueError("Scene name must be at most 80 characters")
    if not isinstance(dynamic, bool):
        raise ValueError("Dynamic must be a boolean")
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


async def delete_scene(runtime, identifier):
    if identifier not in runtime.store.data["savedScenes"]:
        raise ValueError("Unknown saved scene")
    del runtime.store.data["savedScenes"][identifier]
    await runtime.store.async_save()
