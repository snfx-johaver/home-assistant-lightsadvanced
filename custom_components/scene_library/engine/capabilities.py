"""Translate an intent into the subset supported by one physical light."""

from .colour import hs_rgb, kelvin_rgb, nearest_kelvin, rgb_hs, rgb_xy

COLOUR_MODES = {"hs", "xy", "rgb", "rgbw", "rgbww"}


def classify(attributes):
    modes = set(attributes.get("supported_color_modes", []))
    if modes & COLOUR_MODES:
        return "colour"
    if "color_temp" in modes:
        return "ambiance"
    if modes & {"brightness", "white"}:
        return "white"
    return "onoff"


def command(attributes, *, rgb=None, kelvin=None, brightness=100, transition=0,
            rgb_only=False, effect=None, xy_for_kelvin=False):
    capability = classify(attributes)
    if brightness <= 0:
        return "turn_off", {}
    data = {}
    if capability != "onoff":
        data["brightness_pct"] = min(100, max(1, brightness))
    if attributes.get("supported_features", 0) & 32:
        data["transition"] = max(0, transition)
    if kelvin is not None and xy_for_kelvin and capability=="colour":
        data["xy_color"] = list(rgb_xy(kelvin_rgb(kelvin)))
    elif capability == "ambiance" or (
        kelvin is not None and "color_temp" in attributes.get("supported_color_modes", []) and not rgb_only
    ):
        minimum = attributes.get("min_color_temp_kelvin", 2000)
        maximum = attributes.get("max_color_temp_kelvin", 6500)
        data["color_temp_kelvin"] = round(min(maximum, max(minimum, kelvin if kelvin is not None else nearest_kelvin(rgb))))
    elif capability == "colour":
        rgb = rgb or kelvin_rgb(kelvin or 3000)
        modes = set(attributes.get("supported_color_modes", []))
        if rgb_only or "rgb" in modes:
            data["rgb_color"] = list(rgb)
        elif "xy" in modes:
            data["xy_color"] = list(rgb_xy(rgb))
        elif "hs" in modes:
            data["hs_color"] = list(rgb_hs(rgb))
        elif "rgbw" in modes:
            data["rgbw_color"] = [*rgb, 0]
        else:
            data["rgbww_color"] = [*rgb, 0, 0]
    if effect is not None:
        if effect not in attributes.get("effect_list", []):
            raise ValueError("Light does not support requested native effect")
        for key in ("rgb_color", "rgbw_color", "rgbww_color", "xy_color", "hs_color", "color_temp_kelvin"):
            data.pop(key, None)
        data["effect"] = effect
    return "turn_on", data
