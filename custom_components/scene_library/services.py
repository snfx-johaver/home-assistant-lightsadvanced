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

    from .daylight.schema import profile_schema,validate_profile
    from .saved import target_key
    from .daylight.curves import defaults

    async def daylight_apply(call):
        from .websocket import get_runtime
        runtime = get_runtime(hass)
        data = dict(call.data)
        target = data.pop("target",None)
        entities = data.pop("entity_id",None)
        keys = [target_key(target)] if target else [
            key for key in runtime.daylight.profiles()
            if entities is None or f"switch.{key}_daylight" in ([entities] if isinstance(entities,str) else entities)
        ]
        return {"applied_lights":[light for key in keys for light in await runtime.daylight.apply(key,**data)]}

    async def manual(call):
        from .websocket import get_runtime
        runtime = get_runtime(hass)
        lights = call.data.get("lights") or runtime.targets.resolve(call.data["target"])
        if call.data.get("manual_control",True):
            runtime.owner.claim(lights,"manual")
        else:
            runtime.owner.release(lights)
            for light in lights:
                await runtime.daylight.turned_on(light)
        await runtime.store.async_save()

    async def change(call):
        from .websocket import get_runtime
        runtime = get_runtime(hass)
        data = dict(call.data)
        target = data.pop("target")
        key = target_key(target)
        persist = data.pop("persist",False)
        mode = data.pop("use_defaults","current")
        base = defaults() if mode=="factory" else runtime.daylight.configuration.get(key,defaults()) if mode=="configuration" else runtime.daylight.profiles().get(key,defaults())
        profile = validate_profile(base|data|{"target":target})
        runtime.daylight.profiles()[key] = profile
        if persist:
            await runtime.store.async_save()
        else:
            runtime.store.notify()
        return profile

    async def routine(call):
        from .websocket import get_runtime
        return await get_runtime(hass).daylight.routine(**call.data)

    hass.services.async_register(DOMAIN,"daylight_apply",daylight_apply,schema=vol.Schema({
        vol.Optional("target"):TARGET,vol.Optional("entity_id"):vol.Any(str,[str]),
        vol.Optional("lights"):[str],vol.Optional("transition"):vol.All(vol.Coerce(float),vol.Range(min=0,max=3600)),
        vol.Optional("adapt_brightness",default=True):bool,vol.Optional("adapt_color",default=True):bool,
        vol.Optional("prefer_rgb_color"):bool,vol.Optional("turn_on_lights",default=False):bool,
    }),supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN,"set_manual_control",manual,schema=vol.Schema({
        vol.Optional("target"):TARGET,vol.Optional("lights"):[str],vol.Optional("manual_control",default=True):bool,
    }))
    changes = dict(profile_schema().schema)
    changes.update({
        vol.Required("target"):TARGET,vol.Optional("persist",default=False):bool,
        vol.Optional("use_defaults",default="current"):vol.In(("current","configuration","factory")),
    })
    hass.services.async_register(DOMAIN,"daylight_change_settings",change,schema=vol.Schema(changes),
                                 supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN,"daylight_routine",routine,schema=vol.Schema({
        vol.Required("target"):TARGET,vol.Required("routine"):vol.In(("wake_up","wind_down")),
        vol.Optional("duration",default=30):vol.All(vol.Coerce(float),vol.Range(min=1,max=240)),
    }),supports_response=SupportsResponse.OPTIONAL)

    async def pack_export(call):
        from .packs import export_pack
        from .websocket import get_runtime
        return await export_pack(get_runtime(hass),call.data["scenes"])

    async def pack_import(call):
        from .packs import import_pack
        from .websocket import get_runtime
        from homeassistant.exceptions import Unauthorized
        if call.context.user_id:
            user = await hass.auth.async_get_user(call.context.user_id)
            if not user or not user.is_admin:
                raise Unauthorized()
        return await import_pack(get_runtime(hass),call.data["pack"],call.data["target"])

    hass.services.async_register(DOMAIN,"export_pack",pack_export,schema=vol.Schema({
        vol.Required("scenes"):vol.All([str],vol.Length(min=1,max=256)),
    }),supports_response=SupportsResponse.ONLY)
    hass.services.async_register(DOMAIN,"import_pack",pack_import,schema=vol.Schema({
        vol.Required("target"):TARGET,vol.Required("pack"):str,
    }),supports_response=SupportsResponse.OPTIONAL)
