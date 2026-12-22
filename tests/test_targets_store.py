from types import SimpleNamespace
from unittest.mock import AsyncMock

from custom_components.scene_library.saved import target_key
from custom_components.scene_library.store import SceneStore, migrate
from custom_components.scene_library.targets import ALL_ROOMS, TargetResolver, area_guard, resolve
import pytest


def test_group_expansion_order_exclusions_and_cycle():
    states = {"light.group":{"entity_id":["light.a","light.b","light.group"]},
              "light.a":{}, "light.b":{}, "light.c":{}}
    entities = {"light.group":{"area_id":"living"}, "light.c":{"device_id":"device"}}
    devices = {"device":{"area_id":"kitchen","labels":["downstairs"]}}
    areas = {"living":{"floor_id":"ground"}, "kitchen":{"floor_id":"ground"}}
    assert resolve({"floor_id":"ground","order":["light.b"],"exclude":["light.c"]},
                   states,entities,devices,areas,{}) == ["light.b","light.a"]
    assert resolve({"label_id":"downstairs"},states,entities,devices,areas,{}) == ["light.c"]
    assert resolve({"zone_id":"z"},states,entities,devices,areas,
                   {"z":{"entity_id":["light.a"]}}) == ["light.a"]


def test_empty_target_does_not_mean_every_light():
    with pytest.raises(ValueError):
        resolve({}, {"light.a":{}},{},{},{},{})


def test_area_filter_applies_after_nested_groups_and_mixed_selectors():
    states = {"light.group":{"entity_id":{"light.inner","light.inherited","light.unassigned"}},
              "light.inner":{"entity_id":["light.group","light.overridden"]},
              "light.inherited":{}, "light.overridden":{}, "light.unassigned":{}}
    entities = {"light.group":{"area_id":"living"}, "light.inherited":{"device_id":"device"},
                "light.overridden":{"device_id":"device","area_id":"kitchen"}}
    devices = {"device":{"area_id":"living"}}
    assert resolve({"area_id":"living","entity_id":"light.unassigned"},
                   states,entities,devices,{},{}) == ["light.inherited"]
    assert resolve({"area_id":["living","kitchen"]},
                   states,entities,devices,{},{}) == ["light.inherited","light.overridden"]
    assert resolve({"entity_id":"light.group"},
                   states,entities,devices,{},{}) == ["light.inherited","light.overridden","light.unassigned"]


def test_empty_and_malformed_groups_are_not_resolved_as_individual_lights():
    states = {"light.empty":{"entity_id":[]}, "light.invalid":{"entity_id":None},
              "light.bad":{"entity_id":"light.a"}, "light.a":{}}
    assert resolve({"entity_id":["light.empty","light.invalid","light.bad"]},
                   states,{},{},{},{}) == []


def test_storage_defaults_are_isolated_and_invalid_data_is_not_silently_discarded():
    first = migrate(None)
    first["favourites"].append("scene")
    assert migrate(None)["favourites"] == []
    assert migrate({"future":True})["future"] is True
    with pytest.raises(ValueError):
        migrate({"targets":[]})


def test_all_room_groups_use_area_order_and_resolve_only_currently_on_members(monkeypatch):
    states = {"light.group":{"entity_id":["light.a","light.b","light.outside"]},
              "light.a":{}, "light.b":{}, "light.c":{}, "light.outside":{}}
    entities = {light:{"area_id":"living"} for light in ("light.group","light.a","light.b")}
    entities["light.c"]={"device_id":"bedroom-device"}
    devices = {"bedroom-device":{"area_id":"bedroom"}}
    areas = {key:{"name":key,"icon":None,"picture":None} for key in ("living","bedroom")}
    active = {"light.group","light.b","light.outside"}
    hass = SimpleNamespace(states=SimpleNamespace(is_state=lambda light,state:light in active and state=="on"),
                           config=SimpleNamespace(language="en"))
    store = SimpleNamespace(data=migrate({
        "targetSettings":{target_key({"area_id":"living"}):{"order":["light.b","light.a"]}},
    }))
    resolver = TargetResolver(hass, store)
    monkeypatch.setattr(resolver,"snapshots",lambda:(states,entities,devices,areas))
    from homeassistant.helpers import floor_registry, label_registry
    monkeypatch.setattr(floor_registry,"async_get",lambda _:SimpleNamespace(async_list_floors=list))
    monkeypatch.setattr(label_registry,"async_get",lambda _:SimpleNamespace(async_list_labels=list))
    all_rooms,*rooms = resolver.list()
    assert all_rooms["id"] == ALL_ROOMS
    assert all_rooms["groups"] == rooms
    assert all_rooms["lights"] == ["light.b","light.a","light.c"]
    assert resolver.resolve(all_rooms["target"]) == ["light.b"]
    assert resolver.resolve({**all_rooms["target"],"area_id":"bedroom"}) == []
    active.clear()
    active.add("light.c")
    assert resolver.resolve(all_rooms["target"]) == ["light.c"]


def test_all_guard_rechecks_off_state_and_area_before_commands(monkeypatch):
    from homeassistant.helpers import area_registry, entity_registry

    entity = SimpleNamespace(area_id="living",device_id=None)
    active = {"light.a"}
    hass = SimpleNamespace(states=SimpleNamespace(is_state=lambda light,state:light in active))
    monkeypatch.setattr(entity_registry,"async_get",lambda _:SimpleNamespace(async_get=lambda _:entity))
    monkeypatch.setattr(area_registry,"async_get",lambda _:SimpleNamespace(async_get_area=lambda area:area if area=="living" else None))
    permits = area_guard(SimpleNamespace(hass=hass,store=SimpleNamespace(data={"targets":{}})),{"zone_id":ALL_ROOMS})
    assert permits("light.a")
    active.clear()
    assert not permits("light.a")
    active.add("light.a")
    entity.area_id=None
    assert not permits("light.a")


async def test_catalogue_store_seeds_from_legacy_without_overwriting_rollback_state(monkeypatch):
    from homeassistant.helpers import storage

    old = {"favourites":["old-scene"]}
    stores = {key:SimpleNamespace(async_load=AsyncMock(return_value=data),async_save=AsyncMock())
              for key,data in {"scene_library":old,"scene_library.catalogue":None}.items()}
    monkeypatch.setattr(storage,"Store",lambda hass,version,key:stores[key])
    store = SceneStore(None)
    await store.async_load()
    assert store.needs_initial_save
    store.data["favourites"].append("new-scene")
    await store.async_save()
    assert old == {"favourites":["old-scene"]}
    stores["scene_library"].async_save.assert_not_awaited()
    stores["scene_library.catalogue"].async_load.return_value = store.data
    await store.async_load()
    assert not store.needs_initial_save and store.data["favourites"] == ["old-scene","new-scene"]
    stores["scene_library"].async_load.assert_awaited_once()
