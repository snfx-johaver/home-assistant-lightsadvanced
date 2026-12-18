"""Light timers use the same command owner and limiter as every other action."""

import asyncio
import logging
from datetime import datetime, timedelta, timezone

from ..saved import target_key
from ..engine.capabilities import command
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
            await runtime.runners.stop(target)
            if end_action=="scene":
                await runtime.activator.activate(target,runtime.activator.scene(scene))
            else:
                lights = runtime.targets.resolve(target)
                token = runtime.owner.claim(lights,"scene")
                for light in lights:
                    state = runtime.hass.states.get(light)
                    if not state:
                        continue
                    if end_action=="flash":
                        # Short, capability-aware pulse rather than a device-specific flash option.
                        previous = state.attributes.get("brightness",255)/255*100
                        service,data = command(state.attributes,brightness=max(1,previous/3))
                        await runtime.limiter.submit(light,token,service,data)
                        await asyncio.sleep(.6)
                        service,data = command(state.attributes,brightness=previous)
                    elif end_action=="colour":
                        service,data = command(state.attributes,rgb=hex_rgb(colour),brightness=100)
                    else:
                        service,data = "turn_off",{}
                    await runtime.limiter.submit(light,token,service,data)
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

    async def close(self):
        tasks = list(self.tasks.values())
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks,return_exceptions=True)
