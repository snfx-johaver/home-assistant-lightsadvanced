"""Palette distribution and spatial ranking, with safe dynamic neighbours."""

import math
import random

from .colour import hex_rgb, hue_angle, rgb_lab, rgb_xy


def distribute(lights, palette, *, rng=None, positions=None, spread=None):
    if not palette:
        raise ValueError("Palette is empty")
    if not lights:
        return {}
    rng = rng or random
    colours = (palette * math.ceil(len(lights)/len(palette)))[:len(lights)]
    if positions and spread:
        angle = math.radians(spread.get("angle", 0))
        def projection(light):
            position = positions.get(light, {"x":.5,"y":.5,"h":.5})
            return position.get("h", .5) if spread["mode"] == "height" else (
                position.get("x", .5)*math.cos(angle)+position.get("y", .5)*math.sin(angle)
            )
        ordered = sorted(lights, key=projection)
        colours.sort(key=lambda colour:rgb_lab(hex_rgb(colour))[0])
        return dict(zip(ordered, colours, strict=True))
    rng.shuffle(colours)
    return dict(zip(lights, colours, strict=True))


def smart_next(current, palette, *, rng=None, neighbours=False):
    rng = rng or random
    pool = palette
    if neighbours and current in palette:
        index = palette.index(current)
        pool = palette[max(0,index-1):index+2]
    choices = [
        colour for colour in pool
        if 2 <= hue_angle(rgb_xy(hex_rgb(current)), rgb_xy(hex_rgb(colour))) <= 150
    ]
    # Holding is safer than an unsafe cross-white fade if no candidate qualifies.
    return rng.choice(choices) if choices else current
