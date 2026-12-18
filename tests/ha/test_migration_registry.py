import pytest
pytest.importorskip("fcntl")
from types import SimpleNamespace
from unittest.mock import AsyncMock
from pytest_homeassistant_custom_component.common import MockConfigEntry
from homeassistant.helpers import entity_registry as er
from custom_components.scene_library.daylight.migrate import MigrationManager
from custom_components.scene_library.saved import target_key


@pytest.mark.asyncio
async def test_import_and_rollback_preserve_original_entry(hass):
    old=MockConfigEntry(domain="adaptive_lighting",data={"name":"Living","lights":["light.a"],"min_brightness":7})
    old.add_to_hass(hass)
    store=SimpleNamespace(data={"daylightProfiles":{}},async_save=AsyncMock())
    runtime=SimpleNamespace(hass=hass,store=store,targets=SimpleNamespace(resolve=lambda target:["light.a"]))
    manager=MigrationManager(runtime)
    with pytest.raises(ValueError,match="Acknowledge"):
        await manager.apply(old.entry_id)
    result=await manager.apply(old.entry_id,acknowledge_unverified=True)
    key=target_key({"entity_id":["light.a"]})
    assert store.data["daylightProfiles"][key]["enabled"] is False
    assert old.disabled_by is None
    await manager.rollback(result["rollback_id"])
    assert key not in store.data["daylightProfiles"]
    assert old.data["min_brightness"]==7
    assert old.disabled_by is None


@pytest.mark.asyncio
async def test_switch_adoption_renames_only_and_is_reversible(hass):
    old=MockConfigEntry(domain="adaptive_lighting",data={"name":"Living","lights":["light.a"]})
    new=MockConfigEntry(domain="scene_library",data={})
    old.add_to_hass(hass)
    new.add_to_hass(hass)
    registry=er.async_get(hass)
    old_entity=registry.async_get_or_create("switch","adaptive_lighting","old",config_entry=old,
                                          suggested_object_id="adaptive_lighting_living")
    key=target_key({"entity_id":["light.a"]})
    new_entity=registry.async_get_or_create("switch","scene_library",f"{key}_daylight",config_entry=new,
                                          suggested_object_id="living_daylight")
    store=SimpleNamespace(data={"daylightProfiles":{}},async_save=AsyncMock())
    runtime=SimpleNamespace(hass=hass,store=store,targets=SimpleNamespace(resolve=lambda target:["light.a"]))
    manager=MigrationManager(runtime)
    # Isolate registry adoption from unloading the external integration.
    journal={"renames":[]}
    await manager._adopt(old,key,journal)
    assert registry.async_get(old_entity.entity_id).platform=="scene_library"
    store.data["migrationBackups"]={"test":{
        "entry_id":old.entry_id,"key":key,"previous_profile":None,"old_disabled_by":None,
        "renames":journal["renames"],
    }}
    await manager.rollback("test")
    assert registry.async_get(old_entity.entity_id).platform=="adaptive_lighting"
    assert registry.async_get(new_entity.entity_id).platform=="scene_library"
