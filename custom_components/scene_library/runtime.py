"""Config-entry scoped runtime and shared subscription snapshot."""

from .store import SceneStore
from .targets import TargetResolver
from .catalog import Catalog


class Runtime:
    def __init__(self, hass, options):
        self.hass = hass
        self.options = options
        self.store = SceneStore(hass)
        self.targets = TargetResolver(hass, self.store)
        self.catalog = Catalog()
        self.unsubscribers = []

    async def async_load(self):
        await self.store.async_load()
        await self.hass.async_add_executor_job(self.catalog.load)

    def snapshot(self):
        return self.store.data | {"targets": self.targets.list(), "timers": {}}

    async def async_close(self):
        for unsubscribe in self.unsubscribers:
            unsubscribe()
        await self.store.async_save()
