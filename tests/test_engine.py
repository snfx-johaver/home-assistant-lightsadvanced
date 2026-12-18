import asyncio
import random
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest

from custom_components.scene_library.engine.capabilities import classify, command
from custom_components.scene_library.engine.colour import hex_rgb, rgb_xy, xy_rgb, lab_distance, hue_angle
from custom_components.scene_library.engine.distribute import distribute, smart_next
from custom_components.scene_library.engine.owner import Ownership
from custom_components.scene_library.engine.limiter import CommandLimiter
from custom_components.scene_library.engine.activate import Activator
from custom_components.scene_library.runners.base import RunnerManager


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


async def test_custom_scene_respects_explicit_and_keep_brightness_overrides():
    state=SimpleNamespace(state="on",attributes={"supported_color_modes":["brightness"],"brightness":128})
    runtime=SimpleNamespace(
        runners=SimpleNamespace(stop=AsyncMock(),start_custom=Mock()),
        targets=SimpleNamespace(resolve=lambda target:["light.a"]),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda light:state,is_state=lambda light,status:status=="on")),
        owner=SimpleNamespace(claim=Mock(return_value="token")),limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
        options={"default_transition":1},
        store=SimpleNamespace(data={"targetSettings":{},"recentColours":[],"recentScenes":[]},async_save=AsyncMock()),
    )
    scene={"id":"custom","type":"custom","brightness":70,"palette":["#123456"],
           "lights":{"light.a":{"brightness":17,"effect":"candle"}}}
    activate=Activator(runtime).activate
    await activate({"area_id":"living"},scene)
    assert runtime.limiter.submit.await_args.args[3]["brightness_pct"] == 17
    runtime.runners.start_custom.assert_called_with({"area_id":"living"},scene,["light.a"],"token",brightness=None)
    await activate({"area_id":"living"},scene,brightness=42)
    assert runtime.limiter.submit.await_args.args[3]["brightness_pct"] == 42
    runtime.runners.start_custom.assert_called_with({"area_id":"living"},scene,["light.a"],"token",brightness=42)
    await activate({"area_id":"living"},scene,brightness_mode="keep")
    assert runtime.limiter.submit.await_args.args[3]["brightness_pct"] == pytest.approx(128/255*100)


def test_custom_effect_runner_preserves_or_overrides_per_light_brightness():
    runner=RunnerManager(None)
    runner._start=Mock()
    scene={"id":"custom","brightness":70,"lights":{"light.a":{"brightness":17,"effect":"candle"}}}
    runner.start_custom({},scene,["light.a"],"token")
    assert runner._start.call_args.kwargs["per_light"]["light.a"]["brightness"] == 17
    runner.start_custom({},scene,["light.a"],"token",brightness=42)
    assert runner._start.call_args.kwargs["per_light"]["light.a"]["brightness"] == 42
    assert scene["lights"]["light.a"]["brightness"] == 17


async def test_static_effect_activation_forwards_speed():
    runtime=SimpleNamespace(runners=SimpleNamespace(stop=AsyncMock(),effect=AsyncMock()),
                            targets=SimpleNamespace(resolve=lambda target:["light.a"]))
    await Activator(runtime).activate({"area_id":"living"},{"type":"effect","effect":"candle"},speed=5)
    runtime.runners.effect.assert_awaited_once_with({"area_id":"living"},"candle",brightness=None,speed=5)


@pytest.mark.parametrize(("spatial","spread","neighbours"),[
    (True,None,False),
    (True,{"mode":"height"},True),
    (False,{"mode":"height"},False),
    (False,None,False),
])
async def test_dynamic_neighbours_require_spread_and_room_setting(monkeypatch,spatial,spread,neighbours):
    from custom_components.scene_library.runners import dynamic
    choose=Mock(return_value="#ff0000")
    monkeypatch.setattr(dynamic,"smart_next",choose)
    state=SimpleNamespace(state="on",attributes={"supported_color_modes":["rgb"]})
    owner=SimpleNamespace(owns=Mock(side_effect=[True,False]),release=Mock())
    limiter=SimpleNamespace(submit=AsyncMock())
    runtime=SimpleNamespace(owner=owner,limiter=limiter,hass=SimpleNamespace(
        states=SimpleNamespace(get=lambda light:state)))
    runner=RunnerManager(runtime)
    runner.wakes["room"]=asyncio.Event()
    runner.wakes["room"].set()
    controls={"speed":3,"brightness":60,"palette":["#ff0000","#00ff00"],
              "spatial":spatial,"spread":spread,"positions":{"light.a":{"x":.5,"y":.5,"h":.5}}}
    await runner._run("room",["light.a"],"token","dynamic",controls)
    choose.assert_called_once()
    assert choose.call_args.kwargs["neighbours"] is neighbours
    limiter.submit.assert_awaited_once()
    owner.release.assert_called_once_with(["light.a"],"token")
