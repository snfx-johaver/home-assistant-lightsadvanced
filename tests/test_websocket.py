"""Tests for Scene Library websocket error responses."""

import json
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock

import pytest
import voluptuous as vol
from homeassistant.components.websocket_api.messages import error_message
from homeassistant.exceptions import HomeAssistantError

from custom_components.scene_library import websocket
from custom_components.scene_library.catalog import Catalog
from custom_components.scene_library.daylight.migrate import MigrationManager
from custom_components.scene_library.store import migrate


def test_translation_keys_match_source_and_websocket_errors_are_localized():
    root = Path(__file__).parents[1] / "custom_components" / "scene_library"
    source = json.loads((root / "strings.json").read_text(encoding="utf-8"))
    english = json.loads((root / "translations" / "en.json").read_text(encoding="utf-8"))
    dutch = json.loads((root / "translations" / "nl.json").read_text(encoding="utf-8"))

    def keys(value, prefix=""):
        return {
            path
            for name, child in value.items()
            for path in (
                keys(child, f"{prefix}{name}.")
                if isinstance(child, dict)
                else (f"{prefix}{name}",)
            )
        }

    assert keys(source) == keys(english) == keys(dutch)
    assert set(source["exceptions"]) == set(english["exceptions"]) == set(dutch["exceptions"])
    assert all(
        dutch["exceptions"][key]["message"] != english["exceptions"][key]["message"]
        for key in source["exceptions"]
    )
    for catalog in (source, english, dutch):
        message = catalog["exceptions"]["migration_unrecognised_options"]["message"]
        assert "test_option" in message.format(options="test_option")


@pytest.fixture
def commands(monkeypatch):
    registered = {}
    def command(schema):
        def decorate(func):
            func.command_type = next(value for key, value in schema.items() if str(key) == "type")
            func.command_schema = vol.Schema(schema)
            return func
        return decorate
    monkeypatch.setattr(websocket.websocket_api, "websocket_command", command)
    monkeypatch.setattr(websocket.websocket_api, "async_response", lambda func: func)
    monkeypatch.setattr(
        websocket.websocket_api, "async_register_command",
        lambda hass, func: registered.setdefault(func.command_type, func),
    )
    hass = SimpleNamespace(data={})
    websocket.register(hass)
    return hass, registered


@pytest.mark.parametrize(
    ("name", "msg", "key", "message"),
    [
        ("bootstrap", {}, "not_loaded", "Scene Library is not loaded"),
        ("catalog/recommend", {"target_id": "missing"}, "unknown_target", "Unknown target"),
        ("favourite/toggle", {"scene": "missing"}, "unknown_scene", "Unknown scene"),
        ("scene/preview", {"scene": "dynamic", "target": {}}, "preview_static_only", "Only static scenes support preview"),
        ("scene/image", {"scene": "saved", "uploads": {"thumb": "missing", "card": "missing"}}, "catalog_edit_required", "Edit this scene in the catalogue"),
        ("upload/sign", {"image": "missing"}, "unknown_image", "Unknown image"),
        ("daylight/profiles", {"action": "save"}, "target_required", "A target is required"),
    ],
)
async def test_translatable_websocket_errors(commands, name, msg, key, message):
    hass, handlers = commands
    if key != "not_loaded":
        hass.data["scene_library"] = {"runtime": SimpleNamespace(
            targets=SimpleNamespace(list=lambda: []),
            catalog=SimpleNamespace(by_id={}),
            activator=SimpleNamespace(scene=lambda scene: {"type": "dynamic"}),
            store=SimpleNamespace(data={"savedScenes": {"saved": {"name": "Saved"}}, "uploads": {}}),
        )}
    connection = SimpleNamespace(send_result=Mock(), send_error=Mock(), user=SimpleNamespace(is_admin=True))
    await handlers[f"scene_library/{name}"](hass, connection, {"id": 1, **msg})
    call = connection.send_error.call_args
    error = error_message(*call.args, **call.kwargs)["error"]
    assert error["code"] == "invalid_request"
    assert error["message"] == message
    assert error["translation_domain"] == "scene_library"
    assert error["translation_key"] == key
    connection.send_result.assert_not_called()


async def test_runner_speed_updates_only_the_requested_target(commands):
    hass, handlers = commands
    update = AsyncMock()
    hass.data["scene_library"] = {"runtime": SimpleNamespace(runners=SimpleNamespace(update=update))}
    connection = SimpleNamespace(send_result=Mock(), send_error=Mock())
    target = {"area_id": "living"}
    await handlers["scene_library/runner/speed"](
        hass, connection, {"id": 1, "target": target, "speed": 5}
    )
    update.assert_awaited_once_with(target, speed=5)
    connection.send_result.assert_called_once_with(1, None)

    update.side_effect = ValueError("No runner is active in this room")
    await handlers["scene_library/runner/speed"](
        hass, connection, {"id": 2, "target": target, "speed": 4}
    )
    error = error_message(
        *connection.send_error.call_args.args,
        **connection.send_error.call_args.kwargs,
    )["error"]
    assert error["code"] == "invalid_request"
    assert error["message"] == "No runner is active in this room"
    assert error["translation_key"] == "no_active_runner"
    assert error["translation_domain"] == "scene_library"


async def test_snapshot_notifications_coalesce_and_cancel_when_unsubscribed(commands):
    hass, handlers = commands
    hass.loop = Mock()
    store = SimpleNamespace(subscribe=Mock())
    snapshot = Mock(return_value={"count": 0})
    hass.data["scene_library"] = {"runtime": SimpleNamespace(store=store, snapshot=snapshot)}
    connection = SimpleNamespace(send_result=Mock(), send_event=Mock(), subscriptions={})
    await handlers["scene_library/subscribe"](hass, connection, {"id": 1})
    connection.send_event.assert_called_once_with(1, {"count": 0})

    schedule = store.subscribe.call_args.args[0]
    for _ in range(10):
        schedule()
    hass.loop.call_later.assert_called_once()
    snapshot.assert_called_once()
    snapshot.return_value = {"count": 10}
    hass.loop.call_later.call_args.args[1]()
    connection.send_event.assert_called_with(1, {"count": 10})

    schedule()
    assert hass.loop.call_later.call_count == 2
    connection.subscriptions[1]()
    hass.loop.call_later.return_value.cancel.assert_called_once()
    store.subscribe.return_value.assert_called_once()


async def test_migration_validation_translates_unknown_options_without_writing(commands):
    hass, handlers = commands
    entry = SimpleNamespace(
        domain="adaptive_lighting",
        data={"lights": ["light.a"], "z_option": True, "a_option": True},
        options={},
    )
    config_entries = SimpleNamespace(async_get_entry=Mock(return_value=entry))
    store = SimpleNamespace(data={}, async_save=AsyncMock())
    runtime = SimpleNamespace(hass=SimpleNamespace(config_entries=config_entries), store=store)
    runtime.migration = MigrationManager(runtime)
    hass.data["scene_library"] = {"runtime": runtime}
    connection = SimpleNamespace(
        send_result=Mock(), send_error=Mock(), user=SimpleNamespace(is_admin=True)
    )
    await handlers["scene_library/migration/apply"](
        hass, connection, {"id": 1, "entry_id": "old", "acknowledge_unverified": True},
    )
    call = connection.send_error.call_args
    assert error_message(*call.args, **call.kwargs)["error"] == {
        "code": "invalid_request",
        "message": "Unrecognised options require review: a_option, z_option",
        "translation_domain": "scene_library",
        "translation_key": "migration_unrecognised_options",
        "translation_placeholders": {"options": "a_option, z_option"},
    }
    connection.send_result.assert_not_called()
    store.async_save.assert_not_awaited()


@pytest.mark.parametrize(
    ("command", "profile", "key", "message", "placeholders"),
    [
        ("preview", {"curve_source": "unknown"}, "daylight_profile_field",
         None, {"field": "curve_source"}),
        ("preview", {"timeslots": [{"time": "12:00", "kelvin": "2700", "brightness": 40}]},
         "daylight_profile_timeslot_range", "Invalid timeslot range", None),
        ("profiles", {"sleep_brightness": 101}, "daylight_profile_brightness",
         "Invalid sleep_brightness", {"field": "sleep_brightness"}),
        ("profiles", {"not_a_profile_field": True}, "daylight_profile_unknown_field",
         "Unknown Daylight setting", None),
    ],
)
async def test_profile_websocket_translates_only_expected_validation(
    commands, command, profile, key, message, placeholders
):
    hass, handlers = commands
    change, samples = Mock(), Mock()
    store = SimpleNamespace(async_save=AsyncMock())
    hass.data["scene_library"] = {"runtime": SimpleNamespace(
        daylight=SimpleNamespace(change=change, samples=samples), store=store,
    )}
    connection = SimpleNamespace(
        send_result=Mock(), send_error=Mock(), user=SimpleNamespace(is_admin=True),
    )
    fields = {"action": "save", "target": {"area_id": "living"}} if command == "profiles" else {}
    await handlers[f"scene_library/daylight/{command}"](
        hass, connection, {"id": 1, "profile": profile, **fields},
    )
    call = connection.send_error.call_args
    error = error_message(*call.args, **call.kwargs)["error"]
    assert error["code"] == "invalid_request"
    if message:
        assert error["message"] == message
    assert error["translation_domain"] == "scene_library"
    assert error["translation_key"] == key
    assert error.get("translation_placeholders") == placeholders
    connection.send_result.assert_not_called()
    change.assert_not_called()
    samples.assert_not_called()
    store.async_save.assert_not_awaited()


async def test_legacy_room_update_refuses_to_edit_catalogue_definition(commands):
    hass, handlers = commands
    original={"id":"saved","scene":"one","target":{"area_id":"living"},
              "custom":{"lights":{},"palette":["#123456"]},"uploads":{"thumb":"old","card":"old"}}
    store=SimpleNamespace(data={"savedScenes":{"saved":original},"uploads":{}},async_save=AsyncMock())
    hass.data["scene_library"]={"runtime":SimpleNamespace(store=store,
        activator=SimpleNamespace(scene=lambda identifier:{"palette":["#123456"]}))}
    connection=SimpleNamespace(send_result=Mock(),send_error=Mock())
    handler=handlers["scene_library/scene/update"]
    await handler(hass,connection,{"id":1,"scene":"saved","target":{"area_id":"living"},"name":"New","dynamic":True})
    connection.send_error.assert_called_once_with(
        1, "invalid_request", "Edit this scene in the catalogue",
        translation_domain="scene_library", translation_key="catalog_edit_required",
        translation_placeholders=None,
    )
    assert store.data["savedScenes"]["saved"] == original
    store.async_save.assert_not_awaited()


@pytest.mark.parametrize(
    ("name", "extra", "key", "message"),
    [
        ("reorder", {"direction": "up"}, "scene_reorder_limit", "Scene cannot be moved further"),
    ],
)
async def test_saved_scene_validation_sends_translatable_error(commands, name, extra, key, message):
    hass, handlers = commands
    target = {"area_id": "living"}
    saved = {"id": "saved", "scene": "one", "target": target}
    store = SimpleNamespace(data={"savedScenes": {"saved": saved}}, async_save=AsyncMock())
    hass.data["scene_library"] = {"runtime": SimpleNamespace(store=store)}
    connection = SimpleNamespace(send_result=Mock(), send_error=Mock())
    changes = {"name": "", "dynamic": False} if name == "update" else {}
    await handlers[f"scene_library/scene/{name}"](
        hass, connection, {"id": 1, "scene": "saved", "target": target, **changes, **extra},
    )
    connection.send_error.assert_called_once_with(
        1, "invalid_request", message, translation_domain="scene_library",
        translation_key=key, translation_placeholders=None,
    )
    connection.send_result.assert_not_called()
    store.async_save.assert_not_awaited()


@pytest.mark.parametrize("identifier", ["everyday-energize", "variant-energize"])
async def test_fixed_scene_rejects_replacing_its_artwork(commands, identifier):
    hass, handlers = commands
    target = {"area_id": "living"}
    saved = {"id": "saved", "scene": "everyday-energize", "target": target}
    uploads = {"thumb": "photo-thumb", "card": "photo-card"}
    store = SimpleNamespace(data={
        "savedScenes": {"saved": saved},
        "uploads": {identifier: {"kind": kind} for kind, identifier in uploads.items()},
    }, async_save=AsyncMock())
    scene = {"id":identifier,"base_id":"everyday-energize","name":{"en":"Energize","nl":"Energize"}}
    hass.data["scene_library"] = {"runtime": SimpleNamespace(store=store,catalog=SimpleNamespace(by_id={identifier:scene}))}
    connection = SimpleNamespace(send_result=Mock(), send_error=Mock())
    await handlers["scene_library/catalog/save"](
        hass, connection, {"id": 1, "scene": identifier, "uploads": uploads, "name":"Energize"},
    )
    connection.send_error.assert_called_once_with(
        1, "invalid_request", "This scene's artwork cannot be changed",
        translation_domain="scene_library", translation_key="scene_artwork_locked",
        translation_placeholders=None,
    )
    assert "uploads" not in store.data["savedScenes"]["saved"]
    store.async_save.assert_not_awaited()


async def test_catalog_save_accepts_and_persists_gallery_classifications(commands):
    hass, handlers = commands
    store = SimpleNamespace(data=migrate(None), async_save=AsyncMock())
    catalog = Catalog(store)
    catalog.load()
    hass.data["scene_library"] = {"runtime": SimpleNamespace(
        store=store, catalog=catalog, options={"starter_set":False},
    )}
    connection = SimpleNamespace(send_result=Mock(), send_error=Mock())
    payload = {"moods":["calm","cozy"], "occasions":["christmas"], "styles":["nature","pastel"], "roomDefault":True}
    handler = handlers["scene_library/catalog/save"]
    msg = handler.command_schema({"type":"scene_library/catalog/save", "name":"New scene",
                                  "slots":[{"brightness":40}], **payload})
    await handler(hass, connection, {"id":1, **msg})
    connection.send_error.assert_not_called()
    _, saved = connection.send_result.call_args.args
    assert {key:saved[key] for key in payload} == payload
    assert catalog.by_id[saved["id"]] == saved


async def test_scene_reorder_and_delete_enforce_target(commands):
    hass,handlers=commands
    scenes={key:{"id":key,"scene":key,"target":target} for key,target in (
        ("a",{"area_id":"living"}),("b",{"area_id":"living"}),("other",{"area_id":"bedroom"}))}
    store=SimpleNamespace(data={"savedScenes":scenes},async_save=AsyncMock())
    hass.data["scene_library"]={"runtime":SimpleNamespace(store=store)}
    connection=SimpleNamespace(send_result=Mock(),send_error=Mock())
    await handlers["scene_library/scene/reorder"](hass,connection,{
        "id":1,"scene":"b","target":{"area_id":"living"},"direction":"up"})
    assert scenes["b"]["order"]==0 and scenes["a"]["order"]==1
    await handlers["scene_library/scene/delete"](hass,connection,{
        "id":2,"scene":"other","target":{"area_id":"living"}})
    connection.send_error.assert_called_once()
    assert "other" in scenes


async def test_room_distribution_update_preserves_other_target_settings(commands):
    from custom_components.scene_library.saved import target_key
    hass,handlers=commands
    target={"area_id":"living"}
    original={"positions":{"light.a":{"x":.2,"y":.5,"h":.5}},"exclude":["light.b"],"spatial_spread":False}
    store=SimpleNamespace(data={"targetSettings":{target_key(target):original}},async_save=AsyncMock())
    hass.data["scene_library"]={"runtime":SimpleNamespace(store=store,targets=SimpleNamespace(resolve=Mock()))}
    connection=SimpleNamespace(send_result=Mock(),send_error=Mock())
    await handlers["scene_library/target/save"](hass,connection,{
        "id":1,"target":target,"spatial_spread":True})
    assert store.data["targetSettings"][target_key(target)] == original | {"spatial_spread":True}
    store.async_save.assert_awaited_once()
    connection.send_result.assert_called_once_with(1,{"spatial_spread":True})


@pytest.mark.parametrize("speed", [0, 6])
def test_runner_speed_rejects_out_of_range_values(commands, speed):
    _, handlers = commands
    with pytest.raises(vol.Invalid):
        handlers["scene_library/runner/speed"].command_schema({
            "type": "scene_library/runner/speed", "target": {"area_id": "living"},
            "speed": speed,
        })


async def test_storage_and_downstream_errors_preserve_wire_contract(monkeypatch, caplog):
    handlers = []
    monkeypatch.setattr(websocket.websocket_api, "websocket_command", lambda schema: lambda func: func)
    monkeypatch.setattr(websocket.websocket_api, "async_response", lambda func: func)
    monkeypatch.setattr(websocket.websocket_api, "async_register_command", lambda hass, func: handlers.append(func))
    hass = SimpleNamespace(data={"scene_library": {"runtime": object()}})
    connection = SimpleNamespace(send_result=Mock(), send_error=Mock())

    handler = AsyncMock(side_effect=OSError("private storage details"))
    websocket.register_command(hass, "test", {}, handler)
    await handlers[0](hass, connection, {"id": 1})
    call = connection.send_error.call_args
    error = error_message(*call.args, **call.kwargs)["error"]
    assert error["code"] == "storage_error"
    assert error["message"] == "Storage operation failed"
    assert error["translation_key"] == "storage_error"
    assert error["translation_domain"] == "scene_library"

    handler.side_effect = HomeAssistantError(
        "English fallback", translation_domain="example", translation_key="example_error",
        translation_placeholders={"name": "value"},
    )
    await handlers[0](hass, connection, {"id": 2})
    call = connection.send_error.call_args
    error = error_message(*call.args, **call.kwargs)["error"]
    assert error["message"] == "English fallback"
    assert error["translation_domain"] == "example"
    assert error["translation_key"] == "example_error"
    assert error["translation_placeholders"] == {"name": "value"}

    handler.side_effect = ValueError("Invalid scene cache entry")
    await handlers[0](hass, connection, {"id": 3})
    call = connection.send_error.call_args
    error = error_message(*call.args, **call.kwargs)["error"]
    assert error["code"] == "invalid_request"
    assert error == {
        "code": "invalid_request",
        "message": "Scene Library could not complete the request",
        "translation_domain": "scene_library",
        "translation_key": "invalid_request",
        "translation_placeholders": None,
    }
    assert "Invalid scene cache entry" in caplog.text

    handler.side_effect = vol.Invalid("Invalid scene")
    await handlers[0](hass, connection, {"id": 4})
    call = connection.send_error.call_args
    error = error_message(*call.args, **call.kwargs)["error"]
    assert error == {
        "code": "invalid_request",
        "message": "Scene Library could not complete the request",
        "translation_domain": "scene_library",
        "translation_key": "invalid_request",
        "translation_placeholders": None,
    }

    handler.side_effect = None
    handler.return_value = {"ok": True}
    await handlers[0](hass, connection, {"id": 5})
    connection.send_result.assert_called_once_with(5, {"ok": True})
