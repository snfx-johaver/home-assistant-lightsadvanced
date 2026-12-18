"""Strict, shared profile option validation."""

import voluptuous as vol

from .curves import defaults


def profile_schema():
    result = {}
    enumerations = {
        "brightness_mode":("default","linear","tanh"),"color_temp_mode":("default","linear","tanh"),
        "curve_source":("sun","timeslots"),"intensity_floor":("sleep","minimum"),
        "sleep_rgb_or_color_temp":("rgb_color","color_temp"),
        "take_over_control_mode":("pause_all","pause_changed"),
        "return_after_scene":("never","next_turn_on"),
    }
    for key,value in defaults().items():
        if key in enumerations:
            validator = vol.In(enumerations[key])
        elif isinstance(value,bool):
            validator = bool
        elif isinstance(value,(int,float)):
            validator = vol.All(vol.Coerce(float),vol.Range(min=-86400 if key.endswith("offset") else 0,max=86400))
        elif isinstance(value,str):
            validator = str
        elif isinstance(value,list):
            validator = list
        elif isinstance(value,dict):
            validator = dict
        else:
            validator = vol.Any(None,str)
        result[vol.Optional(key)] = validator
    result.update({vol.Optional("target"):dict,vol.Optional("anchors_confirmed"):bool})
    return vol.Schema(result)


def validate_profile(profile):
    validated = profile_schema()(profile)
    merged = defaults()|validated
    merged["wake_up"] = defaults()["wake_up"]|merged["wake_up"]
    merged["wind_down"] = defaults()["wind_down"]|merged["wind_down"]
    wake_up = merged["wake_up"]
    if set(wake_up)-{"source","duration"}:
        raise vol.Invalid("Unknown wake_up setting")
    if wake_up.get("source")!="sun":
        raise vol.Invalid("Unsupported wake_up source")
    if (not isinstance(wake_up.get("duration"),(int,float)) or isinstance(wake_up["duration"],bool)
            or not 1<=wake_up["duration"]<=240):
        raise vol.Invalid("Invalid wake_up duration")
    wind_down = merged["wind_down"]
    if set(wind_down)-{"duration","lights_off"}:
        raise vol.Invalid("Unknown wind_down setting")
    if (not isinstance(wind_down.get("duration"),(int,float)) or isinstance(wind_down["duration"],bool)
            or not 1<=wind_down["duration"]<=240 or not isinstance(wind_down.get("lights_off"),bool)):
        raise vol.Invalid("Invalid wind_down settings")
    for minimum,maximum in (("min_brightness","max_brightness"),("min_color_temp","max_color_temp"),
                            ("low_lux","high_lux")):
        if merged[minimum]>merged[maximum] or (minimum=="low_lux" and merged[minimum]==merged[maximum]):
            raise vol.Invalid(f"{minimum} must be below {maximum}")
    if not 1<=merged["interval"]<=86400 or not 0<=merged["intensity"]<=100:
        raise vol.Invalid("Invalid interval or intensity")
    for key in ("min_brightness","max_brightness","sleep_brightness","daylight_max_brightness"):
        if not 0<=merged[key]<=100:
            raise vol.Invalid(f"Invalid {key}")
    for key in ("min_color_temp","max_color_temp","sleep_color_temp"):
        if not 1000<=merged[key]<=10000:
            raise vol.Invalid(f"Invalid {key}")
    import re
    for key in ("sunrise_time","min_sunrise_time","max_sunrise_time",
                "sunset_time","min_sunset_time","max_sunset_time"):
        if merged[key] is not None and not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?",merged[key]):
            raise vol.Invalid(f"Invalid {key}")
    colour = merged["sleep_rgb_color"]
    if len(colour)!=3 or any(not isinstance(value,int) or isinstance(value,bool) or not 0<=value<=255 for value in colour):
        raise vol.Invalid("Invalid sleep_rgb_color")
    for slot in merged["timeslots"]:
        if not isinstance(slot,dict) or not {"kelvin","brightness"}.issubset(slot):
            raise vol.Invalid("Invalid timeslot")
        if not 1000<=slot["kelvin"]<=10000 or not 0<=slot["brightness"]<=100:
            raise vol.Invalid("Invalid timeslot range")
        if not (slot.get("anchor")=="sunset" or isinstance(slot.get("time"),str)):
            raise vol.Invalid("Timeslot needs a time or sunset anchor")
        if "time" in slot and not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d",slot["time"]):
            raise vol.Invalid("Invalid timeslot time")
    return merged
