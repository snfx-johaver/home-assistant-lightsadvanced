"""Config-entry scoped runtime and shared subscription snapshot."""

from .store import SceneStore
from .saved import migrate_room_scenes, scene_target
from .targets import TargetResolver
from .catalog import Catalog
from .defaults import seed_rooms
from .engine.owner import Ownership
from .engine.limiter import CommandLimiter
from .engine.activate import Activator
from .runners.base import RunnerManager
from .runners.timers import LightTimers
from .daylight.manual import ManualDetector
from .daylight.manager import DaylightManager
from .daylight.intercept import TurnOnInterceptor
from .daylight.migrate import MigrationManager
import logging

_LOGGER = logging.getLogger(__name__)


class Runtime:
    def __init__(self, hass, options):
        self.hass = hass
        self.options = options
        self.store = SceneStore(hass)
        self.store.listeners = hass.data.setdefault("scene_library",{}).setdefault("listeners",set())
        self.targets = TargetResolver(hass, self.store)
        self.catalog = Catalog(self.store)
        self.unsubscribers = []
        self.owner = Ownership(self._owners_changed)
        self.limiter = CommandLimiter(self._send, self.owner, options["max_commands_per_second"],
                                      can_send=self._individual_light)
        self.activator = Activator(self)
        self.runners = RunnerManager(self)
        self.timers = LightTimers(self)
        self.manual = ManualDetector(self)
        self.resume_state = {}
        self.daylight = DaylightManager(self)
        self.intercept = TurnOnInterceptor(self)
        self.migration = MigrationManager(self)
        self.command_contexts = {}

    def _owners_changed(self):
        self.manual.prune_daylight_commands()
        self.store.data["lightOwner"] = self.owner.snapshot()
        self.store.data["daylightManual"] = self.manual.snapshot()
        self.store.notify()

    def _individual_light(self, light):
        state = self.hass.states.get(light)
        if state is None or "entity_id" in state.attributes:
            _LOGGER.warning("Refusing light command for missing or group entity %s", light)
            return False
        return True

    async def _send(self, light, token, service, data):
        from homeassistant.core import Context

        owner = self.owner.owners.get(light)
        if owner is None or owner.token!=token:
            return
        origin = self.command_contexts.get(light)
        context = Context(user_id=origin[1].user_id,parent_id=origin[1].id) if origin and origin[0]==token else Context()
        state = (self.hass.states.get(light)
                 if service=="turn_on" and owner.kind=="daylight" and "rgb_color" in data else None)
        native_rgb = state is not None and "rgb" in (state.attributes.get("supported_color_modes") or ())
        self.manual.sent(context,data.get("transition",0))
        await self.hass.services.async_call("light",service,{"entity_id":light,**data},blocking=True,context=context)
        # A profile can reuse its token after another owner intervenes.
        if service=="turn_on" and owner.kind=="daylight" and self.owner.owners.get(light) is owner:
            self.manual.record_daylight_command(light,owner,data,native_rgb=native_rgb)
        if service == "turn_off" and self.owner.owns(light,token):
            held = self.daylight.turned_off(light,self.owner.owners.get(light))
            self.owner.release([light],token)
            if held:
                await self.store.async_save()

    async def async_load(self):
        await self.store.async_load()
        await self.hass.async_add_executor_job(self.catalog.load)
        if migrate_room_scenes(self) or self.store.needs_initial_save:
            await self.store.async_save()
        self.resume_state = dict(self.store.data["runningState"])
        self.store.data["runningState"] = {}
        self.unsubscribers.append(self.hass.bus.async_listen("state_changed",self.manual.changed))
        self.unsubscribers.append(self.hass.bus.async_listen("call_service",self.intercept.service_called))

    async def async_resume(self, event=None):
        self.intercept.install()
        await seed_rooms(self)
        await self.daylight.start()
        self.store.notify()
        if not self.options["resume_after_restart"]:
            return
        for saved in self.resume_state.values():
            try:
                target = dict(saved["target"])
                lights = self.targets.resolve(target)
                target["exclude"] = [*target.get("exclude",[]),
                                     *(light for light in lights
                                       if not self.hass.states.is_state(light,"on")
                                       or (owner:=self.owner.owners.get(light)) and owner.kind=="manual")]
                if saved["mode"] == "dynamic":
                    target = scene_target(self,saved["scene"],target)
                    await self.runners.play(target,self.activator.scene(saved["scene"]),
                                            speed=saved["speed"],brightness=saved["brightness"],
                                            brightness_mode="only_on")
                elif saved["mode"] == "effect":
                    await self.runners.effect(target,saved["effect"],
                                              speed=saved["speed"],brightness=saved["brightness"],
                                              base_colour=saved.get("base_colour"),variant=saved.get("variant"))
            except (ValueError, KeyError):
                _LOGGER.exception("Cannot resume removed or invalid saved runner")
        self.resume_state.clear()

    def snapshot(self):
        public = {key:value for key,value in self.store.data.items()
                  if key not in {"migrationBackups","daylightSceneHolds","defaultSceneRooms","pendingRoomDefaults"}}
        return public | {"targets": self.targets.list(), "timers": self.timers.snapshot(),
                         "daylightProfiles":self.daylight.profiles(),"daylightTokens":dict(self.daylight.tokens)}

    async def async_close(self):
        for unsubscribe in self.unsubscribers:
            unsubscribe()
        saved = dict(self.store.data["runningState"])
        await self.runners.stop(preserve=True)
        self.store.data["runningState"] = saved
        await self.timers.close()
        self.intercept.uninstall()
        await self.manual.close()
        await self.daylight.close()
        await self.limiter.close()
        await self.store.async_save()
