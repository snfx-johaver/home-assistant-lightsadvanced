"""Per-target daylight scheduling with sticky manual and coexistence ownership."""

import asyncio
import logging
from copy import deepcopy
from datetime import datetime, time, timedelta
import math
from zoneinfo import ZoneInfo

from ..engine.capabilities import command
from ..saved import target_key
from ..targets import area_guard, is_all_rooms
from .curves import defaults, evaluate, sun_events
from .lux import LuxCap
from .manual import MANUAL_RECHECK_INTERVAL, takes_over_control

_LOGGER = logging.getLogger(__name__)

_COLOR_FIELDS = {
    "color_temp_kelvin":"color_temp", "rgb_color":"rgb", "rgbw_color":"rgbw",
    "rgbww_color":"rgbww", "hs_color":"hs", "xy_color":"xy",
}
_PROFILE_CONFIG_FIELDS = frozenset(defaults()) | {"target", "anchors_confirmed"}
_FROZEN_SUNSET = "_frozen_sunset"


def _freeze_sunset(profile):
    return (profile.get("curve_source")=="timeslots" and profile.get("anchors_confirmed")
            and not profile.get("auto_adjust_sunset",True)
            and any(slot.get("anchor")=="sunset" for slot in profile.get("timeslots",[])))


def _matches_reported(state,field,value, *, scheduled=False):
    attributes = state.attributes
    if field=="brightness_pct":
        current = attributes.get("brightness")
        requested = round(255*value/100)
        return (type(current) is int and 0<current<=255
                and abs(current-requested)<=int(scheduled))
    if field in _COLOR_FIELDS:
        if attributes.get("color_mode")!=_COLOR_FIELDS[field]:
            return False
        current = attributes.get(field)
        if isinstance(value,(list,tuple)):
            return isinstance(current,(list,tuple)) and tuple(current)==tuple(value)
        if field=="color_temp_kelvin" and scheduled and type(current) is int and current>0:
            # Mired-based lights can quantize Kelvin requests to the nearest supported step.
            return abs(1_000_000/current-1_000_000/value)<=1
        return current==value
    return False


def _redundant(state,service,data):
    """Compare only known, active light attributes, never cached commands."""
    return service=="turn_on" and state.state=="on" and all(
        _matches_reported(state,field,value) for field,value in data.items() if field!="transition"
    )


class DaylightManager:
    def __init__(self,runtime):
        self.runtime = runtime
        self.task = None
        self.last_apply = {}
        self.tokens = {}
        self.lux = {}
        self.routines = {}
        self.configuration = {}
        self.overrides = {}
        self.group_warning = set()
        self.last_manual_recheck = {}

    def profiles(self):
        profiles = {
            key:defaults()|deepcopy({name:value for name,value in profile.items() if name!=_FROZEN_SUNSET})
            for key,profile in self.runtime.store.data["daylightProfiles"].items()
        }
        profiles.update({
            key:profiles.get(key,defaults())|deepcopy(override)
            for key,override in self.overrides.items()
        })
        return profiles

    def token(self,key):
        if key not in self.tokens:
            self.tokens[key] = self.runtime.owner.claim([],"daylight")
        return self.tokens[key]

    def change(self,key,profile, *, persist=False, capture_sunset=True):
        if persist:
            stored = self.runtime.store.data["daylightProfiles"]
            profile = {name:value for name,value in profile.items() if name!=_FROZEN_SUNSET}
            saved = deepcopy(profile)
            if _freeze_sunset(profile):
                frozen = stored.get(key,{}).get(_FROZEN_SUNSET)
                if not frozen and capture_sunset:
                    _,events = self.samples(profile)
                    if sunset := events[1].get("sunset"):
                        frozen = sunset.time().isoformat(timespec="seconds")
                if frozen:
                    saved[_FROZEN_SUNSET] = frozen
            if profile.get("return_after_scene")!="never":
                self.clear_profile_holds(key)
            stored[key] = saved
            self.overrides.pop(key,None)
            self.configuration[key] = deepcopy(profile)
        else:
            self.overrides[key] = deepcopy(profile)

    def update_persistent_options(self,key,changes):
        stored = self.runtime.store.data["daylightProfiles"].get(key)
        if stored is None:
            raise ValueError("Unknown Daylight profile")
        override = self.overrides.get(key)
        self.change(key,stored|changes,persist=True,capture_sunset=False)
        if override is not None:
            self.change(key,override|changes)

    def profile_for(self,light):
        for key,profile in sorted(self.profiles().items(),key=lambda item:is_all_rooms(item[1].get("target",{}))):
            if profile.get("enabled") and light in self.runtime.targets.resolve(profile["target"]):
                return key,profile
        return None,None

    def managed_elsewhere(self,light):
        from homeassistant.config_entries import ConfigEntryDisabler
        for entry in self.runtime.hass.config_entries.async_entries("adaptive_lighting"):
            if entry.disabled_by is None:
                config = dict(entry.data)|dict(entry.options)
                target = {"entity_id":config.get("lights",[])}
                if light in self.runtime.targets.resolve(target):
                    return True
        return False

    def samples(self,profile, *, day=None):
        hass = self.runtime.hass
        zone = hass.config.time_zone
        now = day or datetime.now(ZoneInfo(zone))
        latitude,longitude = hass.config.latitude,hass.config.longitude
        location_available = all(
            isinstance(value,(int,float)) and not isinstance(value,bool) and math.isfinite(value)
            and abs(value)<=limit for value,limit in ((latitude,90),(longitude,180))
        )
        events = [
            sun_events(now.date()+timedelta(days=offset),latitude,longitude,zone,profile)
            if location_available else {"date":now.date()+timedelta(days=offset)}
            for offset in (-1,0,1)
        ]
        if location_available and profile.get("target") and _freeze_sunset(profile):
            key = target_key(profile["target"])
            stored = self.runtime.store.data["daylightProfiles"].get(key,{})
            if frozen := stored.get(_FROZEN_SUNSET):
                for daily in events:
                    sunset = daily["sunset"].astimezone(now.tzinfo)
                    daily["slot_sunset"] = datetime.combine(sunset.date(),time.fromisoformat(frozen),now.tzinfo)
        return now,events

    def attributes(self,key):
        profile = self.profiles().get(key)
        if not profile:
            return {}
        now,events = self.samples(profile)
        result = evaluate(now,profile,events)
        manual = getattr(self.runtime,"manual",None)
        manual_flags = getattr(manual,"flags",{}) if manual else {}
        manual_lights = []
        manual_brightness = []
        manual_color = []
        for light in self.runtime.targets.resolve(profile["target"]):
            owner = self.runtime.owner.owners.get(light)
            paused = manual.paused.get(light,set()) if manual else set()
            detected = (manual_flags.get(light) or {"brightness","color"}) if owner and owner.kind=="manual" else paused
            if detected:
                manual_lights.append(light)
            if "brightness" in detected:
                manual_brightness.append(light)
            if "color" in detected:
                manual_color.append(light)
        result.update(manual_control=manual_lights,manual_control_brightness=manual_brightness,
                      manual_control_color=manual_color,intensity_floor=profile["intensity_floor"])
        if profile["include_config_in_attributes"]:
            result["config"] = {
                name: deepcopy(value) for name,value in profile.items()
                if name in _PROFILE_CONFIG_FIELDS
            }
        return result

    async def activate(self,target,scene, *, transition=None):
        if scene["type"]=="routine":
            return await self.routine(target,scene["routine"])
        key = target_key(target)
        profile = self.profiles().get(key,defaults()|{"target":target})
        preset = scene.get("preset","balanced")
        if preset=="profile":
            changes = {}
        elif preset=="sleep":
            changes = {"sleep":True}
        else:
            changes = {"min_color_temp":2700 if preset=="cool" else 2000,
                       "max_color_temp":{"balanced":5500,"warm":4000,"cool":6500}[preset],"sleep":False}
        changes["enabled"] = True
        if key in self.runtime.store.data["daylightProfiles"]:
            self.update_persistent_options(key,changes)
        else:
            self.change(key,profile|changes,persist=True)
        await self.runtime.runners.stop(target)
        lights = self.runtime.targets.resolve(target)
        eligible = [light for light in lights if not self.managed_elsewhere(light)]
        manual_flags = getattr(self.runtime.manual,"flags",{})
        for light in eligible:
            self.runtime.manual.clear_reset(light)
            self.runtime.manual.paused.pop(light,None)
            manual_flags.pop(light,None)
            self.runtime.store.data.get("daylightSceneHolds",{}).pop(light,None)
        token = self.runtime.owner.claim(eligible,"daylight",scope=area_guard(self.runtime,target))
        self.tokens[key] = token
        await self.runtime.store.async_save()
        if transition is None and preset=="profile":
            transition = profile["initial_transition"]
        await self.apply(key,lights=eligible,turn_on_lights=True,transition=transition)
        return {"applied_lights":[light for light in lights if self.runtime.owner.owns(light,token)],"owner":token}

    def turned_off(self,light,owner):
        if owner and owner.kind=="scene":
            key,profile = self.profile_for(light)
            if profile and profile.get("return_after_scene")=="never":
                holds = self.runtime.store.data.setdefault("daylightSceneHolds",{})
                if holds.get(light)!=key:
                    holds[light] = key
                    return True
        return False

    def clear_profile_holds(self,key):
        holds = self.runtime.store.data.get("daylightSceneHolds",{})
        for light in [light for light,profile_key in holds.items() if profile_key==key]:
            del holds[light]

    def scene_held(self,light,key,profile):
        held_key = self.runtime.store.data.get("daylightSceneHolds",{}).get(light)
        if held_key is None:
            return False
        if held_key!=key:
            profile = self.profiles().get(held_key,{})
            if not profile.get("enabled") or light not in self.runtime.targets.resolve(profile["target"]):
                return False
        return profile.get("return_after_scene")=="never"

    async def turned_on(self,light, *, service_call=False,fields=None,unsupported=False):
        key,profile = self.profile_for(light)
        if not profile or self.managed_elsewhere(light) or self.scene_held(light,key,profile):
            return
        owner = self.runtime.owner.owners.get(light)
        if owner and owner.kind not in ("daylight",):
            return
        external_manual = not service_call and takes_over_control(profile) and (
            not profile["detect_non_ha_changes"] or profile["manual_control_on_external_turn_on"]
        )
        if unsupported or (external_manual and (profile["adapt_brightness"] or profile["adapt_color"])):
            self.runtime.manual.take_control(light)
            await self.runtime.manual.persist()
            return
        token = self.token(key)
        scope = {"scope":area_guard(self.runtime,profile["target"])} if is_all_rooms(profile["target"]) else {}
        self.runtime.owner.claim([light],"daylight",token=token,only_from={"none","daylight"},**scope)
        fields = fields or set()
        if profile["adapt_only_on_bare_turn_on"] and fields:
            changed = {field for field in fields if profile[f"adapt_{field}"]}
            if changed and self.runtime.owner.owns(light,token):
                self.runtime.manual.take_control(light,changed)
                await self.runtime.manual.persist()
        if not self.runtime.owner.owns(light,token):
            return
        if profile["adapt_delay"]:
            await asyncio.sleep(profile["adapt_delay"])
        if not self.runtime.owner.owns(light,token):
            return
        await self.apply(key,lights=[light],transition=profile["initial_transition"],
                         adapt_brightness="brightness" not in fields,
                         adapt_color="color" not in fields)
        if hasattr(self.runtime.store,"async_save"):
            await self.runtime.store.async_save()

    async def apply(self,key, *, lights=None,transition=None,adapt_brightness=True,adapt_color=True,
                    prefer_rgb_color=None,turn_on_lights=False,scheduled=False):
        profile = self.profiles().get(key)
        if not profile:
            raise ValueError("Unknown Daylight profile")
        if not profile["expand_light_groups"] and key not in self.group_warning:
            _LOGGER.warning(
                "Daylight profile %s has expand_light_groups disabled; groups are still expanded "
                "to preserve per-light ownership", key
            )
            self.group_warning.add(key)
        brightness_enabled = adapt_brightness and profile["adapt_brightness"]
        color_enabled = adapt_color and profile["adapt_color"]
        if not brightness_enabled and not color_enabled:
            return []
        if profile.get("schedule_entity") and not self.runtime.hass.states.is_state(profile["schedule_entity"],"on"):
            return []
        token = self.token(key)
        allowed = self.runtime.targets.resolve(profile["target"])
        scope = {"scope":area_guard(self.runtime,profile["target"])} if is_all_rooms(profile["target"]) else {}
        lights = [light for light in lights if light in allowed] if lights is not None else allowed
        values = self.attributes(key)
        manual = getattr(self.runtime,"manual",None)
        result = []
        for light in lights:
            state = self.runtime.hass.states.get(light)
            if (not state or state.state in ("unavailable","unknown")
                    or self.scene_held(light,key,profile) or self.managed_elsewhere(light)):
                continue
            if state.state=="off" and not turn_on_lights:
                continue
            paused = manual.paused.get(light,set()) if manual else set()
            light_brightness_enabled = brightness_enabled and "brightness" not in paused
            light_color_enabled = color_enabled and "color" not in paused
            if not light_brightness_enabled and not light_color_enabled:
                continue
            owner = self.runtime.owner.owners.get(light)
            if owner is None:
                self.runtime.owner.claim([light],"daylight",token=token,**scope)
            if not self.runtime.owner.owns(light,token):
                continue
            brightness = values["brightness_pct"]
            lux_sensor = self.runtime.hass.states.get(profile["lux_sensor"]) if profile["lux_sensor"] else None
            if lux_sensor and lux_sensor.state not in ("unavailable","unknown"):
                try:
                    lux = float(lux_sensor.state)
                except ValueError:
                    _LOGGER.warning("Daylight lux sensor %s is non-numeric",profile["lux_sensor"])
                else:
                    brightness = self.lux.setdefault(key,LuxCap()).apply(brightness,lux,profile["low_lux"],
                                    profile["high_lux"],profile["daylight_max_brightness"])
            weather = self.runtime.hass.states.get(profile["weather_entity"]) if profile["weather_entity"] else None
            if weather and weather.state in ("cloudy","rainy","pouring"):
                brightness = min(100,brightness+profile["cloudy_boost"])
            if (light_brightness_enabled and profile["turn_off_at_minimum"] and state.state=="on"
                    and brightness<=profile["min_brightness"]):
                if await self.runtime.limiter.submit(light,token,"turn_off",{}):
                    result.append(light)
                continue
            sleep_rgb = profile["sleep"] and profile["sleep_rgb_or_color_temp"]=="rgb_color"
            service,data = command(state.attributes,
                                   rgb=values["rgb_color"] if sleep_rgb else None,
                                   kelvin=None if sleep_rgb else values["color_temp_kelvin"],
                                   brightness=brightness if light_brightness_enabled else 100,
                                   transition=(profile["sleep_transition"] if profile["sleep"] else profile["transition"])
                                   if transition is None else transition,
                                   rgb_only=profile["prefer_rgb_color"] if prefer_rgb_color is None else prefer_rgb_color,
                                   xy_for_kelvin=profile["use_xy_for_color_temp"])
            if not light_brightness_enabled:
                data.pop("brightness_pct",None)
            if not light_color_enabled:
                for field in ("color_temp_kelvin","rgb_color","rgbw_color","rgbww_color","hs_color","xy_color"):
                    data.pop(field,None)
            if not data:
                continue
            if scheduled and service=="turn_on" and state.state=="on":
                updates = {field:value for field,value in data.items() if field!="transition"}
                if not updates:
                    continue
                for field,value in updates.items():
                    if _matches_reported(state,field,value,scheduled=True):
                        del data[field]
                if not data.keys() & updates.keys():
                    result.append(light)
                    continue
            skip = profile["skip_redundant_commands"]
            if skip and _redundant(state,service,data):
                result.append(light)
                continue
            if profile["separate_turn_on_commands"] and "brightness_pct" in data and data.keys() & _COLOR_FIELDS.keys():
                level = data.pop("brightness_pct")
                level_data = {"brightness_pct":level}
                level_applied = True
                if not skip or not _redundant(state,service,level_data):
                    level_applied = await self.runtime.limiter.submit(light,token,service,level_data)
                    await asyncio.sleep(profile["send_split_delay"]/1000)
                current = self.runtime.hass.states.get(light) if skip else None
                if current and _redundant(current,service,data):
                    if level_applied and self.runtime.owner.owns(light,token):
                        result.append(light)
                    continue
            if await self.runtime.limiter.submit(light,token,service,data):
                result.append(light)
        self.last_apply[key] = datetime.now().timestamp()
        self.runtime.store.notify()
        return result

    async def resume(self,target):
        lights = self.runtime.targets.resolve(target)
        self.runtime.owner.release(lights)
        manual = getattr(self.runtime,"manual",None)
        holds = self.runtime.store.data.get("daylightSceneHolds",{})
        manual_flags = getattr(manual,"flags",{}) if manual else {}
        for light in lights:
            if light in holds:
                del holds[light]
            if manual:
                manual.clear_reset(light)
                manual.paused.pop(light,None)
                manual_flags.pop(light,None)
        try:
            for light in lights:
                key,profile = self.profile_for(light)
                if profile and not self.managed_elsewhere(light):
                    scope = {"scope":area_guard(self.runtime,target)} if is_all_rooms(target) else {}
                    self.runtime.owner.claim([light],"daylight",token=self.token(key),only_from={"none"},**scope)
                    await self.apply(key,lights=[light])
        finally:
            if hasattr(self.runtime.store,"async_save"):
                await self.runtime.store.async_save()
        return lights

    async def routine(self,target,routine,duration=None):
        from .routines import run_routine
        if routine not in ("wake_up","wind_down"):
            raise ValueError("Invalid routine")
        key = target_key(target)
        profile = defaults()|self.profiles().get(key,{})|{"target":target}
        wake_config = defaults()["wake_up"]|profile.get("wake_up",{})
        wind_config = defaults()["wind_down"]|profile.get("wind_down",{})
        if duration is None:
            duration = (wake_config if routine=="wake_up" else wind_config)["duration"]
        if not isinstance(duration,(int,float)) or isinstance(duration,bool) or not 1<=duration<=240:
            raise ValueError("Invalid routine duration")
        if routine=="wake_up" and wake_config["source"]!="sun":
            raise ValueError(f"Unsupported wake-up source: {wake_config['source']}")
        sleep_rgb = (tuple(profile["sleep_rgb_color"])
                     if profile["sleep_rgb_or_color_temp"]=="rgb_color" else None)
        if routine=="wake_up":
            now,events = self.samples(profile|{"sleep":False})
            curve_values = evaluate(now,profile|{"sleep":False},events)
            start_brightness,end_brightness = profile["sleep_brightness"],curve_values["brightness_pct"]
            start_kelvin,end_kelvin = profile["sleep_color_temp"],curve_values["color_temp_kelvin"]
            start_rgb,end_rgb = sleep_rgb,None
        else:
            start_brightness,end_brightness = profile["max_brightness"],profile["sleep_brightness"]
            start_kelvin,end_kelvin = profile["max_color_temp"],profile["sleep_color_temp"]
            start_rgb,end_rgb = None,sleep_rgb
        if old:=self.routines.pop(key,None):
            old.cancel()
            await asyncio.gather(old,return_exceptions=True)
        lights = [light for light in self.runtime.targets.resolve(target) if not self.managed_elsewhere(light)]
        token = self.runtime.owner.claim(lights,"routine",only_from={"daylight","none"},
                                         scope=area_guard(self.runtime,target))
        lights_off = wind_config["lights_off"]
        self.routines[key] = asyncio.create_task(run_routine(self.runtime,target,lights,token,routine,duration,
                                                             lights_off=lights_off,
                                                             start_brightness=start_brightness,
                                                             end_brightness=end_brightness,
                                                             start_kelvin=start_kelvin,end_kelvin=end_kelvin,
                                                             start_rgb=start_rgb,end_rgb=end_rgb))
        return {"applied_lights":[light for light in lights if self.runtime.owner.owns(light,token)]}

    async def start(self):
        await self.restore_ownership()
        self.configuration = {key:dict(profile) for key,profile in self.profiles().items()}
        self.task = asyncio.create_task(self._loop())

    async def restore_ownership(self):
        saved_owners = dict(self.runtime.store.data.get("lightOwner",{}))
        saved_manual = dict(self.runtime.store.data.get("daylightManual",{}))
        restore = {}
        for light,saved in saved_owners.items():
            if not isinstance(light,str) or not light.startswith("light.") or not isinstance(saved,dict):
                continue
            state = self.runtime.hass.states.get(light)
            if not state or state.state!="on" or saved.get("kind") not in ("daylight","manual"):
                continue
            key = None
            if saved["kind"]=="daylight":
                key,profile = self.profile_for(light)
                if not profile or self.managed_elsewhere(light):
                    continue
            restore[light] = (saved["kind"],key)

        for light,(kind,_) in restore.items():
            self.runtime.manual.restore(light,saved_manual.get(light,{}))
            if kind=="manual" and light not in self.runtime.manual.flags:
                self.runtime.manual.flags[light] = {"brightness","color"}

        manual_lights = [light for light,(kind,_) in restore.items() if kind=="manual"]
        if manual_lights:
            self.runtime.owner.claim(manual_lights,"manual")
        by_profile = {}
        for light,(kind,key) in restore.items():
            if kind=="daylight":
                by_profile.setdefault(key,[]).append(light)
        for key,lights in by_profile.items():
            token = self.runtime.owner.claim([],"daylight")
            self.tokens[key] = token
            self.runtime.owner.claim(
                lights,"daylight",token=token,
                scope=area_guard(self.runtime,self.profiles()[key]["target"]),
            )

        self.runtime.store.data["lightOwner"] = self.runtime.owner.snapshot()
        self.runtime.manual.sync_store()

    async def _loop(self):
        while True:
            for key,profile in list(self.profiles().items()):
                now = datetime.now().timestamp()
                if (profile.get("enabled") and profile["detect_non_ha_changes"]
                        and now-self.last_manual_recheck.get(key,0)>=MANUAL_RECHECK_INTERVAL):
                    self.last_manual_recheck[key] = now
                    try:
                        for light in self.runtime.targets.resolve(profile["target"]):
                            await self.runtime.manual.recheck(light)
                    except Exception:
                        _LOGGER.exception("Daylight manual-control check failed for profile %s",key)
                        self.runtime.hass.bus.async_fire("scene_library_daylight_error",{"profile":key})
                if profile.get("enabled") and not profile["only_once"] and datetime.now().timestamp()-self.last_apply.get(key,0)>=profile["interval"]:
                    try:
                        await self.apply(key,scheduled=True)
                        self.last_apply[key] = datetime.now().timestamp()
                    except Exception:
                        self.last_apply[key] = datetime.now().timestamp()
                        _LOGGER.exception("Daylight update failed for profile %s",key)
                        self.runtime.hass.bus.async_fire("scene_library_daylight_error",{"profile":key})
            await asyncio.sleep(1)

    async def close(self):
        tasks = [task for task in [self.task,*self.routines.values()] if task]
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks,return_exceptions=True)
