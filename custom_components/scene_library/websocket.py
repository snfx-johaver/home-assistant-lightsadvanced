"""Authenticated websocket API; handlers resolve the current entry runtime."""

import logging

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError, Unauthorized

from .const import DOMAIN
from .services import translated_error

_LOGGER = logging.getLogger(__name__)
SNAPSHOT_UPDATE_DELAY = 0.1


def get_runtime(hass):
    runtime = hass.data.get(DOMAIN, {}).get("runtime")
    if runtime is None:
        raise HomeAssistantError(
            "Scene Library is not loaded",
            translation_domain=DOMAIN,
            translation_key="not_loaded",
        )
    return runtime


def _require_admin(connection):
    if connection.user is None or not connection.user.is_admin:
        raise Unauthorized


def register_command(hass, name, schema, handler, *, admin=False):
    @websocket_api.websocket_command(
        {vol.Required("type"): f"{DOMAIN}/{name}", **schema}
    )
    @websocket_api.async_response
    async def command(hass, connection, msg):
        if admin:
            _require_admin(connection)
        try:
            result = await handler(get_runtime(hass), connection, msg)
            connection.send_result(msg["id"], result)
        except Unauthorized:
            raise
        except HomeAssistantError as err:
            connection.send_error(
                msg["id"], "invalid_request", str(err),
                translation_key=err.translation_key,
                translation_domain=err.translation_domain,
                translation_placeholders=err.translation_placeholders,
            )
        except vol.Invalid:
            _send_invalid_request(connection, msg["id"])
        except (ValueError, KeyError) as err:
            try:
                translated_error(err, only_if_known=True)
            except ServiceValidationError as translated:
                connection.send_error(
                    msg["id"], "invalid_request", str(translated),
                    translation_key=translated.translation_key,
                    translation_domain=translated.translation_domain,
                    translation_placeholders=translated.translation_placeholders,
                )
            else:
                _LOGGER.exception("Scene Library request %s failed validation unexpectedly", name)
                _send_invalid_request(connection, msg["id"])
        except OSError:
            _LOGGER.exception("Scene Library storage operation failed")
            connection.send_error(
                msg["id"], "storage_error", "Storage operation failed",
                translation_key="storage_error", translation_domain=DOMAIN,
            )

    websocket_api.async_register_command(hass, command)


def _send_invalid_request(connection, message_id):
    connection.send_error(
        message_id, "invalid_request", "Scene Library could not complete the request",
        translation_key="invalid_request", translation_domain=DOMAIN,
    )


def register(hass):
    async def bootstrap(runtime, connection, msg):
        return runtime.snapshot()

    register_command(hass, "bootstrap", {}, bootstrap)

    @websocket_api.websocket_command({vol.Required("type"): "scene_library/subscribe"})
    @websocket_api.async_response
    async def subscribe(hass, connection, msg):
        runtime = get_runtime(hass)
        initial = runtime.snapshot()
        pending = None

        @callback
        def update():
            nonlocal pending
            pending = None
            if current := hass.data.get(DOMAIN, {}).get("runtime"):
                connection.send_event(msg["id"], current.snapshot())

        @callback
        def schedule():
            nonlocal pending
            if pending is None:
                pending = hass.loop.call_later(SNAPSHOT_UPDATE_DELAY, update)

        unsubscribe = runtime.store.subscribe(schedule)

        @callback
        def stop():
            unsubscribe()
            if pending is not None:
                pending.cancel()

        connection.subscriptions[msg["id"]] = stop
        connection.send_result(msg["id"])
        connection.send_event(msg["id"], initial)

    websocket_api.async_register_command(hass, subscribe)

    async def search(runtime, connection, msg):
        return runtime.catalog.search(**{key: msg[key] for key in ("query", "category", "mood", "style", "occasion") if key in msg})

    register_command(hass, "catalog/search", {
        vol.Optional(key): vol.All(str, vol.Length(max=200))
        for key in ("query", "category", "mood", "style", "occasion")
    }, search)

    async def catalog_save(runtime, connection, msg):
        from .saved import save_catalog_scene
        return await save_catalog_scene(runtime, identifier=msg.get("scene"), name=msg["name"],
                                        slots=msg.get("slots"), uploads=msg.get("uploads"),
                                        playback=msg.get("playback"), categories=msg.get("categories"),
                                        moods=msg.get("moods"), occasions=msg.get("occasions"),
                                        styles=msg.get("styles"), room_default=msg.get("roomDefault"))

    register_command(hass, "catalog/save", {
        vol.Optional("scene"): str, vol.Required("name"): str,
        vol.Optional("slots"): list, vol.Optional("uploads"): dict, vol.Optional("categories"): [str],
        vol.Optional("moods"): [str], vol.Optional("occasions"): [str], vol.Optional("styles"): [str],
        vol.Optional("roomDefault"): bool,
        vol.Optional("playback"): {
            vol.Optional("dynamic"): bool,
            vol.Optional("brightness"): vol.Any(None, int, float),
            vol.Optional("brightness_mode"): str, vol.Optional("speed"): int,
        },
    }, catalog_save)

    async def recommendations(runtime, connection, msg):
        from .catalog import recommend

        target = next((target for target in runtime.targets.list() if target["id"] == msg["target_id"]), None)
        if target is None:
            raise HomeAssistantError(
                "Unknown target", translation_domain=DOMAIN, translation_key="unknown_target"
            )
        colour = sum(
            bool(set(runtime.hass.states.get(light).attributes.get("supported_color_modes", [])).intersection(
                {"hs", "xy", "rgb", "rgbw", "rgbww"}
            )) for light in target["lights"] if runtime.hass.states.get(light)
        )
        return recommend(runtime.catalog.scenes, name=target["name"], colour_lights=colour,
                         favourites=runtime.store.data["favourites"],
                         added=[scene["scene"] for scene in runtime.store.data["savedScenes"].values()
                                if scene["target"] == target["target"]])

    register_command(hass, "catalog/recommend", {vol.Required("target_id"):str}, recommendations)

    async def favourite(runtime, connection, msg):
        identifier = msg["scene"]
        if identifier not in runtime.catalog.by_id:
            raise HomeAssistantError(
                "Unknown scene", translation_domain=DOMAIN, translation_key="unknown_scene"
            )
        values = runtime.store.data["favourites"]
        if identifier in values:
            values.remove(identifier)
        else:
            values.append(identifier)
        await runtime.store.async_save()
        return values

    register_command(hass, "favourite/toggle", {vol.Required("scene"):str}, favourite)

    async def runner_speed(runtime, connection, msg):
        await runtime.runners.update(msg["target"], speed=msg["speed"])

    register_command(hass, "runner/speed", {
        vol.Required("target"):dict,
        vol.Required("speed"):vol.All(int, vol.Range(min=1, max=5)),
    }, runner_speed)

    async def preview(runtime, connection, msg):
        from .saved import scene_target

        target = scene_target(runtime,msg["scene"],msg["target"])
        scene = runtime.activator.scene(msg["scene"])
        if scene["type"] not in ("white","palette","custom","photo"):
            raise HomeAssistantError(
                "Only static scenes support preview",
                translation_domain=DOMAIN, translation_key="preview_static_only",
            )
        return await runtime.activator.preview(connection.user.id,target,scene)

    async def preview_end(runtime, connection, msg):
        await runtime.activator.preview_end(connection.user.id)

    register_command(hass,"scene/preview",{vol.Required("scene"):str,vol.Required("target"):dict},preview)
    register_command(hass,"scene/preview_end",{},preview_end)

    async def save(runtime, connection, msg):
        from .saved import save_scene
        return await save_scene(runtime, msg["target"], msg["scene"])

    async def delete(runtime, connection, msg):
        from .saved import delete_scene
        await delete_scene(runtime,msg["scene"],target=msg.get("target"))

    register_command(hass,"scene/save",{
        vol.Required("target"):dict,vol.Required("scene"):str,
    },save)
    async def update(runtime, connection, msg):
        raise HomeAssistantError("Edit this scene in the catalogue",
                                 translation_domain=DOMAIN, translation_key="catalog_edit_required")

    register_command(hass,"scene/update",{
        vol.Required("scene"):str,vol.Required("target"):dict,
        vol.Required("name"):vol.All(str,vol.Length(max=80)),vol.Required("dynamic"):bool,
        vol.Optional("uploads"):{vol.Required("thumb"):str,vol.Required("card"):str},
        vol.Optional("lights"):dict,
        vol.Optional("brightness"):vol.Any(None, int, float),
        vol.Optional("brightness_mode"):str,vol.Optional("speed"):int,
    },update)
    register_command(hass,"scene/delete",{vol.Required("scene"):str,vol.Optional("target"):dict},delete)

    async def reorder(runtime, connection, msg):
        from .saved import reorder_scene
        await reorder_scene(runtime,msg["scene"],msg["target"],msg["direction"])

    register_command(hass,"scene/reorder",{
        vol.Required("scene"):str,vol.Required("target"):dict,vol.Required("direction"):vol.In(("up","down")),
    },reorder)

    async def scene_image(runtime,connection,msg):
        await update(runtime,connection,msg)

    register_command(hass,"scene/image",{
        vol.Required("scene"):str,vol.Required("uploads"):{"thumb":str,"card":str},
    },scene_image)

    async def profiles(runtime,connection,msg):
        from .saved import target_key
        from .daylight.schema import validate_profile
        if msg.get("action","list")=="list":
            from .daylight.curves import defaults
            return {"profiles":runtime.daylight.profiles(),"defaults":defaults()}
        _require_admin(connection)
        target = msg.get("target")
        if not target:
            raise HomeAssistantError(
                "A target is required",
                translation_domain=DOMAIN,
                translation_key="target_required",
            )
        key = target_key(target)
        if msg["action"]=="delete":
            runtime.store.data["daylightProfiles"].pop(key,None)
            runtime.daylight.clear_profile_holds(key)
            runtime.daylight.overrides.pop(key,None)
            runtime.daylight.tokens.pop(key,None)
            runtime.owner.release([light for light in runtime.targets.resolve(target)
                                   if (owner:=runtime.owner.owners.get(light)) and owner.kind=="daylight"])
        else:
            settings = msg.get("profile",{})|{"target":target}
            if msg.get("preserve_state"):
                current = runtime.daylight.profiles().get(key,{})
                settings.update({field:current.get(field,False) for field in ("enabled","sleep")})
            profile = validate_profile(settings, localize=True)
            runtime.daylight.change(key,profile,persist=True)
        await runtime.store.async_save()
        return runtime.daylight.profiles()

    async def daylight_preview(runtime,connection,msg):
        from .daylight.schema import validate_profile
        from .daylight.curves import evaluate
        from datetime import timedelta
        profile = validate_profile(msg["profile"], localize=True)
        now,events = runtime.daylight.samples(profile)
        midnight = now.replace(hour=0,minute=0,second=0,microsecond=0)
        return [{"hour":index/4,**evaluate(midnight+timedelta(minutes=15*index),profile,events)}
                for index in range(96)]

    async def daylight_resume(runtime,connection,msg):
        return await runtime.daylight.resume(msg["target"])

    async def daylight_routine(runtime,connection,msg):
        return await runtime.daylight.routine(msg["target"],msg["routine"],msg.get("duration"))

    register_command(hass,"daylight/profiles",{
        vol.Optional("action",default="list"):vol.In(("list","save","delete")),
        vol.Optional("target"):dict,vol.Optional("profile"):dict,
        vol.Optional("preserve_state"):bool,
    },profiles)
    register_command(hass,"daylight/preview",{vol.Required("profile"):dict},daylight_preview)
    register_command(hass,"daylight/resume",{vol.Required("target"):dict},daylight_resume)
    register_command(hass,"daylight/routine",{
        vol.Required("target"):dict,vol.Required("routine"):vol.In(("wake_up","wind_down")),
        vol.Optional("duration"):vol.All(vol.Coerce(float),vol.Range(min=1,max=240)),
    },daylight_routine)

    async def daylight_toggle(runtime,connection,msg):
        from .saved import target_key
        from .daylight.curves import defaults
        key = target_key(msg["target"])
        profile = runtime.daylight.profiles().get(key,defaults()|{"target":msg["target"]})
        control = msg["control"]
        if control=="enabled" and msg.get("value") is False and not profile["enabled"]:
            return profile
        profile[control] = msg.get("value", not profile[control])
        if control=="sleep":
            profile["enabled"] = True
        changes = {control:profile[control]}
        if control=="sleep":
            changes["enabled"] = True
        if key in runtime.store.data["daylightProfiles"]:
            runtime.daylight.update_persistent_options(key,changes)
        else:
            runtime.daylight.change(key,profile,persist=True)
        if profile["enabled"]:
            await runtime.runners.stop(msg["target"])
            await runtime.daylight.resume(msg["target"])
        else:
            if token := runtime.daylight.tokens.get(key):
                runtime.owner.release([light for light, owner in runtime.owner.owners.items()
                                       if owner.kind=="daylight" and owner.token==token])
        await runtime.store.async_save()
        return profile

    register_command(hass,"daylight/toggle",{
        vol.Required("target"):dict,vol.Optional("control",default="enabled"):vol.In(("enabled","sleep")),
        vol.Optional("value"):bool,
    },daylight_toggle)

    async def upload_sign(runtime,connection,msg):
        from datetime import timedelta
        from homeassistant.components.http.auth import async_sign_path
        identifier = msg["image"]
        if identifier not in runtime.store.data["uploads"]:
            raise HomeAssistantError(
                "Unknown image", translation_domain=DOMAIN, translation_key="unknown_image"
            )
        return {"url":async_sign_path(runtime.hass,f"/api/scene_library/image/{identifier}",timedelta(minutes=30))}

    async def recent(runtime,connection,msg):
        return {key:runtime.store.data[key] for key in ("recentColours","recentScenes")}

    register_command(hass,"upload/sign",{vol.Required("image"):str},upload_sign)
    register_command(hass,"recent/get",{},recent)

    async def restore(runtime,connection,msg):
        from .defaults import restore_defaults
        return await restore_defaults(runtime,msg["target"])

    async def use(runtime,connection,msg):
        from .defaults import use_target
        await use_target(runtime,msg["target"])

    async def target_save(runtime,connection,msg):
        from .saved import target_key
        target = msg["target"]
        runtime.targets.resolve(target)
        settings = {key:msg[key] for key in ("order","exclude","positions","spatial_spread","color-rgb-only") if key in msg}
        runtime.store.data["targetSettings"][target_key(target)] = runtime.store.data["targetSettings"].get(target_key(target),{})|settings
        await runtime.store.async_save()
        return settings

    async def zone_save(runtime,connection,msg):
        from .targets import ALL_ROOMS
        if msg["id"] == ALL_ROOMS:
            raise ValueError("This room name is reserved")
        target = {key:value for key,value in msg["target"].items() if key!="zone_id"}
        runtime.targets.resolve(target)
        runtime.store.data["targets"][msg["id"]] = {**target,"name":msg["name"]}
        await runtime.store.async_save()

    async def pack_export(runtime,connection,msg):
        from .packs import export_pack
        return await export_pack(runtime,msg["scenes"])

    async def pack_import(runtime,connection,msg):
        from .packs import import_pack
        return await import_pack(runtime,msg["pack"],msg["target"])

    async def blueprint_import(runtime,connection,msg):
        from pathlib import Path
        import shutil
        name = msg["blueprint"]
        source = Path(__file__).parent/"blueprints"/"automation"/"scene_library"/f"{name}.yaml"
        destination = Path(runtime.hass.config.path("blueprints","automation","scene_library",f"{name}.yaml"))
        def copy():
            destination.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(source,destination)
        await runtime.hass.async_add_executor_job(copy)
        return {"blueprint":f"scene_library/{name}.yaml"}

    register_command(hass,"defaults/restore",{vol.Required("target"):dict},restore)
    register_command(hass,"target/use",{vol.Required("target"):dict},use)
    register_command(hass,"target/save",{
        vol.Required("target"):dict,vol.Optional("order"):[str],vol.Optional("exclude"):[str],
        vol.Optional("positions"):{str:{"x":vol.All(vol.Coerce(float),vol.Range(min=0,max=1)),
                                        "y":vol.All(vol.Coerce(float),vol.Range(min=0,max=1)),
                                        "h":vol.All(vol.Coerce(float),vol.Range(min=0,max=1))}},
        vol.Optional("spatial_spread"):bool,vol.Optional("color-rgb-only"):[str],
    },target_save)

    async def light_control(runtime,connection,msg):
        import asyncio
        from homeassistant.auth.permissions.const import POLICY_CONTROL
        from homeassistant.exceptions import Unauthorized
        from homeassistant.core import Context
        from .engine.capabilities import command
        from .engine.colour import hex_rgb
        from .targets import area_guard, is_all_rooms
        lights = runtime.targets.resolve(msg["target"])
        for light in lights:
            if not connection.user.permissions.check_entity(light,POLICY_CONTROL):
                raise Unauthorized(entity_id=light)
        action = msg.get("action","on")
        off = action=="off" or (action=="toggle" and any(runtime.hass.states.is_state(light,"on") for light in lights))
        if not lights:
            return {"applied_lights":[]}
        scope = {"scope":area_guard(runtime,msg["target"])} if is_all_rooms(msg["target"]) else {}
        token = runtime.owner.claim(lights,"manual",**scope)
        origin = Context(user_id=connection.user.id)
        sends,affected = [],[]
        for light in lights:
            state = runtime.hass.states.get(light)
            if not state or state.state in ("unknown","unavailable"):
                continue
            runtime.command_contexts[light] = (token,origin)
            service,data = command(state.attributes,
                rgb=hex_rgb(msg["colour"]) if "colour" in msg else None,
                kelvin=msg.get("kelvin"),
                brightness=0 if off else msg.get("brightness",(state.attributes.get("brightness") or 255)/255*100),
                transition=runtime.options["default_transition"])
            if "colour" not in msg and "kelvin" not in msg:
                for field in ("rgb_color","rgbw_color","rgbww_color","hs_color","xy_color","color_temp_kelvin"):
                    data.pop(field,None)
            sends.append(runtime.limiter.submit(light,token,service,data))
            affected.append(light)
        results = await asyncio.gather(*sends)
        if "colour" in msg:
            runtime.store.data["recentColours"] = list(dict.fromkeys([msg["colour"],*runtime.store.data["recentColours"]]))[:8]
        await runtime.store.async_save()
        return {"applied_lights":[light for light,applied in zip(affected,results) if applied]}

    register_command(hass,"light/control",{
        vol.Required("target"):dict,vol.Optional("action",default="on"):vol.In(("on","off","toggle")),
        vol.Optional("brightness"):vol.All(vol.Coerce(float),vol.Range(min=0,max=100)),
        vol.Optional("kelvin"):vol.All(vol.Coerce(float),vol.Range(min=1000,max=10000)),
        vol.Optional("colour"):vol.Match(r"^#[0-9a-fA-F]{6}$"),
    },light_control)
    register_command(hass,"zone/save",{
        vol.Required("id"):vol.All(str,vol.Match(r"^[a-z0-9_-]{1,60}$")),
        vol.Required("name"):vol.All(str,vol.Length(min=1,max=80)),vol.Required("target"):dict,
    },zone_save)
    register_command(hass,"pack/export",{vol.Required("scenes"):vol.All([str],vol.Length(min=1,max=256))},pack_export)
    register_command(hass,"pack/import",{vol.Required("target"):dict,vol.Required("pack"):str},pack_import,admin=True)
    register_command(hass,"blueprint/import",{vol.Required("blueprint"):vol.In(("mimic_presence","arrive_leave","sun_routine"))},blueprint_import,admin=True)

    async def migration_preview(runtime,connection,msg):
        return {"entries":runtime.migration.preview(),"journals":[
            {"id":key,"status":journal["status"]} for key,journal in
            runtime.store.data.get("migrationBackups",{}).items()
        ]}

    async def migration_apply(runtime,connection,msg):
        return await runtime.migration.apply(msg["entry_id"],
            acknowledge_unverified=msg["acknowledge_unverified"],disable_original=msg.get("disable_original",False),
            adopt_entity_ids=msg.get("adopt_entity_ids",False))

    async def migration_rollback(runtime,connection,msg):
        return await runtime.migration.rollback(msg["journal"])

    register_command(hass,"migration/preview",{},migration_preview,admin=True)
    register_command(hass,"migration/apply",{
        vol.Required("entry_id"):str,vol.Required("acknowledge_unverified"):bool,
        vol.Optional("disable_original",default=False):bool,vol.Optional("adopt_entity_ids",default=False):bool,
    },migration_apply,admin=True)
    register_command(hass,"migration/rollback",{vol.Required("journal"):str},migration_rollback,admin=True)
