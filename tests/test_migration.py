from copy import deepcopy
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from custom_components.scene_library.daylight.migrate import import_options,SERVICE_MAP,MigrationManager
from custom_components.scene_library.saved import target_key


def test_import_preserves_explicit_options_and_always_uses_sun():
    data={"name":"Living","lights":["light.a"],"min_brightness":7,"max_color_temp":6200}
    options={"sleep_rgb_color":[255,50,5],"sunset_offset":-1200,"transition":31,
             "brightness_mode":"tanh","take_over_control_mode":"pause_changed"}
    original=deepcopy(options)
    result=import_options(data,options)
    assert result["profile"]["target"]=={"entity_id":["light.a"]}
    assert result["profile"]["curve_source"]=="sun"
    for key,value in options.items():
        assert result["profile"][key]==value
    assert options==original
    assert result["warnings"]
    assert result["warning_codes"]==["migration_partial","migration_compatibility","migration_rewrite"]
    assert SERVICE_MAP["adaptive_lighting.apply"]=="scene_library.daylight_apply"


def test_unknown_options_are_reported_not_silently_discarded():
    result=import_options({"lights":["light.a"],"future_setting":123},{})
    assert result["unrecognised"]==["future_setting"]


@pytest.mark.asyncio
async def test_import_rejects_another_active_journal_for_same_target():
    entry=SimpleNamespace(entry_id="new",domain="adaptive_lighting",
                          data={"lights":["light.a"]},options={})
    key=target_key({"entity_id":["light.a"]})
    store=SimpleNamespace(data={"daylightProfiles":{},"migrationBackups":{
        "first":{"entry_id":"old","key":key,"status":"imported"}}},async_save=AsyncMock())
    runtime=SimpleNamespace(hass=SimpleNamespace(config_entries=SimpleNamespace(
        async_get_entry=lambda _:entry)),store=store,
        targets=SimpleNamespace(resolve=lambda _:["light.a"]))
    with pytest.raises(ValueError,match="previous import for this target"):
        await MigrationManager(runtime).apply("new",acknowledge_unverified=True)
    store.async_save.assert_not_awaited()


@pytest.mark.asyncio
async def test_repeated_rollback_does_not_restore_stale_profile():
    store=SimpleNamespace(data={"daylightProfiles":{"room":{"name":"new"}},
        "migrationBackups":{"first":{"status":"rolled_back"}}},async_save=AsyncMock())
    runtime=SimpleNamespace(hass=SimpleNamespace(),store=store)
    result=await MigrationManager(runtime).rollback("first")
    assert result=={"rolled_back":"first"}
    assert store.data["daylightProfiles"]["room"]=={"name":"new"}
    store.async_save.assert_not_awaited()
