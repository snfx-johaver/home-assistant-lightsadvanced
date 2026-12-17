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
    profile_schema()(profile)
    merged = defaults()|profile
    for minimum,maximum in (("min_brightness","max_brightness"),("min_color_temp","max_color_temp"),
                            ("low_lux","high_lux")):
        if merged[minimum]>merged[maximum] or (minimum=="low_lux" and merged[minimum]==merged[maximum]):
            raise vol.Invalid(f"{minimum} must be below {maximum}")
    if not 1<=merged["interval"]<=86400 or not 0<=merged["intensity"]<=100:
        raise vol.Invalid("Invalid interval or intensity")
    for key in ("min_brightness","max_brightness","sleep_brightness","daylight_max_brightness"):
        if not 0<=merged[key]<=100:
            raise vol.Invalid(f"Invalid {key}")
    for slot in merged["timeslots"]:
        if not isinstance(slot,dict) or not {"kelvin","brightness"}.issubset(slot):
            raise vol.Invalid("Invalid timeslot")
        if not 1000<=slot["kelvin"]<=10000 or not 0<=slot["brightness"]<=100:
            raise vol.Invalid("Invalid timeslot range")
        if not (slot.get("anchor")=="sunset" or isinstance(slot.get("time"),str)):
            raise vol.Invalid("Timeslot needs a time or sunset anchor")
    return merged
