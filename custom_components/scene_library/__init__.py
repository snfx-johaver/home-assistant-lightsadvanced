"""Local, capability-aware scene library for Home Assistant."""

from __future__ import annotations

from pathlib import Path
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from homeassistant.config_entries import ConfigEntry
    from homeassistant.core import HomeAssistant

from .const import DEFAULT_OPTIONS, DOMAIN, VERSION


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Register immutable assets once and the panel for this config entry."""
    from homeassistant.components import frontend, panel_custom
    from homeassistant.components.http import StaticPathConfig

    from .runtime import Runtime
    from .websocket import register
    from .services import register as register_services
    from .upload import register as register_uploads

    data = hass.data.setdefault(DOMAIN, {})
    options = DEFAULT_OPTIONS | dict(entry.options)
    root = Path(__file__).parent
    static_url = f"/scene_library/static/{VERSION}"
    if not data.get("registered"):
        await hass.http.async_register_static_paths(
            [
                StaticPathConfig(static_url, str(root / "frontend"), True),
                StaticPathConfig("/scene_library/catalog", str(root / "catalog"), True),
            ]
        )
        frontend.add_extra_js_url(hass, f"{static_url}/scene-library-card.js")
        register(hass)
        register_services(hass)
        register_uploads(hass)
        data["registered"] = True
    runtime = Runtime(hass, options)
    await runtime.async_load()
    data["runtime"] = runtime
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path="scene-library",
        webcomponent_name="scene-library-panel",
        module_url=f"{static_url}/scene-library-panel.js",
        sidebar_title="Scenes",
        sidebar_icon="mdi:palette-swatch-variant",
        require_admin=options["require_admin"],
        embed_iframe=False,
    )
    await hass.config_entries.async_forward_entry_setups(entry,["scene","select","switch","number","sensor"])
    if hass.is_running:
        await runtime.async_resume()
    else:
        runtime.unsubscribers.append(hass.bus.async_listen_once("homeassistant_started",runtime.async_resume))
    entry.async_on_unload(entry.add_update_listener(_async_reload))
    return True


async def _async_reload(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    from homeassistant.components import frontend

    if not await hass.config_entries.async_unload_platforms(entry,["scene","select","switch","number","sensor"]):
        return False
    frontend.async_remove_panel(hass, "scene-library")
    runtime = hass.data[DOMAIN].get("runtime")
    if runtime:
        await runtime.async_close()
    hass.data[DOMAIN].pop("runtime",None)
    return True
