from custom_components.scene_library.store import migrate
from custom_components.scene_library.targets import resolve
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
