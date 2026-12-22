"""Bounded ZIP packs: validate every member before writing anything to disk."""

import base64
from copy import deepcopy
from io import BytesIO
import json
from pathlib import PurePosixPath
import re
import stat
from uuid import uuid4
from zipfile import ZipFile, ZIP_DEFLATED, BadZipFile

from .const import FIXED_ARTWORK_SCENES
from .saved import (
    PLAYBACK_KEYS, custom_definition, portable_definition, set_scene_categories, set_scene_tags, target_key, validate_custom,
    validate_playback_options, validate_slots,
)
from .upload import validate_image,write_upload
from .targets import is_all_rooms

MAX_PACK = 20 * 1024 * 1024


def decode_pack(data):
    if len(data)>MAX_PACK:
        raise ValueError("Pack exceeds 20 MB")
    try:
        archive = ZipFile(BytesIO(data))
        members = archive.infolist()
        if len(members)>513 or sum(member.file_size for member in members)>MAX_PACK:
            raise ValueError("Pack exceeds unpacked budget")
        names = [member.filename for member in members]
        if len(set(names))!=len(names) or "pack.json" not in names:
            raise ValueError("Missing or duplicate pack manifest")
        for member in members:
            name = PurePosixPath(member.filename)
            if name.is_absolute() or ".." in name.parts or "\\" in member.filename or stat.S_ISLNK(member.external_attr>>16):
                raise ValueError("Unsafe pack path")
            if member.filename!="pack.json" and not re.fullmatch(r"images/[a-f0-9]{32}\.webp",member.filename):
                raise ValueError("Unexpected pack member")
            if member.filename!="pack.json" and member.file_size>200*1024:
                raise ValueError("Oversized pack image")
        manifest = json.loads(archive.read("pack.json"))
        if not isinstance(manifest,dict) or manifest.get("version") not in (1, 2):
            raise ValueError("Unsupported pack version")
        scenes = manifest.get("scenes")
        images = manifest.get("images",{})
        if not isinstance(scenes,list) or not 1<=len(scenes)<=256 or not isinstance(images,dict):
            raise ValueError("Invalid pack scenes/images")
        parsed = {}
        for identifier,metadata in images.items():
            path = f"images/{identifier}.webp"
            if not re.fullmatch(r"[a-f0-9]{32}",identifier) or path not in names:
                raise ValueError("Missing pack image")
            kind = metadata.get("kind") if isinstance(metadata,dict) else None
            parsed[identifier] = (kind,validate_image(archive.read(path),kind))
        if set(names)!={"pack.json",*(f"images/{identifier}.webp" for identifier in images)}:
            raise ValueError("Unreferenced pack files")
        return scenes,parsed
    except (BadZipFile,json.JSONDecodeError,UnicodeDecodeError,KeyError,TypeError) as err:
        raise ValueError("Invalid pack") from err
    finally:
        if "archive" in locals():
            archive.close()


async def export_pack(runtime,identifiers):
    if not identifiers:
        raise ValueError("Select at least one saved scene")
    scenes = [deepcopy(runtime.store.data["savedScenes"][identifier]) for identifier in identifiers]
    images = {}
    for saved in scenes:
        definition = runtime.store.data.get("catalogScenes", {}).get(saved["scene"])
        if definition:
            base = definition.get("base_id", saved["scene"])
            saved["definition"] = {
                key: deepcopy(definition[key]) for key in ("name", "lightSlots", "uploads", "playback", "categories", "moods", "occasions", "styles")
                if key in definition
            }
            if base in runtime.catalog.bundled:
                saved["definition"]["base_id"] = base
        references = [*saved.get("custom",{}).get("uploads",{}).values(),*saved.get("uploads",{}).values(),
                      *saved.get("definition",{}).get("uploads",{}).values()]
        for identifier in references:
            images[identifier] = runtime.store.data["uploads"][identifier]
    def build():
        buffer = BytesIO()
        with ZipFile(buffer,"w",compression=ZIP_DEFLATED) as archive:
            archive.writestr("pack.json",json.dumps({"version":2,"scenes":scenes,"images":images}))
            for identifier in images:
                archive.write(runtime.hass.config.path("scene_library","uploads",f"{identifier}.webp"),f"images/{identifier}.webp")
        data = buffer.getvalue()
        if len(data)>MAX_PACK:
            raise ValueError("Pack exceeds 20 MB")
        return {"pack":base64.b64encode(data).decode(),"scenes":len(scenes)}
    return await runtime.hass.async_add_executor_job(build)


async def import_pack(runtime,encoded,target):
    if len(encoded)>MAX_PACK*4/3+4:
        raise ValueError("Pack exceeds 20 MB")
    try:
        raw = base64.b64decode(encoded,validate=True)
    except ValueError as err:
        raise ValueError("Invalid base64 pack") from err
    scenes,images = await runtime.hass.async_add_executor_job(decode_pack,raw)
    if not is_all_rooms(target) and not runtime.targets.resolve(target):
        raise ValueError("Target has no lights")
    namespace = f"pack-{uuid4().hex[:12]}"
    remap = {identifier:uuid4().hex for identifier in images}
    uploads = {remap[identifier]:{"kind":kind,"bytes":len(data)} for identifier,(kind,data) in images.items()}
    prepared = {}
    definitions = {}
    def remap_uploads(references):
        if not isinstance(references,dict) or set(references)-{"card","thumb"}:
            raise ValueError("Invalid image references")
        if any(not isinstance(identifier,str) or identifier not in remap or images[identifier][0]!=kind for kind,identifier in references.items()):
            raise ValueError("Unknown pack image")
        return {kind:remap[identifier] for kind,identifier in references.items()}
    for index,saved in enumerate(scenes):
        if not isinstance(saved,dict):
            raise ValueError("Invalid scene")
        scene = saved.get("scene")
        custom = saved.get("custom")
        definition = saved.get("definition")
        if not isinstance(scene, str):
            raise ValueError("Invalid scene")
        if definition is not None:
            if not isinstance(definition, dict):
                raise ValueError("Invalid catalogue definition")
            name = definition.get("name")
            if not isinstance(name,dict) or set(name)!={"en","nl"} or any(
                not isinstance(text,str) or not text.strip() or len(text)>80 for text in name.values()
            ):
                raise ValueError("Invalid scene name")
            images_for_scene = remap_uploads(definition.get("uploads", {}))
            base_id = definition.get("base_id")
            if base_id is not None:
                if not isinstance(base_id, str) or base_id not in runtime.catalog.bundled:
                    raise ValueError("Unknown catalogue scene")
                if images_for_scene and base_id in FIXED_ARTWORK_SCENES:
                    raise ValueError("This scene's artwork cannot be changed")
                entry = {**runtime.catalog.bundled[base_id], "id":f"{namespace}-{scene}", "base_id":base_id}
            else:
                entry = custom_definition(name["en"], validate_slots(definition.get("lightSlots")),
                                          identifier=f"{namespace}-{scene}", uploads=images_for_scene)
            playback = definition.get("playback", {})
            if not isinstance(playback,dict) or playback.keys()-set(PLAYBACK_KEYS) or (
                "dynamic" in playback and not isinstance(playback["dynamic"],bool)
            ):
                raise ValueError("Invalid scene playback settings")
            validated = validate_playback_options(playback)
            if playback.get("dynamic"):
                if entry["type"]!="effect" and not entry.get("palette"):
                    raise ValueError("Dynamic playback requires a palette")
                validated["dynamic"] = True
            entry["playback"] = validated
            entry["name"] = name
            if "categories" in definition:
                set_scene_categories(runtime.catalog, entry, definition["categories"])
            for field in ("moods", "occasions", "styles"):
                if field in definition:
                    set_scene_tags(runtime.catalog, entry, field, definition[field])
            if images_for_scene:
                entry["uploads"] = images_for_scene
            scene = entry["id"]
            if scene in definitions and definitions[scene]!=entry:
                raise ValueError("Conflicting catalogue definitions in pack")
            definitions[scene] = entry
        elif custom:
            if not isinstance(custom,dict):
                raise ValueError("Invalid custom scene")
            user_custom = {key:custom[key] for key in ("name","type","lights","uploads") if key in custom}
            user_custom["uploads"] = remap_uploads(custom.get("uploads",{}))
            original_lights = user_custom.get("lights")
            if not isinstance(original_lights,dict):
                raise ValueError("Invalid custom scene")
            custom = validate_custom(user_custom,original_lights,uploads)
            scene = custom["id"]
        elif scene not in runtime.catalog.by_id:
            raise ValueError("Unknown catalogue scene")
        identifier = f"{target_key(target)}-{namespace}-{index}"
        value = {"id":identifier,"scene":scene,"target":target,"dynamic":bool(saved.get("dynamic",False))}
        value.update({key:value for key,value in validate_playback_options({
            key:saved[key] for key in ("brightness","brightness_mode","speed") if key in saved
        }).items() if value is not None})
        if custom and definition is None:
            value["custom"] = custom
        if "uploads" in saved:
            value["uploads"] = remap_uploads(saved["uploads"])
        if saved.get("name"):
            if not isinstance(saved["name"],str) or len(saved["name"])>80:
                raise ValueError("Invalid scene name")
            value["name"] = saved["name"]
        if definition is None:
            source_target = saved.get("target")
            entry = portable_definition(runtime, {**value, "target":source_target if isinstance(source_target,dict) else target},
                                        runtime.catalog.by_id.get(scene))
            if entry["id"] != scene or custom:
                definitions[entry["id"]] = entry
                value["scene"] = entry["id"]
        for key in (*PLAYBACK_KEYS, "name", "uploads", "custom"):
            value.pop(key, None)
        prepared[identifier] = value
    for identifier,(_,data) in images.items():
        await runtime.hass.async_add_executor_job(write_upload,runtime.hass.config.path("scene_library","uploads"),remap[identifier],data)
    runtime.store.data["uploads"].update(uploads)
    runtime.store.data.setdefault("catalogScenes", {}).update(definitions)
    runtime.store.data["savedScenes"].update(prepared)
    await runtime.store.async_save()
    return {"imported":list(prepared)}
