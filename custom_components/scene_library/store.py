"""Versioned JSON state; all mutations persist before notifying subscribers."""

from copy import deepcopy

STORAGE_VERSION = 1
EMPTY = {
    "targets": {},
    "savedScenes": {},
    "catalogScenes": {},
    "favourites": [],
    "daylightProfiles": {},
    "daylightSceneHolds": {},
    "daylightManual": {},
    "lightOwner": {},
    "positions": {},
    "recentColours": [],
    "recentScenes": [],
    "uploads": {},
    "runningState": {},
    "usedTargets": [],
    "defaultSceneRooms": [],
    "pendingRoomDefaults": [],
    "targetSettings": {},
}


def migrate(data: dict | None) -> dict:
    """Preserve unknown fields for forward compatibility and isolate defaults."""
    result = deepcopy(EMPTY)
    if data:
        result.update(deepcopy(data))
    for key, default in EMPTY.items():
        if not isinstance(result[key], type(default)):
            raise ValueError(f"Invalid stored {key}")
    return result


class SceneStore:
    def __init__(self, hass):
        from homeassistant.helpers.storage import Store

        self.storage = Store(hass, STORAGE_VERSION, "scene_library.catalogue")
        self.legacy_storage = Store(hass, STORAGE_VERSION, "scene_library")
        self.needs_initial_save = False
        self.data = migrate(None)
        self.listeners = set()

    async def async_load(self):
        data = await self.storage.async_load()
        self.needs_initial_save = data is None
        self.data = migrate(await self.legacy_storage.async_load() if data is None else data)

    async def async_save(self):
        await self.storage.async_save(self.data)
        self.notify()

    def notify(self):
        for callback in tuple(self.listeners):
            callback()

    def subscribe(self, callback):
        self.listeners.add(callback)
        return lambda: self.listeners.discard(callback)
