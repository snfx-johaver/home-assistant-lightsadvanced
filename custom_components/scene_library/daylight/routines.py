"""Wake/wind-down interpolation, never duplicated in the effect runner."""

import asyncio
import time

from ..engine.capabilities import command
from ..engine.colour import kelvin_rgb


async def run_routine(runtime,target,lights,token,routine,duration, *, lights_off=True,
                      start_brightness=None,end_brightness=None,start_kelvin=None,end_kelvin=None,
                      start_rgb=None,end_rgb=None):
    waking = routine=="wake_up"
    if start_brightness is None:
        start_brightness = 1 if waking else 100
    if end_brightness is None:
        end_brightness = 100 if waking else 1
    if start_kelvin is None:
        start_kelvin = 2000 if waking else 5000
    if end_kelvin is None:
        end_kelvin = 5000 if waking else 2000
    start = time.monotonic()
    initial = {}
    try:
        while True:
            progress = min(1,(time.monotonic()-start)/(duration*60))
            active = [light for light in lights if runtime.owner.owns(light,token)]
            if not active:
                return
            for light in active:
                state = runtime.hass.states.get(light)
                if state:
                    attributes = state.attributes
                    if light not in initial:
                        brightness = start_brightness
                        kelvin = start_kelvin
                        rgb = start_rgb
                        if routine=="wind_down":
                            if attributes.get("brightness") is not None:
                                brightness = attributes["brightness"]*100/255
                            color_mode = attributes.get("color_mode")
                            if color_mode in ("rgb","hs","xy","rgbw","rgbww") and attributes.get("rgb_color"):
                                rgb = attributes["rgb_color"]
                            elif attributes.get("color_temp_kelvin"):
                                kelvin = attributes["color_temp_kelvin"]
                            elif attributes.get("color_temp"):
                                kelvin = 1_000_000/attributes["color_temp"]
                        initial[light] = (brightness,kelvin,rgb)
                    brightness,kelvin,rgb = initial[light]
                    brightness += (end_brightness-brightness)*progress
                    if rgb is not None or end_rgb is not None:
                        start_colour = rgb if rgb is not None else kelvin_rgb(kelvin)
                        end_colour = end_rgb if end_rgb is not None else kelvin_rgb(end_kelvin)
                        colour = tuple(round(left+(right-left)*progress)
                                       for left,right in zip(start_colour,end_colour))
                        kelvin_value = None
                    else:
                        colour = None
                        kelvin_value = kelvin+(end_kelvin-kelvin)*progress
                    service,data = command(attributes,kelvin=kelvin_value,rgb=colour,
                                           brightness=brightness,transition=5)
                    await runtime.limiter.submit(light,token,service,data)
            if progress>=1:
                if routine=="wind_down" and lights_off:
                    for light in active:
                        await runtime.limiter.submit(light,token,"turn_off",{})
                break
            await asyncio.sleep(5)
    finally:
        runtime.owner.release(lights,token)
