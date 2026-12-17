"""Saved-scene mutations shared by websocket and automation services."""

import hashlib
import json
from uuid import uuid4

import voluptuous as vol

from .engine.colour import hex_rgb
from .runners.effects import NAMES


def validate_custom(custom,allowed_lights,uploads):
    schema = vol.Schema({
        vol.Required("name"):{"en":vol.All(str,vol.Length(min=1,max=80)),"nl":vol.All(str,vol.Length(min=1,max=80))},
        vol.Optional("type",default="custom"):vol.In(("custom","photo")),
        vol.Required("lights"):{str:vol.Schema({
            vol.Optional("colour"):str,vol.Optional("kelvin"):vol.All(int,vol.Range(min=1000,max=10000)),
            vol.Optional("brightness",default=70):vol.All(vol.Coerce(float),vol.Range(min=0,max=100)),
            vol.Optional("effect"):vol.In(NAMES),
        })},
        vol.Optional("uploads"):{vol.In(("thumb","card")):str},
    })
    result = schema(custom)
    if not result["lights"] or set(result["lights"])-set(allowed_lights):
        raise ValueError("Custom scene contains lights outside its target")
    palette = []
    for light in result["lights"].values():
        if colour:=light.get("colour"):
            hex_rgb(colour)
            if colour not in palette:
                palette.append(colour)
    for kind,identifier in result.get("uploads",{}).items():
        if uploads.get(identifier,{}).get("kind")!=kind:
            raise ValueError("Unknown upload")
    result.update(id=f"custom-{uuid4().hex}",brightness=70,palette=palette[:6] or ["#ffd5a1"],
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


async def delete_scene(runtime, identifier):
    if identifier not in runtime.store.data["savedScenes"]:
        raise ValueError("Unknown saved scene")
    del runtime.store.data["savedScenes"][identifier]
    await runtime.store.async_save()
