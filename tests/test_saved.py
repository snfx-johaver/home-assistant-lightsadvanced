from types import SimpleNamespace
from unittest.mock import AsyncMock
import pytest
from custom_components.scene_library.saved import save_scene, delete_scene, target_key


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
    await delete_scene(runtime,saved["id"])
    assert not runtime.store.data["savedScenes"]
    with pytest.raises(ValueError):
        await save_scene(runtime,{"area_id":"living"},"not-real")


def test_target_key_is_order_independent():
    assert target_key({"entity_id":["light.b","light.a"]}) == target_key({"entity_id":["light.a","light.b"]})
