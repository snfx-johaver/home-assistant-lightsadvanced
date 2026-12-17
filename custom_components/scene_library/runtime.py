"""Config-entry scoped runtime and shared subscription snapshot."""

from .store import SceneStore
from .targets import TargetResolver
from .catalog import Catalog
from .engine.owner import Ownership
from .engine.limiter import CommandLimiter
from .engine.activate import Activator


class Runtime:
    def __init__(self, hass, options):
        self.hass = hass
        self.options = options
        self.store = SceneStore(hass)
        self.targets = TargetResolver(hass, self.store)
        self.catalog = Catalog()
        self.unsubscribers = []
        self.owner = Ownership(self._owners_changed)
        self.limiter = CommandLimiter(self._send, self.owner, options["max_commands_per_second"])
        self.activator = Activator(self)

    def _owners_changed(self):
        self.store.data["lightOwner"] = self.owner.snapshot()
        self.store.notify()

    async def _send(self, light, token, service, data):
        if not self.owner.owns(light,token):
            return
        await self.hass.services.async_call("light",service,{"entity_id":light,**data},blocking=True)

    async def async_load(self):
        await self.store.async_load()
        await self.hass.async_add_executor_job(self.catalog.load)

    def snapshot(self):
        return self.store.data | {"targets": self.targets.list(), "timers": {}}

    async def async_close(self):
        for unsubscribe in self.unsubscribers:
            unsubscribe()
        await self.limiter.close()
        await self.store.async_save()
