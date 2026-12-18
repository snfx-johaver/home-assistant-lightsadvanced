"""Distribution invariants that can run without a Home Assistant instance."""

import json
from pathlib import Path
from string import Formatter
import yaml

ROOT = Path(__file__).parents[1]


def test_manifest_and_translations():
    root = ROOT / "custom_components" / "scene_library"
    manifest = json.loads((root / "manifest.json").read_text())
    assert manifest["requirements"] == []
    assert manifest["domain"] == "scene_library"
    source = json.loads((root / "strings.json").read_text(encoding="utf-8"))
    for language in ("en", "nl"):
        translated = json.loads((root / "translations" / f"{language}.json").read_text(encoding="utf-8"))
        assert translated.keys() == source.keys()
        assert (
            translated["options"]["step"]["init"]["data"].keys()
            == source["options"]["step"]["init"]["data"].keys()
        )
        assert translated["exceptions"].keys() == source["exceptions"].keys()
        for key in source["exceptions"]:
            message = translated["exceptions"][key]["message"]
            assert message
            fields = lambda value: {field for _, field, _, _ in Formatter().parse(value) if field}
            assert fields(message) == fields(source["exceptions"][key]["message"])


def test_actions_and_selector_options_are_translated():
    root = ROOT / "custom_components" / "scene_library"
    services = yaml.safe_load((root / "services.yaml").read_text(encoding="utf-8"))
    for language in ("en","nl"):
        translations = json.loads((root / "translations" / f"{language}.json").read_text(encoding="utf-8"))
        assert translations["services"].keys() == services.keys()
        for action,service in services.items():
            action_text = translations["services"][action]
            assert action_text["name"] and action_text["description"]
            assert action_text["fields"].keys() == service.get("fields",{}).keys()
            for field,definition in service.get("fields",{}).items():
                assert action_text["fields"][field]["name"] and action_text["fields"][field]["description"]
                select = definition.get("selector",{}).get("select",{})
                if key := select.get("translation_key"):
                    options = translations["selector"][key]["options"]
                    assert set(options)==set(select["options"])
                    assert all(options.values())
