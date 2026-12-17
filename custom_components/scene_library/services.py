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

    async def save(call):
        from .websocket import get_runtime
        from .saved import save_scene
        return await save_scene(get_runtime(hass),**call.data)

    async def delete(call):
        from .websocket import get_runtime
        from .saved import delete_scene
        await delete_scene(get_runtime(hass),call.data["scene"])

    hass.services.async_register(DOMAIN,"save_scene",save,schema=vol.Schema({
        vol.Required("target"):TARGET,vol.Required("scene"):str,
        vol.Optional("name"):vol.All(str,vol.Length(min=1,max=80)),vol.Optional("dynamic"):bool,
    }),supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN,"delete_scene",delete,schema=vol.Schema({vol.Required("scene"):str}))

    async def play(call):
        from .websocket import get_runtime
        runtime = get_runtime(hass)
        data = dict(call.data)
        scene = runtime.activator.scene(data.pop("scene"))
        data.pop("dynamic",None)
        return await runtime.runners.play(scene=scene,**data)

    async def stop(call):
        from .websocket import get_runtime
        await get_runtime(hass).runners.stop(call.data.get("target"))

    async def effect(call):
        from .websocket import get_runtime
        return await get_runtime(hass).runners.effect(**call.data)

    async def timer(call):
        from .websocket import get_runtime
        return await get_runtime(hass).timers.start(**call.data)

    hass.services.async_register(DOMAIN,"play",play,schema=ACTIVATE_SCHEMA,supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN,"stop",stop,schema=vol.Schema({vol.Optional("target"):TARGET}))
    hass.services.async_register(DOMAIN,"effect",effect,schema=vol.Schema({
        vol.Required("target"):TARGET,vol.Required("effect"):str,vol.Optional("base_colour"):str,
        vol.Optional("speed",default=3):vol.All(int,vol.Range(min=1,max=5)),
        vol.Optional("brightness"):vol.All(vol.Coerce(float),vol.Range(min=1,max=100)),
        vol.Optional("variant"):str,
    }),supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN,"light_timer",timer,schema=vol.Schema({
        vol.Required("target"):TARGET,vol.Required("minutes"):vol.All(vol.Coerce(float),vol.Range(min=.01,max=1440)),
        vol.Optional("end_action",default="off"):vol.In(("off","flash","scene","colour")),
        vol.Optional("scene"):str,vol.Optional("colour"):str,
    }),supports_response=SupportsResponse.OPTIONAL)
