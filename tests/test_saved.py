from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest
import voluptuous as vol

from custom_components.scene_library.catalog import Catalog
from custom_components.scene_library.engine.activate import Activator
from custom_components.scene_library.saved import (
    delete_scene, migrate_room_scenes, reorder_scene, save_catalog_scene, save_scene, target_key,
)
from custom_components.scene_library.store import migrate
from custom_components.scene_library.targets import ALL_ROOMS


@pytest.fixture
def runtime():
    store = SimpleNamespace(data=migrate(None), async_save=AsyncMock(), subscribe=Mock())
    catalog = Catalog(store)
    catalog.load()
    result = SimpleNamespace(
        store=store, catalog=catalog,
        targets=SimpleNamespace(resolve=lambda _: ["light.b", "light.a", "light.c"], name=lambda _: "Living"),
        hass=SimpleNamespace(config=SimpleNamespace(language="en")), options={"expose_to_assist": True},
    )
    result.activator = Activator(result)
    return result


async def test_catalogue_edit_is_shared_by_two_links_and_native_entities(runtime):
    from custom_components.scene_library.scene import SavedScene

    scene = await save_catalog_scene(runtime, name="Twilight", slots=[{"colour":"#113388"}, None, {"brightness":43}])
    assert not runtime.store.data["savedScenes"]
    rooms = [{"area_id":"living"}, {"area_id":"bedroom"}]
    first, second = [await save_scene(runtime, room, scene["id"]) for room in rooms]
    assert await save_scene(runtime, rooms[0], scene["id"]) == first
    entities = [SavedScene(runtime, link) for link in (first, second)]
    for entity in entities:
        entity.async_write_ha_state = Mock()
    uploads = {"thumb":"thumb1", "card":"card1"}
    runtime.store.data["uploads"] = {identifier:{"kind":kind} for kind, identifier in uploads.items()}
    edited = await save_catalog_scene(runtime, identifier=scene["id"], name="Blue hour",
                                     uploads=uploads, playback={"speed":4,"brightness_mode":"only_on"})
    assert all(runtime.activator.scene(link["id"]) == edited for link in (first, second))
    for entity in entities:
        entity._refresh_name()
        assert entity.name == "Blue hour"
    assert edited["uploads"] == uploads
    assert edited["lightSlots"][1] is None
    assert set(first) == {"id", "scene", "target"}
    await delete_scene(runtime, first["id"], target=rooms[0])
    assert runtime.activator.scene(second["id"]) == edited
    assert runtime.activator.scene(scene["id"]) == edited


async def test_all_scene_shortcuts_can_be_added_when_every_light_is_off(runtime):
    runtime.targets.resolve = lambda _: []
    target = {"zone_id":ALL_ROOMS}
    link = await save_scene(runtime,target,"cities-tokyo")
    assert link["target"] == target
    assert runtime.activator.scene(link["id"])["id"] == "cities-tokyo"


async def test_custom_scene_is_searchable_in_each_assigned_category(runtime):
    scene = await save_catalog_scene(runtime, name="Twilight", slots=[{"brightness": 43}],
                                     categories=["ocean", "forest", "ocean"])
    assert scene["category"] == "custom"
    assert scene["categories"] == ["ocean", "forest"]
    for category in ("custom", "forest", "ocean"):
        assert runtime.catalog.search("Twilight", category=category) == [scene]
    with pytest.raises(vol.Invalid, match="categories"):
        await save_catalog_scene(runtime, identifier=scene["id"], name="Twilight", categories=["typo"])
    assert runtime.catalog.by_id[scene["id"]] == scene
    await save_catalog_scene(runtime, identifier=scene["id"], name="Twilight", categories=[])
    assert not runtime.catalog.search("Twilight", category="ocean")


def test_legacy_migration_preserves_variants_sparse_slots_and_link_identity(runtime):
    links = runtime.store.data["savedScenes"]
    living={"area_id":"living"}
    office={"area_id":"office"}
    links.update(
        a={"id":"a","scene":"cities-tokyo","target":living,"uploads":{"thumb":"a"},"order":2},
        b={"id":"b","scene":"cities-tokyo","target":office,"uploads":{"thumb":"b"},"speed":5,"dynamic":True},
        c={"id":"c","scene":"custom-1","target":living,"name":"Custom title",
           "custom":{"name":{"en":"Custom","nl":"Eigen"},"lights":{"light.a":{"brightness":35}}}},
    )
    assert migrate_room_scenes(runtime)
    assert not migrate_room_scenes(runtime)
    assert links["a"] == {"id":"a","scene":links["a"]["scene"],"target":living,"order":2}
    assert links["a"]["scene"] != links["b"]["scene"] != "cities-tokyo"
    assert runtime.activator.scene("a")["uploads"] == {"thumb":"a"}
    assert runtime.activator.scene("b")["playback"] == {"speed":5,"dynamic":True}
    assert runtime.activator.scene("c")["lightSlots"] == [None,{"brightness":35}]
    assert runtime.activator.scene("c")["name"]["en"] == "Custom title"
    assert "uploads" not in runtime.activator.scene("cities-tokyo")


@pytest.mark.parametrize("playback", [
    {"brightness":-1},{"brightness":101},{"brightness":float("nan")},{"brightness":True},
    {"brightness_mode":"unknown"},{"speed":0},{"speed":6},{"speed":2.5},{"speed":True},
])
async def test_invalid_playback_leaves_catalogue_unchanged(runtime, playback):
    with pytest.raises(ValueError):
        await save_catalog_scene(runtime, identifier="cities-tokyo", name="New", playback=playback)
    assert not runtime.store.data["catalogScenes"]
    runtime.store.async_save.assert_not_awaited()


def test_target_key_is_order_independent():
    assert target_key({"entity_id":["light.b","light.a"]}) == target_key({"entity_id":["light.a","light.b"]})


async def test_reorder_and_delete_are_target_scoped(runtime):
    living={"area_id":"living"}
    other={"area_id":"bedroom"}
    scenes={key:{"id":key,"scene":key,"target":target} for key,target in
            [("a",living),("outside",other),("b",living),("c",living)]}
    runtime.store.data["savedScenes"] = scenes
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


@pytest.mark.parametrize("existing", [["Existing"], {"Existing"}])
async def test_saved_scene_registers_aliases_in_both_core_formats(runtime, monkeypatch, existing):
    from custom_components.scene_library import scene

    registry = SimpleNamespace(async_get=Mock(return_value=SimpleNamespace(aliases=existing)),
                               async_update_entity=Mock())
    expose = Mock()
    monkeypatch.setattr(scene.er, "async_get", lambda hass: registry)
    monkeypatch.setattr(scene.exposed_entities, "async_expose_entity", expose)
    runtime.catalog.bundled["fixture"] = {"name":{"en":"Default","nl":"Standaard"}}
    saved = await save_scene(runtime, {"area_id":"living"}, "fixture")
    entity = scene.SavedScene(runtime, saved)
    entity.entity_id = "scene.default"
    entity.hass = runtime.hass
    await entity.async_added_to_hass()
    expected = ["Existing", "Standaard"] if isinstance(existing,list) else {"Existing","Standaard"}
    registry.async_update_entity.assert_called_once_with("scene.default", aliases=expected)
    expose.assert_called_once_with(runtime.hass, "conversation", "scene.default", True)
