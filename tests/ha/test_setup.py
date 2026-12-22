from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest
pytest.importorskip("fcntl")
from homeassistant.setup import async_setup_component
from homeassistant.components.light import LightEntity,ColorMode
from homeassistant.helpers import area_registry as ar,device_registry as dr,entity_registry as er
from homeassistant.helpers.translation import async_get_translations
from pytest_homeassistant_custom_component.common import MockConfigEntry
from custom_components.scene_library.const import DAYLIGHT_SCENE
from custom_components.scene_library.saved import target_key
from custom_components.scene_library.entity import setup_target_platform
from custom_components.scene_library.targets import ALL_ROOMS, TargetResolver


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


@pytest.mark.parametrize("dynamic", [False, True])
async def test_area_scene_only_sends_commands_to_individual_lights_in_the_room(
    hass, enable_custom_integrations, dynamic,
):
    entry = MockConfigEntry(domain="scene_library", unique_id="scene_library", data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    living = ar.async_get(hass).async_create("Living").id
    kitchen = ar.async_get(hass).async_create("Kitchen").id
    registry = er.async_get(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={("fixture", "bridge")},
    )
    dr.async_get(hass).async_update_device(device.id, area_id=living)
    for name, area in (("desk", None), ("counter", kitchen), ("group", living)):
        entity = registry.async_get_or_create(
            "light", "fixture", name, suggested_object_id=name, device_id=device.id,
        )
        registry.async_update_entity(entity.entity_id, area_id=area)
        hass.states.async_set(entity.entity_id, "on", {"supported_color_modes": ["rgb"]})
    hass.states.async_set("light.group", "on", {"entity_id": {"light.desk", "light.counter"}})
    turn_on = AsyncMock()
    hass.services.async_register("light", "turn_on", turn_on)
    runtime = hass.data["scene_library"]["runtime"]
    target = {"area_id": living, "entity_id": "light.counter"}
    try:
        response = await hass.services.async_call(
            "scene_library", "activate", {"scene": "cities-tokyo", "target": target, "dynamic": dynamic},
            blocking=True, return_response=True,
        )
        assert response["applied_lights"] == ["light.desk"]
        assert [call.args[0].data["entity_id"] for call in turn_on.await_args_list] == ["light.desk"]
        assert not runtime.owner.owns("light.counter", response["owner"])
        if dynamic:
            registry.async_update_entity("light.desk", area_id=kitchen)
            task = runtime.runners.tasks[target_key(target)][0]
            await task
            assert turn_on.await_count == 1
    finally:
        await hass.config_entries.async_unload(entry.entry_id)


async def test_all_scene_applies_only_to_lit_individual_area_members(hass, enable_custom_integrations):
    entry = MockConfigEntry(domain="scene_library",unique_id="scene_library",data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    areas = ar.async_get(hass)
    living,kitchen,dark = (areas.async_create(name).id for name in ("Living","Kitchen","Dark"))
    registry = er.async_get(hass)
    for name,area,state in (("desk",living,"on"),("lamp",living,"off"),("counter",kitchen,"on"),
                            ("ceiling",dark,"off"),("unassigned",None,"on")):
        entity = registry.async_get_or_create("light","fixture",name,suggested_object_id=name)
        registry.async_update_entity(entity.entity_id, area_id=area)
        hass.states.async_set(entity.entity_id,state,{"supported_color_modes":["rgb"]})
    turn_on = AsyncMock()
    hass.services.async_register("light","turn_on",turn_on)
    try:
        target = {"zone_id":ALL_ROOMS}
        saved = await hass.services.async_call(
            "scene_library","save_scene",{"scene":"cities-tokyo","target":target},
            blocking=True,return_response=True,
        )
        response = await hass.services.async_call(
            "scene_library","activate",{"scene":saved["id"],"target":target},
            blocking=True,return_response=True,
        )
        assert set(response["applied_lights"]) == {"light.desk","light.counter"}
        assert {call.args[0].data["entity_id"] for call in turn_on.await_args_list} == {"light.desk","light.counter"}
    finally:
        await hass.config_entries.async_unload(entry.entry_id)


async def test_target_list_reuses_registry_snapshot_and_warns_once_per_invalid_group(
    hass, caplog,
):
    area = ar.async_get(hass).async_create("Living", icon="mdi:sofa")
    registry = er.async_get(hass)
    for light in ("group", "bad_group", "desk"):
        entity = registry.async_get_or_create("light", "fixture", light, suggested_object_id=light)
        registry.async_update_entity(entity.entity_id, area_id=area.id)
    hass.states.async_set("light.desk", "on")
    hass.states.async_set("light.group", "on", {"entity_id": None})
    hass.states.async_set("light.bad_group", "on", {"entity_id": "light.desk"})
    resolver = TargetResolver(hass, SimpleNamespace(data={
        "targetSettings": {target_key({"area_id": area.id}): {"exclude": ["light.group"]}},
        "targets": {"zone": {"entity_id": "light.group"}},
    }))
    resolver.snapshots = Mock(wraps=resolver.snapshots)
    for _ in range(3):
        assert [(target["id"], target["icon"], target["lights"]) for target in resolver.list()] == [
            (ALL_ROOMS, "mdi:home-lightbulb-outline", ["light.desk"]),
            (area.id, "mdi:sofa", ["light.desk"]),
        ]
    assert resolver.snapshots.call_count == 3
    assert caplog.text.count("Cannot expand light group light.group: invalid member list") == 1
    assert caplog.text.count("Cannot expand light group light.bad_group: invalid member list") == 1

    hass.states.async_set("light.group", "on", {"entity_id": {"light.desk", "light.group"}})
    assert resolver.resolve({"zone_id": "zone"}) == ["light.desk"]
    hass.states.async_set("light.group", "on", {"entity_id": {"not": "a member list"}})
    assert resolver.resolve({"zone_id": "zone"}) == []
    assert caplog.text.count("Cannot expand light group light.group: invalid member list") == 1


async def test_resolver_uses_device_lookup_for_inherited_area_and_labels(hass, monkeypatch):
    area = ar.async_get(hass).async_create("Office")
    entry = MockConfigEntry(domain="fixture")
    entry.add_to_hass(hass)
    registry = dr.async_get(hass)
    device = registry.async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={("fixture", "bridge")},
    )
    registry.async_update_device(device.id, area_id=area.id, labels={"desk_lights"})
    entities = er.async_get(hass)
    for light in ("desk", "lamp"):
        entity = entities.async_get_or_create(
            "light", "fixture", light, suggested_object_id=light, device_id=device.id,
        )
        hass.states.async_set(entity.entity_id, "on")

    lookup = Mock(wraps=registry.async_get)
    monkeypatch.setattr(dr, "async_get", lambda _hass: SimpleNamespace(async_get=lookup))
    resolver = TargetResolver(hass, SimpleNamespace(data={"targetSettings": {}, "targets": {}}))
    assert resolver.resolve({"area_id": area.id}) == ["light.desk", "light.lamp"]
    lookup.assert_called_once_with(device.id)
    assert resolver.resolve({"label_id": "desk_lights"}) == ["light.desk", "light.lamp"]
    assert resolver.resolve({"device_id": device.id}) == ["light.desk", "light.lamp"]


async def test_platform_only_constructs_entities_for_new_targets(hass):
    profile = {"target": {"area_id": ["living", "kitchen"]}, "enabled": False}
    store = SimpleNamespace(
        data={"savedScenes": {}, "daylightProfiles": {"profile": profile}}, subscribe=Mock(),
    )
    hass.data["scene_library"] = {"runtime": SimpleNamespace(store=store)}
    entity = SimpleNamespace(hass=None)
    factory = Mock(return_value=[entity])
    add = Mock()
    await setup_target_platform(hass, Mock(), add, factory)
    update = store.subscribe.call_args.args[0]
    profile["enabled"] = True
    update()
    update()
    factory.assert_called_once()
    add.assert_called_once_with([entity])
    store.data["daylightProfiles"].clear()
    update()
    store.data["daylightProfiles"]["profile"] = profile
    update()
    assert factory.call_count == add.call_count == 2


async def test_websocket_admin_boundary(
    hass, enable_custom_integrations, hass_ws_client, hass_read_only_access_token,
):
    entry = MockConfigEntry(domain="scene_library", unique_id="scene_library", data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    admin = await hass_ws_client()
    viewer = await hass_ws_client(access_token=hass_read_only_access_token)

    async def request(client, command, **data):
        await client.send_json_auto_id({"type": f"scene_library/{command}", **data})
        return await client.receive_json()

    preview = await request(admin, "migration/preview")
    assert preview["success"]
    assert preview["result"]["entries"] == []
    assert (await request(viewer, "migration/preview"))["error"]["code"] == "unauthorized"
    assert (await request(viewer, "daylight/profiles"))["success"]
    area = ar.async_get(hass).async_create("Living")
    update = {"action": "save", "target": {"area_id": area.id}, "profile": {"min_brightness": 13}}
    assert (await request(viewer, "daylight/profiles", **update))["error"]["code"] == "unauthorized"
    assert (await request(admin, "daylight/profiles", **update))["success"]


async def test_setup_activation_reload_and_unload(hass,enable_custom_integrations,hass_ws_client):
    assert await async_setup_component(hass,"light",{})
    light=FixtureLight()
    await hass.data["light"].async_add_entities([light])
    area=ar.async_get(hass).async_create("Living")
    er.async_get(hass).async_update_entity(light.entity_id,area_id=area.id)
    entry=MockConfigEntry(domain="scene_library",unique_id="scene_library",data={})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    dutch=await async_get_translations(hass,"nl","services",{"scene_library"})
    assert dutch["component.scene_library.services.activate.name"]=="Scène activeren"
    assert dutch["component.scene_library.services.activate.fields.brightness.name"]=="Helderheid"
    english=await async_get_translations(hass,"en","services",{"scene_library"})
    assert english["component.scene_library.services.activate.name"]=="Activate scene"
    selectors=await async_get_translations(hass,"nl","selector",{"scene_library"})
    assert selectors["component.scene_library.selector.effect.options.candle"]=="Kaars"
    runtime=hass.data["scene_library"]["runtime"]
    target={"area_id":area.id}
    key=target_key(target)
    seeded = tuple(saved for saved in runtime.store.data["savedScenes"].values() if saved["target"] == target)
    assert tuple(saved["scene"] for saved in seeded) == runtime.catalog.default_scene_ids
    registry = er.async_get(hass)
    for saved in seeded:
        entity_id = registry.async_get_entity_id("scene", "scene_library", f'{key}_{saved["id"]}')
        assert entity_id and hass.states.get(entity_id)
    response=await hass.services.async_call("scene_library","activate",{
        "scene":"cities-tokyo","area_id":area.id,
    },blocking=True,return_response=True)
    assert response["applied_lights"]==[light.entity_id]
    assert hass.data["scene_library"]["runtime"].owner.owners[light.entity_id].kind=="scene"
    await hass.services.async_call("scene_library","daylight_change_settings",{
        "target":target,"min_brightness":13,"persist":True,
    },blocking=True)
    await hass.async_block_till_done()
    switch=er.async_get(hass).async_get_entity_id("switch","scene_library",f"{key}_daylight")
    assert switch
    await hass.services.async_call("scene_library","daylight_change_settings",{
        "entity_id":switch,"max_brightness":81,"persist":False,
    },blocking=True)
    assert runtime.daylight.profiles()[key]["max_brightness"]==81
    assert runtime.store.data["daylightProfiles"][key]["max_brightness"]==100
    intensity=er.async_get(hass).async_get_entity_id("number","scene_library",f"{key}_daylight_intensity")
    assert intensity
    await hass.services.async_call("number","set_value",{"entity_id":intensity,"value":65},blocking=True)
    assert runtime.daylight.profiles()[key]["intensity"]==65
    assert runtime.store.data["daylightProfiles"][key]["intensity"]==65
    assert runtime.daylight.profiles()[key]["max_brightness"]==81
    assert runtime.store.data["daylightProfiles"][key]["max_brightness"]==100
    await hass.services.async_call("switch","turn_on",{"entity_id":switch},blocking=True)
    assert runtime.daylight.profiles()[key]["max_brightness"]==81
    assert runtime.store.data["daylightProfiles"][key]["max_brightness"]==100
    await hass.services.async_call("scene_library","activate",{
        "target":target,"scene":"daylight-natural-light",
    },blocking=True)
    assert runtime.daylight.profiles()[key]["max_brightness"]==81
    assert runtime.store.data["daylightProfiles"][key]["max_brightness"]==100
    await hass.services.async_call("scene_library","daylight_change_settings",{
        "target":target,"min_color_temp":2900,"max_color_temp":4900,
        "persist":True,"use_defaults":"configuration",
    },blocking=True)
    saved=await hass.services.async_call("scene_library","save_scene",{
        "target":target,"scene":DAYLIGHT_SCENE,
    },blocking=True,return_response=True)
    await hass.async_block_till_done()
    native=er.async_get(hass).async_get_entity_id("scene","scene_library",f'{key}_{saved["id"]}')
    assert native
    assert hass.states.get(native).name=="Daylight Living"
    await hass.services.async_call("scene","turn_on",{"entity_id":native},blocking=True)
    profile=runtime.daylight.profiles()[key]
    assert (profile["min_color_temp"],profile["max_color_temp"],profile["intensity"])==(2900,4900,65)
    assert runtime.owner.owners[light.entity_id].kind=="daylight"
    await hass.services.async_call("scene","turn_on",{"entity_id":native},blocking=True)
    assert runtime.daylight.profiles()[key]["enabled"] is True
    assert runtime.daylight.profiles()[key]["max_color_temp"]==4900
    other_owner=runtime.owner.claim([light.entity_id],"daylight")
    client=await hass_ws_client()
    await client.send_json_auto_id({
        "type":"scene_library/catalog/save", "name":"Twilight", "slots":[{"brightness":40}],
        "moods":["calm","cozy"], "occasions":["christmas"], "styles":["nature","pastel"], "roomDefault":True,
    })
    created = await client.receive_json()
    assert created["success"]
    definition = created["result"]
    assert definition["id"] in runtime.catalog.default_scene_ids
    await hass.async_block_till_done()
    saved = next(scene for scene in runtime.store.data["savedScenes"].values() if scene["scene"] == definition["id"])
    entity_id = registry.async_get_entity_id("scene", "scene_library", f'{key}_{saved["id"]}')
    assert entity_id and hass.states.get(entity_id).name == "Twilight"
    assert runtime.owner.owns(light.entity_id,other_owner)
    for _ in range(2):
        await client.send_json_auto_id({
            "type":"scene_library/daylight/toggle","target":target,"control":"enabled","value":False,
        })
        assert (await client.receive_json())["result"]["enabled"] is False
        assert runtime.owner.owns(light.entity_id,other_owner)
    await runtime.store.async_save()
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.data["scene_library"]["runtime"].daylight.profiles()[key]["max_brightness"]==100
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert "runtime" not in hass.data["scene_library"]
