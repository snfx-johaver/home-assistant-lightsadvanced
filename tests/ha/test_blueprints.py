import pytest
pytest.importorskip("fcntl")
from pathlib import Path
from homeassistant.components.automation.config import AUTOMATION_BLUEPRINT_SCHEMA,async_validate_config_item
from homeassistant.components.blueprint.models import Blueprint,BlueprintInputs
from homeassistant.util.yaml import load_yaml


@pytest.mark.parametrize("name",["mimic_presence","arrive_leave","sun_routine"])
async def test_bundled_blueprints_validate_after_input_substitution(hass,name):
    root=Path(__file__).parents[2]/"custom_components"/"scene_library"/"blueprints"/"automation"/"scene_library"
    data=await hass.async_add_executor_job(load_yaml,str(root/f"{name}.yaml"))
    blueprint=Blueprint(data,schema=AUTOMATION_BLUEPRINT_SCHEMA,expected_domain="automation")
    supplied={"target":{"entity_id":["light.fixture"]},"person":"person.fixture","away":"input_boolean.away"}
    inputs=BlueprintInputs(blueprint,{"use_blueprint":{"input":{
        key:value for key,value in supplied.items() if key in blueprint.inputs
    }}})
    inputs.validate()
    assert await async_validate_config_item(hass,"automation",inputs.async_substitute())
