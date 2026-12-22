"""Light timers use the same command owner and limiter as every other action."""

import asyncio
import logging
from datetime import datetime, timedelta, timezone

from ..saved import scene_target, target_key
from ..targets import area_guard, is_all_rooms
from ..engine.capabilities import classify, command
from ..engine.colour import hex_rgb

_LOGGER = logging.getLogger(__name__)


class LightTimers:
    def __init__(self,runtime):
        self.runtime = runtime
        self.tasks = {}
        self.values = {}

    def snapshot(self):
        return dict(self.values)

    async def start(self,target,minutes,end_action="off",scene=None,colour=None):
        if not 0 < minutes <= 1440:
            raise ValueError("Timer must be between 0 and 1440 minutes")
        if end_action not in ("flash","off","scene","colour"):
            raise ValueError("Invalid timer action")
        if end_action=="scene" and not scene:
            raise ValueError("Scene is required")
        if end_action=="scene":
            target = scene_target(self.runtime,scene,target)
        if not self.runtime.targets.resolve(target):
            raise ValueError("Target has no lights")
        if end_action=="colour":
            hex_rgb(colour)
        key = target_key(target)
        old = self.tasks.pop(key,None)
        if old:
            old.cancel()
            try:
                await old
            except asyncio.CancelledError:
                pass
        self.values[key] = {"target":target,"ends_at":(datetime.now(timezone.utc)+timedelta(minutes=minutes)).isoformat(),
                            "end_action":end_action}
        self.tasks[key] = asyncio.create_task(self._run(key,target,minutes,end_action,scene,colour))
        self.runtime.store.notify()
        return self.values[key]

    async def _run(self,key,target,minutes,end_action,scene,colour):
        try:
            await asyncio.sleep(minutes*60)
            runtime = self.runtime
            if end_action=="scene":
                await runtime.activator.activate(scene_target(runtime,scene,target),
                                                 runtime.activator.scene(scene))
            else:
                await runtime.runners.stop(target)
                lights = runtime.targets.resolve(target)
                all_rooms = is_all_rooms(target)
                scope = {"scope":area_guard(runtime,target)} if all_rooms else {}
                token = runtime.owner.claim(lights,"scene",**scope)
                try:
                    for light in lights:
                        state = runtime.hass.states.get(light)
                        if not state or state.state not in ("on","off"):
                            continue
                        if end_action=="flash":
                            if state.state=="on":
                                await self._flash(light,token,state.attributes,dim_only=all_rooms)
                            continue
                        if end_action=="colour":
                            service,data = command(state.attributes,rgb=hex_rgb(colour),brightness=100)
                        else:
                            service,data = "turn_off",{}
                        await runtime.limiter.submit(light,token,service,data)
                finally:
                    runtime.owner.release(lights,token)
        except asyncio.CancelledError:
            raise
        except Exception:
            _LOGGER.exception("Scene Library light timer failed")
            self.runtime.hass.bus.async_fire("scene_library_timer_error",{"target":key})
        finally:
            self.values.pop(key,None)
            self.tasks.pop(key,None)
            self.runtime.store.notify()

    async def _flash(self,light,token,attributes, *, dim_only=False):
        submit = self.runtime.limiter.submit
        brightness = attributes.get("brightness")
        # A brightness-only pulse leaves the current colour and effect unchanged.
        if classify(attributes)!="onoff" and isinstance(brightness,int) and brightness>1:
            service = "turn_on"
            pulse = {"brightness":max(1,brightness//3)}
            restore = {"brightness":brightness}
            if attributes.get("supported_features",0)&32:
                pulse["transition"] = restore["transition"] = 0
        else:
            if dim_only:
                return
            service,pulse,restore = "turn_off",{},{}
        if await submit(light,token,service,pulse):
            try:
                await asyncio.sleep(.6)
            finally:
                await submit(light,token,"turn_on",restore)

    async def close(self):
        tasks = list(self.tasks.values())
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks,return_exceptions=True)
