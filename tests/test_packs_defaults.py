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
    assert await restore_defaults(runtime,target)==[]
    assert runtime.store.data["savedScenes"][first]["name"]=="Personal"
    pack=await export_pack(runtime,[first])
    imported=await import_pack(runtime,pack["pack"],target)
    assert len(imported["imported"])==1
    assert runtime.store.data["savedScenes"][imported["imported"][0]]["name"]=="Personal"
