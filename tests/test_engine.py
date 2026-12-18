import asyncio
import random

import pytest

from custom_components.scene_library.engine.capabilities import classify, command
from custom_components.scene_library.engine.colour import hex_rgb, rgb_xy, xy_rgb, lab_distance, hue_angle
from custom_components.scene_library.engine.distribute import distribute, smart_next
from custom_components.scene_library.engine.owner import Ownership
from custom_components.scene_library.engine.limiter import CommandLimiter


def test_colour_maths_and_invalid_hex():
    assert rgb_xy((255,0,0)) == pytest.approx((.64,.33),abs=.001)
    assert xy_rgb(rgb_xy((255,0,0))) == pytest.approx((255,0,0),abs=1)
    assert lab_distance((0,0,0),(255,255,255)) == pytest.approx(100,abs=.01)
    with pytest.raises(ValueError):
        hex_rgb("red")


def test_capability_mapping_and_kelvin_clamp():
    assert command({"supported_color_modes":["onoff"]},brightness=50) == ("turn_on",{})
    service,data = command({"supported_color_modes":["color_temp"],
                            "min_color_temp_kelvin":2700,"max_color_temp_kelvin":5000},
                           kelvin=6500,brightness=75)
    assert data == {"color_temp_kelvin":5000,"brightness_pct":75}
    assert command({"supported_color_modes":["brightness"]},rgb=(255,0,0))[1] == {"brightness_pct":100}
    assert "rgb_color" in command({"supported_color_modes":["xy"]},rgb=(255,0,0),rgb_only=True)[1]
    assert classify({"supported_color_modes":["rgbww"]}) == "colour"


def test_every_colour_is_used_and_shuffle_avoids_white_crossings():
    palette = ["#ff0000","#ff9900","#00aaee","#6633cc"]
    assigned = distribute([f"light.{i}" for i in range(13)],palette,rng=random.Random(3))
    assert set(assigned.values()) == set(palette)
    for current in palette:
        next_colour = smart_next(current,palette,rng=random.Random(1))
        assert next_colour == current or 2 <= hue_angle(rgb_xy(hex_rgb(current)),rgb_xy(hex_rgb(next_colour))) <= 150


async def test_rate_coalescing_and_refusal_after_ownership_changes():
    now = [0.]
    calls = []
    async def sleep(seconds):
        now[0] += seconds
        await asyncio.sleep(0)
    async def send(light,token,service,data):
        calls.append((now[0],light,data))
    owner = Ownership()
    token = owner.claim(["light.a","light.b"],"scene")
    limiter = CommandLimiter(send,owner,rate=2,clock=lambda:now[0],sleep=sleep)
    first = asyncio.create_task(limiter.submit("light.a",token,"turn_on",{"brightness":1}))
    second = asyncio.create_task(limiter.submit("light.a",token,"turn_on",{"brightness":2}))
    third = asyncio.create_task(limiter.submit("light.b",token,"turn_on",{"brightness":3}))
    assert await asyncio.gather(first,second,third) == [False,True,True]
    assert calls[1][0]-calls[0][0] >= .5
    owner.claim(["light.a"],"manual")
    assert not await limiter.submit("light.a",token,"turn_on",{})
    await limiter.close()


async def test_queued_command_rechecks_ownership_and_service_errors_propagate():
    gate = asyncio.Event()
    async def sleep(_):
        await gate.wait()
    async def send(*args):
        raise RuntimeError("light offline")
    owner = Ownership()
    token = owner.claim(["light.a"],"scene")
    limiter = CommandLimiter(send,owner,sleep=sleep)
    task = asyncio.create_task(limiter.submit("light.a",token,"turn_on",{}))
    await asyncio.sleep(0)
    owner.claim(["light.a"],"manual")
    gate.set()
    assert not await task
    fresh = owner.claim(["light.a"],"scene")
    with pytest.raises(RuntimeError,match="light offline"):
        await limiter.submit("light.a",fresh,"turn_on",{})
    await limiter.close()


async def test_limiter_refuses_group_at_submission_and_if_membership_changes_while_queued():
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.runtime import Runtime

    states = {"light.a":SimpleNamespace(attributes={}),
              "light.group":SimpleNamespace(attributes={"entity_id":[]})}
    runtime = SimpleNamespace(hass=SimpleNamespace(states=SimpleNamespace(get=states.get)))
    gate = asyncio.Event()
    async def sleep(_):
        await gate.wait()
    send = AsyncMock()
    owner = Ownership()
    token = owner.claim(["light.a","light.group"],"scene")
    limiter = CommandLimiter(send,owner,sleep=sleep,
                             can_send=lambda light:Runtime._individual_light(runtime,light))
    assert not await limiter.submit("light.group",token,"turn_on",{})
    task = asyncio.create_task(limiter.submit("light.a",token,"turn_on",{}))
    await asyncio.sleep(0)
    states["light.a"].attributes["entity_id"] = ["light.group"]
    gate.set()
    assert not await task
    send.assert_not_awaited()
    await limiter.close()
