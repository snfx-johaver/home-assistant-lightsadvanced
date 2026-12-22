"""The only external/manual light-change detector in the integration."""

import asyncio
import logging
import time

COLOUR_ATTRIBUTES = {
    "color_temp","color_temp_kelvin","rgb_color","hs_color","xy_color","rgbw_color","rgbww_color",
    "white","white_value","effect",
}
TURN_ON_BRIGHTNESS = {"brightness","brightness_pct","brightness_step","brightness_step_pct"}
BRIGHTNESS_CHANGE = 25  # Adaptive Lighting's threshold on Home Assistant's 0-255 scale.
KELVIN_CHANGE = 100
RGB_CHANGE = 80
KELVIN_REPORT_FIELDS = {"color_temp_kelvin","color_temp","rgb_color","hs_color","xy_color"}
RGB_REPORT_FIELDS = {"rgb_color","hs_color","xy_color"}
TURN_ON_COLOR = COLOUR_ATTRIBUTES | {"kelvin","color_name"}
TURN_ON_OTHER = (
    {"entity_id","area_id","device_id","floor_id","label_id","transition"}
    | TURN_ON_BRIGHTNESS | TURN_ON_COLOR
)
MANUAL_FIELDS = {"brightness","color"}
MANUAL_RECHECK_INTERVAL = 10
_LOGGER = logging.getLogger(__name__)


def takes_over_control(profile):
    return any(profile[key] for key in ("take_over_control","detect_non_ha_changes",
               "adapt_only_on_bare_turn_on","manual_control_on_external_turn_on"))


def _comparable_brightness(value):
    return type(value) in (int,float) and 0<value<=255


def _native_rgb(value):
    return (isinstance(value,(tuple,list)) and len(value)==3
            and all(type(channel) is int and 0<=channel<=255 for channel in value))


def _rgb_within_threshold(requested,reported):
    # Compuphase redmean metric: compare squared distances scaled by 512.
    red,green,blue = (a-b for a,b in zip(requested,reported,strict=True))
    red_sum = requested[0]+reported[0]
    distance = (1024+red_sum)*red**2+2048*green**2+(1534-red_sum)*blue**2
    return distance<=512*RGB_CHANGE**2


def _external_color_change(old,new,detect_mode):
    old_mode,new_mode = old.get("color_mode"),new.get("color_mode")
    if old_mode and new_mode and old_mode!=new_mode:
        if detect_mode:
            return True
        if all(old.get(key)==new.get(key) for key in ("effect","white","white_value")):
            for key in ("rgb_color","xy_color"):
                if old.get(key) is not None and new.get(key) is not None:
                    return old[key]!=new[key]
    return any(old.get(key)!=new.get(key) for key in COLOUR_ATTRIBUTES)


async def _refresh_entity(hass,light):
    from homeassistant.helpers.entity_component import async_update_entity

    await async_update_entity(hass,light)


class ManualDetector:
    def __init__(self,runtime):
        self.runtime = runtime
        self.contexts = {}
        self.resets = {}
        self.paused = {}
        self.flags = {}
        self.turn_ons = {}
        self.brightness_commands = {}
        self.color_commands = {}

    def prune_daylight_commands(self):
        owners = self.runtime.owner.owners
        for commands in (self.brightness_commands,self.color_commands):
            for light,baseline in tuple(commands.items()):
                if owners.get(light) is not baseline[0]:
                    del commands[light]

    def snapshot(self):
        state = {}
        for light in self.flags.keys() | self.paused.keys():
            owner = self.runtime.owner.owners.get(light)
            if not owner or owner.kind not in ("daylight","manual"):
                continue
            flags = self.flags.get(light,set())
            paused = self.paused.get(light,set())
            if flags or paused:
                state[light] = {"flags":sorted(flags),"paused":sorted(paused)}
        return state

    def restore(self,light,state):
        if not isinstance(state,dict):
            return
        fields = {"brightness","color"}
        flags = state.get("flags")
        paused = state.get("paused")
        if isinstance(flags,list):
            restored = {field for field in flags if isinstance(field,str) and field in fields}
            if restored:
                self.flags[light] = restored
        if isinstance(paused,list):
            restored = {field for field in paused if isinstance(field,str) and field in fields}
            if restored:
                self.paused[light] = restored

    def sync_store(self):
        store = getattr(self.runtime,"store",None)
        data = getattr(store,"data",None)
        if isinstance(data,dict):
            data["daylightManual"] = self.snapshot()

    async def persist(self):
        self.sync_store()
        store = getattr(self.runtime,"store",None)
        if store and hasattr(store,"async_save"):
            await store.async_save()

    def record_daylight_command(self,light,owner,data,*,native_rgb=False):
        self._record_daylight_brightness(light,owner,data)
        fields = TURN_ON_COLOR.intersection(data)
        if not fields:
            return
        kelvin = data.get("color_temp_kelvin")
        rgb = data.get("rgb_color")
        if fields=={"color_temp_kelvin"} and type(kelvin) is int and kelvin>0:
            self.color_commands[light] = (owner,"color_temp",kelvin)
        elif native_rgb and fields=={"rgb_color"} and _native_rgb(rgb):
            self.color_commands[light] = (owner,"rgb",tuple(rgb))
        else:
            self.color_commands.pop(light,None)

    def _record_daylight_brightness(self,light,owner,data):
        if "brightness_pct" in data:
            percent = data["brightness_pct"]
            brightness = round(255*percent/100) if _comparable_brightness(percent) and percent<=100 else None
        elif "brightness" in data:
            brightness = data["brightness"]
        else:
            return
        if _comparable_brightness(brightness):
            self.brightness_commands[light] = (owner,brightness)
        else:
            self.brightness_commands.pop(light,None)

    def record_manual_state(self,light,owner,fields,attributes):
        if "brightness" in fields and _comparable_brightness(attributes.get("brightness")):
            self.brightness_commands[light] = (owner,attributes["brightness"])
        if "color" not in fields:
            return
        mode = attributes.get("color_mode")
        if mode=="color_temp" and type(attributes.get("color_temp_kelvin")) is int:
            self.color_commands[light] = (owner,"color_temp",attributes["color_temp_kelvin"])
        elif mode=="rgb" and _native_rgb(attributes.get("rgb_color")):
            self.color_commands[light] = (owner,"rgb",tuple(attributes["rgb_color"]))
        else:
            self.color_commands.pop(light,None)

    def _small_color_change(self,light,owner,old,new):
        baseline_owner,mode,requested = self.color_commands.get(light,(None,None,None))
        if baseline_owner is not owner or old.get("color_mode")!=mode or new.get("color_mode")!=mode:
            return False
        if mode=="rgb":
            previous,reported = old.get("rgb_color"),new.get("rgb_color")
            return (_native_rgb(previous) and _native_rgb(reported) and tuple(previous)!=tuple(reported)
                    and _rgb_within_threshold(requested,reported)
                    and all(old.get(key)==new.get(key) for key in COLOUR_ATTRIBUTES-RGB_REPORT_FIELDS))
        previous,reported = old.get("color_temp_kelvin"),new.get("color_temp_kelvin")
        # HA derives mired, RGB, HS and XY from the native Kelvin report in this mode.
        return (type(previous) is int and previous>0 and type(reported) is int and reported>0
                and previous!=reported and abs(reported-requested)<=KELVIN_CHANGE
                and all(old.get(key)==new.get(key) for key in COLOUR_ATTRIBUTES-KELVIN_REPORT_FIELDS))

    async def recheck(self,light):
        state = self.runtime.hass.states.get(light)
        owner = self.runtime.owner.owners.get(light)
        if not state or state.state!="on" or not owner or owner.kind!="daylight":
            return
        daylight = getattr(self.runtime,"daylight",None)
        _,profile = daylight.profile_for(light) if daylight else (None,None)
        if (not profile or not profile["detect_non_ha_changes"] or not takes_over_control(profile)
                or not (profile["adapt_brightness"] or profile["adapt_color"])):
            return
        has_baseline = any(
            baseline[0] is owner
            for enabled,baseline in (
                (profile["adapt_brightness"],self.brightness_commands.get(light)),
                (profile["adapt_color"],self.color_commands.get(light)),
            )
            if enabled and baseline
        )
        if not has_baseline:
            return

        await _refresh_entity(self.runtime.hass,light)

        if self.runtime.owner.owners.get(light) is not owner:
            return
        refreshed = self.runtime.hass.states.get(light)
        if not refreshed or refreshed.state!="on":
            return
        _,current_profile = daylight.profile_for(light)
        if not current_profile or current_profile!=profile:
            return

        attributes = refreshed.attributes
        changed = set()
        if profile["adapt_brightness"]:
            baseline_owner,requested = self.brightness_commands.get(light,(None,None))
            reported = attributes.get("brightness")
            if (baseline_owner is owner and _comparable_brightness(requested)
                    and _comparable_brightness(reported)
                    and abs(reported-requested)>BRIGHTNESS_CHANGE):
                changed.add("brightness")
                self.brightness_commands[light] = (owner,reported)

        if profile["adapt_color"]:
            baseline = self.color_commands.get(light)
            if baseline and baseline[0] is owner:
                _,mode,requested = baseline
                current_mode = attributes.get("color_mode")
                if profile["detect_color_mode_changes"] and current_mode and current_mode!=mode:
                    changed.add("color")
                elif mode=="rgb" and current_mode==mode:
                    reported = attributes.get("rgb_color")
                    if _native_rgb(reported) and not _rgb_within_threshold(requested,reported):
                        changed.add("color")
                        self.color_commands[light] = (owner,mode,tuple(reported))
                elif mode=="color_temp" and current_mode==mode:
                    reported = attributes.get("color_temp_kelvin")
                    if (type(reported) is int and reported>0
                            and abs(reported-requested)>KELVIN_CHANGE):
                        changed.add("color")
                        self.color_commands[light] = (owner,mode,reported)

        if changed:
            self.take_control(light,changed)
            await self.persist()

    def clear_reset(self,light):
        task = self.resets.pop(light,None)
        if task and task is not asyncio.current_task():
            task.cancel()

    def take_control(self,light,fields=None):
        self.clear_reset(light)
        daylight = getattr(self.runtime,"daylight",None)
        owner = self.runtime.owner.owners.get(light)
        _,profile = daylight.profile_for(light) if daylight else (None,None)
        self.flags.setdefault(light,set()).update(fields or MANUAL_FIELDS)
        if (fields and owner and owner.kind=="daylight" and profile
                and profile["take_over_control_mode"]=="pause_changed"):
            self.paused.setdefault(light,set()).update(fields)
            token = owner.token
        else:
            self.paused.pop(light,None)
            token = self.runtime.owner.claim([light],"manual")
        self.sync_store()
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
        self.flags.clear()
        self.paused.clear()
        self.turn_ons.clear()
        self.brightness_commands.clear()
        self.color_commands.clear()
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks,return_exceptions=True)

    def sent(self,context,transition=0):
        self.contexts[context.id] = time.monotonic()+max(10,transition+5)

    def record_turn_on(self,light,context,data):
        now = time.monotonic()
        self.turn_ons = {key:value for key,value in self.turn_ons.items() if value[0]>now}
        fields = set()
        if TURN_ON_BRIGHTNESS.intersection(data):
            fields.add("brightness")
        if TURN_ON_COLOR.intersection(data):
            fields.add("color")
        self.turn_ons[(light,context.id)] = (now+30,fields,bool(set(data)-TURN_ON_OTHER))

    def forget_turn_on(self,light,context):
        self.turn_ons.pop((light,context.id),None)

    async def changed(self,event):
        light = event.data.get("entity_id","")
        if not light.startswith("light."):
            return
        old,new = event.data.get("old_state"),event.data.get("new_state")
        if new is None:
            self.clear_reset(light)
            self.paused.pop(light,None)
            self.flags.pop(light,None)
            self.turn_ons = {key:value for key,value in self.turn_ons.items() if key[0]!=light}
            self.runtime.owner.release([light])
            await self.persist()
            return
        now = time.monotonic()
        self.contexts = {key:expiry for key,expiry in self.contexts.items() if expiry>now}
        self.turn_ons = {key:value for key,value in self.turn_ons.items() if value[0]>now}
        internal = new.context.id in self.contexts or new.context.parent_id in self.contexts
        if internal:
            return
        self.runtime.limiter.last.pop(light,None)
        if new.state=="off":
            self.clear_reset(light)
            self.paused.pop(light,None)
            self.flags.pop(light,None)
            self.turn_ons = {key:value for key,value in self.turn_ons.items() if key[0]!=light}
            daylight = getattr(self.runtime,"daylight",None)
            if daylight and hasattr(daylight,"turned_off"):
                daylight.turned_off(light,self.runtime.owner.owners.get(light))
            self.runtime.owner.release([light])
            await self.persist()
        elif old and old.state=="off" and new.state=="on":
            if hasattr(self.runtime,"daylight"):
                pending = None
                for context_id in (new.context.id,new.context.parent_id):
                    if context_id:
                        pending = self.turn_ons.pop((light,context_id),None)
                        if pending:
                            break
                if pending and pending[0]>now:
                    await self.runtime.daylight.turned_on(
                        light,service_call=True,fields=pending[1],unsupported=pending[2]
                    )
                else:
                    await self.runtime.daylight.turned_on(light)
        elif old and old.state=="on" and new.state=="on":
            baseline = self.color_commands.get(light)
            if baseline and new.attributes.get("color_mode")!=baseline[1]:
                self.color_commands.pop(light,None)
            recorded = False
            for context_id in (new.context.id,new.context.parent_id):
                recorded = bool(self.turn_ons.pop((light,context_id),None)) or recorded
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
                    untracked = not recorded and not context.user_id and not context.parent_id
                    if profile and (not takes_over_control(profile)
                                    or (untracked and not profile["detect_non_ha_changes"])):
                        return
                    if profile and untracked:
                        if "brightness" in changed and "brightness" not in self.paused.get(light,()):
                            baseline_owner,requested = self.brightness_commands.get(light,(None,None))
                            reported = new.attributes.get("brightness")
                            # Unlike upstream, keep detecting changes when we have no reliable reference.
                            if (baseline_owner is owner and _comparable_brightness(reported)
                                    and abs(reported-requested)<=BRIGHTNESS_CHANGE):
                                changed.discard("brightness")
                        if (_external_color_change(old.attributes,new.attributes,profile["detect_color_mode_changes"])
                                and ("color" in self.paused.get(light,())
                                     or not self._small_color_change(light,owner,old.attributes,new.attributes))):
                            changed.add("color")
                        else:
                            changed.discard("color")
                    if profile:
                        if not profile["adapt_brightness"]:
                            changed.discard("brightness")
                        if not profile["adapt_color"]:
                            changed.discard("color")
                    if profile and profile["take_over_control_mode"]=="pause_changed":
                        if changed:
                            self.take_control(light,changed)
                            current_owner = self.runtime.owner.owners.get(light)
                            if current_owner is owner:
                                self.record_manual_state(light,owner,changed,new.attributes)
                            await self.persist()
                        return
                if changed:
                    self.take_control(light,changed)
                    await self.persist()
