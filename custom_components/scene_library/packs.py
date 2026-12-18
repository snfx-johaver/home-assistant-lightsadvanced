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

from .saved import target_key, validate_custom, validate_playback_options
from .upload import validate_image,write_upload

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
        if not isinstance(manifest,dict) or manifest.get("version")!=1:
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
        references = [*saved.get("custom",{}).get("uploads",{}).values(),*saved.get("uploads",{}).values()]
        for identifier in references:
            images[identifier] = runtime.store.data["uploads"][identifier]
    def build():
        buffer = BytesIO()
        with ZipFile(buffer,"w",compression=ZIP_DEFLATED) as archive:
            archive.writestr("pack.json",json.dumps({"version":1,"scenes":scenes,"images":images}))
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
    allowed = runtime.targets.resolve(target)
    if not allowed:
        raise ValueError("Target has no lights")
    namespace = f"pack-{uuid4().hex[:12]}"
    remap = {identifier:uuid4().hex for identifier in images}
    uploads = {remap[identifier]:{"kind":kind,"bytes":len(data)} for identifier,(kind,data) in images.items()}
    prepared = {}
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
        if custom:
            if not isinstance(custom,dict):
                raise ValueError("Invalid custom scene")
            user_custom = {key:custom[key] for key in ("name","type","lights","uploads") if key in custom}
            user_custom["uploads"] = remap_uploads(custom.get("uploads",{}))
            original_lights = user_custom.get("lights")
            if isinstance(original_lights,dict) and original_lights and set(original_lights)-set(allowed):
                settings = list(original_lights.values())
                user_custom["lights"] = {light:deepcopy(settings[index%len(settings)]) for index,light in enumerate(allowed)}
            custom = validate_custom(user_custom,allowed,uploads)
            scene = custom["id"]
        elif scene not in runtime.catalog.by_id:
            raise ValueError("Unknown catalogue scene")
        identifier = f"{target_key(target)}-{namespace}-{index}"
        value = {"id":identifier,"scene":scene,"target":target,"dynamic":bool(saved.get("dynamic",False))}
        value.update({key:value for key,value in validate_playback_options({
            key:saved[key] for key in ("brightness","brightness_mode","speed") if key in saved
        }).items() if value is not None})
        if custom:
            value["custom"] = custom
        if "uploads" in saved:
            value["uploads"] = remap_uploads(saved["uploads"])
        if saved.get("name"):
            if not isinstance(saved["name"],str) or len(saved["name"])>80:
                raise ValueError("Invalid scene name")
            value["name"] = saved["name"]
        prepared[identifier] = value
    for identifier,(_,data) in images.items():
        await runtime.hass.async_add_executor_job(write_upload,runtime.hass.config.path("scene_library","uploads"),remap[identifier],data)
    runtime.store.data["uploads"].update(uploads)
    runtime.store.data["savedScenes"].update(prepared)
    await runtime.store.async_save()
    return {"imported":list(prepared)}
