from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock, call

import pytest

from custom_components.scene_library.engine.owner import Ownership
from custom_components.scene_library.runners.timers import LightTimers


async def test_timer_flashes_lit_lights_without_changing_colour_or_waking_off_lights():
    states = {
        "light.colour": SimpleNamespace(
            state="on", attributes={"supported_color_modes": ["rgb"], "brightness": 120,
                                    "rgb_color": [0, 0, 255]},
        ),
        "light.switch": SimpleNamespace(state="on", attributes={"supported_color_modes": ["onoff"]}),
        "light.off": SimpleNamespace(state="off", attributes={}),
    }
    submit = AsyncMock(return_value=True)
    runtime = SimpleNamespace(
        targets=SimpleNamespace(resolve=lambda _: list(states)),
        owner=Ownership(), limiter=SimpleNamespace(submit=submit),
        runners=SimpleNamespace(stop=AsyncMock()),
        hass=SimpleNamespace(states=states, bus=SimpleNamespace(async_fire=Mock())),
        store=SimpleNamespace(notify=Mock()),
    )
    timers = LightTimers(runtime)
    target = {"area_id": "office"}
    active = await timers.start(target, .01, "flash")
    assert active["target"] == target
    await next(iter(timers.tasks.values()))
    token = submit.call_args_list[0].args[1]
    assert submit.call_args_list == [
        call("light.colour", token, "turn_on", {"brightness": 40}),
        call("light.colour", token, "turn_on", {"brightness": 120}),
        call("light.switch", token, "turn_off", {}),
        call("light.switch", token, "turn_on", {}),
    ]
    assert not timers.snapshot()
    assert not runtime.owner.owners
    runtime.hass.bus.async_fire.assert_not_called()


async def test_timer_does_not_report_running_for_an_empty_room():
    runtime = SimpleNamespace(targets=SimpleNamespace(resolve=lambda _: []))
    timers = LightTimers(runtime)
    with pytest.raises(ValueError, match="Target has no lights"):
        await timers.start({"area_id": "empty"}, 5)
    assert not timers.snapshot()
