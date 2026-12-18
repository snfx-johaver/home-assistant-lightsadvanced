"""Reversible, opt-in Adaptive Lighting import with a persistent rollback journal."""

from copy import deepcopy
from uuid import uuid4

from ..errors import ValidationError
from ..saved import target_key
from .curves import defaults
from .schema import validate_profile

SERVICE_MAP = {
    "adaptive_lighting.apply":"scene_library.daylight_apply",
    "adaptive_lighting.set_manual_control":"scene_library.set_manual_control",
    "adaptive_lighting.change_switch_settings":"scene_library.daylight_change_settings",
}

# Accepted vocabulary is not proof of equivalent behaviour.
PARITY_WARNINGS = [
    "Partial brightness/colour manual-control semantics are not yet equivalent.",
    "All compatibility settings and sun/DST/polar edge cases need integration validation.",
    "Automatic automation/script rewriting is not enabled until service parity is verified.",
]
PARITY_WARNING_CODES = ["migration_partial","migration_compatibility","migration_rewrite"]


def import_options(data,options):
    source = deepcopy(dict(data))|deepcopy(dict(options))
    lights = source.pop("lights",[])
    name = source.pop("name","Adaptive Lighting")
    known = defaults()
    supported = {key:value for key,value in source.items() if key in known}
    profile = validate_profile(known|supported|{"target":{"entity_id":lights},"curve_source":"sun"})
    # Keep the original dictionaries in the migration journal for a lossless rollback.
    return {"name":name,"profile":profile,"unrecognised":sorted(set(source)-set(known)),
            "warnings":list(PARITY_WARNINGS),"warning_codes":list(PARITY_WARNING_CODES)}


class MigrationManager:
    def __init__(self,runtime):
        self.runtime = runtime

    def preview(self):
        return [
            {"entry_id":entry.entry_id,"title":entry.title,
             "disabled":entry.disabled_by is not None,**import_options(entry.data,entry.options)}
            for entry in self.runtime.hass.config_entries.async_entries("adaptive_lighting")
        ]

    async def apply(self,entry_id, *, acknowledge_unverified=False,disable_original=False,
                    adopt_entity_ids=False):
        if not acknowledge_unverified:
            raise ValidationError(
                "Acknowledge the unverified parity warnings before importing",
                "migration_acknowledgement_required",
            )
        hass = self.runtime.hass
        entry = hass.config_entries.async_get_entry(entry_id)
        if entry is None or entry.domain!="adaptive_lighting":
            raise ValidationError("Unknown Adaptive Lighting entry", "migration_unknown_entry")
        if any(journal["entry_id"]==entry_id and journal["status"]!="rolled_back"
               for journal in self.runtime.store.data.get("migrationBackups",{}).values()):
            raise ValidationError(
                "Roll back the previous import before importing this entry again",
                "migration_entry_already_imported",
            )
        imported = import_options(entry.data,entry.options)
        profile = imported["profile"]
        if imported["unrecognised"]:
            options = ", ".join(imported["unrecognised"])
            raise ValidationError(
                f"Unrecognised options require review: {options}",
                "migration_unrecognised_options",
                placeholders={"options": options},
            )
        if adopt_entity_ids and not disable_original:
            raise ValidationError(
                "Entity adoption requires disabling the old entry", "migration_adoption_requires_disable"
            )
        key = target_key(profile["target"])
        if any(journal["key"]==key and journal["status"]!="rolled_back"
               for journal in self.runtime.store.data.get("migrationBackups",{}).values()):
            raise ValidationError(
                "Roll back the previous import for this target before importing another entry",
                "migration_target_already_imported",
            )
        if not self.runtime.targets.resolve(profile["target"]):
            raise ValidationError(
                "The old entry has no available target lights", "migration_no_target_lights"
            )
        journal_id = uuid4().hex
        journal = {
            "entry_id":entry.entry_id,"key":key,
            "previous_profile":deepcopy(self.runtime.store.data["daylightProfiles"].get(key)),
            "old_disabled_by":entry.disabled_by.value if entry.disabled_by else None,
            "options":deepcopy(dict(entry.options)),"data":deepcopy(dict(entry.data)),
            "renames":[],"status":"prepared",
        }
        journals = self.runtime.store.data.setdefault("migrationBackups",{})
        journals[journal_id] = journal
        await self.runtime.store.async_save()
        try:
            profile["enabled"] = bool(disable_original)
            self.runtime.store.data["daylightProfiles"][key] = profile
            await self.runtime.store.async_save()
            if disable_original:
                from homeassistant.config_entries import ConfigEntryDisabler
                await hass.config_entries.async_set_disabled_by(entry.entry_id,ConfigEntryDisabler.USER)
            if adopt_entity_ids:
                await self._adopt(entry,key,journal)
            journal["status"] = "imported"
            await self.runtime.store.async_save()
            return {"rollback_id":journal_id,"profile":key,"warnings":imported["warnings"]}
        except Exception:
            await self.rollback(journal_id)
            raise

    async def _adopt(self,entry,key,journal):
        import asyncio
        from homeassistant.helpers import entity_registry as er
        registry = er.async_get(self.runtime.hass)
        original = er.async_entries_for_config_entry(registry,entry.entry_id)
        switches = [entity for entity in original if entity.domain=="switch"]
        mapping = {"_sleep_mode":"sleep","_adapt_brightness":"adapt_brightness","_adapt_color":"adapt_color"}
        for old in switches:
            suffix = next((value for ending,value in mapping.items() if old.entity_id.endswith(ending)),"daylight")
            unique = f"{key}_{suffix}"
            new_id = None
            for _ in range(100):
                new_id = registry.async_get_entity_id("switch","scene_library",unique)
                if new_id:
                    break
                await asyncio.sleep(.05)
            if not new_id:
                raise ValidationError(
                    "New Daylight entity has not registered; adoption rolled back",
                    "migration_adoption_entity_missing",
                )
            backup = old.entity_id+"_scene_library_backup"
            if registry.async_get(backup):
                raise ValidationError(
                    "Entity backup ID already exists", "migration_adoption_backup_exists"
                )
            # Journal each rename before mutating the registry, so interrupted imports can roll back.
            journal["renames"].append({"old":old.entity_id,"backup":backup,"new":new_id})
            await self.runtime.store.async_save()
            registry.async_update_entity(old.entity_id,new_entity_id=backup)
            registry.async_update_entity(new_id,new_entity_id=old.entity_id)

    async def rollback(self,journal_id):
        journal = self.runtime.store.data.get("migrationBackups",{}).get(journal_id)
        if not journal:
            raise ValidationError("Unknown rollback journal", "migration_unknown_journal")
        if journal.get("status")=="rolled_back":
            return {"rolled_back":journal_id}
        from homeassistant.config_entries import ConfigEntryDisabler
        from homeassistant.helpers import entity_registry as er
        registry = er.async_get(self.runtime.hass)
        for rename in reversed(journal["renames"]):
            if registry.async_get(rename["backup"]):
                if registry.async_get(rename["old"]):
                    if registry.async_get(rename["new"]):
                        raise ValidationError(
                            "Rollback entity ID is occupied; resolve registry conflict first",
                            "migration_rollback_entity_conflict",
                        )
                    registry.async_update_entity(rename["old"],new_entity_id=rename["new"])
                registry.async_update_entity(rename["backup"],new_entity_id=rename["old"])
        previous = journal["previous_profile"]
        daylight = getattr(self.runtime,"daylight",None)
        if daylight:
            daylight.overrides.pop(journal["key"],None)
            if token:=daylight.tokens.pop(journal["key"],None):
                self.runtime.owner.release(self.runtime.targets.resolve(
                    self.runtime.store.data["daylightProfiles"].get(journal["key"],{}).get("target",{"entity_id":[]})
                ),token)
        if previous is None:
            self.runtime.store.data["daylightProfiles"].pop(journal["key"],None)
        else:
            self.runtime.store.data["daylightProfiles"][journal["key"]] = previous
        entry = self.runtime.hass.config_entries.async_get_entry(journal["entry_id"])
        if entry:
            disabled = ConfigEntryDisabler(journal["old_disabled_by"]) if journal["old_disabled_by"] else None
            await self.runtime.hass.config_entries.async_set_disabled_by(entry.entry_id,disabled)
        journal["status"] = "rolled_back"
        await self.runtime.store.async_save()
        return {"rolled_back":journal_id}
