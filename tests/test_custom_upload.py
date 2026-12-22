from io import BytesIO
from types import SimpleNamespace
from unittest.mock import AsyncMock

from aiohttp import web
from PIL import Image
import pytest

from custom_components.scene_library import upload
from custom_components.scene_library.saved import validate_custom
from custom_components.scene_library.errors import ValidationError
from custom_components.scene_library.upload import validate_image, webp_dimensions


def image_bytes(size=(480,300)):
    image = Image.new("RGB",size,"blue")
    buffer = BytesIO()
    image.save(buffer,"WEBP")
    return buffer.getvalue()


def test_upload_requires_exact_webp_size_and_rejects_trailing_data():
    data = image_bytes()
    assert webp_dimensions(data)==(480,300)
    assert webp_dimensions(validate_image(data,"card"))==(480,300)
    for bad, key in (
        (b"<svg/>", "upload_webp_required"),
        (data+b"x", "upload_invalid_webp"),
        (image_bytes((500,300)), "upload_image_dimensions"),
    ):
        with pytest.raises(ValidationError) as error:
            validate_image(bad,"card")
        assert error.value.translation_key == key


async def test_upload_returns_translated_plain_text_bad_request(monkeypatch):
    async def body(_):
        yield b"not a WebP"

    async def run_sync(func, *args):
        return func(*args)

    translated = "Een WebP-afbeelding van minder dan 200 KB is vereist"
    lookup = AsyncMock(return_value={
        "component.scene_library.exceptions.upload_webp_required.message": translated,
    })
    monkeypatch.setattr(upload, "async_get_translations", lookup)
    hass = SimpleNamespace(
        config=SimpleNamespace(language="nl"),
        data={"scene_library": {"runtime": object()}},
        async_add_executor_job=run_sync,
    )
    request = SimpleNamespace(
        content_type="image/webp", content_length=10,
        content=SimpleNamespace(iter_chunked=body), app={"hass": hass},
    )
    with pytest.raises(web.HTTPBadRequest) as error:
        await upload.UploadView().post(request, "card")
    assert error.value.text == translated
    assert error.value.content_type == "text/plain"
    assert error.value.headers["X-Scene-Library-Error"] == "upload_webp_required"
    lookup.assert_awaited_once_with(hass, "nl", "exceptions", {"scene_library"})


@pytest.mark.parametrize(("media_type", "content_length", "key", "status"), [
    ("image/jpeg", 10, "upload_unsupported_type", 415),
    ("image/webp", upload.LIMIT + 1, "upload_too_large", 413),
    ("image/webp", None, "upload_too_large", 413),
])
async def test_upload_rejections_use_localizable_errors(monkeypatch, media_type, content_length, key, status):
    async def oversized_body(_):
        yield bytes(upload.LIMIT + 1)

    lookup = AsyncMock(return_value={f"component.scene_library.exceptions.{key}.message": "Geweigerd"})
    monkeypatch.setattr(upload, "async_get_translations", lookup)
    hass = SimpleNamespace(config=SimpleNamespace(language="nl"))
    request = SimpleNamespace(
        app={"hass": hass}, content_type=media_type, content_length=content_length,
        content=SimpleNamespace(iter_chunked=oversized_body),
    )
    with pytest.raises(web.HTTPException) as error:
        await upload.UploadView().post(request, "card")
    assert error.value.status == status
    assert error.value.text == "Geweigerd"
    assert error.value.headers["X-Scene-Library-Error"] == key


def test_custom_scene_rejects_outside_lights_colours_and_unknown_uploads():
    custom = {"name":{"en":"Custom","nl":"Eigen"},"lights":{"light.a":{"colour":"#ff6633"}}}
    result = validate_custom(custom,["light.a"],{})
    assert result["palette"]==["#ff6633"]
    with pytest.raises(ValueError):
        validate_custom(custom,["light.b"],{})
    with pytest.raises(ValueError):
        validate_custom(custom|{"uploads":{"card":"not-uploaded"}},["light.a"],{})
