"""Per-room runner controls."""

from homeassistant.components.number import NumberEntity, NumberMode
from .entity import TargetEntity, setup_target_platform


class RoomNumber(TargetEntity,NumberEntity):
    _attr_mode = NumberMode.SLIDER
    _attr_native_step = 1

    def __init__(self,runtime,key,target,control):
        super().__init__(runtime,key,target,control)
        self.control = control
        self._attr_native_min_value = 1 if control == "speed" else 0
        self._attr_native_max_value = 5 if control == "speed" else 100

    @property
    def native_value(self):
        if self.control=="daylight_intensity":
            return self.profile.get("intensity",100)
        return self.running.get(self.control,3 if self.control=="speed" else 100)

    async def async_set_native_value(self,value):
        if self.control=="daylight_intensity":
            profile = self.profile
            if not profile:
                raise ValueError("Enable Daylight first")
            self.runtime.daylight.update_persistent_options(self.key,{"intensity":value})
            await self.runtime.store.async_save()
            await self.runtime.daylight.apply(self.key)
            return
        await self.runtime.runners.update(self.target,**{self.control:value})


async def async_setup_entry(hass,entry,async_add_entities):
    await setup_target_platform(hass,entry,async_add_entities,lambda runtime,key,target:[
        RoomNumber(runtime,key,target,control) for control in ("speed","brightness","daylight_intensity")
    ])
