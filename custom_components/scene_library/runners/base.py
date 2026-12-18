"""Room-scoped tasks; stale runner commands cannot survive an ownership change."""

import asyncio
import logging
import random
import time

from ..engine.capabilities import classify, command
from ..engine.colour import hex_rgb, nearest_kelvin
from ..engine.distribute import distribute
from ..saved import target_key
from .dynamic import interval, next_colours
from .effects import NAMES, sample

_LOGGER = logging.getLogger(__name__)
NATIVE = {
    "candle":("candle",), "fireplace":("fire","fireplace"), "sparkle":("sparkle",),
    "prism":("prism","rainbow"), "colour-loop":("colorloop","colour loop"),
}


class RunnerManager:
    def __init__(self,runtime):
        self.runtime = runtime
        self.tasks = {}
        self.controls = {}
        self.wakes = {}

    async def stop(self,target=None, *, preserve=False):
        selected = set(self.runtime.targets.resolve(target)) if target else None
        for key,(task,token,lights) in list(self.tasks.items()):
            if selected is not None and not selected.intersection(lights):
                continue
            task.cancel()
            try:
                await task
            except asyncio.CancelledError:
                pass
            self.runtime.owner.release(lights,token)
            self.tasks.pop(key,None)
            self.controls.pop(key,None)
            self.wakes.pop(key,None)
            if not preserve:
                self.runtime.store.data["runningState"].pop(key,None)
        self.runtime.store.notify()

    async def update(self,target,**changes):
        key = target_key(target)
        if key not in self.controls:
            raise ValueError("No runner is active in this room")
        self.controls[key].update(changes)
        self.wakes[key].set()
        self.runtime.store.data["runningState"][key].update(changes)
        await self.runtime.store.async_save()

    async def play(self,target,scene, *, speed=3,brightness=None,brightness_mode="scene",transition=None):
        if scene["type"] == "effect":
            return await self.effect(target,scene["effect"],speed=speed,brightness=brightness)
        if not scene.get("palette"):
            raise ValueError("Dynamic playback requires a palette")
        await self.stop(target)
        lights = self.runtime.targets.resolve(target)
        if brightness_mode == "only_on":
            lights = [light for light in lights if self.runtime.hass.states.is_state(light,"on")]
        # Freeze the resolved list: selectors must not reintroduce off/excluded lights.
        resolved_target = {"entity_id":lights}
        settings = self.runtime.store.data.get("targetSettings",{}).get(target_key(target),{})|target
        resolved_target.update({key:settings[key] for key in ("positions","spatial_spread","color-rgb-only") if key in settings})
        token = self.runtime.owner.claim(lights,"scene")
        result = await self.runtime.activator.activate(resolved_target,scene,brightness=brightness,
                                                       brightness_mode=brightness_mode,transition=transition,token=token)
        if not lights:
            return result
        level = scene["brightness"] if brightness is None else brightness
        if brightness_mode == "keep":
            on = [self.runtime.hass.states.get(light).attributes.get("brightness",255)/255*100
                  for light in lights if self.runtime.hass.states.is_state(light,"on")]
            level = sum(on)/len(on) if on else level
        self._start(target,scene["id"],lights,token,"dynamic",speed,level,palette=scene["palette"],
                    spatial=settings.get("spatial_spread",False),positions=settings.get("positions"),spread=scene.get("spread"))
        await self.runtime.store.async_save()
        return result

    async def effect(self,target,effect, *, base_colour=None,speed=3,brightness=None,variant=None):
        if effect not in NAMES:
            raise ValueError("Unknown effect")
        await self.stop(target)
        lights = self.runtime.targets.resolve(target)
        token = self.runtime.owner.claim(lights,"scene")
        controls = {"base_colour":base_colour,"variant":variant}
        self._start(target,f"effects-{effect}",lights,token,"effect",speed,
                    70 if brightness is None else brightness,effect=effect,**controls)
        await self.runtime.store.async_save()
        return {"applied_lights":lights,"owner":token}

    def _start(self,target,scene,lights,token,mode,speed,brightness,**options):
        key = target_key(target)
        controls = {"speed":speed,"brightness":brightness,**options}
        self.controls[key] = controls
        self.wakes[key] = asyncio.Event()
        self.runtime.store.data["runningState"][key] = {
            "target":target,"scene":scene,"mode":mode,**controls,
        }
        task = asyncio.create_task(self._run(key,lights,token,mode,controls))
        self.tasks[key] = (task,token,lights)
        self.runtime.store.notify()

    def start_custom(self,target,scene,lights,token, *, brightness=None):
        per_light = scene["lights"] if brightness is None else {
            light:{**settings,"brightness":brightness} for light,settings in scene["lights"].items()
        }
        self._start(target,scene["id"],lights,token,"custom",3,
                    scene["brightness"] if brightness is None else brightness,per_light=per_light)

    async def _run(self,key,lights,token,mode,controls):
        runtime = self.runtime
        phases = {light:random.uniform(0,60) for light in lights}
        palette = controls.get("palette",[])
        colours = distribute(lights,palette,positions=controls.get("positions") if controls.get("spatial") else None,
                             spread=controls.get("spread")) if palette else {}
        average = tuple(round(sum(hex_rgb(colour)[i] for colour in palette)/len(palette)) for i in range(3)) if palette else (255,170,90)
        started = time.monotonic()
        native = {}
        try:
            await asyncio.sleep(.5)
            while True:
                active = [light for light in lights if runtime.owner.owns(light,token)]
                if not active:
                    break
                wait = interval(controls["speed"]) if mode=="dynamic" else 60
                sends = []
                if mode == "dynamic":
                    colours = next_colours(colours,palette,
                                           spatial=bool(controls.get("spatial") and controls.get("spread")))
                for light in active:
                    state = runtime.hass.states.get(light)
                    if not state or state.state in ("unavailable","unknown"):
                        runtime.owner.release([light],token)
                        continue
                    if mode == "dynamic":
                        intent = {"rgb":hex_rgb(colours[light]),"brightness":controls["brightness"],"transition":wait}
                        if classify(state.attributes) != "colour":
                            intent["kelvin"] = nearest_kelvin(average)
                    else:
                        per_light = controls.get("per_light",{}).get(light,{})
                        effect = per_light.get("effect",controls.get("effect"))
                        names = NATIVE.get(effect,(effect,))
                        matching = next((name for name in state.attributes.get("effect_list",[])
                                         if name.casefold() in names),None)
                        signature = (effect,controls.get("base_colour"),controls["speed"],controls["brightness"],controls.get("variant"))
                        if runtime.options["use_native_effects"] and matching and controls.get("base_colour") is None and controls["speed"]==3 and controls.get("variant") in (None,"classic"):
                            if native.get(light)==signature:
                                continue
                            service,data = command(state.attributes,effect=matching,brightness=controls["brightness"])
                            sends.append(runtime.limiter.submit(light,token,service,data))
                            native[light] = signature
                            continue
                        if light in native:
                            native.pop(light)
                            none = next((name for name in state.attributes.get("effect_list",[]) if name.casefold()=="none"),None)
                            if none:
                                await runtime.limiter.submit(light,token,"turn_on",{"effect":none})
                        base = per_light.get("colour",controls.get("base_colour"))
                        if controls.get("variant"):
                            variants = {"rose":"#ff71a5","ocean":"#3aafdc","forest":"#48ac78","blue-flame":"#479de1","emerald":"#35c990"}
                            base = variants.get(controls["variant"],base)
                        intent,sample_wait = sample(effect,time.monotonic()-started,phase=phases[light],
                                                   base_colour=hex_rgb(base) if base else None,
                                                   speed=controls["speed"],brightness=per_light.get("brightness",controls["brightness"]))
                        wait = min(wait,sample_wait)
                        if effect=="sunbeam":
                            elapsed = time.monotonic()-started
                            period = 20 + (sum(map(ord,key))%41)
                            if int(elapsed//period)%len(active)==active.index(light) and elapsed%period<3:
                                intent = {"kelvin":3000,"brightness":controls["brightness"],"transition":2}
                    service,data = command(state.attributes,**intent)
                    sends.append(runtime.limiter.submit(light,token,service,data))
                await asyncio.gather(*sends)
                try:
                    await asyncio.wait_for(self.wakes[key].wait(),timeout=wait)
                except TimeoutError:
                    pass
                self.wakes[key].clear()
        except asyncio.CancelledError:
            raise
        except Exception:
            _LOGGER.exception("Scene Library runner stopped after a light command failed")
            runtime.hass.bus.async_fire("scene_library_runner_error",{"target":key})
        finally:
            runtime.owner.release(lights,token)
            if self.tasks.get(key,(None,None,None))[1] == token:
                self.tasks.pop(key,None)
                self.controls.pop(key,None)
                self.wakes.pop(key,None)
                runtime.store.data["runningState"].pop(key,None)
                runtime.store.notify()
