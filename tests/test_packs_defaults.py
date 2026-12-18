from io import BytesIO
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock
from zipfile import ZipFile
import pytest

from custom_components.scene_library.packs import decode_pack,export_pack,import_pack
from custom_components.scene_library.defaults import restore_defaults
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
    assert len(runtime.store.data["savedScenes"])==8
    first=next(iter(runtime.store.data["savedScenes"]))
    runtime.store.data["savedScenes"][first]["name"]="Personal"
    runtime.store.data["savedScenes"][first].update(brightness=25,brightness_mode="only_on",speed=4)
    assert await restore_defaults(runtime,target)==[]
    assert runtime.store.data["savedScenes"][first]["name"]=="Personal"
    pack=await export_pack(runtime,[first])
    imported=await import_pack(runtime,pack["pack"],target)
    assert len(imported["imported"])==1
    restored=runtime.store.data["savedScenes"][imported["imported"][0]]
    assert restored["name"]=="Personal"
    assert (restored["brightness"],restored["brightness_mode"],restored["speed"])==(25,"only_on",4)
    runtime.store.data["savedScenes"][first]["speed"]=6
    invalid=await export_pack(runtime,[first])
    before=dict(runtime.store.data["savedScenes"])
    with pytest.raises(ValueError,match="Speed"):
        await import_pack(runtime,invalid["pack"],target)
    assert runtime.store.data["savedScenes"]==before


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
    packed=await export_pack(runtime,["saved"])
    result=await import_pack(runtime,packed["pack"],{"area_id":"bedroom"})
    saved=runtime.store.data["savedScenes"][result["imported"][0]]
    assert set(saved["uploads"])=={"thumb","card"}
    assert set(saved["uploads"].values()).isdisjoint(references.values())
    assert all((directory/f"{identifier}.webp").is_file() for identifier in saved["uploads"].values())
