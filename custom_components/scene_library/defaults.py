"""Idempotent starter scenes: restoration never overwrites user edits."""

from .saved import ensure_scene_links, target_key


async def restore_defaults(runtime,target):
    _, added = ensure_scene_links(runtime, target, runtime.catalog.default_scene_ids)
    if added:
        await runtime.store.async_save()
    return added


async def seed_rooms(runtime):
    if not runtime.options["starter_set"]:
        return
    seeded = runtime.store.data["defaultSceneRooms"]
    pending = runtime.store.data["pendingRoomDefaults"]
    defaults = runtime.catalog.default_scene_ids
    delayed = tuple(scene for scene in defaults if scene in pending)
    changed = bool(pending)
    for room in runtime.targets.list():
        target = room["target"]
        if "area_id" not in target:
            continue
        key = target_key(target)
        if key not in seeded:
            ensure_scene_links(runtime, target, defaults)
            seeded.append(key)
            changed = True
        elif delayed:
            ensure_scene_links(runtime, target, delayed)
    if changed:
        pending.clear()
        await runtime.store.async_save()


async def use_target(runtime,target):
    key = target_key(target)
    used = runtime.store.data.setdefault("usedTargets",[])
    if "area_id" in target and runtime.options["starter_set"]:
        seeded = runtime.store.data["defaultSceneRooms"]
        if key not in seeded:
            ensure_scene_links(runtime, target, runtime.catalog.default_scene_ids)
            seeded.append(key)
            await runtime.store.async_save()
        return
    if key not in used:
        if runtime.options["starter_set"]:
            await restore_defaults(runtime,target)
        used.append(key)
        await runtime.store.async_save()
