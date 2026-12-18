"""Active scene and light timer state."""

from homeassistant.components.sensor import SensorEntity
from .entity import TargetEntity, setup_target_platform


class RoomSensor(TargetEntity,SensorEntity):
    def __init__(self,runtime,key,target,kind):
        super().__init__(runtime,key,target,kind)
        self.kind = kind

    @property
    def native_value(self):
        if self.kind == "light_timer":
            return self.runtime.timers.snapshot().get(self.key,{}).get("ends_at")
        return self.running.get("scene")


async def async_setup_entry(hass,entry,async_add_entities):
    await setup_target_platform(hass,entry,async_add_entities,lambda runtime,key,target:[
        RoomSensor(runtime,key,target,kind) for kind in ("active_scene","light_timer")
    ])
