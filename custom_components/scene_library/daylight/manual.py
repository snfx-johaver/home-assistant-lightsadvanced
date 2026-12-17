"""The only external/manual light-change detector in the integration."""

import asyncio
import logging
import time

TRACKED = {"brightness","color_temp_kelvin","rgb_color","hs_color","xy_color","effect"}
_LOGGER = logging.getLogger(__name__)


class ManualDetector:
    def __init__(self,runtime):
        self.runtime = runtime
        self.contexts = {}
        self.resets = {}

    def clear_reset(self,light):
        task = self.resets.pop(light,None)
        if task and task is not asyncio.current_task():
            task.cancel()

    def take_control(self,light):
        self.clear_reset(light)
        token = self.runtime.owner.claim([light],"manual")
        if not hasattr(self.runtime,"daylight"):
            return
        _,profile = self.runtime.daylight.profile_for(light)
        delay = profile.get("autoreset_control_seconds",0) if profile else 0
        if delay:
            self.resets[light] = asyncio.create_task(self._reset_after(light,token,delay))

    async def _reset_after(self,light,token,delay):
        try:
            await asyncio.sleep(delay)
            if not self.runtime.owner.owns(light,token):
                return
            _,profile = self.runtime.daylight.profile_for(light)
            if profile and not self.runtime.daylight.managed_elsewhere(light):
                await self.runtime.daylight.resume({"entity_id":[light]})
        except asyncio.CancelledError:
            raise
        except Exception:
            _LOGGER.exception("Could not resume Daylight after manual control for %s",light)
            self.runtime.hass.bus.async_fire("scene_library_daylight_error",{"light":light})
        finally:
            if self.resets.get(light) is asyncio.current_task():
                self.resets.pop(light,None)

    async def close(self):
        tasks = list(self.resets.values())
        self.resets.clear()
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks,return_exceptions=True)

    def sent(self,context,transition=0):
        self.contexts[context.id] = time.monotonic()+max(10,transition+5)

    async def changed(self,event):
        light = event.data.get("entity_id","")
        if not light.startswith("light."):
            return
        old,new = event.data.get("old_state"),event.data.get("new_state")
        if new is None:
            self.clear_reset(light)
            self.runtime.owner.release([light])
            return
        now = time.monotonic()
        self.contexts = {key:expiry for key,expiry in self.contexts.items() if expiry>now}
        internal = new.context.id in self.contexts or new.context.parent_id in self.contexts
        if internal:
            return
        self.runtime.limiter.last.pop(light,None)
        if new.state=="off":
            self.clear_reset(light)
            self.runtime.owner.release([light])
        elif old and old.state=="off" and new.state=="on":
            if hasattr(self.runtime,"daylight"):
                await self.runtime.daylight.turned_on(light)
        elif old and new.state=="on" and (
            old.state!=new.state or any(old.attributes.get(key)!=new.attributes.get(key) for key in TRACKED)
        ):
            if light in self.runtime.owner.owners:
                owner = self.runtime.owner.owners[light]
                if owner.kind=="daylight" and hasattr(self.runtime,"daylight"):
                    _,profile = self.runtime.daylight.profile_for(light)
                    if profile and not profile["take_over_control"]:
                        return
                self.take_control(light)
