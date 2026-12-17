from copy import deepcopy
from custom_components.scene_library.daylight.migrate import import_options,SERVICE_MAP


def test_import_preserves_explicit_options_and_always_uses_sun():
    data={"name":"Living","lights":["light.a"],"min_brightness":7,"max_color_temp":6200}
    options={"sleep_rgb_color":[255,50,5],"sunset_offset":-1200,"transition":31,
             "brightness_mode":"tanh","take_over_control_mode":"pause_changed"}
    original=deepcopy(options)
    result=import_options(data,options)
    assert result["profile"]["target"]=={"entity_id":["light.a"]}
    assert result["profile"]["curve_source"]=="sun"
    for key,value in options.items():
        assert result["profile"][key]==value
    assert options==original
    assert result["warnings"]
    assert result["warning_codes"]==["migration_partial","migration_compatibility","migration_rewrite"]
    assert SERVICE_MAP["adaptive_lighting.apply"]=="scene_library.daylight_apply"


def test_unknown_options_are_reported_not_silently_discarded():
    result=import_options({"lights":["light.a"],"future_setting":123},{})
    assert result["unrecognised"]==["future_setting"]
