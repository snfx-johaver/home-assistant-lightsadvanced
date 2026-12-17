"""Dependency-free sRGB, CIE xy, Lab and blackbody conversions."""

import colorsys
import math


def hex_rgb(value):
    if not isinstance(value, str) or len(value) != 7 or value[0] != "#":
        raise ValueError("Expected #RRGGBB colour")
    try:
        return tuple(int(value[index:index+2], 16) for index in (1, 3, 5))
    except ValueError as err:
        raise ValueError("Expected #RRGGBB colour") from err


def rgb_xy(rgb):
    linear = [
        channel / 255 / 12.92 if channel / 255 <= .04045 else ((channel / 255 + .055) / 1.055) ** 2.4
        for channel in rgb
    ]
    r, g, b = linear
    x, y, z = .4124564*r+.3575761*g+.1804375*b, .2126729*r+.7151522*g+.072175*b, .0193339*r+.119192*g+.9503041*b
    total = x+y+z
    return (x/total, y/total) if total else (.3127, .3290)


def xy_rgb(xy, brightness=1):
    x, y = xy
    if y <= 0 or x < 0 or x + y > 1:
        raise ValueError("Invalid xy colour")
    X, Y, Z = brightness*x/y, brightness, brightness*(1-x-y)/y
    linear = [3.2404542*X-1.5371385*Y-.4985314*Z,
              -.969266*X+1.8760108*Y+.041556*Z,
              .0556434*X-.2040259*Y+1.0572252*Z]
    linear = [max(0, value) for value in linear]
    scale = max(1, *linear)
    gamma = [12.92*(v/scale) if v/scale <= .0031308 else 1.055*(v/scale)**(1/2.4)-.055 for v in linear]
    return tuple(round(min(1, max(0, value))*255) for value in gamma)


def rgb_hs(rgb):
    hue, saturation, _ = colorsys.rgb_to_hsv(*(value/255 for value in rgb))
    return hue*360, saturation*100


def hs_rgb(hue, saturation):
    return tuple(round(channel*255) for channel in colorsys.hsv_to_rgb(hue/360, saturation/100, 1))


def kelvin_rgb(kelvin):
    temperature = min(40000, max(1000, kelvin))/100
    red = 255 if temperature <= 66 else 329.698727446*(temperature-60)**-.1332047592
    green = 99.4708025861*math.log(temperature)-161.1195681661 if temperature <= 66 else 288.1221695283*(temperature-60)**-.0755148492
    blue = 255 if temperature >= 66 else 0 if temperature <= 19 else 138.5177312231*math.log(temperature-10)-305.0447927307
    return tuple(round(min(255, max(0, value))) for value in (red, green, blue))


def rgb_lab(rgb):
    linear = [v/255/12.92 if v/255 <= .04045 else ((v/255+.055)/1.055)**2.4 for v in rgb]
    r, g, b = linear
    xyz = ((.4124564*r+.3575761*g+.1804375*b)/.95047,
           .2126729*r+.7151522*g+.072175*b,
           (.0193339*r+.119192*g+.9503041*b)/1.08883)
    f = [v**(1/3) if v > (6/29)**3 else v/(3*(6/29)**2)+4/29 for v in xyz]
    return 116*f[1]-16, 500*(f[0]-f[1]), 200*(f[1]-f[2])


def lab_distance(first, second):
    return math.dist(rgb_lab(first), rgb_lab(second))


def nearest_kelvin(rgb, minimum=2000, maximum=6500):
    return min(range(minimum, maximum+1, 50), key=lambda kelvin:lab_distance(rgb, kelvin_rgb(kelvin)))


def hue_angle(first_xy, second_xy):
    first = math.atan2(first_xy[1]-.329, first_xy[0]-.3127)
    second = math.atan2(second_xy[1]-.329, second_xy[0]-.3127)
    return abs((math.degrees(first-second)+180) % 360-180)
