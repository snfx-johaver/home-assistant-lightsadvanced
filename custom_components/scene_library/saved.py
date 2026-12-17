"""Saved-scene mutations shared by websocket and automation services."""

import hashlib
import json


def target_key(target):
    selectors = {key:value for key,value in target.items() if key in
                 ("area_id","floor_id","label_id","zone_id","entity_id")}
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
