import pytest
pytest.importorskip("fcntl")
from homeassistant.setup import async_setup_component
from homeassistant.components.light import LightEntity,ColorMode
from homeassistant.helpers import area_registry as ar,entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry
from custom_components.scene_library.saved import target_key


class FixtureLight(LightEntity):
    _attr_name="Desk"
    _attr_unique_id="fixture_desk"
    _attr_supported_color_modes={ColorMode.RGB}
    _attr_color_mode=ColorMode.RGB
    _attr_is_on=True
    _attr_rgb_color=(255,120,40)
    _attr_brightness=180

    async def async_turn_on(self,**kwargs):
        self._attr_is_on=True
        self._attr_brightness=kwargs.get("brightness",self.brightness)
        self._attr_rgb_color=kwargs.get("rgb_color",self.rgb_color)
        self.async_write_ha_state()

    async def async_turn_off(self,**kwargs):
        self._attr_is_on=False
        self.async_write_ha_state()


async def test_setup_activation_reload_and_unload(hass,enable_custom_integrations):
    assert await async_setup_component(hass,"light",{})
    light=FixtureLight()
    await hass.data["light"].async_add_entities([light])
    area=ar.async_get(hass).async_create("Living")
    er.async_get(hass).async_update_entity(light.entity_id,area_id=area.id)
    entry=MockConfigEntry(domain="scene_library",unique_id="scene_library",data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    response=await hass.services.async_call("scene_library","activate",{
        "scene":"cities-tokyo","area_id":area.id,
    },blocking=True,return_response=True)
    assert response["applied_lights"]==[light.entity_id]
    assert hass.data["scene_library"]["runtime"].owner.owners[light.entity_id].kind=="scene"
    target={"area_id":area.id}
    await hass.services.async_call("scene_library","daylight_change_settings",{
        "target":target,"min_brightness":13,"persist":True,
    },blocking=True)
    await hass.async_block_till_done()
    key=target_key(target)
    switch=er.async_get(hass).async_get_entity_id("switch","scene_library",f"{key}_daylight")
    assert switch
    await hass.services.async_call("scene_library","daylight_change_settings",{
        "entity_id":switch,"max_brightness":81,"persist":False,
    },blocking=True)
    runtime=hass.data["scene_library"]["runtime"]
    assert runtime.daylight.profiles()[key]["max_brightness"]==81
    assert runtime.store.data["daylightProfiles"][key]["max_brightness"]==100
    await runtime.store.async_save()
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.data["scene_library"]["runtime"].daylight.profiles()[key]["max_brightness"]==100
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert "runtime" not in hass.data["scene_library"]
