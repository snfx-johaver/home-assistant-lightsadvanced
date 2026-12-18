"""Fetch licensed Commons renditions requested at 640px, with resumable review state."""

from __future__ import annotations

import argparse
from collections import Counter
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
import html
from io import BytesIO
import json
import math
from pathlib import Path
import re
import time
from urllib.parse import quote, urlparse

import numpy as np
from PIL import Image, ImageOps
import requests

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "custom_components" / "scene_library" / "catalog"
API = "https://commons.wikimedia.org/w/api.php"
REJECT_TITLE = re.compile(
    r"logo|map|diagram|chart|flag of|coat of arms|portrait|screenshot|poster|text|sign|"
    r"stamp|coin|icon|drawing|plan|scan|document|selfie|people|person|crowd", re.I
)
HOSTS = {"commons.wikimedia.org", "upload.wikimedia.org", "thumb.wikimedia.org"}
MAX_RENDITION_DIMENSION = 960


def is_scaled_rendition(url):
    parsed = urlparse(url)
    size = re.search(r"/(\d+)px-[^/]+$", parsed.path)
    return (
        parsed.scheme == "https" and parsed.hostname in HOSTS - {"commons.wikimedia.org"}
        and "/thumb/" in parsed.path and size is not None
        and int(size.group(1)) <= MAX_RENDITION_DIMENSION
    )


def plain(value):
    return html.unescape(re.sub(r"<[^>]*>", "", value)).strip()


def license_kind(value, allow_sa=False):
    text = plain(value).lower().strip()
    if any(token in text for token in ("-nc", "-nd", "noncommercial", "non-commercial",
                                       "no derivatives", "fair use", "gfdl")):
        return None
    if text in ("public domain", "pd", "cc0") or re.fullmatch(r"cc0(?: 1\.0)?", text):
        return "PD"
    if re.fullmatch(r"cc by(?: \d(?:\.\d)?)?(?: [a-z]{2})?", text):
        return "CC BY"
    if allow_sa and re.fullmatch(r"cc by-sa(?: \d(?:\.\d)?)?(?: [a-z]{2})?", text):
        return "CC BY-SA"
    return None


def candidate(page, allow_sa=False):
    info = next(iter(page.get("imageinfo", [])), {})
    meta = info.get("extmetadata", {})
    kind = license_kind(meta.get("LicenseShortName", {}).get("value", ""), allow_sa)
    width, height = info.get("width", 0), info.get("height", 0)
    thumb = info.get("thumburl", "")
    if (
        not kind or info.get("mime") not in ("image/jpeg", "image/png", "image/webp")
        or width < 1200 or height < 700 or not 1.2 <= width / height <= 2.4
        or REJECT_TITLE.search(page.get("title", ""))
        or plain(meta.get("Restrictions", {}).get("value", ""))
        or not is_scaled_rendition(thumb) or (info.get("thumbwidth") or 0) > 640
    ):
        return None
    return info | {"kind": kind, "title": page["title"]}


def prepare_rendition(image):
    if max(image.size) > MAX_RENDITION_DIMENSION:
        raise ValueError("Commons rendition exceeds 960px")
    return ImageOps.contain(
        ImageOps.exif_transpose(image).convert("RGB"), (640, 640), method=Image.Resampling.LANCZOS
    )


def rgb_lab(rgb):
    rgb = np.asarray(rgb, dtype=float) / 255
    linear = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    xyz = linear @ np.array([[.4124564, .3575761, .1804375],
                             [.2126729, .7151522, .0721750],
                             [.0193339, .1191920, .9503041]]).T
    xyz /= np.array([.95047, 1, 1.08883])
    f = np.where(xyz > (6 / 29) ** 3, np.cbrt(xyz), xyz / (3 * (6 / 29) ** 2) + 4 / 29)
    return np.stack((116*f[..., 1]-16, 500*(f[..., 0]-f[..., 1]),
                     200*(f[..., 1]-f[..., 2])), axis=-1)


def extract_palette(image, seed=7):
    pixels = np.array(image.convert("RGB").resize((96, 96))).reshape(-1, 3)
    lab = rgb_lab(pixels)
    rng = np.random.default_rng(seed)
    centres = [lab[rng.integers(len(lab))]]
    for _ in range(5):
        distances = np.min(np.sum((lab[:, None] - np.array(centres)) ** 2, axis=2), axis=1)
        total = distances.sum()
        if total < 1e-8:
            break
        centres.append(lab[rng.choice(len(lab), p=distances / total)])
    centres = np.array(centres)
    for _ in range(30):
        labels = np.argmin(np.sum((lab[:, None] - centres) ** 2, axis=2), axis=1)
        updated = np.array([
            lab[labels == index].mean(axis=0) if np.any(labels == index) else centre
            for index, centre in enumerate(centres)
        ])
        if np.max(np.abs(updated - centres)) < .05:
            centres = updated
            break
        centres = updated
    clusters = []
    for index, centre in enumerate(centres):
        members = pixels[labels == index]
        if len(members) / len(pixels) < .03:
            continue
        rgb = np.rint(members.mean(axis=0)).astype(int)
        clusters.append((math.hypot(*centre[1:]) > 12, len(members),
                         "#" + "".join(f"{channel:02x}" for channel in rgb)))
    return [colour for _, _, colour in sorted(clusters, reverse=True)[:5]]


def colourfulness(image):
    rgb = np.array(image.convert("RGB").resize((96, 96)), dtype=float)
    rg = rgb[..., 0] - rgb[..., 1]
    yb = (rgb[..., 0] + rgb[..., 1]) / 2 - rgb[..., 2]
    return min(100, math.hypot(rg.std(), yb.std()) + .3 * math.hypot(rg.mean(), yb.mean()))


def palette_distance(first, second):
    if not first or not second:
        return 0
    def convert(palette):
        return rgb_lab([[int(colour[i:i+2], 16) for i in (1, 3, 5)] for colour in palette])
    return float(np.linalg.norm(convert(first)[:, None] - convert(second), axis=2).min(axis=1).mean())


def encode(image, size, focus, quality, limit):
    cropped = ImageOps.fit(ImageOps.exif_transpose(image).convert("RGB"), size,
                           method=Image.Resampling.LANCZOS, centering=tuple(focus))
    for current in list(range(quality, 59, -5)) + [60]:
        output = BytesIO()
        cropped.save(output, "WEBP", quality=current, method=6)
        data = output.getvalue()
        if len(data) <= limit:
            return data
    raise ValueError(f"Image cannot meet {limit}-byte budget at quality 60")


class BlockedHost(RuntimeError):
    pass


class Commons:
    def __init__(self, contact, min_request_interval=5.0):
        if not math.isfinite(min_request_interval) or min_request_interval < 1:
            raise ValueError("Commons request interval must be at least one second")
        self.session = requests.Session()
        self.session.headers["User-Agent"] = (
            "SceneLibraryImageTool/1.0 "
            "(https://github.com/snfx-johaver/home-assistant-lightsadvanced; "
            f"{contact})"
        )
        self.min_request_interval = min_request_interval
        self.last_request = 0.

    def get(self, url, **kwargs):
        parsed = urlparse(url)
        if parsed.scheme != "https" or parsed.hostname not in HOSTS:
            raise ValueError("Only HTTPS Commons sources are allowed")
        if parsed.hostname == "commons.wikimedia.org":
            if parsed.path != "/w/api.php" or not kwargs.get("params"):
                raise ValueError("Only the Commons API endpoint is allowed on commons.wikimedia.org")
        elif not is_scaled_rendition(url):
            raise ValueError("Only scaled Commons image renditions are allowed")
        for attempt in range(5):
            time.sleep(max(0., self.last_request + self.min_request_interval - time.monotonic()))
            self.last_request = time.monotonic()
            try:
                response = self.session.get(url, timeout=45, allow_redirects=False, **kwargs)
            except requests.exceptions.ConnectionError as err:
                raise BlockedHost(f"Connection failed: {urlparse(url).hostname}") from err
            if response.status_code in (301, 302, 307, 308):
                raise ValueError("Unexpected rendition redirect; review candidate")
            if response.status_code in (401, 403, 451):
                raise BlockedHost(f"HTTP {response.status_code}: {urlparse(url).hostname}")
            if response.status_code in (429, 503):
                retry = response.headers.get("Retry-After", str(2 ** attempt))
                try:
                    wait = float(retry)
                except ValueError:
                    wait = (parsedate_to_datetime(retry) - datetime.now(timezone.utc)).total_seconds()
                if wait > 300:
                    raise BlockedHost(f"Service unavailable: {urlparse(url).hostname}; Retry-After exceeds 300s")
                print(f"Commons backoff: {max(1, wait):.0f}s", flush=True)
                time.sleep(max(1, wait))
                continue
            response.raise_for_status()
            if kwargs.get("params") and response.json().get("error", {}).get("code") in (
                "maxlag", "cirrussearch-too-busy-error",
            ):
                time.sleep(5 * (attempt + 1))
                continue
            return response
        raise BlockedHost(f"Commons retry budget exhausted: {urlparse(url).hostname}")

    def search(self, query, picked=None):
        params = {
            "action":"query", "format":"json", "formatversion":2,
            "prop":"imageinfo", "iiprop":"url|size|mime|extmetadata", "iiurlwidth":640,
            "iiextmetadatafilter":"LicenseShortName|LicenseUrl|Artist|Restrictions", "maxlag":5,
        }
        if picked:
            params["titles"] = picked
        else:
            params.update(generator="search", gsrsearch=query + " filetype:bitmap",
                          gsrnamespace=6, gsrlimit=40)
        data = self.get(API, params=params).json()
        if "error" in data:
            raise RuntimeError(f"Commons API: {data['error'].get('code', 'unknown')}")
        return data.get("query", {}).get("pages", [])


def write_outputs(scenes, credits, state, *, root=ROOT, catalog=CATALOG):
    catalog.mkdir(parents=True, exist_ok=True)
    review = root / "tools" / "review"
    review.mkdir(parents=True, exist_ok=True)
    def write(path, data):
        temporary = path.with_suffix(path.suffix + ".tmp")
        temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        for attempt in range(6):
            try:
                temporary.replace(path)
                break
            except PermissionError:
                if attempt == 5:
                    raise
                time.sleep(.2 * (attempt + 1))
    write(catalog / "catalog.json", scenes)
    write(catalog / "credits.json", credits)
    write(review / "state.json", state)
    lines = ["# Scene image credits", "", "Only scaled Wikimedia Commons renditions are bundled.", ""]
    for identifier, credit in sorted(credits.items()):
        lines += [f"## {identifier}", "",
                  f"{plain(credit['title'])} — {plain(credit['author'])}", "",
                  f"[{credit['license']}]({credit['license_url']}) · [Commons]({credit['page']})", ""]
    (root / "CREDITS.md").write_text("\n".join(lines), encoding="utf-8")
    tiles = []
    for scene in scenes:
        image = scene["image"]["files"].get("thumb")
        src = "../../custom_components/scene_library/catalog/" + image if image else ""
        status = state.get(scene["id"], {}).get("status", "pending")
        tiles.append(f'<figure><img loading="lazy" src="{html.escape(src)}" width="128" height="128">'
                     f'<figcaption>{html.escape(scene["id"])}<br>{html.escape(status)}</figcaption></figure>')
    (review / "index.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>Scene review</title>'
        '<style>body{display:flex;flex-wrap:wrap;font:12px system-ui}figure{width:160px}</style>'
        + "".join(tiles), encoding="utf-8")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--contact", required=True)
    parser.add_argument("--only", default="")
    parser.add_argument("--refresh", action="store_true")
    parser.add_argument("--allow-sa", action="store_true")
    parser.add_argument("--update-palettes", action="store_true")
    parser.add_argument("--request-interval", type=float, default=5.0)
    args = parser.parse_args(argv)
    if not math.isfinite(args.request_interval) or args.request_interval < 1:
        parser.error("--request-interval must be at least one second")
    source = json.loads((ROOT / "tools" / "catalog_source.json").read_text(encoding="utf-8"))
    scenes = json.loads((CATALOG / "catalog.json").read_text(encoding="utf-8")) if (CATALOG / "catalog.json").exists() else source
    picks = json.loads((ROOT / "tools" / "picks.json").read_text(encoding="utf-8"))
    state_path = ROOT / "tools" / "review" / "state.json"
    state = json.loads(state_path.read_text(encoding="utf-8")) if state_path.exists() else {}
    credits_path = CATALOG / "credits.json"
    credits = json.loads(credits_path.read_text(encoding="utf-8")) if credits_path.exists() else {}
    only = set(filter(None, args.only.split(",")))
    if only - {scene["id"] for scene in scenes}:
        parser.error("Unknown scene IDs")
    commons = Commons(args.contact, args.request_interval)
    for scene in scenes:
        identifier = scene["id"]
        if only and identifier not in only:
            continue
        if not args.refresh and state.get(identifier, {}).get("status") in ("done", "missing"):
            continue
        pick = picks.get(identifier, {})
        try:
            candidates = []
            queries = [scene["image"]["query"], " ".join(scene["image"]["query"].split()[:2])]
            for query in queries:
                candidates = [
                    (rank, item) for rank, page in enumerate(commons.search(query, pick.get("file")))
                    if (item := candidate(page, args.allow_sa))
                ][:6]
                if candidates or pick:
                    break
            scored = []
            for rank, info in candidates:
                data = commons.get(info["thumburl"]).content
                with Image.open(BytesIO(data)) as original:
                    image = prepare_rendition(original)
                palette = extract_palette(image)
                score = (
                    -.6 * rank + {"PD":2, "CC BY":1, "CC BY-SA":0}[info["kind"]]
                    + colourfulness(image) / 15
                    - palette_distance(palette, scene.get("palette", [])) / 6
                    - 1.5 * abs(info["width"] / info["height"] - 1.6)
                )
                scored.append((score, info, image, palette))
            if not scored:
                state[identifier] = {"status":"missing"}
            else:
                focus = pick.get("focus", [.5, .5])
                selected = None
                encoding_failures = []
                for score, info, image, palette in sorted(scored, key=lambda value: value[0], reverse=True):
                    try:
                        encoded = {
                            "thumb":encode(image, (256, 256), focus, 80, 20 * 1024),
                            "card":encode(image, (480, 300), focus, 78, 40 * 1024),
                        }
                    except ValueError as err:
                        encoding_failures.append(f"{info['title']}: {err}")
                        continue
                    selected = score, info, image, palette, encoded
                    break
                if selected is None:
                    raise ValueError("No candidate met image budgets: " + "; ".join(encoding_failures))
                score, info, image, palette, encoded = selected
                meta = info["extmetadata"]
                credit = {
                    "title": info["title"], "author":plain(meta.get("Artist", {}).get("value", "Unknown")),
                    "license":plain(meta["LicenseShortName"]["value"]),
                    "license_url":meta.get("LicenseUrl", {}).get("value", "https://creativecommons.org/publicdomain/mark/1.0/"),
                    "page":"https://commons.wikimedia.org/wiki/" + quote(info["title"].replace(" ", "_")),
                }
                files = {}
                for kind, data in encoded.items():
                    relative = f"images/{kind}/{identifier}.webp"
                    destination = CATALOG / relative
                    destination.parent.mkdir(parents=True, exist_ok=True)
                    destination.write_bytes(data)
                    files[kind] = relative
                scene["image"].update(files=files, focus=focus, credit=credit)
                scene["imagePalette"] = palette
                if args.update_palettes and scene["type"] == "palette" and len(palette) >= 3:
                    scene["palette"] = palette
                credits[identifier] = credit
                state[identifier] = {
                    "status":"done", "score":round(score, 2), "file":info["title"],
                    "review":"pending", "alternatives":[
                        {"file":item[1]["title"], "score":round(item[0], 2)}
                        for item in sorted(scored, key=lambda value:-value[0])
                    ],
                }
        except BlockedHost as err:
            state[identifier] = {"status":"blocked", "reason":str(err)}
            write_outputs(scenes, credits, state)
            print(str(err))
            return 2
        except (requests.RequestException, ValueError, OSError, RuntimeError) as err:
            state[identifier] = {"status":"error", "reason":str(err)}
        write_outputs(scenes, credits, state)
        print(identifier, state[identifier]["status"])
    write_outputs(scenes, credits, state)
    print(dict(Counter(value["status"] for value in state.values())))
    return int(any(value["status"] == "error" for value in state.values()))


if __name__ == "__main__":
    raise SystemExit(main())
