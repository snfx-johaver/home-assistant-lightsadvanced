from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest
import voluptuous as vol
from homeassistant.exceptions import ServiceValidationError
from custom_components.scene_library.services import ACTIVATE_SCHEMA, register
from custom_components.scene_library.switch import DynamicSwitch


def test_native_and_nested_home_assistant_targets_have_the_same_intent():
    nested=ACTIVATE_SCHEMA({"scene":"cities-tokyo","target":{"area_id":"living"}})
    native=ACTIVATE_SCHEMA({"scene":"cities-tokyo","area_id":"living"})
    assert nested==native
    with pytest.raises(ServiceValidationError) as missing:
        ACTIVATE_SCHEMA({"scene":"cities-tokyo"})
    assert missing.value.translation_key == "target_required"
    with pytest.raises(ServiceValidationError) as conflicting:
        ACTIVATE_SCHEMA({"scene":"cities-tokyo","area_id":"bedroom","target":{"area_id":"living"}})
    assert conflicting.value.translation_key == "conflicting_target_selectors"


async def test_stop_unknown_scene_entity_has_translatable_error():
    runtime = SimpleNamespace(runners=SimpleNamespace(stop=AsyncMock()))
    hass = SimpleNamespace(
        data={"scene_library":{"runtime":runtime}},
        services=SimpleNamespace(async_register=Mock()),
        states=SimpleNamespace(get=Mock(return_value=None)),
    )
    register(hass)
    stop = next(call.args[2] for call in hass.services.async_register.call_args_list
                if call.args[1] == "stop")
    with pytest.raises(ServiceValidationError) as raised:
        await stop(SimpleNamespace(data={"target":{"entity_id":"scene.missing"}}))
    assert raised.value.translation_domain == "scene_library"
    assert raised.value.translation_key == "unknown_scene_entity"
    assert raised.value.translation_placeholders == {"entity_id":"scene.missing"}
    runtime.runners.stop.assert_not_awaited()


async def test_dynamic_switch_without_recent_scene_has_translatable_error():
    runtime = SimpleNamespace(
        targets=SimpleNamespace(name=lambda target: "Room"),
        store=SimpleNamespace(data={"recentScenes":[]}),
    )
    switch = DynamicSwitch(runtime, "room", {"area_id":"room"})
    with pytest.raises(ServiceValidationError) as raised:
        await switch.async_turn_on()
    assert raised.value.translation_domain == "scene_library"
    assert raised.value.translation_key == "activate_palette_first"


async def test_activate_unknown_scene_has_translatable_error():
    runtime = SimpleNamespace(
        activator=SimpleNamespace(scene=Mock(side_effect=ValueError("Unknown scene"))),
        store=SimpleNamespace(data={"savedScenes":{}}),
    )
    hass = SimpleNamespace(
        data={"scene_library":{"runtime":runtime}},
        services=SimpleNamespace(async_register=Mock()),
    )
    register(hass)
    activate = next(call.args[2] for call in hass.services.async_register.call_args_list
                    if call.args[1] == "activate")
    with pytest.raises(ServiceValidationError) as raised:
        await activate(SimpleNamespace(data={"scene":"missing","target":{"area_id":"living"}}))
    assert raised.value.translation_domain == "scene_library"
    assert raised.value.translation_key == "unknown_scene"


async def test_saved_scene_playback_defaults_and_explicit_service_overrides():
    scene={"id":"palette","type":"palette","palette":["#123456"]}
    saved={"target":{"area_id":"living"},"dynamic":True,"speed":5,"brightness":35,"brightness_mode":"only_on"}
    runtime=SimpleNamespace(store=SimpleNamespace(data={"savedScenes":{"saved":saved}}),
        activator=SimpleNamespace(scene=Mock(return_value=scene),activate=AsyncMock()),
        runners=SimpleNamespace(play=AsyncMock()))
    hass=SimpleNamespace(data={"scene_library":{"runtime":runtime}},services=SimpleNamespace(async_register=Mock()))
    register(hass)
    activate=next(call.args[2] for call in hass.services.async_register.call_args_list if call.args[1]=="activate")
    play=next(call.args[2] for call in hass.services.async_register.call_args_list if call.args[1]=="play")
    target={"area_id":"living"}
    for handler in (activate,play):
        with pytest.raises(ServiceValidationError) as raised:
            await handler(SimpleNamespace(data=ACTIVATE_SCHEMA({
                "scene":"saved","target":{"area_id":["living","bedroom"]},
            })))
        assert raised.value.translation_key == "saved_scene_target_mismatch"
    runtime.activator.scene.assert_not_called()
    await activate(SimpleNamespace(data=ACTIVATE_SCHEMA({"scene":"saved","target":target})))
    runtime.runners.play.assert_awaited_once_with(target=target,scene=scene,speed=5,brightness=35,brightness_mode="only_on")
    await activate(SimpleNamespace(data=ACTIVATE_SCHEMA({
        "scene":"saved","target":target,"dynamic":False,"brightness_mode":"keep","speed":1,
    })))
    runtime.activator.activate.assert_awaited_once_with(target=target,scene=scene,brightness_mode="keep",start_effects=False)
    await play(SimpleNamespace(data=ACTIVATE_SCHEMA({
        "scene":"saved","target":{"area_id":["living"]},"speed":2,"brightness":60,
    })))
    assert runtime.runners.play.await_args.kwargs == {
        "target":target,"scene":scene,"speed":2,"brightness":60,"brightness_mode":"only_on",
    }
    effect={"id":"effect","type":"effect","effect":"candle"}
    runtime.activator.scene.return_value=effect
    await activate(SimpleNamespace(data=ACTIVATE_SCHEMA({"scene":"saved","target":target,"dynamic":False})))
    assert runtime.activator.activate.await_args.kwargs["speed"] == 5
    assert runtime.activator.activate.await_args.kwargs["start_effects"] is False


async def test_effect_unknown_effect_has_translatable_error():
    runtime = SimpleNamespace(
        runners=SimpleNamespace(effect=AsyncMock(side_effect=ValueError("Unknown effect"))),
    )
    hass = SimpleNamespace(
        data={"scene_library":{"runtime":runtime}},
        services=SimpleNamespace(async_register=Mock()),
    )
    register(hass)
    effect = next(call.args[2] for call in hass.services.async_register.call_args_list
                  if call.args[1] == "effect")
    with pytest.raises(ServiceValidationError) as raised:
        await effect(SimpleNamespace(data={"target":{"area_id":"living"},"effect":"missing"}))
    assert raised.value.translation_domain == "scene_library"
    assert raised.value.translation_key == "unknown_effect"
