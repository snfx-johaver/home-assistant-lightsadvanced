from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock
import pytest
from custom_components.scene_library.saved import save_scene, delete_scene, reorder_scene, target_key, update_scene


async def test_save_is_idempotent_and_only_explicitly_saved_scenes_are_created():
    runtime = SimpleNamespace(
        targets=SimpleNamespace(resolve=lambda target:["light.a"]),
        catalog=SimpleNamespace(by_id={"cities-tokyo":{}}),
        store=SimpleNamespace(data={"savedScenes":{}},async_save=AsyncMock()),
    )
    await save_scene(runtime,{"area_id":"living"},"cities-tokyo")
    saved = await save_scene(runtime,{"area_id":"living"},"cities-tokyo",dynamic=True)
    assert len(runtime.store.data["savedScenes"]) == 1
    assert saved["dynamic"]
    saved.update(brightness=25,brightness_mode="only_on",speed=4,order=2)
    saved=await save_scene(runtime,{"area_id":"living"},"cities-tokyo")
    assert (saved["brightness"],saved["brightness_mode"],saved["speed"]) == (25,"only_on",4)
    assert saved["order"] == 2
    await delete_scene(runtime,saved["id"])
    assert not runtime.store.data["savedScenes"]
    with pytest.raises(ValueError):
        await save_scene(runtime,{"area_id":"living"},"not-real")


def test_target_key_is_order_independent():
    assert target_key({"entity_id":["light.b","light.a"]}) == target_key({"entity_id":["light.a","light.b"]})


async def test_reorder_and_delete_are_target_scoped():
    living={"area_id":"living"};other={"area_id":"bedroom"}
    scenes={key:{"id":key,"scene":key,"target":target} for key,target in
            [("a",living),("outside",other),("b",living),("c",living)]}
    runtime=SimpleNamespace(store=SimpleNamespace(data={"savedScenes":scenes},async_save=AsyncMock()))
    await reorder_scene(runtime,"c",living,"up")
    assert [scenes[key]["order"] for key in ("a","c","b")] == [0,1,2]
    assert "order" not in scenes["outside"]
    await reorder_scene(runtime,"c",living,"up")
    assert [scenes[key]["order"] for key in ("c","a","b")] == [0,1,2]
    before={key:value.copy() for key,value in scenes.items()}
    for identifier,target,direction in (("outside",living,"up"),("c",living,"up"),("a",living,"invalid")):
        with pytest.raises(ValueError):
            await reorder_scene(runtime,identifier,target,direction)
    with pytest.raises(ValueError):
        await delete_scene(runtime,"outside",target=living)
    assert scenes == before
    await delete_scene(runtime,"c",target=living)
    assert "c" not in scenes and "outside" in scenes


async def test_update_preserves_identity_custom_data_and_photo():
    original={"id":"saved","scene":"custom-1","target":{"area_id":"living"},
              "name":"Old","dynamic":False,"custom":{"lights":{"light.a":{"brightness":35}},"palette":["#ffd5a1"]},
              "uploads":{"thumb":"old-thumb","card":"old-card"}}
    runtime=SimpleNamespace(activator=SimpleNamespace(scene=lambda identifier:{"palette":["#123456"]}),store=SimpleNamespace(
        data={"savedScenes":{"saved":original},"uploads":{
            "new-thumb":{"kind":"thumb"},"new-card":{"kind":"card"}}},async_save=AsyncMock()))
    updated=await update_scene(runtime,"saved",{"area_id":"living"},name="  New name  ",dynamic=True)
    assert updated == original | {"name":"New name","dynamic":True}
    assert runtime.store.data["savedScenes"]["saved"] is updated
    runtime.store.async_save.assert_awaited_once()
    updated=await update_scene(runtime,"saved",{"area_id":"living"},name=" ",dynamic=False,
                               uploads={"thumb":"new-thumb","card":"new-card"})
    assert "name" not in updated
    assert updated["uploads"] == {"thumb":"new-thumb","card":"new-card"}
    assert updated["custom"] == original["custom"]


@pytest.mark.parametrize(("target","name","dynamic","uploads"),[
    ({"area_id":"other"},"Valid",False,None),
    ({"area_id":"living"},"x"*81,False,None),
    ({"area_id":"living"},"Valid","yes",None),
    ({"area_id":"living"},"Valid",False,{"thumb":"missing","card":"missing"}),
])
async def test_invalid_update_leaves_saved_scene_unchanged(target,name,dynamic,uploads):
    original={"id":"saved","scene":"one","target":{"area_id":"living"},"name":"Old"}
    runtime=SimpleNamespace(store=SimpleNamespace(
        data={"savedScenes":{"saved":original.copy()},"uploads":{}},async_save=AsyncMock()))
    with pytest.raises(ValueError):
        await update_scene(runtime,"saved",target,name=name,dynamic=dynamic,uploads=uploads)
    assert runtime.store.data["savedScenes"]["saved"] == original
    runtime.store.async_save.assert_not_awaited()


async def test_dynamic_update_rejects_scenes_without_playable_palette():
    original={"id":"saved","scene":"one","target":{"area_id":"living"}}
    runtime=SimpleNamespace(activator=SimpleNamespace(scene=lambda identifier:{"type":"white"}),
        store=SimpleNamespace(data={"savedScenes":{"saved":original},"uploads":{}},async_save=AsyncMock()))
    with pytest.raises(ValueError,match="requires a palette"):
        await update_scene(runtime,"saved",{"area_id":"living"},name="Name",dynamic=True)
    assert runtime.store.data["savedScenes"]["saved"] == original
    runtime.store.async_save.assert_not_awaited()


async def test_custom_light_update_preserves_identity_and_validates_target():
    original={"id":"saved","scene":"custom-1","target":{"area_id":"living"},
              "custom":{"id":"custom-1","type":"custom","name":{"en":"Custom","nl":"Eigen"},
                        "lights":{"light.a":{"brightness":50}},"palette":["#ffd5a1"]}}
    runtime=SimpleNamespace(targets=SimpleNamespace(resolve=lambda target:["light.a"]),
        store=SimpleNamespace(data={"savedScenes":{"saved":original},"uploads":{}},async_save=AsyncMock()))
    with pytest.raises(ValueError):
        await update_scene(runtime,"saved",{"area_id":"living"},name="New",dynamic=False,
                           lights={"light.other":{"colour":"#abcdef","brightness":50}})
    assert runtime.store.data["savedScenes"]["saved"] == original
    runtime.store.async_save.assert_not_awaited()
    result=await update_scene(runtime,"saved",{"area_id":"living"},name="New",dynamic=True,
                              lights={"light.a":{"colour":"#abcdef","brightness":37,"effect":"candle"}})
    assert result["custom"] == original["custom"] | {
        "lights":{"light.a":{"colour":"#abcdef","brightness":37,"effect":"candle"}},
        "palette":["#abcdef"]}
    assert result["scene"] == "custom-1"


async def test_custom_assignments_allow_target_lights_only_and_require_one():
    original={"id":"saved","scene":"custom-1","target":{"area_id":"living"},
              "custom":{"id":"custom-1","type":"custom","lights":{
                  "light.a":{"brightness":35,"effect":"candle"},
                  "light.b":{"brightness":40,"colour":"#123456"}},"palette":["#123456"]}}
    runtime=SimpleNamespace(targets=SimpleNamespace(resolve=lambda target:["light.a","light.b","light.c"]),
        store=SimpleNamespace(data={"savedScenes":{"saved":original},"uploads":{}},async_save=AsyncMock()))
    for assignments in ({}, {"light.a":{"brightness":35},"light.outside":{"brightness":70}}):
        with pytest.raises(ValueError):
            await update_scene(runtime,"saved",{"area_id":"living"},name="",dynamic=False,lights=assignments)
    assert runtime.store.data["savedScenes"]["saved"] == original
    assignments={"light.a":{"brightness":35,"effect":"candle"},"light.c":{"brightness":70,"colour":"#abcdef"}}
    updated=await update_scene(runtime,"saved",{"area_id":"living"},name="",dynamic=False,lights=assignments)
    assert updated["custom"]["lights"] == assignments
    assert updated["custom"]["palette"] == ["#abcdef"]
    assert original["custom"]["lights"]["light.b"]["brightness"] == 40


async def test_playback_options_preserve_omitted_values_and_allow_brightness_reset():
    original={"id":"saved","scene":"one","target":{"area_id":"living"},"brightness":20,
              "brightness_mode":"keep","speed":2}
    runtime=SimpleNamespace(store=SimpleNamespace(
        data={"savedScenes":{"saved":original},"uploads":{}},async_save=AsyncMock()))
    result=await update_scene(runtime,"saved",{"area_id":"living"},name="",dynamic=False)
    assert (result["brightness"],result["brightness_mode"],result["speed"]) == (20,"keep",2)
    result=await update_scene(runtime,"saved",{"area_id":"living"},name="",dynamic=False,
                              brightness=0,brightness_mode="only_on",speed=5)
    assert (result["brightness"],result["brightness_mode"],result["speed"]) == (0,"only_on",5)
    result=await update_scene(runtime,"saved",{"area_id":"living"},name="",dynamic=False,brightness=None)
    assert "brightness" not in result
    assert result["speed"] == 5


@pytest.mark.parametrize("options",[
    {"brightness":-1},{"brightness":101},{"brightness":float("nan")},{"brightness":True},
    {"brightness_mode":"unknown"},{"speed":0},{"speed":6},{"speed":2.5},{"speed":True},
])
async def test_invalid_playback_options_do_not_mutate_saved_scene(options):
    original={"id":"saved","scene":"one","target":{"area_id":"living"}}
    runtime=SimpleNamespace(store=SimpleNamespace(
        data={"savedScenes":{"saved":original},"uploads":{}},async_save=AsyncMock()))
    with pytest.raises(ValueError):
        await update_scene(runtime,"saved",{"area_id":"living"},name="New",dynamic=False,**options)
    assert runtime.store.data["savedScenes"]["saved"] == original
    runtime.store.async_save.assert_not_awaited()


def test_saved_entity_refreshes_edited_name_without_losing_default():
    from custom_components.scene_library.scene import SavedScene

    saved={"id":"saved","scene":"one","target":{"area_id":"living"},"name":"Old"}
    runtime=SimpleNamespace(
        targets=SimpleNamespace(name=lambda target:"Living"),
        activator=SimpleNamespace(scene=lambda identifier:{"name":{"en":"Default","nl":"Standaard"}}),
        hass=SimpleNamespace(config=SimpleNamespace(language="en")),
        store=SimpleNamespace(data={"savedScenes":{"saved":saved}}),
    )
    entity=SavedScene(runtime,saved)
    entity.async_write_ha_state=Mock()
    runtime.store.data["savedScenes"]["saved"]={**saved,"name":"New"}
    entity._refresh_name()
    assert entity._attr_name == "New"
    entity.async_write_ha_state.assert_called_once()
    runtime.store.data["savedScenes"]["saved"].pop("name")
    entity._refresh_name()
    assert entity._attr_name == "Default"


@pytest.mark.parametrize(("existing", "expected"), [
    (["Existing", "Default"], ["Existing", "Default", "Standaard"]),
    ({"Existing", "Default"}, {"Existing", "Default", "Standaard"}),
])
async def test_saved_scene_registers_aliases_in_both_core_formats(monkeypatch, existing, expected):
    from custom_components.scene_library import scene

    registry = SimpleNamespace(
        async_get=Mock(return_value=SimpleNamespace(aliases=existing)),
        async_update_entity=Mock(),
    )
    expose = Mock()
    monkeypatch.setattr(scene.er, "async_get", lambda hass: registry)
    monkeypatch.setattr(scene.exposed_entities, "async_expose_entity", expose)
    runtime = SimpleNamespace(
        targets=SimpleNamespace(name=lambda target: "Living"),
        activator=SimpleNamespace(scene=lambda identifier: {"name": {"en": "Default", "nl": "Standaard"}}),
        hass=SimpleNamespace(config=SimpleNamespace(language="en")),
        store=SimpleNamespace(subscribe=Mock()),
        options={"expose_to_assist": True},
    )
    entity = scene.SavedScene(runtime, {"id": "saved", "target": {"area_id": "living"}, "name": "Evening"})
    entity.entity_id = "scene.evening"
    entity.hass = runtime.hass
    await entity.async_added_to_hass()
    registry.async_update_entity.assert_called_once_with("scene.evening", aliases=expected)
    expose.assert_called_once_with(runtime.hass, "conversation", "scene.evening", True)
