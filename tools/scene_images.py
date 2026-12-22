"""Fetch licensed Commons thumbnails at standard sizes with resumable review state."""

from __future__ import annotations

import argparse
from collections import Counter
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
import html
from hashlib import sha256
from io import BytesIO
import json
import math
from pathlib import Path
import re
import sys
import time
from urllib.parse import quote, urlparse

import numpy as np
from PIL import Image, ImageOps
import requests

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "custom_components" / "scene_library" / "catalog"
API = "https://commons.wikimedia.org/w/api.php"
REJECT_TITLE = re.compile(
    r"(?<![^\W_])(?:logos?|maps?|diagrams?|charts?|flag[ _]+of|coat[ _]+of[ _]+arms|"
    r"portraits?|screenshots?|posters?|text|signs?|stamps?|coins?|icons?|drawings?|"
    r"plans?|scans?|documents?|selfies?|people|persons?|crowds?)(?![^\W_])", re.I
)
HOSTS = {"commons.wikimedia.org", "upload.wikimedia.org", "thumb.wikimedia.org"}
MAX_RENDITION_DIMENSION = 960
SOURCE_WIDTH = 500
SOURCE_WIDTHS = (SOURCE_WIDTH, 330)
MIN_REQUEST_INTERVAL = 1.5
DEFAULT_REQUEST_INTERVAL = 2.0
MAX_ATTEMPTS = 5
OUTPUTS = {"thumb": ((256, 256), 20 * 1024), "card": ((480, 300), 40 * 1024)}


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
        or thumb == info.get("url") or not is_scaled_rendition(thumb)
        or (info.get("thumbwidth") or 0) > MAX_RENDITION_DIMENSION
    ):
        return None
    return info | {"kind": kind, "title": page["title"]}


def prepare_rendition(image):
    if max(image.size) > MAX_RENDITION_DIMENSION:
        raise ValueError("Commons rendition exceeds 960px")
    return ImageOps.contain(
        ImageOps.exif_transpose(image).convert("RGB"), (SOURCE_WIDTH, SOURCE_WIDTH),
        method=Image.Resampling.LANCZOS,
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
    output = BytesIO()
    cropped.save(output, "WEBP", quality=quality, method=6)
    if output.tell() > limit:
        raise ValueError(f"Image cannot meet {limit}-byte budget at quality {quality}")
    return output.getvalue()


class BlockedHost(RuntimeError):
    pass


class RetryBudgetExhausted(RuntimeError):
    pass


def retry_delay(header, attempt):
    try:
        wait = float(header)
    except (TypeError, ValueError):
        try:
            wait = (parsedate_to_datetime(header) - datetime.now(timezone.utc)).total_seconds()
        except (TypeError, ValueError):
            wait = 30
    return max(30 * 2 ** attempt, wait if math.isfinite(wait) else 30)


class Commons:
    def __init__(self, contact, min_request_interval=DEFAULT_REQUEST_INTERVAL, *, source_width=SOURCE_WIDTH):
        if not math.isfinite(min_request_interval) or min_request_interval < MIN_REQUEST_INTERVAL:
            raise ValueError("Commons request interval must be at least 1.5 seconds")
        if not contact.strip() or "\r" in contact or "\n" in contact:
            raise ValueError("Provide a Commons contact email or public contact URL")
        if source_width not in SOURCE_WIDTHS:
            raise ValueError("Commons source width must be 500 or 330")
        self.session = requests.Session()
        agent = (
            "SceneLibraryHA/1.0 "
            "(https://github.com/snfx-johaver/light-scene-library; "
            f"{contact}) python-requests/{requests.__version__}"
        )
        self.session.headers.update({"User-Agent":agent, "Api-User-Agent":agent})
        self.min_request_interval = min_request_interval
        self.source_width = source_width
        self.last_request = -math.inf
        self.cooldown_until = 0.
        self.search_throttled = False

    def get(self, url, **kwargs):
        parsed = urlparse(url)
        if parsed.scheme != "https" or parsed.hostname not in HOSTS:
            raise ValueError("Only HTTPS Commons sources are allowed")
        is_api = parsed.hostname == "commons.wikimedia.org"
        if is_api:
            if parsed.path != "/w/api.php" or not kwargs.get("params"):
                raise ValueError("Only the Commons API endpoint is allowed on commons.wikimedia.org")
            kwargs["params"] = {**kwargs["params"], "maxlag":5}
        elif not is_scaled_rendition(url):
            raise ValueError("Only scaled Commons image renditions are allowed")
        for attempt in range(MAX_ATTEMPTS):
            time.sleep(max(0., max(self.cooldown_until, self.last_request + self.min_request_interval)
                           - time.monotonic()))
            try:
                response = self.session.get(url, timeout=45, allow_redirects=False, **kwargs)
            except requests.exceptions.ConnectionError as err:
                raise BlockedHost(f"Connection failed: {urlparse(url).hostname}") from err
            finally:
                self.last_request = time.monotonic()
            if response.status_code in (301, 302, 307, 308):
                raise ValueError("Unexpected rendition redirect; review candidate")
            if response.status_code in (401, 403, 451):
                raise BlockedHost(f"HTTP {response.status_code}: {urlparse(url).hostname}")
            throttled = response.status_code in (429, 503)
            if not throttled:
                response.raise_for_status()
            error = response.json().get("error", {}).get("code") if is_api and not throttled else None
            if not throttled and error not in ("maxlag", "cirrussearch-too-busy-error", "ratelimited"):
                return response
            wait = retry_delay(response.headers.get("Retry-After"), attempt)
            self.cooldown_until = time.monotonic() + wait
            if attempt + 1 < MAX_ATTEMPTS:
                print(f"Commons {parsed.hostname}: {error or response.status_code}; retry in {wait:.0f}s", flush=True)
        raise RetryBudgetExhausted(f"Commons retry budget exhausted: {parsed.hostname}")

    def api(self, **params):
        data = self.get(API, params={"action":"query", "format":"json", "formatversion":2, **params}).json()
        if "error" in data:
            raise RuntimeError(f"Commons API: {data['error'].get('code', 'unknown')}")
        return data.get("query", {})

    def imageinfo(self, titles):
        pages = []
        for start in range(0, len(titles), 50):
            pages.extend(self.api(
                titles="|".join(titles[start:start + 50]), prop="imageinfo",
                iiprop="url|extmetadata|size|mime", iiurlwidth=self.source_width,
                iiextmetadatafilter="LicenseShortName|LicenseUrl|Artist|Restrictions",
            ).get("pages", []))
        return pages

    def category(self, title):
        members = self.api(list="categorymembers", cmtitle=title, cmtype="file", cmlimit=40)
        return self.ranked_imageinfo(members.get("categorymembers", []))

    def ranked_imageinfo(self, entries):
        titles = [item["title"] for item in entries]
        pages = {page["title"]:page for page in self.imageinfo(titles)}
        return [pages[title] for title in titles if title in pages]

    def search(self, query):
        if self.search_throttled:
            raise RetryBudgetExhausted("Commons file search paused for this batch after exhausting retries")
        try:
            results = self.api(list="search", srsearch=query + " filetype:bitmap", srnamespace=6, srlimit=40)
        except RetryBudgetExhausted:
            self.search_throttled = True
            raise
        return self.ranked_imageinfo(results.get("search", []))


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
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


def write_outputs(scenes, credits, state, *, root=ROOT, catalog=CATALOG):
    review = root / "tools" / "review"
    write_json(catalog / "catalog.json", scenes)
    write_json(catalog / "credits.json", credits)
    write_json(review / "state.json", state)
    lines = ["# Scene image credits", "",
             "Source: Wikimedia Commons. Images were cropped and resized for Scene Library.", ""]
    for identifier, credit in sorted(credits.items()):
        lines += [f"## {identifier}", "",
                  f"{plain(credit['title'])} — {plain(credit['author'])}", "",
                  f"[{credit['license']}]({credit['license_url']}) · [Commons]({credit['page']})", ""]
    (root / "ATTRIBUTION.md").write_text("\n".join(lines), encoding="utf-8")
    tiles = []
    for scene in scenes:
        images = []
        for kind, width, height in (("card", 240, 150), ("thumb", 96, 96)):
            if image := scene["image"]["files"].get(kind):
                src = "../../custom_components/scene_library/catalog/" + image
                images.append(f'<img loading="lazy" src="{html.escape(src)}" '
                              f'alt="{kind}" width="{width}" height="{height}">')
        outcome = state.get(scene["id"], {})
        caption = " · ".join(html.escape(str(outcome[key])) for key in ("status", "review", "reason")
                             if key in outcome) or "pending"
        tiles.append(f'<figure>{"".join(images)}<figcaption>{html.escape(scene["id"])}<br>'
                     f'{caption}</figcaption></figure>')
    (review / "index.html").write_text(
        '<!doctype html><meta charset="utf-8"><title>Scene review</title>'
        '<style>body{display:flex;flex-wrap:wrap;font:12px system-ui}'
        'figure{width:344px}figure img{margin-right:4px}</style>'
        + "".join(tiles), encoding="utf-8")


def image_paths(identifier):
    return {kind:f"images/{kind}/{identifier}.webp" for kind in OUTPUTS}


def cache_entry(credit, thumb_path):
    return {"source_file":credit["title"], "license":credit["license"], "author":credit["author"],
            "sha256":sha256(thumb_path.read_bytes()).hexdigest()}


def title_key(title):
    return title.replace("_", " ").strip()


def eligible_candidates(pages, allow_sa, seen):
    batch = []
    for rank, page in enumerate(pages):
        if (info := candidate(page, allow_sa)) and info["title"] not in seen:
            seen.add(info["title"])
            batch.append((rank, info))
            if len(batch) == 6:
                break
    return batch


def search_candidates(commons, query, allow_sa):
    seen = set()
    for term in dict.fromkeys([query, " ".join(query.split()[:2])]):
        yield eligible_candidates(commons.search(term), allow_sa, seen)


def select_image(commons, batches, scene, focus):
    encoding_failures = []
    for candidates in batches:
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
        scored.sort(key=lambda value: value[0], reverse=True)
        for score, info, image, palette in scored:
            try:
                encoded = {kind:encode(image, size, focus, 80, limit)
                           for kind, (size, limit) in OUTPUTS.items()}
            except ValueError as err:
                encoding_failures.append(f"{info['title']}: {err}")
                continue
            return score, info, palette, encoded, scored
    if encoding_failures:
        raise ValueError("No candidate met image budgets: " + "; ".join(encoding_failures))
    return None


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--contact", required=True)
    parser.add_argument("--only", nargs="+", default=[], help="Scene IDs, separated by spaces or commas")
    parser.add_argument("--limit", type=int, help="Maximum number of incomplete scenes to attempt")
    parser.add_argument("--refresh", action="store_true")
    parser.add_argument("--allow-sa", action="store_true")
    parser.add_argument("--update-palettes", action="store_true")
    parser.add_argument("--source-width", type=int, choices=SOURCE_WIDTHS, default=SOURCE_WIDTH,
                        help="Commons rendition width; prefer 500 unless retrying a difficult candidate")
    parser.add_argument("--request-interval", type=float, default=DEFAULT_REQUEST_INTERVAL)
    args = parser.parse_args(argv)
    if not math.isfinite(args.request_interval) or args.request_interval < MIN_REQUEST_INTERVAL:
        parser.error("--request-interval must be at least 1.5 seconds")
    if args.limit is not None and args.limit < 1:
        parser.error("--limit must be positive")
    source = json.loads((ROOT / "tools" / "catalog_source.json").read_text(encoding="utf-8"))
    scenes = json.loads((CATALOG / "catalog.json").read_text(encoding="utf-8")) if (CATALOG / "catalog.json").exists() else source
    picks = json.loads((ROOT / "tools" / "picks.json").read_text(encoding="utf-8"))
    state_path = ROOT / "tools" / "review" / "state.json"
    state = json.loads(state_path.read_text(encoding="utf-8")) if state_path.exists() else {}
    credits_path = CATALOG / "credits.json"
    credits = json.loads(credits_path.read_text(encoding="utf-8")) if credits_path.exists() else {}
    manifest_path = ROOT / "tools" / ".thumb_cache" / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {}
    only = {identifier.strip() for value in args.only for identifier in value.split(",") if identifier.strip()}
    if only - {scene["id"] for scene in scenes}:
        parser.error("Unknown scene IDs")
    commons = Commons(args.contact, args.request_interval, source_width=args.source_width)
    pending = []
    failed = False
    for scene in scenes:
        identifier = scene["id"]
        paths = image_paths(identifier)
        if all((CATALOG / relative).is_file() for relative in paths.values()):
            credit = credits.get(identifier) or scene["image"].get("credit")
            if credit:
                scene["image"].update(files=paths, credit=credit)
                credits[identifier] = credit
                manifest[identifier] = cache_entry(credit, CATALOG / paths["thumb"])
            else:
                manifest.pop(identifier, None)
            if not args.refresh:
                if not credit:
                    print(f"{identifier}: existing WebPs lack attribution; review and use --refresh to replace",
                          file=sys.stderr, flush=True)
                    failed = True
                continue
        else:
            manifest.pop(identifier, None)
        if only and identifier not in only:
            continue
        pending.append(scene)
    if not only and not args.refresh:
        # A failed match from an earlier batch must not consume every later batch.
        pending.sort(key=lambda scene: state.get(scene["id"], {}).get("status") in ("missing", "throttled", "error"))
    pending = pending[:args.limit]
    picked_titles = list(dict.fromkeys(
        picks[scene["id"]]["file"] for scene in pending if picks.get(scene["id"], {}).get("file")
    ))
    picked_pages = None
    picked_error = None
    for scene in pending:
        identifier = scene["id"]
        pick = picks.get(identifier, {})
        try:
            if picked := pick.get("file"):
                if picked_pages is None and picked_error is None:
                    try:
                        picked_pages = {title_key(page["title"]):page
                                        for page in commons.imageinfo(picked_titles)}
                    except (requests.RequestException, ValueError, RuntimeError) as err:
                        picked_error = err
                if picked_error is not None:
                    raise picked_error
                page = picked_pages.get(title_key(picked))
                info = candidate(page, args.allow_sa) if page else None
                batches = [[(0, info)]] if info else []
            elif category := pick.get("category"):
                batches = [eligible_candidates(commons.category(category), args.allow_sa, set())]
            else:
                batches = search_candidates(commons, scene["image"]["query"], args.allow_sa)
            focus = pick.get("focus", [.5, .5])
            if not (selected := select_image(commons, batches, scene, focus)):
                state[identifier] = {"status":"missing"}
            else:
                score, info, palette, encoded, scored = selected
                meta = info["extmetadata"]
                credit = {
                    "title": info["title"], "author":plain(meta.get("Artist", {}).get("value", "Unknown")),
                    "license":plain(meta["LicenseShortName"]["value"]),
                    "license_url":meta.get("LicenseUrl", {}).get("value", "https://creativecommons.org/publicdomain/mark/1.0/"),
                    "page":"https://commons.wikimedia.org/wiki/" + quote(info["title"].replace(" ", "_")),
                }
                files = image_paths(identifier)
                for kind, data in encoded.items():
                    destination = CATALOG / files[kind]
                    destination.parent.mkdir(parents=True, exist_ok=True)
                    temporary = destination.with_suffix(".webp.tmp")
                    temporary.write_bytes(data)
                    temporary.replace(destination)
                scene["image"].update(files=files, focus=focus, credit=credit)
                scene["imagePalette"] = palette
                if args.update_palettes and scene["type"] == "palette" and len(palette) >= 3:
                    scene["palette"] = palette
                credits[identifier] = credit
                manifest[identifier] = cache_entry(credit, CATALOG / files["thumb"])
                state[identifier] = {
                    "status":"done", "score":round(score, 2), "file":info["title"],
                    "review":"pending", "alternatives":[
                        {"file":item[1]["title"], "score":round(item[0], 2)}
                        for item in scored
                    ],
                }
        except BlockedHost as err:
            state[identifier] = {"status":"blocked", "reason":str(err)}
            write_outputs(scenes, credits, state)
            write_json(manifest_path, manifest)
            print(f"{identifier}: {err}", flush=True)
            return 2
        except RetryBudgetExhausted as err:
            state[identifier] = {"status":"throttled", "reason":str(err)}
        except (requests.RequestException, ValueError, OSError, RuntimeError) as err:
            state[identifier] = {"status":"error", "reason":str(err)}
            failed = True
        write_outputs(scenes, credits, state)
        write_json(manifest_path, manifest)
        outcome = state[identifier]
        print(f"{identifier}: {outcome['status']} {outcome.get('reason', '')}".rstrip(), flush=True)
    write_outputs(scenes, credits, state)
    write_json(manifest_path, manifest)
    print(f"{len(manifest)}/{len(scenes)} complete; {dict(Counter(value['status'] for value in state.values()))}")
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
