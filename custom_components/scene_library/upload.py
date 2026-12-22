"""Authenticated, bounded uploads and signed, non-public image serving."""

from io import BytesIO
import logging
from pathlib import Path
import struct
from uuid import uuid4

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.helpers.translation import async_get_translations

from .const import DOMAIN
from .errors import ValidationError

LIMIT = 200 * 1024
SIZES = {"thumb":(256,256),"card":(480,300)}
_LOGGER = logging.getLogger(__name__)


async def _error_response(hass, response_type, key, fallback, **kwargs):
    translations = await async_get_translations(
        hass, hass.config.language, "exceptions", {DOMAIN}
    )
    message = translations.get(f"component.{DOMAIN}.exceptions.{key}.message", fallback)
    return response_type(
        text=message, headers={"X-Scene-Library-Error": key}, **kwargs
    )


def webp_dimensions(data):
    """Validate a complete single-frame WebP container without importing Pillow."""
    if len(data)<20 or len(data)>LIMIT or data[:4]!=b"RIFF" or data[8:12]!=b"WEBP":
        raise ValidationError("Expected WebP under 200 KB", "upload_webp_required")
    if struct.unpack_from("<I",data,4)[0]+8!=len(data):
        raise ValidationError("Truncated or trailing WebP data", "upload_invalid_webp")
    offset = 12
    dimensions = None
    frames = 0
    while offset+8<=len(data):
        kind = data[offset:offset+4]
        size = struct.unpack_from("<I",data,offset+4)[0]
        payload = data[offset+8:offset+8+size]
        if len(payload)!=size:
            raise ValidationError("Truncated WebP chunk", "upload_invalid_webp")
        if kind in (b"ANIM",b"ANMF"):
            raise ValidationError("Animated WebP is not allowed", "upload_animated_webp")
        if kind==b"VP8 ":
            if size<10 or payload[3:6]!=b"\x9d\x01\x2a":
                raise ValidationError("Invalid VP8 frame", "upload_invalid_webp")
            dimensions = (struct.unpack_from("<H",payload,6)[0]&0x3fff,
                          struct.unpack_from("<H",payload,8)[0]&0x3fff)
            frames += 1
        elif kind==b"VP8L":
            if size<5 or payload[0]!=0x2f:
                raise ValidationError("Invalid VP8L frame", "upload_invalid_webp")
            bits = int.from_bytes(payload[1:5],"little")
            dimensions = ((bits&0x3fff)+1,((bits>>14)&0x3fff)+1)
            frames += 1
        elif kind==b"VP8X":
            if size!=10 or payload[0]&2:
                key = "upload_invalid_webp" if size != 10 else "upload_animated_webp"
                raise ValidationError("Invalid or animated VP8X", key)
        elif kind not in (b"ALPH",):
            raise ValidationError("Metadata chunks are not accepted", "upload_webp_metadata")
        offset += 8+size+(size&1)
    if offset!=len(data) or frames!=1 or not dimensions:
        raise ValidationError("Expected one complete WebP frame", "upload_invalid_webp")
    return dimensions


def validate_image(data,kind):
    if kind not in SIZES or webp_dimensions(data)!=SIZES[kind]:
        raise ValidationError("Unexpected image dimensions", "upload_image_dimensions")
    try:
        from PIL import Image, ImageOps, UnidentifiedImageError
    except ImportError:
        return data
    try:
        with Image.open(BytesIO(data)) as image:
            if image.format!="WEBP" or image.size!=SIZES[kind] or getattr(image,"n_frames",1)!=1:
                raise ValidationError("Expected one WebP image", "upload_invalid_webp")
            image.load()
            clean = ImageOps.exif_transpose(image).convert("RGB")
            output = BytesIO()
            clean.save(output,"WEBP",quality=80,method=6)
            result = output.getvalue()
            if len(result)>LIMIT:
                raise ValidationError("Re-encoded image exceeds 200 KB", "upload_encoded_size")
            return result
    except (UnidentifiedImageError,OSError) as err:
        raise ValidationError("Invalid WebP payload", "upload_invalid_webp") from err


def write_upload(root,identifier,data):
    root = Path(root)
    root.mkdir(parents=True,exist_ok=True)
    (root/f"{identifier}.webp").write_bytes(data)


class UploadView(HomeAssistantView):
    url = "/api/scene_library/upload/{kind}"
    name = "api:scene_library:upload"
    requires_auth = True

    async def post(self,request,kind):
        hass = request.app["hass"]
        if request.content_type!="image/webp" or kind not in SIZES:
            raise await _error_response(
                hass, web.HTTPUnsupportedMediaType, "upload_unsupported_type",
                "Choose a thumbnail or card WebP image",
            )
        if request.content_length is not None and request.content_length>LIMIT:
            raise await _error_response(
                hass, web.HTTPRequestEntityTooLarge, "upload_too_large",
                "The image exceeds 200 KiB", max_size=LIMIT, actual_size=request.content_length,
            )
        data = bytearray()
        async for part in request.content.iter_chunked(65536):
            data.extend(part)
            if len(data)>LIMIT:
                raise await _error_response(
                    hass, web.HTTPRequestEntityTooLarge, "upload_too_large",
                    "The image exceeds 200 KiB", max_size=LIMIT, actual_size=len(data),
                )
        runtime = hass.data[DOMAIN]["runtime"]
        try:
            clean = await hass.async_add_executor_job(validate_image,bytes(data),kind)
        except ValidationError as err:
            raise await _error_response(
                hass, web.HTTPBadRequest, err.translation_key, str(err)
            ) from err
        except ValueError as err:
            _LOGGER.exception("Scene Library upload validation failed unexpectedly")
            raise await _error_response(
                hass, web.HTTPBadRequest, "upload_invalid_webp",
                "Expected one complete, valid WebP image",
            ) from err
        identifier = uuid4().hex
        root = hass.config.path("scene_library","uploads")
        try:
            await hass.async_add_executor_job(write_upload,root,identifier,clean)
            runtime.store.data["uploads"][identifier] = {"kind":kind,"bytes":len(clean)}
            await runtime.store.async_save()
        except OSError as err:
            runtime.store.data["uploads"].pop(identifier, None)
            _LOGGER.exception("Scene Library could not store an image upload")
            raise await _error_response(
                hass, web.HTTPInternalServerError, "storage_error", "Storage operation failed",
            ) from err
        return self.json({"id":identifier,"kind":kind})


class ImageView(HomeAssistantView):
    url = "/api/scene_library/image/{identifier}"
    name = "api:scene_library:image"
    requires_auth = True

    async def get(self,request,identifier):
        hass = request.app["hass"]
        if identifier not in hass.data[DOMAIN]["runtime"].store.data["uploads"]:
            raise web.HTTPNotFound()
        if len(identifier)!=32 or any(char not in "0123456789abcdef" for char in identifier):
            raise web.HTTPNotFound()
        return web.FileResponse(hass.config.path("scene_library","uploads",f"{identifier}.webp"),
                                headers={"Cache-Control":"private, max-age=300"})


def register(hass):
    hass.http.register_view(UploadView)
    hass.http.register_view(ImageView)
