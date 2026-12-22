"""Single-instance setup and reloadable options."""

from typing import Any

import voluptuous as vol
from homeassistant import config_entries
from homeassistant.core import callback

from .const import DEFAULT_OPTIONS, DOMAIN


class SceneLibraryConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Configure Scene Library without credentials or network requests."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None):
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            return self.async_create_entry(title="Light Scene Library", data={})
        return self.async_show_form(step_id="user", data_schema=vol.Schema({}))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return SceneLibraryOptionsFlow()


class SceneLibraryOptionsFlow(config_entries.OptionsFlow):
    """Edit options; setup installs the reload listener."""

    async def async_step_init(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)
        values = DEFAULT_OPTIONS | dict(self.config_entry.options)
        schema = {
            vol.Optional(key, default=value): (
                vol.All(vol.Coerce(int), vol.Range(min=1, max=50))
                if key == "max_commands_per_second"
                else vol.All(vol.Coerce(float), vol.Range(min=0, max=3600))
                if key == "default_transition"
                else bool
            )
            for key, value in values.items()
        }
        return self.async_show_form(step_id="init", data_schema=vol.Schema(schema))
