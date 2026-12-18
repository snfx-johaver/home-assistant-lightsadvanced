"""HA-native flow checks (run in Linux CI, not a mocked Windows HA runtime)."""

import pytest

pytest.importorskip("fcntl", reason="Home Assistant requires a POSIX host")

from homeassistant import data_entry_flow
from homeassistant.config_entries import SOURCE_USER
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.scene_library.const import DOMAIN


async def test_user_flow_is_input_free(hass, enable_custom_integrations):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source":SOURCE_USER})
    assert result["type"] is data_entry_flow.FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is data_entry_flow.FlowResultType.CREATE_ENTRY
    assert result["data"] == {}


async def test_single_instance(hass, enable_custom_integrations):
    entry = MockConfigEntry(domain=DOMAIN, data={})
    entry.add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source":SOURCE_USER})
    assert result["type"] is data_entry_flow.FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"
