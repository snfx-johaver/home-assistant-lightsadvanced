"""Push-updated entities sharing one device per used target."""

from homeassistant.core import callback
from homeassistant.helpers.entity import Entity, DeviceInfo
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN, VERSION
from .saved import target_key


def used_targets(runtime):
    targets = {}
    for saved in runtime.store.data["savedScenes"].values():
        targets[target_key(saved["target"])] = saved["target"]
    for profile in runtime.store.data["daylightProfiles"].values():
        targets[target_key(profile["target"])] = profile["target"]
    return targets


class TargetEntity(Entity):
    _attr_should_poll = False

    def __init__(self, runtime, key, target, suffix):
        self.runtime, self.key, self.target, self.suffix = runtime,key,target,suffix
        self.room = runtime.targets.name(target)
        self._attr_unique_id = f"{key}_{suffix}"
        self._attr_has_entity_name = True
        self._attr_translation_key = suffix
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN,key)}, translation_key="lighting",
            translation_placeholders={"room":self.room},
            manufacturer="Scene Library", model="Room lighting", sw_version=VERSION,
            suggested_area=self.room if isinstance(target.get("area_id"), str) else None,
        )

    async def async_added_to_hass(self):
        self.async_on_remove(self.runtime.store.subscribe(self.async_write_ha_state))

    @property
    def running(self):
        return self.runtime.store.data["runningState"].get(self.key,{})

    @property
    def profile(self):
        return self.runtime.daylight.profiles().get(self.key,{})


async def setup_target_platform(hass, entry, async_add_entities, factory):
    runtime = hass.data[DOMAIN]["runtime"]
    current = {}

    @callback
    def update():
        desired = used_targets(runtime)
        additions = []
        for key,target in desired.items():
            if key not in current:
                entities = current[key] = factory(runtime,key,target)
                additions.extend(entities)
        if additions:
            async_add_entities(additions)
        for key in set(current)-desired.keys():
            for entity in current.pop(key):
                if entity.hass:
                    async def remove(entity=entity):
                        await entity.async_remove()
                        registry = er.async_get(hass)
                        if registry.async_get(entity.entity_id):
                            registry.async_remove(entity.entity_id)
                    hass.async_create_task(remove())

    update()
    entry.async_on_unload(runtime.store.subscribe(update))
