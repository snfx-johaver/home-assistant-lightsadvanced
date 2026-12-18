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
        targets=SimpleNamespace(list=lambda: []),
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
