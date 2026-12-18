"""Pure effect samples; one algorithm is reused by room and per-light effects."""

import colorsys
import math
import random

from ..engine.colour import hs_rgb, rgb_hs

NAMES = {
    "candle","fireplace","sparkle","prism","colour-loop","random","opal","underwater",
    "cosmos","thunderstorm","breathe","party-pulse","glisten","enchant","sunbeam",
}


def sample(effect, seconds, *, phase=0, rng=None, base_colour=None, speed=3, brightness=100):
    if effect not in NAMES:
        raise ValueError(f"Unknown effect: {effect}")
    rng = rng or random
    scale = 2 ** ((speed-3)/2)
    t = seconds*scale+phase
    base = base_colour or (255,170,90)
    hue,saturation = rgb_hs(base)
    wave = (math.sin(t)+1)/2
    result = {"rgb":base, "brightness":brightness, "transition":.5}
    interval = .5
    if effect == "candle":
        result = {"kelvin":rng.uniform(1900,2300),"brightness":brightness*rng.uniform(.35,.75)}
        interval = rng.uniform(.3,1.2)/scale
        if base_colour:
            result.pop("kelvin")
            result["rgb"] = base
    elif effect == "fireplace":
        result = {"rgb":(255,rng.randint(35,120),rng.randint(0,20)),
                  "brightness":brightness*(rng.uniform(.1,.3) if rng.random()<.08 else rng.uniform(.3,.9))}
        interval = rng.uniform(.2,.9)/scale
        if base_colour:
            result["rgb"] = hs_rgb((hue+rng.uniform(-8,8))%360,saturation)
    elif effect == "sparkle":
        flash = rng.random() < .08
        result.update(rgb=(255,245,230) if flash else base,brightness=brightness*(1 if flash else .18))
    elif effect in ("prism","colour-loop"):
        result.update(rgb=hs_rgb((t*12+(hue if base_colour else 0))%360,85 if effect=="prism" else 100),transition=1/scale)
        interval = 1/scale
    elif effect == "random":
        # Stable for an entire drift interval; no re-randomisation on each sample.
        local = random.Random(f"{phase}-{int(t/20)}")
        result.update(rgb=hs_rgb((hue+local.uniform(-45,45))%360 if base_colour else local.uniform(0,360),local.uniform(65,100)),transition=12/scale)
        interval = 12/scale
    elif effect == "opal":
        result.update(rgb=hs_rgb((t*2+(hue if base_colour else 0))%360,25+10*wave),transition=5/scale)
        interval = 5/scale
    elif effect == "underwater":
        result.update(rgb=hs_rgb(((hue-12.5) if base_colour else 175)+25*wave,75),brightness=brightness*(.45+.4*wave),transition=1/scale)
        interval = 1/scale
    elif effect == "cosmos":
        star = rng.random()<.025
        result.update(rgb=(210,210,255) if star else hs_rgb(((hue-12.5) if base_colour else 255)+25*wave,85),
                      brightness=brightness*(.85 if star else .15+.15*wave))
    elif effect == "thunderstorm":
        cycle = t % 18
        flash = cycle<.2 or .45<cycle<.65
        result.update(rgb=(195,215,255) if flash else base if base_colour else (30,60,130),
                      brightness=brightness*(.85 if flash else .08),transition=0)
        interval = .25/scale
    elif effect == "breathe":
        result.update(brightness=brightness*(.1+.9*(math.sin(t/4)+1)/2),transition=1/scale)
        interval = 1/scale
    elif effect == "party-pulse":
        result.update(rgb=hs_rgb((int(t)*47+(hue if base_colour else 0))%360,85),brightness=brightness*(.25+.75*wave),transition=.15)
        interval = .3/scale
    elif effect == "glisten":
        factor = rng.uniform(1,1.25) if rng.random()<.2 else 1
        result.update(brightness=min(100,brightness*factor),transition=1/scale)
        interval = 1/scale
    elif effect == "enchant":
        hue,saturation = rgb_hs(base)
        result.update(rgb=hs_rgb(hue,max(5,min(100,saturation*(.65+.35*wave)))),
                      brightness=brightness*(.65+.35*wave),transition=2/scale)
        interval = 2/scale
    elif effect == "sunbeam":
        result.update(transition=3)
        interval = 2/scale
    result["brightness"] = max(0,min(100,result["brightness"]))
    result.setdefault("transition",interval)
    return result,max(.1,interval)
