"""Voluptuous-validated services usable without saved scene entities."""

import voluptuous as vol
from homeassistant.core import SupportsResponse
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError

from .const import DOMAIN
from .errors import ValidationError

TARGET = vol.All(dict, vol.Length(min=1))
SELECTORS = ("entity_id","area_id","device_id","floor_id","label_id")


def translated_error(error, *, only_if_known=False):
    """Convert service runtime failures to Home Assistant exception translations."""
    if isinstance(error, (HomeAssistantError, ServiceValidationError)):
        raise error
    if isinstance(error, ValidationError):
        raise ServiceValidationError(
            str(error),
            translation_domain=DOMAIN,
            translation_key=error.translation_key,
            translation_placeholders=error.translation_placeholders,
        ) from error
    message = str(error)
    key = "service_error"
    placeholders = None
    if isinstance(error, vol.Invalid):
        if only_if_known:
            return
        key = "invalid_profile"
    exact = {
        "Unknown scene": ("unknown_scene", None),
        "Unknown catalogue scene": ("unknown_catalogue_scene", None),
        "Unknown saved scene": ("unknown_saved_scene", None),
        "A target is required": ("target_required", None),
        "Target has no lights": ("target_no_lights", None),
        "Unknown upload": ("unknown_upload", None),
        "Unknown Daylight switch": ("unknown_daylight_switch", None),
        "Unknown Daylight profile": ("unknown_daylight_profile", None),
        "Invalid routine": ("invalid_daylight_routine", None),
        "Invalid routine duration": ("invalid_daylight_routine_duration", None),
        "Home location is required for sun-based daylight curves": ("daylight_home_required", None),
        "Sunset must precede the next sunrise": ("daylight_solar_order", None),
        "Sunrise must precede the next sunset": ("daylight_solar_order", None),
        "Solar events overlap or are out of order": ("daylight_solar_order", None),
        "Dynamic playback requires a palette": ("dynamic_palette_required", None),
        "No runner is active in this room": ("no_active_runner", None),
        "Unknown effect": ("unknown_effect", None),
        "Scene is required": ("timer_scene_required", None),
        "Invalid timer action": ("invalid_timer_action", None),
        "Timer must be between 0 and 1440 minutes": ("invalid_timer_duration", None),
        "Invalid base64 pack": ("invalid_base64_pack", None),
        "Invalid pack": ("invalid_pack", None),
        "Select at least one saved scene": ("pack_scene_required", None),
        "Pack exceeds 20 MB": ("pack_too_large", None),
        "Pack exceeds unpacked budget": ("pack_unpacked_too_large", None),
        "Missing or duplicate pack manifest": ("invalid_pack_manifest", None),
        "Unsafe pack path": ("unsafe_pack_path", None),
        "Unexpected pack member": ("unexpected_pack_member", None),
        "Oversized pack image": ("oversized_pack_image", None),
        "Unsupported pack version": ("unsupported_pack_version", None),
        "Invalid pack scenes/images": ("invalid_pack_scenes_images", None),
        "Missing pack image": ("missing_pack_image", None),
        "Unreferenced pack files": ("unreferenced_pack_files", None),
        "Custom scene contains lights outside its target": ("custom_scene_target_mismatch", None),
        "Nested zones are not supported": ("nested_zones_not_supported", None),
        "Brightness must be between 0 and 100": ("invalid_scene_brightness", None),
        "Invalid brightness mode": ("invalid_scene_brightness_mode", None),
        "Speed must be an integer between 1 and 5": ("invalid_scene_speed", None),
        "Saved scene belongs to a different target": ("saved_scene_target_mismatch", None),
        "Scene name must be at most 80 characters": ("scene_name_too_long", None),
        "Scene name must be between 1 and 80 characters": ("catalog_scene_name_invalid", None),
        "A scene needs at least one light slot": ("catalog_slots_required", None),
        "This room name is reserved": ("reserved_room", None),
        "Dynamic must be a boolean": ("invalid_scene_dynamic", None),
        "Only custom scenes support per-light editing": ("custom_scene_edit_required", None),
        "Both photo sizes are required": ("scene_photo_sizes_required", None),
        "This scene's artwork cannot be changed": ("scene_artwork_locked", None),
        "Scene is not saved in this target": ("scene_not_saved_in_target", None),
        "Invalid reorder direction": ("invalid_scene_reorder_direction", None),
        "Scene cannot be moved further": ("scene_reorder_limit", None),
        "Unknown pack image": ("unknown_pack_image", None),
        "Invalid custom scene": ("invalid_custom_scene", None),
        "Invalid scene": ("invalid_scene", None),
        "Invalid image references": ("invalid_pack_images", None),
        "Invalid scene name": ("invalid_scene_name", None),
        "Invalid xy colour": ("invalid_colour", None),
        "Expected #RRGGBB colour": ("invalid_colour", None),
    }
    recognized = False
    if message in exact:
        key, placeholders = exact[message]
        recognized = True
    elif message.startswith("Unknown effect: "):
        key = "unknown_effect"
        recognized = True
    elif message.startswith("Unknown zone: "):
        key = "unknown_target"
        recognized = True
    elif message.startswith("Unsupported wake-up source: "):
        key = "daylight_profile_wake_up_source"
        recognized = True
    if only_if_known and not recognized:
        return
    raise ServiceValidationError(
        message,
        translation_domain=DOMAIN,
        translation_key=key,
        translation_placeholders=placeholders,
    )


def target_schema(fields, *, required=True):
    """Accept both service data.target and Home Assistant's native target block."""
    def normalize(data):
        target = dict(data.pop("target",{}))
        for key in SELECTORS:
            if key in data:
                if key in target and target[key]!=data[key]:
                    raise ServiceValidationError(
                        "Conflicting target selectors",
                        translation_domain=DOMAIN,
                        translation_key="conflicting_target_selectors",
                    )
                target[key] = data.pop(key)
        if required and not target:
            raise ServiceValidationError(
                "A target is required",
                translation_domain=DOMAIN,
                translation_key="target_required",
            )
        if target:
            data["target"] = target
        return data
    schema = {vol.Optional("target"):TARGET,
              **{vol.Optional(key):vol.Any(str,[str]) for key in SELECTORS},**fields}
    return vol.Schema(vol.All(vol.Schema(schema),normalize))


ACTIVATE_SCHEMA = target_schema({
    vol.Required("scene"):str,
    vol.Optional("dynamic"):bool,
    vol.Optional("speed"):vol.All(vol.Coerce(int),vol.Range(min=1,max=5)),
    vol.Optional("brightness"):vol.All(vol.Coerce(float),vol.Range(min=0,max=100)),
    vol.Optional("brightness_mode"):vol.In(("scene","keep","only_on")),
    vol.Optional("transition"):vol.All(vol.Coerce(float),vol.Range(min=0,max=3600)),
})


def register(hass):
    def apply_saved_options(runtime, identifier, scene, data):
        saved = scene.get("playback", {}) | runtime.store.data.get("savedScenes", {}).get(identifier, {})
        data.setdefault("dynamic",saved.get("dynamic",False))
        data.setdefault("speed",saved.get("speed",3))
        data.setdefault("brightness_mode",saved.get("brightness_mode","scene"))
        if "brightness" not in data and data["brightness_mode"] != "keep" and saved.get("brightness") is not None:
            data["brightness"] = saved["brightness"]

    async def activate(call):
        from .websocket import get_runtime
        from .saved import scene_target

        runtime = get_runtime(hass)
        data = dict(call.data)
        try:
            identifier = data.pop("scene")
            static = data.get("dynamic") is False
            data["target"] = scene_target(runtime,identifier,data["target"])
            scene = runtime.activator.scene(identifier)
            apply_saved_options(runtime,identifier,scene,data)
            dynamic = data.pop("dynamic",False)
            speed = data.pop("speed",3)
            if dynamic:
                return await runtime.runners.play(scene=scene,speed=speed,**data)
            if scene["type"] == "effect":
                data["speed"] = speed
            if static:
                data["start_effects"] = False
            return await runtime.activator.activate(scene=scene,**data)
        except (ValueError, vol.Invalid) as err:
            translated_error(err)

    hass.services.async_register(DOMAIN,"activate",activate,schema=ACTIVATE_SCHEMA,
                                 supports_response=SupportsResponse.OPTIONAL)

    async def save(call):
        from .websocket import get_runtime
        from .saved import save_scene
        try:
            return await save_scene(get_runtime(hass),**call.data)
        except (ValueError, vol.Invalid) as err:
            translated_error(err)

    async def delete(call):
        from .websocket import get_runtime
        from .saved import delete_scene
        try:
            await delete_scene(get_runtime(hass),call.data["scene"])
        except (ValueError, vol.Invalid) as err:
            translated_error(err)

    hass.services.async_register(DOMAIN,"save_scene",save,schema=vol.Schema({
        vol.Required("target"):TARGET,vol.Required("scene"):str,
    }),supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN,"delete_scene",delete,schema=vol.Schema({vol.Required("scene"):str}))

    async def play(call):
        from .websocket import get_runtime
        from .saved import scene_target
        runtime = get_runtime(hass)
        data = dict(call.data)
        try:
            identifier = data.pop("scene")
            data["target"] = scene_target(runtime,identifier,data["target"])
            scene = runtime.activator.scene(identifier)
            apply_saved_options(runtime,identifier,scene,data)
            data.pop("dynamic",None)
            return await runtime.runners.play(scene=scene,**data)
        except (ValueError, vol.Invalid) as err:
            translated_error(err)

    async def stop(call):
        from .websocket import get_runtime
        runtime = get_runtime(hass)
        target = call.data.get("target")
        if target and "entity_id" in target:
            entities = target["entity_id"]
            entities = [entities] if isinstance(entities,str) else entities
            scenes = [entity for entity in entities if entity.startswith("scene.")]
            for entity in scenes:
                state = hass.states.get(entity)
                if not state or "scene_library_target" not in state.attributes:
                    raise ServiceValidationError(
                        f"Unknown Scene Library scene entity: {entity}",
                        translation_domain=DOMAIN,
                        translation_key="unknown_scene_entity",
                        translation_placeholders={"entity_id": entity},
                    )
                await runtime.runners.stop(state.attributes["scene_library_target"])
            if scenes:
                lights = [entity for entity in entities if entity not in scenes]
                target = {**target,"entity_id":lights}
                if not lights and len(target)==1:
                    return
        await runtime.runners.stop(target)

    async def effect(call):
        from .websocket import get_runtime
        try:
            return await get_runtime(hass).runners.effect(**call.data)
        except (ValueError, vol.Invalid) as err:
            translated_error(err)

    async def timer(call):
        from .websocket import get_runtime
        try:
            return await get_runtime(hass).timers.start(**call.data)
        except (ValueError, vol.Invalid) as err:
            translated_error(err)

    hass.services.async_register(DOMAIN,"play",play,schema=ACTIVATE_SCHEMA,supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN,"stop",stop,schema=target_schema({},required=False))
    hass.services.async_register(DOMAIN,"effect",effect,schema=target_schema({
        vol.Required("effect"):str,vol.Optional("base_colour"):str,
        vol.Optional("speed",default=3):vol.All(int,vol.Range(min=1,max=5)),
        vol.Optional("brightness"):vol.All(vol.Coerce(float),vol.Range(min=1,max=100)),
        vol.Optional("variant"):str,
    }),supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN,"light_timer",timer,schema=target_schema({
        vol.Required("minutes"):vol.All(vol.Coerce(float),vol.Range(min=.01,max=1440)),
        vol.Optional("end_action",default="off"):vol.In(("off","flash","scene","colour")),
        vol.Optional("scene"):str,vol.Optional("colour"):str,
    }),supports_response=SupportsResponse.OPTIONAL)

    from .daylight.schema import profile_schema,validate_profile
    from .saved import target_key
    from .daylight.curves import defaults

    def profile_keys(runtime,target=None,entities=None):
        if target:
            return [target_key(target)]
        if entities is None:
            return list(runtime.daylight.profiles())
        from homeassistant.helpers import entity_registry as er
        registry = er.async_get(hass)
        requested = {entities} if isinstance(entities,str) else set(entities)
        selected = {
            registry.async_get_entity_id("switch",DOMAIN,f"{key}_daylight"):key
            for key in runtime.daylight.profiles()
        }
        if requested-set(selected):
            raise ServiceValidationError(
                "Unknown Daylight switch",
                translation_domain=DOMAIN,
                translation_key="unknown_daylight_switch",
            )
        return [selected[entity] for entity in requested]

    async def daylight_apply(call):
        from .websocket import get_runtime
        runtime = get_runtime(hass)
        data = dict(call.data)
        target = data.pop("target",None)
        entities = data.pop("entity_id",None)
        keys = profile_keys(runtime,target,entities)
        if "lights" in data:
            data["lights"] = runtime.targets.resolve({"entity_id":data["lights"]})
        return {"applied_lights":[light for key in keys for light in await runtime.daylight.apply(key,**data)]}

    async def manual(call):
        from .websocket import get_runtime
        runtime = get_runtime(hass)
        if call.data.get("lights"):
            lights = runtime.targets.resolve({"entity_id":call.data["lights"]})
        elif call.data.get("target"):
            lights = runtime.targets.resolve(call.data["target"])
        else:
            lights = list(dict.fromkeys(
                light for key in profile_keys(runtime,entities=call.data.get("entity_id"))
                for light in runtime.targets.resolve(runtime.daylight.profiles()[key]["target"])
            ))
        if call.data.get("manual_control",True):
            for light in lights:
                runtime.manual.take_control(light)
        else:
            for light in lights:
                runtime.manual.clear_reset(light)
            await runtime.daylight.resume({"entity_id":lights})
        await runtime.store.async_save()

    async def change(call):
        from .websocket import get_runtime
        runtime = get_runtime(hass)
        data = dict(call.data)
        target = data.pop("target",None)
        entities = data.pop("entity_id",None)
        persist = data.pop("persist",False)
        mode = data.pop("use_defaults","current")
        profiles = {}
        for key in profile_keys(runtime,target,entities):
            current = runtime.daylight.profiles().get(key)
            resolved_target = target or current["target"]
            base = defaults() if mode=="factory" else runtime.daylight.configuration.get(key,defaults()) if mode=="configuration" else current or defaults()
            try:
                profiles[key] = validate_profile(base|data|{"target":resolved_target}, localize=True)
            except (ValueError, vol.Invalid) as err:
                translated_error(err)
        for key,profile in profiles.items():
            runtime.daylight.change(key,profile,persist=persist)
        if persist:
            await runtime.store.async_save()
        else:
            runtime.store.notify()
        return profiles

    async def routine(call):
        from .websocket import get_runtime
        try:
            return await get_runtime(hass).daylight.routine(**call.data)
        except (ValueError, vol.Invalid) as err:
            translated_error(err)

    hass.services.async_register(DOMAIN,"daylight_apply",daylight_apply,schema=vol.Schema({
        vol.Optional("target"):TARGET,vol.Optional("entity_id"):vol.Any(str,[str]),
        vol.Optional("lights"):[str],vol.Optional("transition"):vol.All(vol.Coerce(float),vol.Range(min=0,max=3600)),
        vol.Optional("adapt_brightness",default=True):bool,vol.Optional("adapt_color",default=True):bool,
        vol.Optional("prefer_rgb_color"):bool,vol.Optional("turn_on_lights",default=False):bool,
    }),supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN,"set_manual_control",manual,schema=vol.Schema({
        vol.Optional("target"):TARGET,vol.Optional("entity_id"):vol.Any(str,[str]),
        vol.Optional("lights"):[str],vol.Optional("manual_control",default=True):bool,
    }))
    changes = {key:value for key,value in profile_schema().schema.items() if key.schema!="target"}
    changes.update({
        vol.Optional("target"):TARGET,vol.Optional("entity_id"):vol.Any(str,[str]),vol.Optional("persist",default=False):bool,
        vol.Optional("use_defaults",default="current"):vol.In(("current","configuration","factory")),
    })
    hass.services.async_register(DOMAIN,"daylight_change_settings",change,schema=vol.Schema(changes),
                                 supports_response=SupportsResponse.OPTIONAL)
    hass.services.async_register(DOMAIN,"daylight_routine",routine,schema=vol.Schema({
        vol.Required("target"):TARGET,vol.Required("routine"):vol.In(("wake_up","wind_down")),
        vol.Optional("duration"):vol.All(vol.Coerce(float),vol.Range(min=1,max=240)),
    }),supports_response=SupportsResponse.OPTIONAL)

    async def pack_export(call):
        from .packs import export_pack
        from .websocket import get_runtime
        try:
            return await export_pack(get_runtime(hass),call.data["scenes"])
        except (ValueError, vol.Invalid) as err:
            translated_error(err)

    async def pack_import(call):
        from .packs import import_pack
        from .websocket import get_runtime
        from homeassistant.exceptions import Unauthorized
        if call.context.user_id:
            user = await hass.auth.async_get_user(call.context.user_id)
            if not user or not user.is_admin:
                raise Unauthorized()
        try:
            return await import_pack(get_runtime(hass),call.data["pack"],call.data["target"])
        except (ValueError, vol.Invalid) as err:
            translated_error(err)

    hass.services.async_register(DOMAIN,"export_pack",pack_export,schema=vol.Schema({
        vol.Required("scenes"):vol.All([str],vol.Length(min=1,max=256)),
    }),supports_response=SupportsResponse.ONLY)
    hass.services.async_register(DOMAIN,"import_pack",pack_import,schema=vol.Schema({
        vol.Required("target"):TARGET,vol.Required("pack"):str,
    }),supports_response=SupportsResponse.OPTIONAL)
