import asyncio
import random
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest

from custom_components.scene_library.engine.capabilities import classify, command
from custom_components.scene_library.engine.colour import (
    hex_rgb, hue_angle, lab_distance, nearest_kelvin, rgb_lab, rgb_xy, xy_rgb,
)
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


async def test_queued_scene_command_is_dropped_when_light_leaves_its_area():
    gate = asyncio.Event()
    inside = {"light.a"}
    send = AsyncMock()
    owner = Ownership()
    token = owner.claim(["light.a"], "scene", scope=inside.__contains__)
    limiter = CommandLimiter(send, owner, sleep=lambda _: gate.wait())
    task = asyncio.create_task(limiter.submit("light.a", token, "turn_on", {}))
    await asyncio.sleep(0)
    inside.clear()
    gate.set()
    assert not await task
    send.assert_not_awaited()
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


@pytest.mark.parametrize(("spatial", "third_available"), [(False, True), (True, True), (False, False)])
async def test_static_palette_covers_available_colour_lights_in_mixed_room(
    monkeypatch, spatial, third_available,
):
    monkeypatch.setattr(random, "shuffle", lambda colours: None)
    modes = {
        "light.z_rgb": "rgb", "light.ambiance": "color_temp", "light.dim": "brightness",
        "light.m_rgb": "rgb", "light.relay": "onoff", "light.dim_two": "brightness",
        "light.a_rgb": "rgb",
    }
    lights = list(modes)
    states = {
        light: SimpleNamespace(
            state="on" if third_available or light != "light.a_rgb" else "unavailable",
            attributes={"supported_color_modes": [mode]},
        )
        for light, mode in modes.items()
    }
    target = {
        "area_id": "living", "spatial_spread": spatial,
        "positions": {
            light: {"h": rank / len(lights)}
            for light, rank in zip(lights, (6, 2, 3, 1, 4, 5, 0), strict=True)
        },
    }
    palette = ["#440022", "#aa6622", "#ffeedd"]
    scene = {
        "id": "palette", "type": "palette", "brightness": 70, "palette": palette,
        "spread": {"mode": "height"},
    }
    submit = AsyncMock(return_value=True)
    owner = Ownership()
    runtime = SimpleNamespace(
        runners=SimpleNamespace(stop=AsyncMock()),
        targets=SimpleNamespace(resolve=lambda _: lights),
        hass=SimpleNamespace(states=states),
        owner=owner, limiter=SimpleNamespace(submit=submit), options={"default_transition": 1},
        store=SimpleNamespace(data={"recentColours": [], "recentScenes": []}, async_save=AsyncMock()),
    )
    result = await Activator(runtime).activate(target, scene)
    expected_order = lights if third_available else lights[:-1]
    assert result["applied_lights"] == expected_order
    assert [call.args[0] for call in submit.await_args_list] == expected_order
    assert all(call.args[1] == result["owner"] for call in submit.await_args_list)
    assert all(owner.owns(light, result["owner"]) for light in expected_order)
    payloads = {light: payload for light, _, _, payload in (call.args for call in submit.await_args_list)}
    colours = [tuple(payloads[light]["rgb_color"]) for light in expected_order if modes[light] == "rgb"]
    assert set(colours) == {hex_rgb(colour) for colour in palette[:len(colours)]}
    if spatial:
        assert colours == sorted(colours, key=lambda rgb: rgb_lab(rgb)[0], reverse=True)
    assert payloads["light.ambiance"] == {
        "brightness_pct": 70, "color_temp_kelvin": nearest_kelvin(hex_rgb(palette[0 if spatial else 1])),
    }
    assert payloads["light.dim"] == {"brightness_pct": 70}
    assert payloads["light.relay"] == {}


def test_custom_effect_runner_preserves_or_overrides_per_light_brightness():
    runner=RunnerManager(None)
    runner._start=Mock()
    scene={"id":"custom","brightness":70,"lights":{"light.a":{"brightness":17,"effect":"candle"}}}
    runner.start_custom({},scene,["light.a"],"token")
    assert runner._start.call_args.kwargs["per_light"]["light.a"]["brightness"] == 17
    runner.start_custom({},scene,["light.a"],"token",brightness=42)
    assert runner._start.call_args.kwargs["per_light"]["light.a"]["brightness"] == 42
    assert scene["lights"]["light.a"]["brightness"] == 17


async def test_ordered_slots_do_not_shift_past_filtered_or_unavailable_lights():
    lights = ["light.off", "light.excluded", "light.unavailable", "light.late", "light.extra"]
    def resolve(target):
        return [light for light in lights if light not in target.get("exclude", [])]
    states_data = {light:SimpleNamespace(state=state,attributes={"supported_color_modes":["rgb"]})
                   for light,state in zip(lights, ("off","on","unavailable","on","on"))}
    states = SimpleNamespace(get=states_data.get, is_state=lambda light,state:states_data[light].state==state)
    submit = AsyncMock()
    runtime = SimpleNamespace(
        targets=SimpleNamespace(resolve=resolve), hass=SimpleNamespace(states=states),
        runners=SimpleNamespace(stop=AsyncMock(), start_custom=Mock()), owner=Ownership(),
        limiter=SimpleNamespace(submit=submit), options={"default_transition":0},
        store=SimpleNamespace(data={"recentColours":[],"recentScenes":[]}, async_save=AsyncMock()),
    )
    target = {"area_id":"living","exclude":["light.excluded"]}
    scene = {"id":"portable","type":"custom","brightness":70,"palette":["#123456"],
             "lightSlots":[{"brightness":1},None,{"brightness":3},{"brightness":41,"effect":"candle"}]}
    await Activator(runtime).activate(target, scene, brightness_mode="only_on")
    assert [(call.args[0],call.args[3]["brightness_pct"]) for call in submit.await_args_list] == [
        ("light.late",41),("light.extra",70),
    ]
    assert runtime.runners.start_custom.call_args.args[1]["lights"]["light.late"]["effect"] == "candle"


async def test_all_scene_applies_same_slot_recipe_in_each_room(monkeypatch):
    from custom_components.scene_library.targets import ALL_ROOMS

    groups = [{"lights":["light.a","light.b"]},{"lights":["light.c","light.d"]},{"lights":["light.dark"]}]
    on = {"light.a","light.b","light.d"}
    submit = AsyncMock(return_value=True)
    state = SimpleNamespace(state="on",attributes={"supported_color_modes":["rgb"]})
    runtime = SimpleNamespace(
        targets=SimpleNamespace(resolve=lambda _:sorted(on),room_groups=lambda _:groups),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:state)),
        runners=SimpleNamespace(stop=AsyncMock()), owner=Ownership(), limiter=SimpleNamespace(submit=submit),
        options={"default_transition":0},
        store=SimpleNamespace(data={"recentColours":[],"recentScenes":[]}, async_save=AsyncMock()),
    )
    monkeypatch.setattr("custom_components.scene_library.engine.activate.area_guard", lambda *_:on.__contains__)
    scene = {"id":"portable","type":"custom","brightness":70,"palette":["#123456"],
             "lightSlots":[{"brightness":25},{"brightness":80}]}
    await Activator(runtime).activate({"zone_id":ALL_ROOMS},scene)
    assert {call.args[0]:call.args[3]["brightness_pct"] for call in submit.await_args_list} == {
        "light.a":25,"light.b":80,"light.d":80,
    }


async def test_legacy_effect_activation_forwards_speed():
    runtime=SimpleNamespace(runners=SimpleNamespace(stop=AsyncMock(),effect=AsyncMock()),
                            targets=SimpleNamespace(resolve=lambda target:["light.a"]))
    await Activator(runtime).activate({"area_id":"living"},{"type":"effect","effect":"candle"},speed=5)
    runtime.runners.effect.assert_awaited_once_with({"area_id":"living"},"candle",brightness=None,speed=5)


async def test_static_cosmos_applies_one_frame_without_starting_an_effect():
    submit = AsyncMock(return_value=True)
    state = SimpleNamespace(state="on",attributes={"supported_color_modes":["rgb"]})
    runtime = SimpleNamespace(
        targets=SimpleNamespace(resolve=lambda _:["light.a"]), hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:state)),
        runners=SimpleNamespace(stop=AsyncMock(), effect=AsyncMock()), owner=Ownership(),
        limiter=SimpleNamespace(submit=submit), options={"default_transition":0},
        store=SimpleNamespace(data={"recentColours":[],"recentScenes":[]}, async_save=AsyncMock()),
    )
    scene = {"id":"effects-cosmos","type":"effect","effect":"cosmos","brightness":100}
    result = await Activator(runtime).activate({"area_id":"living"}, scene, start_effects=False)
    assert result["applied_lights"] == ["light.a"]
    submit.assert_awaited_once()
    light, _, service, data = submit.await_args.args
    assert light == "light.a"
    assert service == "turn_on"
    assert 15 <= data["brightness_pct"] <= 30
    assert data["rgb_color"][2] > data["rgb_color"][1]
    runtime.runners.effect.assert_not_awaited()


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
    owner=SimpleNamespace(permits=Mock(side_effect=[True,False]),release=Mock())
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


async def test_dynamic_ticks_hold_average_palette_warmth_on_ambiance_light(monkeypatch):
    lights = ["light.rgb", "light.ambiance", "light.dim", "light.relay"]
    states = {
        light: SimpleNamespace(state="on", attributes={"supported_color_modes": [mode]})
        for light, mode in zip(lights, ("rgb", "color_temp", "brightness", "onoff"), strict=True)
    }
    owner = Ownership()
    token = owner.claim(lights, "scene")
    ticks = iter(("#ff0000", "#ffff88"))

    def advance(colours, *_args, **_kwargs):
        colour = next(ticks)
        return dict.fromkeys(colours, colour)

    monkeypatch.setattr("custom_components.scene_library.runners.base.next_colours", advance)
    runtime = SimpleNamespace(owner=owner, hass=SimpleNamespace(states=states))
    runner = RunnerManager(runtime)
    runner.wakes["room"] = asyncio.Event()

    async def submit(light, *_args):
        if light == "light.relay":
            runner.wakes["room"].set()
            if runtime.limiter.submit.await_count == 8:
                owner.release(lights, token)

    runtime.limiter = SimpleNamespace(submit=AsyncMock(side_effect=submit))
    await asyncio.wait_for(runner._run("room", lights, token, "dynamic", {
        "speed": 3, "brightness": 60, "palette": ["#ff0000", "#ffff88"],
    }), timeout=2)
    payloads = [call.args[3] for call in runtime.limiter.submit.await_args_list]
    assert [payloads[i]["rgb_color"] for i in (0, 4)] == [[255, 0, 0], [255, 255, 136]]
    assert payloads[1] == payloads[5] == {
        "brightness_pct": 60, "color_temp_kelvin": nearest_kelvin((255, 128, 68)),
    }
    assert payloads[2] == payloads[6] == {"brightness_pct": 60}
    assert payloads[3] == payloads[7] == {}
