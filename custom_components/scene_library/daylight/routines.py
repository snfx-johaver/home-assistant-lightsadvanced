"""Wake/wind-down interpolation, never duplicated in the effect runner."""

import asyncio
import time
from ..engine.capabilities import command


async def run_routine(runtime,target,lights,token,routine,duration, *, lights_off=True):
    start = time.monotonic()
    try:
        while True:
            progress = min(1,(time.monotonic()-start)/(duration*60))
            factor = progress if routine=="wake_up" else 1-progress
            active = [light for light in lights if runtime.owner.owns(light,token)]
            if not active:
                return
            for light in active:
                state = runtime.hass.states.get(light)
                if state:
                    service,data = command(state.attributes,kelvin=round(2000+3000*factor),
                                           brightness=max(1,100*factor),transition=5)
                    await runtime.limiter.submit(light,token,service,data)
            if progress>=1:
                if routine=="wind_down" and lights_off:
                    for light in active:
                        await runtime.limiter.submit(light,token,"turn_off",{})
                break
            await asyncio.sleep(5)
    finally:
        runtime.owner.release(lights,token)
