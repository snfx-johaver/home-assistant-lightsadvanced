"""Room dynamic playback switch."""

from homeassistant.components.switch import SwitchEntity
from homeassistant.exceptions import ServiceValidationError
from .const import DOMAIN
from .entity import TargetEntity, setup_target_platform
from .saved import scene_target
from .services import translated_error


class DynamicSwitch(TargetEntity,SwitchEntity):
    def __init__(self,runtime,key,target):
        super().__init__(runtime,key,target,"dynamic")

    @property
    def is_on(self):
        return bool(self.running)

    async def async_turn_on(self,**kwargs):
        recent = self.runtime.store.data["recentScenes"]
        if not recent:
            raise ServiceValidationError(
                "Activate a palette scene first",
                translation_domain=DOMAIN,
                translation_key="activate_palette_first",
            )
        try:
            target = scene_target(self.runtime,recent[0],self.target)
            await self.runtime.runners.play(target,self.runtime.activator.scene(recent[0]))
        except ValueError as err:
            translated_error(err)

    async def async_turn_off(self,**kwargs):
        await self.runtime.runners.stop(self.target)


class DaylightSwitch(TargetEntity,SwitchEntity):
    _attr_entity_registry_visible_default = False

    def __init__(self,runtime,key,target,control):
        super().__init__(runtime,key,target,"daylight" if control=="enabled" else control)
        self.control = control

    @property
    def is_on(self):
        return self.profile.get(self.control,False)

    @property
    def extra_state_attributes(self):
        return self.runtime.daylight.attributes(self.key) if self.control=="enabled" else {}

    async def _set(self,value):
        from .daylight.curves import defaults
        profile = self.runtime.daylight.profiles().get(self.key,defaults()|{"target":self.target})
        profile[self.control] = value
        if self.key in self.runtime.store.data["daylightProfiles"]:
            self.runtime.daylight.update_persistent_options(self.key,{self.control:value})
        else:
            self.runtime.daylight.change(self.key,profile,persist=True)
        if self.control=="enabled":
            if value:
                await self.runtime.runners.stop(self.target)
                await self.runtime.daylight.resume(self.target)
            else:
                for light in self.runtime.targets.resolve(self.target):
                    if (owner:=self.runtime.owner.owners.get(light)) and owner.kind=="daylight":
                        self.runtime.owner.release([light],owner.token)
        elif self.control=="sleep" and profile["reset_manual_control_on_sleep_mode_change"]:
            lights = [
                light for light in self.runtime.targets.resolve(self.target)
                if (owner:=self.runtime.owner.owners.get(light))
                and (owner.kind=="manual" or (
                    owner.kind=="daylight" and light in self.runtime.manual.paused
                ))
            ]
            if lights:
                await self.runtime.daylight.resume({"entity_id":lights})
        await self.runtime.store.async_save()

    async def async_turn_on(self,**kwargs):
        await self._set(True)

    async def async_turn_off(self,**kwargs):
        await self._set(False)


async def async_setup_entry(hass,entry,async_add_entities):
    await setup_target_platform(hass,entry,async_add_entities,
                                lambda runtime,key,target:[DynamicSwitch(runtime,key,target),*[
                                    DaylightSwitch(runtime,key,target,control)
                                    for control in ("enabled","sleep","adapt_brightness","adapt_color")
                                ]])
