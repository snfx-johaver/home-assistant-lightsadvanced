import pytest
import voluptuous as vol
from custom_components.scene_library.services import ACTIVATE_SCHEMA


def test_native_and_nested_home_assistant_targets_have_the_same_intent():
    nested=ACTIVATE_SCHEMA({"scene":"cities-tokyo","target":{"area_id":"living"}})
    native=ACTIVATE_SCHEMA({"scene":"cities-tokyo","area_id":"living"})
    assert nested==native
    with pytest.raises(vol.Invalid,match="target"):
        ACTIVATE_SCHEMA({"scene":"cities-tokyo"})
    with pytest.raises(vol.Invalid,match="Conflicting"):
        ACTIVATE_SCHEMA({"scene":"cities-tokyo","area_id":"bedroom","target":{"area_id":"living"}})
