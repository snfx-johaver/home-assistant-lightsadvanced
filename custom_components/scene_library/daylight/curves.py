"""Sun-event curves and anchored timeslots.

The option names and parabolic/default and tanh curve model follow Adaptive
Lighting (Apache-2.0); see NOTICE. Sun calculations use HA's existing Astral.
"""

from bisect import bisect_right
from copy import deepcopy
from datetime import datetime, time, timedelta, timezone
import math
from zoneinfo import ZoneInfo

from ..engine.colour import kelvin_rgb, rgb_hs, rgb_xy

DEFAULTS = {
    "expand_light_groups":True, "min_brightness":1, "max_brightness":100,
    "min_color_temp":2000, "max_color_temp":5500, "prefer_rgb_color":False,
    "use_xy_for_color_temp":False, "brightness_mode":"default",
    "brightness_mode_time_dark":900, "brightness_mode_time_light":3600,
    "color_temp_mode":"default","color_temp_mode_time_dark":900,"color_temp_mode_time_light":3600,
    "curve_source":"sun","timeslots":[
        {"time":"07:00","kelvin":5000,"brightness":100},
        {"time":"09:00","kelvin":4300,"brightness":100},
        {"anchor":"sunset","offset":-3600,"kelvin":2900,"brightness":80},
        {"anchor":"sunset","offset":0,"kelvin":2400,"brightness":55},
        {"time":"23:00","kelvin":2000,"brightness":5},
    ], "auto_adjust_sunset":True,
    "sunrise_time":None,"min_sunrise_time":None,"max_sunrise_time":None,"sunrise_offset":0,
    "sunset_time":None,"min_sunset_time":None,"max_sunset_time":None,"sunset_offset":0,
    "sleep_brightness":1,"sleep_rgb_or_color_temp":"color_temp","sleep_color_temp":1000,
    "sleep_rgb_color":[255,56,0],"sleep_transition":1,"transition_until_sleep":False,
    "intensity_floor":"sleep","interval":90,"transition":45,"initial_transition":1,
    "adapt_delay":0,"only_once":False,"take_over_control":True,
    "take_over_control_mode":"pause_all","detect_non_ha_changes":False,
    "detect_color_mode_changes":True,"autoreset_control_seconds":0,
    "adapt_only_on_bare_turn_on":False,"manual_control_on_external_turn_on":False,
    "reset_manual_control_on_sleep_mode_change":True,"intercept":True,"multi_light_intercept":True,
    "separate_turn_on_commands":False,"send_split_delay":0,"skip_redundant_commands":False,
    "include_config_in_attributes":False,"lux_sensor":None,"low_lux":50,"high_lux":500,
    "daylight_max_brightness":20,"weather_entity":None,"cloudy_boost":10,
    "brightness_offset":0,"kelvin_offset":0,"schedule_entity":None,"turn_off_at_minimum":False,
    "intensity":100,"enabled":False,"sleep":False,"adapt_brightness":True,"adapt_color":True,
    "transition_min":30,"return_after_scene":"next_turn_on",
    "wake_up":{"source":"sun","duration":30},"wind_down":{"duration":30,"lights_off":True},
}


def defaults():
    return deepcopy(DEFAULTS)


def sun_events(day, latitude, longitude, zone, profile):
    from astral import Observer
    import astral.sun

    tz = ZoneInfo(zone)
    observer = Observer(latitude,longitude)
    noon = astral.sun.noon(observer,day)
    midnight = astral.sun.midnight(observer,day)

    def horizon_time(event,event_day):
        def fixed_time(value):
            return datetime.combine(event_day,time.fromisoformat(value),tzinfo=tz).astimezone(timezone.utc)

        offset = timedelta(seconds=profile.get(f"{event}_offset",0))
        fixed = profile.get(f"{event}_time")
        if fixed:
            value = fixed_time(fixed)+offset
        else:
            try:
                value = getattr(astral.sun,event)(observer,event_day,tzinfo=tz).astimezone(timezone.utc)+offset
            except ValueError:
                event_noon = astral.sun.noon(observer,event_day)
                event_midnight = astral.sun.midnight(observer,event_day)
                next_midnight = astral.sun.midnight(observer,event_day+timedelta(days=1))
                is_sunrise = event=="sunrise"
                polar_day = astral.sun.elevation(observer,event_noon)+astral.sun.elevation(observer,event_midnight)>0
                half_hour = timedelta(minutes=30)
                if polar_day:
                    synthetic = event_midnight+half_hour if is_sunrise else next_midnight-half_hour
                else:
                    synthetic = event_noon-half_hour if is_sunrise else event_noon+half_hour
                lower,upper = (event_midnight,event_noon) if is_sunrise else (event_noon,next_midnight)
                # Keep the synthetic horizon strictly between the solar extrema.
                epsilon = timedelta(seconds=1)
                value = min(max(synthetic+offset,lower+epsilon),upper-epsilon)
        for bound,operator in (("min",max),("max",min)):
            if configured := profile.get(f"{bound}_{event}_time"):
                value = operator(value,fixed_time(configured))
        return value

    sunrise,sunset = (horizon_time(event,day) for event in ("sunrise","sunset"))
    if any(profile.get(key) for key in ("sunrise_time","sunset_time","min_sunrise_time",
                                       "max_sunrise_time","min_sunset_time","max_sunset_time")):
        next_day = day+timedelta(days=1)
        if sunrise < sunset:
            noon = sunrise+(sunset-sunrise)/2
            # A fixed sunset can be paired with a moving sunrise or span a DST transition.
            next_sunrise = horizon_time("sunrise",next_day)
            if next_sunrise <= sunset:
                raise ValueError("Sunset must precede the next sunrise")
            midnight = sunset+(next_sunrise-sunset)/2
        elif sunset < sunrise and profile.get("sunrise_time") and profile.get("sunset_time"):
            # The sunset ends the previous day's light period. Keep it on its own date.
            next_sunset = horizon_time("sunset",next_day)
            if next_sunset <= sunrise:
                raise ValueError("Sunrise must precede the next sunset")
            midnight = sunset+(sunrise-sunset)/2
            noon = sunrise+(next_sunset-sunrise)/2
        else:
            raise ValueError("Solar events overlap or are out of order")
    return {name:value.astimezone(tz) for name,value in (
        ("sunrise",sunrise),("sunset",sunset),("noon",noon),("midnight",midnight),
    )}


def sun_position(now, events):
    ordered = sorted((value.timestamp(),name) for daily in events for name,value in daily.items()
                     if name!="slot_sunset")
    timestamps = [item[0] for item in ordered]
    index = bisect_right(timestamps,now.timestamp())
    if index==0 or index==len(ordered):
        raise ValueError("Sun events must bracket sample time")
    previous,next_ = ordered[index-1],ordered[index]
    prev_ts,next_ts = previous[0],next_[0]
    h,x = (prev_ts,next_ts) if next_[1] in ("sunset","sunrise") else (next_ts,prev_ts)
    sign = 1 if next_[1] in ("sunset","noon") else -1
    return max(-1,min(1,sign*(1-((now.timestamp()-h)/(h-x))**2)))


def ramp(now, events, mode, dark, light, minimum, maximum):
    horizon = [(value,name) for daily in events for name,value in daily.items() if name in ("sunrise","sunset")]
    instant,event = min(horizon,key=lambda item:abs(now.timestamp()-item[0].timestamp()))
    x = now.timestamp()-instant.timestamp()
    x1,x2 = (-dark,light) if event=="sunrise" else (-light,dark)
    factor = (1 if x>=0 else 0) if x2<=x1 else (x-x1)/(x2-x1)
    if mode=="tanh" and x2>x1:
        factor = (math.tanh(2*math.atanh(.9)*(factor-.5))+1)/2
    factor = min(1,max(0,factor))
    if event=="sunset":
        factor = 1-factor
    return minimum+(maximum-minimum)*factor


def timeslot(now, slots, events, transition_min=30, anchors=True):
    points = []
    for daily in events:
        sunset = daily.get("sunset")
        day = sunset.astimezone(now.tzinfo).date() if sunset else daily["date"]
        for slot in slots:
            if slot.get("anchor")=="sunset":
                if not anchors or sunset is None:
                    continue
                anchor = daily.get("slot_sunset",sunset)
                instant = datetime.fromtimestamp(anchor.timestamp()+slot.get("offset",0),now.tzinfo)
            else:
                instant = datetime.combine(day,time.fromisoformat(slot["time"]),tzinfo=now.tzinfo)
            points.append((instant.timestamp(),slot))
    points.sort(key=lambda item:item[0])
    index = bisect_right([point[0] for point in points],now.timestamp())-1
    if index<1:
        raise ValueError("Timeslots must bracket sample time")
    start,slot = points[index]
    previous = points[index-1][1]
    progress = min(1,max(0,(now.timestamp()-start)/max(1,transition_min*60)))
    return {key:previous[key]+(slot[key]-previous[key])*progress for key in ("kelvin","brightness")}


def evaluate(now, profile, events):
    p = defaults() | profile
    position = sun_position(now,events) if all("sunset" in daily for daily in events) else None
    if p["sleep"]:
        brightness,kelvin = p["sleep_brightness"],p["sleep_color_temp"]
    elif p["curve_source"]=="timeslots":
        slot = timeslot(now,p["timeslots"],events,p["transition_min"],p.get("anchors_confirmed",False))
        brightness,kelvin = slot["brightness"],slot["kelvin"]
    else:
        if position is None:
            raise ValueError("Home location is required for sun-based daylight curves")
        brightness = p["max_brightness"] if position>0 else p["min_brightness"]+(p["max_brightness"]-p["min_brightness"])*(1+position)
        kelvin = p["min_color_temp"]+(p["max_color_temp"]-p["min_color_temp"])*max(0,position)
        if p["transition_until_sleep"] and position<0:
            kelvin = p["sleep_color_temp"]+(p["min_color_temp"]-p["sleep_color_temp"])*(1+position)
        for prefix in ("brightness","color_temp"):
            if p[f"{prefix}_mode"]!="default":
                value = ramp(now,events,p[f"{prefix}_mode"],p[f"{prefix}_mode_time_dark"],
                             p[f"{prefix}_mode_time_light"],p[f"min_{prefix}"],p[f"max_{prefix}"])
                if prefix=="brightness":
                    brightness = value
                else:
                    kelvin = value
        kelvin = 5*round(kelvin/5)
    if not p["sleep"]:
        use_sleep = p["intensity_floor"]=="sleep" or p["transition_until_sleep"]
        floor_b = p["sleep_brightness"] if use_sleep else p["min_brightness"]
        floor_k = p["sleep_color_temp"] if use_sleep else p["min_color_temp"]
        factor = p["intensity"]/100
        brightness = floor_b+(brightness-floor_b)*factor
        kelvin = floor_k+(kelvin-floor_k)*factor
    brightness = max(0,min(100,brightness+p["brightness_offset"]))
    kelvin = round(max(1000,min(10000,kelvin+p["kelvin_offset"])))
    rgb = p["sleep_rgb_color"] if p["sleep"] and p["sleep_rgb_or_color_temp"]=="rgb_color" else kelvin_rgb(kelvin)
    return {"brightness_pct":brightness,"color_temp_kelvin":kelvin,"color_temp_mired":math.floor(1e6/kelvin),
            "rgb_color":list(rgb),"hs_color":list(rgb_hs(rgb)),"xy_color":list(rgb_xy(rgb)),
            "sun_position":position}
