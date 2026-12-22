"""Bundled catalogue search and pure, stable recommendation ranking."""

import json
from datetime import date
from pathlib import Path
from .const import DAYLIGHT_SCENE

ROOM_WORDS = {
    "bedroom": ("bedroom", "slaapkamer", "bed"),
    "living": ("living", "woonkamer", "sofa"),
    "kitchen": ("kitchen", "keuken", "stove"),
    "office": ("office", "kantoor", "desk"),
    "kids": ("kids", "kinderkamer", "teddy"),
    "bathroom": ("bathroom", "badkamer", "shower"),
    "outdoor": ("garden", "tuin", "outdoor", "tree"),
    "dining": ("dining", "eetkamer", "silverware"),
}


def in_season(window: str | None, today: date) -> bool:
    if not window:
        return False
    start, end = window.split("/")
    current = today.strftime("%m-%d")
    return start <= current <= end if start <= end else current >= start or current <= end


def recommend(scenes, *, name="", icon="", colour_lights=0, hour=12, favourites=(), added=()):
    room = f"{name} {icon}".lower()
    fits = {key for key, words in ROOM_WORDS.items() if any(word in room for word in words)}

    def score(scene):
        result = 3 * bool(set(scene["roomFit"]).intersection(fits))
        if colour_lights == 0:
            result += 2 * (scene["type"] in ("white", "daylight"))
        elif colour_lights >= 3:
            result += 2 * (len(scene.get("palette", [])) >= 4)
        result += int(
            ("energize" in scene["moods"] and 6 <= hour < 12)
            or ("focus" in scene["moods"] and 9 <= hour < 18)
            or (bool(set(scene["moods"]).intersection(("cozy", "calm"))) and (hour >= 18 or hour < 6))
        )
        return result + int(scene["id"] in favourites) - 5 * int(scene["id"] in added)

    return sorted(scenes, key=lambda scene: -score(scene))[:12]


class Catalog:
    def __init__(self, store=None):
        self.store = store
        self.bundled = {}
        self.bundled_default_ids = ()

    @property
    def default_scene_ids(self):
        return (*self.bundled_default_ids, *(scene["id"] for scene in self.scenes
                if scene.get("roomDefault") is True and scene["id"] not in self.bundled_default_ids))

    @property
    def by_id(self):
        return self.bundled | (self.store.data["catalogScenes"] if self.store else {})

    @property
    def scenes(self):
        return list(self.by_id.values())

    def load(self):
        path = Path(__file__).parent / "catalog" / "catalog.json"
        self.bundled_default_ids = tuple(json.loads(path.with_name("default_scenes.json").read_text(encoding="utf-8")))
        self.bundled = {scene["id"]: scene for scene in json.loads(path.read_text(encoding="utf-8"))}
        self.bundled[DAYLIGHT_SCENE] = {
            "id": DAYLIGHT_SCENE, "name": {"en": "Daylight", "nl": "Daglicht"},
            "type": "daylight", "category": "daylight", "preset": "profile",
            "brightness": 100, "style": "natural", "moods": [], "occasions": [],
            "roomFit": [], "fanFavourite": False,
            "image": {"query": "sun daylight icon", "files": {}},
        }

    def search(self, query="", category=None, mood=None, style=None, occasion=None):
        query = query.casefold().strip()
        return [
            scene for scene in self.scenes
            if (not query or query in " ".join(scene["name"].values()).casefold())
            and (not category or scene["category"] == category or category in scene.get("categories", ()))
            and (not mood or mood in scene["moods"])
            and (not style or style == scene["style"] or style in scene.get("styles", ()))
            and (not occasion or occasion in scene["occasions"])
        ]
