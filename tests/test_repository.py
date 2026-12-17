"""Distribution invariants that can run without a Home Assistant instance."""

import json
from pathlib import Path

ROOT = Path(__file__).parents[1]


def test_manifest_and_translations():
    root = ROOT / "custom_components" / "scene_library"
    manifest = json.loads((root / "manifest.json").read_text())
    assert manifest["requirements"] == []
    assert manifest["domain"] == "scene_library"
    source = json.loads((root / "strings.json").read_text())
    for language in ("en", "nl"):
        translated = json.loads((root / "translations" / f"{language}.json").read_text())
        assert translated.keys() == source.keys()
        assert (
            translated["options"]["step"]["init"]["data"].keys()
            == source["options"]["step"]["init"]["data"].keys()
        )
