"""Capability-aware activation and per-user previews with guarded restoration."""

import asyncio
from random import Random

from ..runners.effects import sample
from ..targets import area_guard, is_all_rooms
from .capabilities import classify, command
from .colour import hex_rgb
from .distribute import distribute


class Activator:
    def __init__(self, runtime):
        self.runtime = runtime
        self.previews = {}

    def scene(self, identifier):
        saved = self.runtime.store.data["savedScenes"].get(identifier)
        if saved:
            return saved.get("custom") or self.runtime.catalog.by_id[saved["scene"]]
        if identifier not in self.runtime.catalog.by_id:
            raise ValueError("Unknown scene")
        return self.runtime.catalog.by_id[identifier]

    async def activate(self, target, scene, *, brightness=None, brightness_mode="scene",
                       transition=None, kind="scene", token=None, speed=3, lights=None,
                       start_effects=True):
        runtime = self.runtime
        override_brightness = brightness is not None or brightness_mode == "keep"
        if token is None:
            await runtime.runners.stop(target)
        if lights is None:
            lights = runtime.targets.resolve(target)
        per_light_settings = scene.get("lights", {})
        if "lightSlots" in scene:
            from ..saved import slot_target
            orders = ([room["lights"] for room in runtime.targets.room_groups(target)]
                      if is_all_rooms(target) else [runtime.targets.resolve(slot_target(target))])
            per_light_settings = {
                light: slot for ordered in orders for light, slot in zip(ordered, scene["lightSlots"])
                if slot is not None
            }
        if brightness_mode == "only_on":
            lights = [light for light in lights if runtime.hass.states.is_state(light, "on")]
        if not lights:
            return {"applied_lights":[], "owner":None}
        if scene["type"] in ("daylight", "routine"):
            return await runtime.daylight.activate(target, scene, transition=transition)
        is_effect = scene["type"] == "effect"
        if is_effect and start_effects:
            return await runtime.runners.effect(target, scene["effect"], brightness=brightness, speed=speed)
        if brightness_mode == "keep" and brightness is None:
            levels = [runtime.hass.states.get(light).attributes.get("brightness",255)/255*100
                      for light in lights if runtime.hass.states.is_state(light,"on")]
            brightness = sum(levels)/len(levels) if levels else scene["brightness"]
        brightness = scene["brightness"] if brightness is None else brightness
        frame = sample(scene["effect"], 0, speed=speed, brightness=brightness, rng=Random(0))[0] if is_effect else {}
        if frame and not override_brightness:
            brightness = frame["brightness"]
        from ..saved import target_key
        settings = runtime.store.data.get("targetSettings",{}).get(target_key(target),{})|target
        available = {}
        for light in lights:
            state = runtime.hass.states.get(light)
            if state is not None and state.state not in ("unavailable", "unknown"):
                available[light] = state
        palette = scene.get("palette", ["#ffd5a1"])
        spatial = {
            "positions": settings.get("positions") if settings.get("spatial_spread") else None,
            "spread": scene.get("spread"),
        }
        def assign(lights):
            assigned = distribute(lights, palette, **spatial)
            if scene["type"] != "palette":
                return assigned
            colour_lights = [
                light for light in lights if classify(available[light].attributes) == "colour"
            ]
            distinct_palette = list(dict.fromkeys(palette))
            if len({assigned[light] for light in colour_lights}) < min(
                len(colour_lights), len(distinct_palette)
            ):
                # Ambiance keeps its assigned warmth; only repair the colour-capable subset.
                assigned.update(distribute(colour_lights, distinct_palette, **spatial))
            return assigned

        if is_all_rooms(target):
            assigned = {light: colour for room in runtime.targets.room_groups(target)
                        for light, colour in assign([light for light in room["lights"] if light in available]).items()}
        else:
            assigned = assign(available)
        token = token or runtime.owner.claim(lights, kind, scope=area_guard(runtime,target))
        futures, affected = [], []
        for light, state in available.items():
            per_light = per_light_settings.get(light, {})
            service, data = command(
                state.attributes,
                rgb=frame.get("rgb") if frame else hex_rgb(per_light.get("colour", assigned[light])),
                kelvin=frame.get("kelvin", per_light.get("kelvin",scene.get("kelvin"))),
                brightness=brightness if override_brightness else per_light.get("brightness", brightness),
                transition=runtime.options["default_transition"] if transition is None else transition,
                rgb_only=light in settings.get("color-rgb-only", []),
                effect=None,
            )
            affected.append(light)
            futures.append(runtime.limiter.submit(light,token,service,data))
        results = await asyncio.gather(*futures)
        effect_lights = [light for light in affected if per_light_settings.get(light, {}).get("effect")]
        if effect_lights and start_effects:
            runtime.runners.start_custom(target,{**scene, "lights": per_light_settings},effect_lights,token,
                                         brightness=brightness if override_brightness else None)
        colours = scene.get("palette",[])
        runtime.store.data["recentColours"] = list(dict.fromkeys(colours+runtime.store.data["recentColours"]))[:8]
        runtime.store.data["recentScenes"] = [scene["id"]] + [
            item for item in runtime.store.data["recentScenes"] if item != scene["id"]
        ][:5]
        await runtime.store.async_save()
        return {"applied_lights":[light for light, applied in zip(affected,results) if applied], "owner":token}

    async def preview(self, user_id, target, scene):
        await self.preview_end(user_id)
        lights = self.runtime.targets.resolve(target)
        previous = {
            light:self.runtime.hass.states.get(light)
            for light in lights if self.runtime.hass.states.get(light)
        }
        # Claim before sending so a partial service failure still has a restorable snapshot.
        token = self.runtime.owner.claim(lights, "scene", scope=area_guard(self.runtime,target))
        self.previews[user_id] = (token, previous)
        result = await self.activate(target, scene, token=token, lights=lights)
        return result

    async def preview_end(self, user_id):
        preview = self.previews.pop(user_id, None)
        if preview is None:
            return
        token, previous = preview
        for light, state in previous.items():
            if not self.runtime.owner.owns(light, token):
                continue
            data = {}
            if state.state == "on":
                mode = state.attributes.get("color_mode")
                key = {"hs":"hs_color","xy":"xy_color","rgb":"rgb_color","rgbw":"rgbw_color",
                       "rgbww":"rgbww_color","color_temp":"color_temp_kelvin"}.get(mode)
                for attribute in ("brightness", key, "effect"):
                    if attribute and attribute in state.attributes:
                        data[attribute] = state.attributes[attribute]
            await self.runtime.limiter.submit(light,token,"turn_on" if state.state == "on" else "turn_off",data)
            self.runtime.owner.release([light],token)
