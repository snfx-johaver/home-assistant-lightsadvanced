from datetime import datetime,timedelta,timezone
import pytest
from custom_components.scene_library.daylight.curves import defaults,evaluate,timeslot,sun_position
from custom_components.scene_library.daylight.lux import LuxCap
from custom_components.scene_library.daylight.schema import validate_profile


def events():
    day = datetime(2026,3,21,tzinfo=timezone.utc)
    return [
        {name:day+timedelta(days=offset,hours=hour)
         for name,hour in (("sunrise",6),("noon",12),("sunset",18),("midnight",0))}
        for offset in (-1,0,1)
    ]


@pytest.mark.parametrize(("hour","position","brightness","kelvin"),[
    (0,-1,1,2000),(6,0,100,2000),(9,.75,100,4625),
    (12,1,100,5500),(15,.75,100,4625),(18,0,100,2000),(21,-.75,25.75,2000),
])
def test_default_curve_reference_values(hour,position,brightness,kelvin):
    now = datetime(2026,3,21,hour,tzinfo=timezone.utc)
    result = evaluate(now,defaults(),events())
    assert result["sun_position"] == pytest.approx(position)
    assert result["brightness_pct"] == pytest.approx(brightness)
    assert result["color_temp_kelvin"] == kelvin


def test_timeslot_sunset_anchor_and_fade_then_hold():
    profile = defaults()
    now = datetime(2026,3,21,17,15,tzinfo=timezone.utc)
    result = timeslot(now,profile["timeslots"],events(),30)
    assert result == {"kelvin":3600,"brightness":90}
    profile.update(sleep=True,intensity=0)
    assert evaluate(now,profile,events())["brightness_pct"] == 1


def test_lux_hysteresis_changes_brightness_only():
    cap = LuxCap()
    assert cap.apply(80,600,50,500,20)==20
    assert cap.apply(80,200,50,500,20)==20
    assert cap.apply(80,40,50,500,20)==80
    assert cap.apply(82,40,50,500,20)==80


def test_profile_rejects_bad_ranges():
    with pytest.raises(Exception):
        validate_profile({"min_color_temp":6000,"max_color_temp":2000})


def test_transient_settings_do_not_leak_into_persistent_store():
    from types import SimpleNamespace
    from custom_components.scene_library.daylight.manager import DaylightManager
    persisted=defaults()|{"target":{"entity_id":["light.a"]},"min_brightness":7}
    runtime=SimpleNamespace(store=SimpleNamespace(data={"daylightProfiles":{"room":persisted}}))
    manager=DaylightManager(runtime)
    manager.change("room",persisted|{"min_brightness":42})
    assert manager.profiles()["room"]["min_brightness"]==42
    assert runtime.store.data["daylightProfiles"]["room"]["min_brightness"]==7
    manager.change("room",persisted|{"min_brightness":14},persist=True)
    assert manager.profiles()["room"]["min_brightness"]==14
    assert "room" not in manager.overrides


def test_colour_temperature_rgb_preference_overrides_native_ct():
    from custom_components.scene_library.engine.capabilities import command
    attributes={"supported_color_modes":["color_temp","rgb"],"min_color_temp_kelvin":2000,"max_color_temp_kelvin":6500}
    _,data=command(attributes,kelvin=3500,rgb_only=True)
    assert "rgb_color" in data and "color_temp_kelvin" not in data
    _,data=command(attributes,kelvin=3500,xy_for_kelvin=True)
    assert "xy_color" in data and "color_temp_kelvin" not in data
