"""Reject oversized, uncredited, unsafe or dangling bundled image references."""

import json
from pathlib import Path
from PIL import Image

CATALOG = Path(__file__).resolve().parents[1] / "custom_components" / "scene_library" / "catalog"


def guard(catalog=CATALOG):
    scenes = json.loads((catalog / "catalog.json").read_text(encoding="utf-8"))
    credits = json.loads((catalog / "credits.json").read_text(encoding="utf-8"))
    referenced = set()
    for scene in scenes:
        for kind, relative in scene["image"]["files"].items():
            path = (catalog / relative).resolve()
            if not path.is_relative_to(catalog.resolve()) or kind not in ("card", "thumb"):
                raise ValueError(f"Unsafe image reference: {relative}")
            if not path.is_file() or scene["id"] not in credits:
                raise ValueError(f"Missing image or credit: {scene['id']}")
            referenced.add(path)
            limit, size = (20 * 1024, (256, 256)) if kind == "thumb" else (40 * 1024, (480, 300))
            if path.stat().st_size > min(limit, 60 * 1024):
                raise ValueError(f"Oversized image: {path.name}")
            with Image.open(path) as image:
                if image.size != size or image.format != "WEBP":
                    raise ValueError(f"Invalid image dimensions or format: {path.name}")
                image.verify()
    for path in (catalog / "images").rglob("*"):
        if path.is_file() and path.resolve() not in referenced:
            raise ValueError(f"Unreferenced/uncredited image: {path.name}")
    return len(referenced)


if __name__ == "__main__":
    print(f"Verified {guard()} image references")
