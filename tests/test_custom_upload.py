from io import BytesIO
from PIL import Image
import pytest
from custom_components.scene_library.saved import validate_custom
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
    for bad in (b"<svg/>",data+b"x",image_bytes((500,300))):
        with pytest.raises(ValueError):
            validate_image(bad,"card")


def test_custom_scene_rejects_outside_lights_colours_and_unknown_uploads():
    custom = {"name":{"en":"Custom","nl":"Eigen"},"lights":{"light.a":{"colour":"#ff6633"}}}
    result = validate_custom(custom,["light.a"],{})
    assert result["palette"]==["#ff6633"]
    with pytest.raises(ValueError):
        validate_custom(custom,["light.b"],{})
    with pytest.raises(ValueError):
        validate_custom(custom|{"uploads":{"card":"not-uploaded"}},["light.a"],{})
