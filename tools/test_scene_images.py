from io import BytesIO
import json
from pathlib import Path

import numpy as np
from PIL import Image
import pytest

from scene_images import candidate, encode, extract_palette, license_kind, write_outputs


@pytest.mark.parametrize(("value","sa","expected"), [
    ("CC BY 4.0",False,"CC BY"), ("CC BY-SA 4.0",False,None),
    ("CC BY-SA 4.0",True,"CC BY-SA"), ("CC0",False,"PD"),
    ("Public domain",False,"PD"), ("CC BY-NC 4.0",True,None),
    ("CC BY-ND 3.0",True,None), ("GFDL",True,None), ("unknown",False,None),
])
def test_license(value, sa, expected):
    assert license_kind(value, sa) == expected


def test_filter_only_licensed_landscape_renditions():
    page = {"title":"File:Sunset beach.jpg", "imageinfo":[{
        "width":2400, "height":1500, "mime":"image/jpeg",
        "thumburl":"https://upload.wikimedia.org/example/640px-beach.jpg",
        "extmetadata":{"LicenseShortName":{"value":"CC BY 4.0"}},
    }]}
    assert candidate(page)
    page["title"] = "File:Portrait sunset.jpg"
    assert candidate(page) is None
    page["title"] = "File:Sunset beach.jpg"
    page["imageinfo"][0]["thumburl"] = "https://example.com/image.jpg"
    assert candidate(page) is None


def test_synthetic_palette_and_exact_output_sizes():
    image = Image.new("RGB", (640, 400), "red")
    image.paste("blue", (320, 0, 640, 400))
    assert set(extract_palette(image)) == {"#ff0000", "#0000ff"}
    for size, limit, quality in [((256,256),20480,80), ((480,300),40960,78)]:
        data = encode(image, size, [.5,.5], quality, limit)
        assert len(data) <= limit
        assert Image.open(BytesIO(data)).size == size


def test_quality_budget_never_silently_exceeded():
    rng = np.random.default_rng(42)
    image = Image.fromarray(rng.integers(0,256,(400,640,3), dtype=np.uint8))
    with pytest.raises(ValueError):
        encode(image,(480,300),[.5,.5],78,100)


def test_output_catalog_and_credits(tmp_path):
    scene = {"id":"one","image":{"files":{}}}
    credit = {"title":"File:Sunset","author":"Test","license":"CC BY 4.0",
              "license_url":"https://creativecommons.org/licenses/by/4.0/",
              "page":"https://commons.wikimedia.org/wiki/File:Sunset"}
    write_outputs([scene], {"one":credit}, {"one":{"status":"missing"}},
                  root=tmp_path, catalog=tmp_path/"catalog")
    assert json.loads((tmp_path/"catalog"/"catalog.json").read_text()) == [scene]
    assert "CC BY 4.0" in (tmp_path/"CREDITS.md").read_text(encoding="utf-8")
