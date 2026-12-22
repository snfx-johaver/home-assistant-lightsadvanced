"""Only explicitly saved scenes become Home Assistant scene entities."""

from homeassistant.components.scene import Scene
from homeassistant.components.homeassistant import exposed_entities
from homeassistant.helpers import entity_registry as er

from .entity import TargetEntity
from .const import DAYLIGHT_SCENE, DOMAIN
from .saved import target_key


class SavedScene(TargetEntity, Scene):
    def __init__(self,runtime,saved):
        super().__init__(runtime,target_key(saved["target"]),saved["target"],saved["id"])
        self.identifier = saved["id"]
        catalog = runtime.activator.scene(saved["id"])
        language = (runtime.hass.config.language or "en").split("-")[0].split("_")[0]
        names = self._names(saved, catalog)
        self._attr_name = saved.get("name") or names.get(language,names["en"])
        self._attr_has_entity_name = False
        self._attr_translation_key = None
        self.aliases = set(names.values())-{self._attr_name}
        self.dynamic = catalog.get("playback",{}).get("dynamic",False)

    def _names(self,saved,scene):
        names = scene["name"]
        if saved.get("scene")==DAYLIGHT_SCENE:
            return {language:f"{name} {self.room}" for language,name in names.items()}
        return names

    @property
    def extra_state_attributes(self):
        return {"dynamic":self.dynamic,"scene_library_target":self.target}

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
            scene = self.runtime.activator.scene(self.identifier)
            names = self._names(saved, scene)
            language = (self.runtime.hass.config.language or "en").split("-")[0].split("_")[0]
            name = saved.get("name") or names.get(language, names["en"])
            dynamic = scene.get("playback", {}).get("dynamic", False)
            if name != self._attr_name or dynamic != self.dynamic:
                self._attr_name = name
                self.dynamic = dynamic
                self.async_write_ha_state()

    async def async_activate(self, **kwargs):
        saved = self.runtime.store.data["savedScenes"][self.identifier]
        await self.hass.services.async_call(DOMAIN,"activate",{
            **{key:kwargs[key] for key in ("transition",) if key in kwargs},
            "target":saved["target"],"scene":self.identifier,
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
