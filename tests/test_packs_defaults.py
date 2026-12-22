from io import BytesIO
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock
from zipfile import ZipFile
import pytest

from custom_components.scene_library.packs import decode_pack,export_pack,import_pack
from custom_components.scene_library.defaults import restore_defaults, seed_rooms, use_target
from custom_components.scene_library.saved import save_catalog_scene, target_key
from custom_components.scene_library.store import migrate
from custom_components.scene_library.catalog import Catalog


def test_pack_rejects_traversal_and_zip_bombs_before_extraction():
    buffer = BytesIO()
    with ZipFile(buffer,"w") as archive:
        archive.writestr("pack.json",json.dumps({"version":1,"scenes":[{}]}))
        archive.writestr("../escaped","bad")
    with pytest.raises(ValueError,match="Unsafe"):
        decode_pack(buffer.getvalue())


async def test_catalogue_pack_round_trip_and_default_restore_preserves_user_names():
    catalog = Catalog();catalog.load()
    async def executor(function,*args):
        return function(*args)
    runtime = SimpleNamespace(
        catalog=catalog,targets=SimpleNamespace(resolve=lambda target:["light.a"],list=lambda:[]),
        store=SimpleNamespace(data={"savedScenes":{},"uploads":{},"favourites":[]},async_save=AsyncMock()),
        hass=SimpleNamespace(async_add_executor_job=executor),
    )
    target={"area_id":"living"}
    await restore_defaults(runtime,target)
    assert tuple(saved["scene"] for saved in runtime.store.data["savedScenes"].values()) == catalog.default_scene_ids
    first=next(iter(runtime.store.data["savedScenes"]))
    runtime.store.data["savedScenes"][first]["name"]="Personal"
    runtime.store.data["savedScenes"][first].update(brightness=25,brightness_mode="only_on",speed=4)
    assert await restore_defaults(runtime,target)==[]
    assert runtime.store.data["savedScenes"][first]["name"]=="Personal"
    pack=await export_pack(runtime,[first])
    imported=await import_pack(runtime,pack["pack"],target)
    assert len(imported["imported"])==1
    restored=runtime.store.data["savedScenes"][imported["imported"][0]]
    assert set(restored)=={"id","scene","target"}
    definition=runtime.store.data["catalogScenes"][restored["scene"]]
    assert definition["name"]["en"]=="Personal"
    assert definition["playback"]=={"brightness":25,"brightness_mode":"only_on","speed":4}
    runtime.store.data["savedScenes"][first]["speed"]=6
    invalid=await export_pack(runtime,[first])
    before=dict(runtime.store.data["savedScenes"])
    with pytest.raises(ValueError,match="Speed"):
        await import_pack(runtime,invalid["pack"],target)
    assert runtime.store.data["savedScenes"]==before


async def test_default_scenes_backfill_rooms_once_and_preserve_existing_scenes():
    catalog = Catalog(); catalog.load()
    living, bedroom, new_room = ({"area_id":area} for area in ("living","bedroom","new"))
    zone = {"zone_id":"custom"}
    personal = {"id":"sunset","scene":"sunsets-savanna-sunset","target":living,"name":"Personal"}
    extra = {"id":"extra","scene":"cities-tokyo","target":living}
    runtime = SimpleNamespace(
        options={"starter_set":False}, catalog=catalog,
        targets=SimpleNamespace(resolve=lambda _:["light.a"],list=lambda:[
            {"target":target} for target in (living, bedroom, zone)
        ]),
        store=SimpleNamespace(data=migrate({
            "usedTargets":[target_key(living)],"savedScenes":{"sunset":personal,"extra":extra},
        }),async_save=AsyncMock()),
    )
    saved = runtime.store.data["savedScenes"]
    await seed_rooms(runtime)
    assert set(saved) == {"sunset","extra"}
    runtime.options["starter_set"] = True
    await seed_rooms(runtime)
    runtime.store.async_save.assert_awaited_once()
    assert saved["sunset"] == personal
    assert saved["extra"] == extra
    assert {item["scene"] for item in saved.values() if item["target"] == living} == set(catalog.default_scene_ids) | {"cities-tokyo"}
    assert tuple(item["scene"] for item in saved.values() if item["target"] == bedroom) == catalog.default_scene_ids
    assert not any(item["target"] == zone for item in saved.values())
    del saved["sunset"]
    await seed_rooms(runtime)
    await use_target(runtime, living)
    assert not any(item["target"] == living and item["scene"] == personal["scene"] for item in saved.values())
    await use_target(runtime, new_room)
    assert tuple(item["scene"] for item in saved.values() if item["target"] == new_room) == catalog.default_scene_ids


async def test_user_default_deploys_without_replacing_links_or_readding_on_edit():
    store = SimpleNamespace(data=migrate(None), async_save=AsyncMock())
    catalog = Catalog(store); catalog.load()
    living, bedroom, future = ({"area_id": key} for key in ("living", "bedroom", "future"))
    zone = {"zone_id": "custom"}
    runtime = SimpleNamespace(
        options={"starter_set":True}, catalog=catalog, store=store,
        targets=SimpleNamespace(resolve=lambda _:["light.a"], list=lambda:[
            {"target":target} for target in (living, bedroom, zone)
        ]),
    )
    await seed_rooms(runtime)
    scene = await save_catalog_scene(runtime, name="Twilight", slots=[{"brightness":40}],
                                     moods=["calm"], occasions=["christmas"], styles=["nature","pastel"],
                                     room_default=True)
    identifier = scene["id"]
    links = lambda: {link["id"]:link for link in store.data["savedScenes"].values() if link["scene"] == identifier}
    assert [link["target"] for link in links().values()] == [living, bedroom]
    assert catalog.default_scene_ids[-1] == identifier
    assert scene in catalog.search(mood="calm", occasion="christmas", style="pastel")
    del store.data["savedScenes"][next(iter(links()))]
    await save_catalog_scene(runtime, identifier=identifier, name="Evening", room_default=True)
    assert [link["target"] for link in links().values()] == [bedroom]
    await use_target(runtime, future)
    assert [link["target"] for link in links().values()] == [bedroom, future]
    await save_catalog_scene(runtime, identifier=identifier, name="Evening", room_default=False)
    assert identifier not in catalog.default_scene_ids
    assert [link["target"] for link in links().values()] == [bedroom, future]


async def test_defaults_selected_while_starters_disabled_deploy_once_when_enabled():
    store = SimpleNamespace(data=migrate(None), async_save=AsyncMock())
    catalog = Catalog(store); catalog.load()
    room = {"area_id":"living"}
    runtime = SimpleNamespace(options={"starter_set":True}, catalog=catalog, store=store,
                              targets=SimpleNamespace(resolve=lambda _:["light.a"], list=lambda:[{"target":room}]))
    await seed_rooms(runtime)
    runtime.options["starter_set"] = False
    kept, removed = [await save_catalog_scene(runtime, name=name, slots=[{"brightness":40}], room_default=True)
                     for name in ("Kept", "Removed")]
    await save_catalog_scene(runtime, identifier=removed["id"], name="Removed", room_default=False)
    await seed_rooms(runtime)
    assert not any(link["scene"] == kept["id"] for link in store.data["savedScenes"].values())
    runtime.options["starter_set"] = True
    await seed_rooms(runtime)
    assert not any(link["scene"] == removed["id"] for link in store.data["savedScenes"].values())
    link_id = next(key for key, link in store.data["savedScenes"].items() if link["scene"] == kept["id"])
    del store.data["savedScenes"][link_id]
    await seed_rooms(runtime)
    assert link_id not in store.data["savedScenes"]


async def test_changed_scene_images_survive_export_and_namespaced_import(tmp_path):
    from PIL import Image
    catalog=Catalog();catalog.load()
    directory=tmp_path/"scene_library"/"uploads"
    directory.mkdir(parents=True)
    uploads={}
    references={}
    for kind,dimensions in (("thumb",(256,256)),("card",(480,300))):
        identifier=("a" if kind=="thumb" else "b")*32
        image=BytesIO();Image.new("RGB",dimensions,(220,90,30)).save(image,"WEBP")
        (directory/f"{identifier}.webp").write_bytes(image.getvalue())
        uploads[identifier]={"kind":kind,"bytes":len(image.getvalue())}
        references[kind]=identifier
    async def executor(function,*args):
        return function(*args)
    runtime=SimpleNamespace(
        catalog=catalog,targets=SimpleNamespace(resolve=lambda target:["light.b"]),
        hass=SimpleNamespace(config=SimpleNamespace(path=lambda *parts:str(tmp_path.joinpath(*parts))),async_add_executor_job=executor),
        store=SimpleNamespace(data={"uploads":uploads,"savedScenes":{"saved":{
            "id":"saved","scene":"cities-tokyo","target":{"area_id":"living"},"uploads":references,
        }}},async_save=AsyncMock()),
    )
    from custom_components.scene_library.saved import migrate_room_scenes

    runtime.store.data["catalogScenes"] = {}
    migrate_room_scenes(runtime)
    packed=await export_pack(runtime,["saved"])
    result=await import_pack(runtime,packed["pack"],{"area_id":"bedroom"})
    saved=runtime.store.data["savedScenes"][result["imported"][0]]
    assert "uploads" not in saved
    imported=runtime.store.data["catalogScenes"][saved["scene"]]["uploads"]
    assert set(imported)=={"thumb","card"}
    assert set(imported.values()).isdisjoint(references.values())
    assert all((directory/f"{identifier}.webp").is_file() for identifier in imported.values())


async def test_pack_import_preserves_shared_slot_positions_in_smaller_room():
    from custom_components.scene_library.saved import save_scene
    from custom_components.scene_library.store import migrate

    async def executor(function,*args):
        return function(*args)

    store = SimpleNamespace(data=migrate(None), async_save=AsyncMock())
    catalog = Catalog(store)
    catalog.load()
    runtime = SimpleNamespace(catalog=catalog, store=store, hass=SimpleNamespace(async_add_executor_job=executor),
                              targets=SimpleNamespace(resolve=lambda target:["light.a"]),
                              options={"starter_set":False})
    definition = await save_catalog_scene(runtime, name="Portable", slots=[{"brightness":25},None,{"brightness":80}],
                                          categories=["forest", "ocean"], moods=["calm", "cozy"],
                                          occasions=["christmas", "halloween"], styles=["nature", "pastel"],
                                          room_default=True)
    links = [await save_scene(runtime, {"area_id":room}, definition["id"]) for room in ("one","two")]
    pack = await export_pack(runtime, [link["id"] for link in links])
    result = await import_pack(runtime, pack["pack"], {"area_id":"small"})
    scene_ids = {store.data["savedScenes"][link]["scene"] for link in result["imported"]}
    assert len(scene_ids) == 1
    imported = catalog.by_id[scene_ids.pop()]
    assert imported["lightSlots"] == definition["lightSlots"]
    assert imported["categories"] == ["forest", "ocean"]
    for field in ("moods", "occasions", "styles"):
        assert imported[field] == definition[field]
    assert imported["id"] not in catalog.default_scene_ids
