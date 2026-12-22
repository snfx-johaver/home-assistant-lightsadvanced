"""Strict, shared profile option validation."""

import re

import voluptuous as vol

from ..errors import ValidationError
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


def validate_profile(profile, *, localize=False):
    """Validate profiles, adding field-specific translation metadata for WebSocket callers."""
    factory = defaults()

    def invalid(message, key, **placeholders):
        if localize:
            return ValidationError(message, f"daylight_profile_{key}", placeholders=placeholders or None)
        return vol.Invalid(message)

    try:
        validated = profile_schema()(profile)
    except vol.MultipleInvalid as err:
        path = err.path
        if localize and len(path) == 1 and isinstance(path[0], str):
            field = path[0]
            if field in factory or field in ("target", "anchors_confirmed"):
                raise invalid(str(err), "field", field=field) from err
            raise invalid("Unknown Daylight setting", "unknown_field") from err
        raise
    merged = factory|validated
    merged["wake_up"] = factory["wake_up"]|merged["wake_up"]
    merged["wind_down"] = factory["wind_down"]|merged["wind_down"]
    wake_up = merged["wake_up"]
    if set(wake_up)-{"source","duration"}:
        raise invalid("Unknown wake_up setting", "wake_up_setting")
    if wake_up.get("source")!="sun":
        raise invalid("Unsupported wake_up source", "wake_up_source")
    if (not isinstance(wake_up.get("duration"),(int,float)) or isinstance(wake_up["duration"],bool)
            or not 1<=wake_up["duration"]<=240):
        raise invalid("Invalid wake_up duration", "wake_up_duration")
    wind_down = merged["wind_down"]
    if set(wind_down)-{"duration","lights_off"}:
        raise invalid("Unknown wind_down setting", "wind_down_setting")
    if (not isinstance(wind_down.get("duration"),(int,float)) or isinstance(wind_down["duration"],bool)
            or not 1<=wind_down["duration"]<=240 or not isinstance(wind_down.get("lights_off"),bool)):
        raise invalid("Invalid wind_down settings", "wind_down_values")
    for minimum,maximum in (("min_brightness","max_brightness"),("min_color_temp","max_color_temp"),
                            ("low_lux","high_lux")):
        if merged[minimum]>merged[maximum] or (minimum=="low_lux" and merged[minimum]==merged[maximum]):
            message = f"{minimum} must be below {maximum}"
            if minimum == "low_lux":
                raise invalid(message, "lux_range")
            raise invalid(message, "minimum_maximum", minimum=minimum, maximum=maximum)
    if not 1<=merged["interval"]<=86400:
        raise invalid("Invalid interval or intensity", "interval")
    if not 0<=merged["intensity"]<=100:
        raise invalid("Invalid interval or intensity", "brightness", field="intensity")
    for key in ("min_brightness","max_brightness","sleep_brightness","daylight_max_brightness"):
        if not 0<=merged[key]<=100:
            raise invalid(f"Invalid {key}", "brightness", field=key)
    for key in ("min_color_temp","max_color_temp","sleep_color_temp"):
        if not 1000<=merged[key]<=10000:
            raise invalid(f"Invalid {key}", "temperature", field=key)
    for key in ("sunrise_time","min_sunrise_time","max_sunrise_time",
                "sunset_time","min_sunset_time","max_sunset_time"):
        if merged[key] is not None and not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?",merged[key]):
            raise invalid(f"Invalid {key}", "time", field=key)
    colour = merged["sleep_rgb_color"]
    if len(colour)!=3 or any(not isinstance(value,int) or isinstance(value,bool) or not 0<=value<=255 for value in colour):
        raise invalid("Invalid sleep_rgb_color", "sleep_rgb")
    for slot in merged["timeslots"]:
        if not isinstance(slot,dict) or not {"kelvin","brightness"}.issubset(slot):
            raise invalid("Invalid timeslot", "timeslot_shape")
        if localize and any(
            not isinstance(slot[key], (int, float)) or isinstance(slot[key], bool)
            for key in ("kelvin", "brightness")
        ):
            raise invalid("Invalid timeslot range", "timeslot_range")
        if not 1000<=slot["kelvin"]<=10000 or not 0<=slot["brightness"]<=100:
            raise invalid("Invalid timeslot range", "timeslot_range")
        if not (slot.get("anchor")=="sunset" or isinstance(slot.get("time"),str)):
            raise invalid("Timeslot needs a time or sunset anchor", "timeslot_anchor")
        if "time" in slot and (
            (localize and not isinstance(slot["time"], str))
            or not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d",slot["time"])
        ):
            raise invalid("Invalid timeslot time", "timeslot_time")
    return merged
