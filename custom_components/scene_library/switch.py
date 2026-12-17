"""Room dynamic playback switch."""

from homeassistant.components.switch import SwitchEntity
from .entity import TargetEntity, setup_target_platform


class DynamicSwitch(TargetEntity,SwitchEntity):
    def __init__(self,runtime,key,target):
        super().__init__(runtime,key,target,"dynamic")

    @property
    def is_on(self):
        return bool(self.running)

    async def async_turn_on(self,**kwargs):
        recent = self.runtime.store.data["recentScenes"]
        if not recent:
            raise ValueError("Activate a palette scene first")
        await self.runtime.runners.play(self.target,self.runtime.activator.scene(recent[0]))

    async def async_turn_off(self,**kwargs):
        await self.runtime.runners.stop(self.target)


async def async_setup_entry(hass,entry,async_add_entities):
    await setup_target_platform(hass,entry,async_add_entities,
                                lambda runtime,key,target:[DynamicSwitch(runtime,key,target)])
