"""Idempotent starter scenes: restoration never overwrites user edits."""

from .catalog import recommend
from .saved import save_scene,target_key

STARTERS = ["daylight-natural-light","everyday-energize","everyday-concentrate","everyday-read","everyday-relax"]


async def restore_defaults(runtime,target):
    room = next((room for room in runtime.targets.list() if room["target"]==target),{"name":""})
    ranked = recommend([scene for scene in runtime.catalog.scenes if scene["type"]=="palette"],
                       name=room["name"],colour_lights=3,favourites=runtime.store.data["favourites"])
    scenes = STARTERS+[scene["id"] for scene in ranked[:3]]
    existing = {saved["scene"] for saved in runtime.store.data["savedScenes"].values() if saved["target"]==target}
    added = []
    for scene in scenes:
        if scene not in existing:
            added.append(await save_scene(runtime,target,scene))
    return added


async def use_target(runtime,target):
    key = target_key(target)
    used = runtime.store.data.setdefault("usedTargets",[])
    if key not in used:
        if runtime.options["starter_set"]:
            await restore_defaults(runtime,target)
        used.append(key)
        await runtime.store.async_save()
