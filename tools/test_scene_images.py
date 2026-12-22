from io import BytesIO
from hashlib import sha256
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
        "width":2400, "height":1500, "mime":"image/jpeg","thumbwidth":960,
        "thumburl":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Sunset_beach.jpg/960px-Sunset_beach.jpg",
        "extmetadata":{"LicenseShortName":{"value":"CC BY 4.0"}},
    }]}
    assert candidate(page)
    page["title"] = "File:Maple trees.jpg"
    assert candidate(page)
    page["title"] = "File:Swamp plan.jpg"
    assert candidate(page) is None
    page["title"] = "File:Mountain_portrait.jpg"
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
    assert image.size == (500,350)
    with pytest.raises(ValueError,match="960px"):
        prepare_rendition(Image.new("RGB",(1200,800),"red"))


def test_synthetic_palette_and_exact_output_sizes():
    image = Image.new("RGB", (640, 400), "red")
    image.paste("blue", (320, 0, 640, 400))
    assert set(extract_palette(image)) == {"#ff0000", "#0000ff"}
    for size, limit, quality in [((256,256),20480,80), ((480,300),40960,80)]:
        data = encode(image, size, [.5,.5], quality, limit)
        assert len(data) <= limit
        assert Image.open(BytesIO(data)).size == size


def test_quality_budget_never_silently_exceeded():
    rng = np.random.default_rng(42)
    image = Image.fromarray(rng.integers(0,256,(400,640,3), dtype=np.uint8))
    with pytest.raises(ValueError):
        encode(image,(480,300),[.5,.5],78,100)


def test_search_tries_new_candidates_after_first_batch_exceeds_budget(monkeypatch):
    seen = []
    def search(term):
        seen.append(term)
        return ["detailed"] if len(seen) == 1 else ["detailed", "smooth"]

    def get(url):
        data = BytesIO()
        if url == "detailed":
            rng = np.random.default_rng(42)
            image = Image.fromarray(rng.integers(0, 256, (320, 500, 3), dtype=np.uint8))
        else:
            image = Image.new("RGB", (500, 320), "green")
        image.save(data, "PNG")
        return SimpleNamespace(content=data.getvalue())

    monkeypatch.setattr(scene_images, "candidate", lambda page, _: {
        "kind":"PD", "title":page, "thumburl":page, "width":2400, "height":1500,
    })
    commons = SimpleNamespace(search=search, get=get)
    batches = scene_images.search_candidates(commons, "birch woods autumn landscape", False)
    selected = scene_images.select_image(commons, batches, {"palette":[]}, [.5, .5])

    assert selected[1]["title"] == "smooth"
    assert seen == ["birch woods autumn landscape", "birch woods"]
    assert [item[1]["title"] for item in selected[4]] == ["smooth"]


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

    commons = Commons("https://github.com/snfx-johaver/light-scene-library", 5)
    commons.last_request = 10.0
    monkeypatch.setattr(commons.session, "get", lambda *args, **kwargs: Response())
    commons.get(
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Sunset.jpg/960px-Sunset.jpg"
    )
    assert sleeps == [4.0]


def test_commons_rejects_request_intervals_under_the_global_limit():
    with pytest.raises(ValueError, match="at least 1.5 seconds"):
        Commons("test@example.com", 1)


def test_imageinfo_batches_titles_at_500_with_rate_limit_headers(monkeypatch):
    commons = Commons("test@example.com")
    calls = []

    def get(url, **kwargs):
        calls.append((url, kwargs["params"]))
        return SimpleNamespace(status_code=200, raise_for_status=lambda: None,
                               json=lambda: {"query": {"pages": []}})

    monkeypatch.setattr(commons.session, "get", get)
    monkeypatch.setattr(scene_images.time, "sleep", lambda _: None)
    commons.imageinfo([f"File:Scene {i}.jpg" for i in range(101)])
    assert commons.session.headers["User-Agent"] == commons.session.headers["Api-User-Agent"]
    assert "test@example.com" in commons.session.headers["User-Agent"]
    assert [len(data["titles"].split("|")) for _, data in calls] == [50, 50, 1]
    assert all(url == scene_images.API and data["iiurlwidth"] == 500 and data["maxlag"] == 5
               and {"url", "extmetadata"} <= set(data["iiprop"].split("|")) for url, data in calls)


def test_commons_never_rewrites_the_returned_url_and_bounds_retries(monkeypatch):
    commons = Commons("test@example.com")
    url = "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Scene.jpg/500px-Scene.jpg"
    responses = iter([(429, {"Retry-After": "55"}), (503, {})] + [(429, {})] * 3)
    calls = []
    elapsed = [0.]

    def sleep(seconds):
        elapsed[0] += seconds

    def get(actual_url, **kwargs):
        calls.append((actual_url, elapsed[0]))
        status, headers = next(responses)
        return SimpleNamespace(status_code=status, headers=headers)

    monkeypatch.setattr(scene_images, "time", SimpleNamespace(monotonic=lambda: elapsed[0], sleep=sleep))
    monkeypatch.setattr(commons.session, "get", get)
    with pytest.raises(scene_images.RetryBudgetExhausted):
        commons.get(url)
    assert calls == [(url, seconds) for seconds in (0, 55, 115, 235, 475)]


def test_saturated_search_leaves_known_file_lookups_available(monkeypatch):
    commons = Commons("test@example.com")
    calls = []

    def api(**params):
        calls.append(params)
        if params.get("list") == "search":
            raise scene_images.RetryBudgetExhausted("Search saturated")
        return {"pages": [{"title":"File:Known.jpg"}]}

    monkeypatch.setattr(commons, "api", api)
    with pytest.raises(scene_images.RetryBudgetExhausted, match="Search saturated"):
        commons.search("first")
    with pytest.raises(scene_images.RetryBudgetExhausted, match="paused for this batch"):
        commons.search("second")
    assert commons.imageinfo(["File:Known.jpg"]) == [{"title":"File:Known.jpg"}]
    assert len(calls) == 2


@pytest.mark.parametrize("width", (500, 330))
def test_curated_category_resolves_ordered_files_without_using_full_text_search(monkeypatch, width):
    commons = Commons("test@example.com", source_width=width)
    commons.search_throttled = True
    category = "Category:Frozen lakes"
    queries = []

    def api(**params):
        queries.append(params)
        if params.get("list") == "categorymembers":
            return {"categorymembers": [{"title":"File:Lake A.jpg"}, {"title":"File:Lake B.jpg"}]}
        return {"pages": [{"title":"File:Lake B.jpg"}, {"title":"File:Lake A.jpg"}]}

    monkeypatch.setattr(commons, "api", api)
    assert [page["title"] for page in commons.category(category)] == ["File:Lake A.jpg", "File:Lake B.jpg"]
    assert queries[0] == {"list":"categorymembers", "cmtitle":category, "cmtype":"file", "cmlimit":40}
    assert queries[1]["titles"] == "File:Lake A.jpg|File:Lake B.jpg"
    assert queries[1]["iiurlwidth"] == width


def test_output_catalog_and_credits(tmp_path):
    scene = {"id":"one","image":{"files":scene_images.image_paths("one")}}
    credit = {"title":"File:Sunset","author":"Test","license":"CC BY 4.0",
              "license_url":"https://creativecommons.org/licenses/by/4.0/",
              "page":"https://commons.wikimedia.org/wiki/File:Sunset"}
    write_outputs([scene], {"one":credit}, {"one":{"status":"done", "review":"pending"}},
                  root=tmp_path, catalog=tmp_path/"catalog")
    assert json.loads((tmp_path/"catalog"/"catalog.json").read_text()) == [scene]
    assert "CC BY 4.0" in (tmp_path/"ATTRIBUTION.md").read_text(encoding="utf-8")
    review = (tmp_path/"tools"/"review"/"index.html").read_text(encoding="utf-8")
    assert 'images/card/one.webp' in review and 'images/thumb/one.webp' in review
    assert "done · pending" in review


def test_resume_reads_review_state_as_utf8(tmp_path, monkeypatch):
    tools = tmp_path / "tools"
    review = tools / "review"
    catalog = tmp_path / "catalog"
    review.mkdir(parents=True)
    catalog.mkdir()
    credit = {"title":"File:Été", "author":"Test", "license":"CC BY 4.0",
              "license_url":"https://creativecommons.org/licenses/by/4.0/",
              "page":"https://commons.wikimedia.org/wiki/File:%C3%89t%C3%A9"}
    scene = {"id":"one", "image":{"files":{}, "credit":credit}}
    for kind, (size, _) in scene_images.OUTPUTS.items():
        path = catalog / scene_images.image_paths("one")[kind]
        path.parent.mkdir(parents=True)
        Image.new("RGB", size).save(path, "WEBP")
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
    monkeypatch.setattr(Commons, "get", lambda *args, **kwargs: pytest.fail("bundled pair must be skipped"))
    assert scene_images.main(["--contact", "test@example.com"]) == 0
    assert json.loads(state_path.read_text(encoding="utf-8"))["one"]["file"] == "Été"
    manifest = json.loads((tools / ".thumb_cache" / "manifest.json").read_text(encoding="utf-8"))
    assert manifest["one"] == {
        "source_file":"File:Été", "author":"Test", "license":"CC BY 4.0",
        "sha256":sha256((catalog / "images/thumb/one.webp").read_bytes()).hexdigest(),
    }


def test_limit_counts_attempts_and_keeps_a_throttled_scene_resumable(tmp_path, monkeypatch):
    tools = tmp_path / "tools"
    catalog = tmp_path / "catalog"
    tools.mkdir()
    scenes = [{"id":name, "image":{"files":{}, "query":name}} for name in ("first", "second", "third")]
    (tools / "catalog_source.json").write_text(json.dumps(scenes), encoding="utf-8")
    (tools / "picks.json").write_text("{}", encoding="utf-8")
    monkeypatch.setattr(scene_images, "ROOT", tmp_path)
    monkeypatch.setattr(scene_images, "CATALOG", catalog)
    monkeypatch.setattr(
        scene_images, "write_outputs",
        lambda scenes, credits, state: write_outputs(
            scenes, credits, state, root=tmp_path, catalog=catalog
        ),
    )
    tried = []

    def search(self, query):
        tried.append(query)
        if query == "first":
            raise scene_images.RetryBudgetExhausted("Commons retry budget exhausted")
        return []

    monkeypatch.setattr(Commons, "search", search)
    assert scene_images.main(["--contact", "test@example.com", "--only", "first,second", "--limit", "1"]) == 0
    assert tried == ["first"]
    state_path = tools / "review" / "state.json"
    assert json.loads(state_path.read_text(encoding="utf-8"))["first"]["status"] == "throttled"
    assert scene_images.main(["--contact", "test@example.com", "--limit", "1"]) == 0
    assert set(tried) == {"first", "second"}
