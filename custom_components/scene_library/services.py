"""Voluptuous-validated services usable without saved scene entities."""

import voluptuous as vol
from homeassistant.core import SupportsResponse
from homeassistant.exceptions import HomeAssistantError

from .const import DOMAIN

TARGET = vol.All(dict, vol.Length(min=1))
ACTIVATE_SCHEMA = vol.Schema({
    vol.Required("target"):TARGET, vol.Required("scene"):str,
    vol.Optional("dynamic",default=False):bool,
    vol.Optional("speed",default=3):vol.All(vol.Coerce(int),vol.Range(min=1,max=5)),
    vol.Optional("brightness"):vol.All(vol.Coerce(float),vol.Range(min=0,max=100)),
    vol.Optional("brightness_mode",default="scene"):vol.In(("scene","keep","only_on")),
    vol.Optional("transition"):vol.All(vol.Coerce(float),vol.Range(min=0,max=3600)),
})


def register(hass):
    async def activate(call):
        from .websocket import get_runtime

        runtime = get_runtime(hass)
        data = dict(call.data)
        scene = runtime.activator.scene(data.pop("scene"))
        dynamic = data.pop("dynamic",False)
        speed = data.pop("speed",3)
        try:
            if dynamic:
                return await runtime.runners.play(scene=scene,speed=speed,**data)
            return await runtime.activator.activate(scene=scene,**data)
        except ValueError as err:
            raise HomeAssistantError(str(err)) from err

    hass.services.async_register(DOMAIN,"activate",activate,schema=ACTIVATE_SCHEMA,
                                 supports_response=SupportsResponse.OPTIONAL)
