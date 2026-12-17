"""Authenticated websocket API; handlers resolve the current entry runtime."""

import logging

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)


def get_runtime(hass):
    runtime = hass.data.get(DOMAIN, {}).get("runtime")
    if runtime is None:
        raise HomeAssistantError("Scene Library is not loaded")
    return runtime


def register_command(hass, name, schema, handler, *, admin=False):
    @websocket_api.websocket_command(
        {vol.Required("type"): f"{DOMAIN}/{name}", **schema}
    )
    @websocket_api.async_response
    async def command(hass, connection, msg):
        if admin:
            connection.require_admin()
        try:
            result = await handler(get_runtime(hass), connection, msg)
            connection.send_result(msg["id"], result)
        except (ValueError, KeyError, vol.Invalid, HomeAssistantError) as err:
            connection.send_error(msg["id"], "invalid_request", str(err))
        except OSError:
            _LOGGER.exception("Scene Library storage operation failed")
            connection.send_error(msg["id"], "storage_error", "Storage operation failed")

    websocket_api.async_register_command(hass, command)


def register(hass):
    async def bootstrap(runtime, connection, msg):
        return runtime.snapshot()

    register_command(hass, "bootstrap", {}, bootstrap)

    @websocket_api.websocket_command({vol.Required("type"): "scene_library/subscribe"})
    @websocket_api.async_response
    async def subscribe(hass, connection, msg):
        runtime = get_runtime(hass)

        @callback
        def update():
            connection.send_event(msg["id"], runtime.snapshot())

        connection.subscriptions[msg["id"]] = runtime.store.subscribe(update)
        connection.send_result(msg["id"])
        update()

    websocket_api.async_register_command(hass, subscribe)
