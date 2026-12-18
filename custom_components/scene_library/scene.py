"""Only explicitly saved scenes become Home Assistant scene entities."""

from homeassistant.components.scene import Scene
from homeassistant.components.homeassistant import exposed_entities
from homeassistant.helpers import entity_registry as er

from .entity import TargetEntity
from .const import DOMAIN
from .saved import target_key


class SavedScene(TargetEntity, Scene):
    def __init__(self,runtime,saved):
        super().__init__(runtime,target_key(saved["target"]),saved["target"],saved["id"])
        self.identifier = saved["id"]
        catalog = runtime.activator.scene(saved["id"])
        language = (runtime.hass.config.language or "en").split("-")[0].split("_")[0]
        self._attr_name = saved.get("name") or catalog["name"].get(language,catalog["name"]["en"])
        self.default_name = catalog["name"].get(language,catalog["name"]["en"])
        self._attr_has_entity_name = False
        self._attr_translation_key = None
        self.aliases = set(catalog["name"].values())-{self._attr_name}

    @property
    def extra_state_attributes(self):
        saved = self.runtime.store.data["savedScenes"].get(self.identifier,{})
        return {"dynamic":saved.get("dynamic",False),"scene_library_target":self.target}

    async def async_added_to_hass(self):
        await super().async_added_to_hass()
        self.async_on_remove(self.runtime.store.subscribe(self._refresh_name))
        registry = er.async_get(self.hass)
        if registered := registry.async_get(self.entity_id):
            existing = registered.aliases
            missing = self.aliases.difference(existing)
            if missing:
                # Older Core versions use a set; newer versions preserve alias order.
                aliases = [*existing, *sorted(missing)] if isinstance(existing, list) else set(existing) | missing
                registry.async_update_entity(self.entity_id,aliases=aliases)
        exposed_entities.async_expose_entity(self.hass,"conversation",self.entity_id,
                                             self.runtime.options["expose_to_assist"])

    def _refresh_name(self):
        saved = self.runtime.store.data["savedScenes"].get(self.identifier)
        if saved is not None:
            name = saved.get("name") or self.default_name
            if name != self._attr_name:
                self._attr_name = name
                self.async_write_ha_state()

    async def async_activate(self, **kwargs):
        saved = self.runtime.store.data["savedScenes"][self.identifier]
        await self.hass.services.async_call(DOMAIN,"activate",{
            "target":saved["target"],"scene":self.identifier,
            "dynamic":saved.get("dynamic",False),**kwargs,
        },blocking=True)


async def async_setup_entry(hass,entry,async_add_entities):
    runtime = hass.data[DOMAIN]["runtime"]
    current = {}
    def update():
        desired = runtime.store.data["savedScenes"]
        additions = []
        for identifier,saved in desired.items():
            if identifier not in current:
                entity = current[identifier] = SavedScene(runtime,saved)
                additions.append(entity)
        if additions:
            async_add_entities(additions)
        for identifier in set(current)-desired.keys():
            entity = current.pop(identifier)
            if entity.hass:
                async def remove(entity=entity):
                    await entity.async_remove()
                    registry = er.async_get(hass)
                    if registry.async_get(entity.entity_id):
                        registry.async_remove(entity.entity_id)
                hass.async_create_task(remove())
    update()
    entry.async_on_unload(runtime.store.subscribe(update))
