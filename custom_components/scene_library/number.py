"""Per-room runner controls."""

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.exceptions import ServiceValidationError

from .const import DOMAIN
from .entity import TargetEntity, setup_target_platform
from .services import translated_error


class RoomNumber(TargetEntity,NumberEntity):
    _attr_mode = NumberMode.SLIDER
    _attr_native_step = 1

    def __init__(self,runtime,key,target,control):
        self._attr_entity_registry_visible_default = control != "daylight_intensity"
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
                raise ServiceValidationError(
                    "Enable Daylight first", translation_domain=DOMAIN,
                    translation_key="enable_daylight_first",
                )
            self.runtime.daylight.update_persistent_options(self.key,{"intensity":value})
            await self.runtime.store.async_save()
            await self.runtime.daylight.apply(self.key)
            return
        try:
            await self.runtime.runners.update(self.target,**{self.control:value})
        except ValueError as err:
            translated_error(err)


async def async_setup_entry(hass,entry,async_add_entities):
    await setup_target_platform(hass,entry,async_add_entities,lambda runtime,key,target:[
        RoomNumber(runtime,key,target,control) for control in ("speed","brightness","daylight_intensity")
    ])
