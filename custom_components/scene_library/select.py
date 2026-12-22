"""Select among scenes explicitly saved to one target."""

from homeassistant.components.select import SelectEntity
from homeassistant.exceptions import ServiceValidationError

from .const import DOMAIN
from .entity import TargetEntity, setup_target_platform


class SceneSelect(TargetEntity,SelectEntity):
    def __init__(self,runtime,key,target):
        super().__init__(runtime,key,target,"scene")

    @property
    def options(self):
        return [scene["id"] for scene in self.runtime.store.data["savedScenes"].values()
                if scene["target"] == self.target]

    @property
    def current_option(self):
        return self.running.get("saved_scene")

    async def async_select_option(self,option):
        if option not in self.options:
            raise ServiceValidationError(
                "Unknown saved scene", translation_domain=DOMAIN, translation_key="unknown_saved_scene",
            )
        await self.hass.services.async_call("scene_library","activate",{
            "target":self.target,"scene":option,
        },blocking=True)


async def async_setup_entry(hass,entry,async_add_entities):
    await setup_target_platform(hass,entry,async_add_entities,
                                lambda runtime,key,target:[SceneSelect(runtime,key,target)])
