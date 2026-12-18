"""Local decision history, without uploaded photo data or home coordinates."""

from .const import DOMAIN,VERSION


async def async_get_config_entry_diagnostics(hass,entry):
    runtime = hass.data[DOMAIN]["runtime"]
    return {
        "version":VERSION,"options":dict(entry.options),
        "ownership":runtime.owner.snapshot(),"decisions":list(runtime.owner.log),
        "runners":list(runtime.runners.tasks),"timers":runtime.timers.snapshot(),
        "counts":{"saved_scenes":len(runtime.store.data["savedScenes"]),
                  "profiles":len(runtime.store.data["daylightProfiles"]),
                  "uploads":len(runtime.store.data["uploads"])},
    }
