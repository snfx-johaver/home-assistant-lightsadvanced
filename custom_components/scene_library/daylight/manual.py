"""The only external/manual light-change detector in the integration."""

import asyncio
import logging
import time

COLOUR_ATTRIBUTES = {
    "color_temp","color_temp_kelvin","rgb_color","hs_color","xy_color","rgbw_color","rgbww_color",
    "white","white_value","effect",
}
_LOGGER = logging.getLogger(__name__)


class ManualDetector:
    def __init__(self,runtime):
        self.runtime = runtime
        self.contexts = {}
        self.resets = {}
        self.paused = {}

    def clear_reset(self,light):
        task = self.resets.pop(light,None)
        if task and task is not asyncio.current_task():
            task.cancel()

    def take_control(self,light,fields=None):
        self.clear_reset(light)
        daylight = getattr(self.runtime,"daylight",None)
        owner = self.runtime.owner.owners.get(light)
        _,profile = daylight.profile_for(light) if daylight else (None,None)
        if (fields and owner and owner.kind=="daylight" and profile
                and profile["take_over_control"] and profile["take_over_control_mode"]=="pause_changed"):
            self.paused.setdefault(light,set()).update(fields)
            token = owner.token
        else:
            self.paused.pop(light,None)
            token = self.runtime.owner.claim([light],"manual")
        if not profile:
            return token
        delay = profile.get("autoreset_control_seconds",0) if profile else 0
        if delay:
            self.resets[light] = asyncio.create_task(self._reset_after(light,token,delay))
        store = getattr(self.runtime,"store",None)
        if store:
            store.notify()
        return token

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
            self.paused.pop(light,None)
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
            self.paused.pop(light,None)
            self.runtime.owner.release([light])
        elif old and old.state=="off" and new.state=="on":
            if hasattr(self.runtime,"daylight"):
                await self.runtime.daylight.turned_on(light)
        elif old and old.state=="on" and new.state=="on":
            changed = set()
            if old.attributes.get("brightness")!=new.attributes.get("brightness"):
                changed.add("brightness")
            if any(old.attributes.get(key)!=new.attributes.get(key) for key in COLOUR_ATTRIBUTES):
                changed.add("color")
            if light in self.runtime.owner.owners:
                owner = self.runtime.owner.owners[light]
                if owner.kind=="daylight" and hasattr(self.runtime,"daylight"):
                    _,profile = self.runtime.daylight.profile_for(light)
                    context = new.context
                    if (profile and not profile["detect_non_ha_changes"]
                            and not context.user_id and not context.parent_id):
                        return
                    if profile and profile["detect_color_mode_changes"] and old.attributes.get("color_mode")!=new.attributes.get("color_mode"):
                        changed.add("color")
                    if profile and not profile["take_over_control"]:
                        return
                    if profile and profile["take_over_control_mode"]=="pause_changed":
                        if changed:
                            self.take_control(light,changed)
                        return
                if changed:
                    self.take_control(light)
