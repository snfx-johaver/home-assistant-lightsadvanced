from io import BytesIO
import json
from pathlib import Path
from types import SimpleNamespace

import numpy as np
from PIL import Image
import pytest

import scene_images
from scene_images import (
    Commons, candidate, encode, extract_palette, is_scaled_rendition, license_kind,
    prepare_rendition, write_outputs,
)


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
        "width":2400, "height":1500, "mime":"image/jpeg","thumbwidth":640,
        "thumburl":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Sunset_beach.jpg/960px-Sunset_beach.jpg",
        "extmetadata":{"LicenseShortName":{"value":"CC BY 4.0"}},
    }]}
    assert candidate(page)
    page["title"] = "File:Portrait sunset.jpg"
    assert candidate(page) is None
    page["title"] = "File:Sunset beach.jpg"
    page["imageinfo"][0]["thumburl"] = "https://example.com/image.jpg"
    assert candidate(page) is None
    page["imageinfo"][0]["thumburl"] = "https://upload.wikimedia.org/wikipedia/commons/Sunset_beach.jpg"
    assert candidate(page) is None


def test_scaled_renditions_are_restricted_and_bounded():
    assert is_scaled_rendition(
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Sunset.jpg/960px-Sunset.jpg"
    )
    assert not is_scaled_rendition("https://upload.wikimedia.org/wikipedia/commons/Sunset.jpg")
    assert not is_scaled_rendition(
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Sunset.jpg/1280px-Sunset.jpg"
    )
    image = prepare_rendition(Image.new("RGB",(960,672),"red"))
    assert image.size == (640,448)
    with pytest.raises(ValueError,match="960px"):
        prepare_rendition(Image.new("RGB",(1200,800),"red"))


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


def test_commons_enforces_configured_request_interval(monkeypatch):
    sleeps = []
    times = iter((11.0, 15.0))
    monkeypatch.setattr(
        "scene_images.time",
        SimpleNamespace(monotonic=lambda: next(times), sleep=sleeps.append),
    )

    class Response:
        status_code = 200

        @staticmethod
        def raise_for_status():
            return None

    commons = Commons("https://github.com/snfx-johaver/home-assistant-lightsadvanced", 5)
    commons.last_request = 10.0
    monkeypatch.setattr(commons.session, "get", lambda *args, **kwargs: Response())
    commons.get(
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Sunset.jpg/960px-Sunset.jpg"
    )
    assert sleeps == [4.0]


def test_commons_rejects_request_intervals_faster_than_one_per_second():
    with pytest.raises(ValueError, match="at least one second"):
        Commons("https://github.com/snfx-johaver/home-assistant-lightsadvanced", 0.5)


def test_output_catalog_and_credits(tmp_path):
    scene = {"id":"one","image":{"files":{}}}
    credit = {"title":"File:Sunset","author":"Test","license":"CC BY 4.0",
              "license_url":"https://creativecommons.org/licenses/by/4.0/",
              "page":"https://commons.wikimedia.org/wiki/File:Sunset"}
    write_outputs([scene], {"one":credit}, {"one":{"status":"missing"}},
                  root=tmp_path, catalog=tmp_path/"catalog")
    assert json.loads((tmp_path/"catalog"/"catalog.json").read_text()) == [scene]
    assert "CC BY 4.0" in (tmp_path/"CREDITS.md").read_text(encoding="utf-8")


def test_resume_reads_review_state_as_utf8(tmp_path, monkeypatch):
    tools = tmp_path / "tools"
    review = tools / "review"
    catalog = tmp_path / "catalog"
    review.mkdir(parents=True)
    catalog.mkdir()
    scene = {"id":"one", "image":{"files":{}}}
    (tools / "catalog_source.json").write_text(json.dumps([scene]), encoding="utf-8")
    (tools / "picks.json").write_text("{}", encoding="utf-8")
    state_path = review / "state.json"
    state_path.write_text('{"one":{"status":"done","file":"Été"}}', encoding="utf-8")
    monkeypatch.setattr(scene_images, "ROOT", tmp_path)
    monkeypatch.setattr(scene_images, "CATALOG", catalog)
    monkeypatch.setattr(
        scene_images, "write_outputs",
        lambda scenes, credits, state: write_outputs(
            scenes, credits, state, root=tmp_path, catalog=catalog
        ),
    )
    original_read_text = Path.read_text

    def read_text(path, *args, **kwargs):
        if path == state_path:
            assert kwargs.get("encoding") == "utf-8"
        return original_read_text(path, *args, **kwargs)

    monkeypatch.setattr(Path, "read_text", read_text)
    assert scene_images.main(["--contact", "test@example.com"]) == 0
    assert json.loads(state_path.read_text(encoding="utf-8"))["one"]["file"] == "Été"
