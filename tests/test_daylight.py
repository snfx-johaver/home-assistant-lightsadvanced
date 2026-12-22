from datetime import datetime,timedelta,timezone
from types import SimpleNamespace
from zoneinfo import ZoneInfo

import pytest
import voluptuous as vol
from custom_components.scene_library.daylight.curves import defaults,evaluate,ramp,timeslot,sun_events,sun_position
from custom_components.scene_library.daylight.lux import LuxCap
from custom_components.scene_library.daylight.manager import DaylightManager
from custom_components.scene_library.daylight.schema import validate_profile
from custom_components.scene_library.saved import target_key


def events():
    day = datetime(2026,3,21,tzinfo=timezone.utc)
    return [
        {name:day+timedelta(days=offset,hours=hour)
         for name,hour in (("sunrise",6),("noon",12),("sunset",18),("midnight",0))}
        for offset in (-1,0,1)
    ]


def test_saved_sunset_clock_time_survives_restart_without_changing_solar_position(monkeypatch):
    zone = ZoneInfo("Europe/Amsterdam")
    winter = datetime(2026,12,21,18,tzinfo=zone)
    summer = datetime(2027,6,21,18,tzinfo=zone)
    target = {"area_id":"living"}
    key = target_key(target)
    profile = defaults()|{"target":target,"anchors_confirmed":True,"curve_source":"timeslots",
                          "auto_adjust_sunset":False,"return_after_scene":"never"}
    config = SimpleNamespace(time_zone=zone.key,latitude=52.37,longitude=4.90)
    store = SimpleNamespace(data={"daylightProfiles":{}})
    runtime = SimpleNamespace(hass=SimpleNamespace(config=config),store=store)
    manager = DaylightManager(runtime)
    sample = manager.samples
    monkeypatch.setattr(manager,"samples",lambda value:sample(value,day=winter))
    manager.change(key,profile,persist=True)

    restarted = DaylightManager(runtime)
    exposed = restarted.profiles()[key]
    assert exposed == profile
    _,frozen = restarted.samples(exposed,day=summer)
    _,following = restarted.samples(exposed|{"auto_adjust_sunset":True},day=summer)
    assert evaluate(summer,exposed,frozen)["color_temp_kelvin"] == 2400
    assert evaluate(summer,exposed,following)["color_temp_kelvin"] == 4300
    assert sun_position(summer,frozen) == sun_position(summer,following)

    config.latitude = None
    _,no_location = restarted.samples(exposed,day=summer)
    assert evaluate(summer,exposed,no_location)["color_temp_kelvin"] == 4300
    restarted.change(key,exposed|{"auto_adjust_sunset":True},persist=True)
    assert store.data["daylightProfiles"][key] == exposed|{"auto_adjust_sunset":True}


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


# SunLightSettings.brightness_and_color(..., is_sleep=False), with upstream
# defaults and Astral 2.2, from Adaptive Lighting revision
# 5d71b09926f9dbb441a023b3db235648f7455b3d (color_and_brightness.py).
@pytest.mark.parametrize(("zone","latitude","longitude","day","samples"),[
    pytest.param("Europe/Amsterdam",52.37,4.90,"2026-03-29",[
        (3,-.950740405,5.876699904,2000),
        (9,.444866899,100,3555),
        (21,-.280931303,72.187801029,2000),
    ],id="amsterdam-dst-spring-forward"),
    pytest.param("Europe/Amsterdam",52.37,4.90,"2026-12-21",[
        (9,.097563125,100,2340),
        (12,.972321241,100,5405),
        (18,-.338511388,66.487372563,2000),
    ],id="amsterdam-winter-solstice"),
    pytest.param("Australia/Sydney",-33.87,151.21,"2026-06-21",[
        (6,-.264196338,73.844562566,2000),
        (9,.644576663,100,4255),
        (12,.999888489,100,5500),
    ],id="sydney-winter-solstice"),
    pytest.param("Europe/Oslo",69.65,18.96,"2026-06-21",[
        (0,.045770068,100,2160),
        (12,.995579788,100,5485),
    ],id="tromso-midnight-sun"),
    pytest.param("Europe/Oslo",69.65,18.96,"2026-12-21",[
        (9,-.346076928,65.738384126,2000),
        (12,.639333025,100,4240),
        (15,-.427320198,57.695300387,2000),
    ],id="tromso-polar-night"),
])
def test_default_solar_curve_against_upstream_samples(zone,latitude,longitude,day,samples):
    profile = defaults()
    date = datetime.fromisoformat(day).date()
    tz = ZoneInfo(zone)
    daily_events = [
        sun_events(date+timedelta(days=offset),latitude,longitude,zone,profile)
        for offset in (-1,0,1)
    ]
    for hour,position,brightness,kelvin in samples:
        now = datetime(date.year,date.month,date.day,hour,tzinfo=tz)
        result = evaluate(now,profile,daily_events)
        assert result["sun_position"] == pytest.approx(position,abs=1e-8), now
        assert result["brightness_pct"] == pytest.approx(brightness,abs=1e-6), now
        assert result["color_temp_kelvin"] == kelvin, now


# Same pinned upstream reference as the default-curve cases above.
@pytest.mark.parametrize(("day","settings","event","expected_event","hour","brightness","kelvin"),[
    pytest.param("2026-03-21",{"sunset_time":"19:00"},
                 "midnight","2026-03-22T00:49:24.011986+01:00",20,68.918259790,2000,
                 id="fixed-sunset-moving-sunrise"),
    pytest.param("2026-10-24",{"sunrise_time":"07:00","sunset_time":"18:00"},
                 "midnight","2026-10-25T01:00:00+02:00",23,9.081632653,2000,
                 id="fixed-events-across-dst-fallback"),
    pytest.param("2026-10-25",{"sunrise_time":"02:15","sunrise_offset":3600,
                              "min_sunrise_time":"02:45","sunset_time":"18:00"},
                 "sunrise","2026-10-25T02:15:00+01:00",3,100,2635,
                 id="elapsed-offset-and-bound-in-repeated-hour"),
    pytest.param("2026-12-21",{"min_sunrise_time":"08:30","max_sunrise_time":"09:00",
                              "min_sunset_time":"15:00","max_sunset_time":"16:00",
                              "sunrise_offset":-3600,"sunset_offset":3600},
                 "sunset","2026-12-21T16:00:00+01:00",10,100,4240,
                 id="signed-offsets-before-min-max-bounds"),
])
def test_solar_time_overrides_against_upstream(day,settings,event,expected_event,hour,brightness,kelvin):
    profile = defaults()|settings
    zone = "Europe/Amsterdam"
    now = datetime.fromisoformat(day).replace(hour=hour,tzinfo=ZoneInfo(zone))
    daily_events = [
        sun_events(now.date()+timedelta(days=offset),52.37,4.90,zone,profile)
        for offset in (-1,0,1)
    ]
    assert daily_events[1][event].isoformat() == expected_event
    result = evaluate(now,profile,daily_events)
    assert result["brightness_pct"] == pytest.approx(brightness,abs=1e-6)
    assert result["color_temp_kelvin"] == kelvin


@pytest.mark.parametrize(("day","midnight","night_brightness"),[
    ("2026-03-29","04:37:30+02:00",23.950617284),
    ("2026-10-25","03:37:30+01:00",3.020408163),
])
def test_overnight_fixed_solar_times_against_upstream(day,midnight,night_brightness):
    profile = defaults()|{"sunrise_time":"08:00","sunset_time":"00:15"}
    zone = "Europe/Amsterdam"
    now = datetime.fromisoformat(day).replace(tzinfo=ZoneInfo(zone))
    daily_events = [
        sun_events(now.date()+timedelta(days=offset),52.37,4.90,zone,profile)
        for offset in (-1,0,1)
    ]
    assert daily_events[1]["midnight"].isoformat() == f"{day}T{midnight}"
    result = evaluate(now.replace(hour=3),profile,daily_events)
    assert result["brightness_pct"] == pytest.approx(night_brightness)
    assert result["color_temp_kelvin"] == 2000
    before_sunset = evaluate(now,profile,daily_events)
    assert before_sunset["color_temp_kelvin"] == 2210
    assert evaluate(now.replace(minute=15),profile,daily_events)["color_temp_kelvin"] == 2000
    assert evaluate(now.replace(hour=12),profile,daily_events)["color_temp_kelvin"] == 4600
    assert evaluate(now.replace(hour=23,minute=45),profile,daily_events)["color_temp_kelvin"] == 2420

    slots = [{"anchor":"sunset","offset":0,"kelvin":2900,"brightness":20},
             {"time":"00:45","kelvin":4500,"brightness":80}]
    assert timeslot(now.replace(minute=30),slots,daily_events,0) == {"kelvin":2900,"brightness":20}
    assert timeslot(now.replace(minute=50),slots,daily_events,0) == {"kelvin":4500,"brightness":80}


@pytest.mark.parametrize(("sunset","offset"),[("08:00",0),("00:15",-86400)])
def test_overlapping_fixed_solar_events_are_rejected(sunset,offset):
    profile = defaults()|{"sunrise_time":"08:00","sunset_time":sunset,"sunset_offset":offset}
    with pytest.raises(ValueError,match="overlap|next sunset"):
        sun_events(datetime(2026,12,21).date(),52.37,4.90,"Europe/Amsterdam",profile)


def test_polar_night_offsets_do_not_invert_synthetic_horizon():
    # Pinned upstream generates a synthetic two-second day for these offsets.
    zone = "Europe/Oslo"
    now = datetime(2026,12,21,9,tzinfo=ZoneInfo(zone))
    profile = defaults()|{"sunrise_offset":2400,"sunset_offset":-2400}
    daily_events = [
        sun_events(now.date()+timedelta(days=offset),69.65,18.96,zone,profile)
        for offset in (-1,0,1)
    ]
    events = daily_events[1]
    assert events["sunrise"] == events["noon"]-timedelta(seconds=1)
    assert events["sunset"] == events["noon"]+timedelta(seconds=1)
    result = evaluate(now,profile,daily_events)
    assert result["brightness_pct"] == pytest.approx(60.456989289)
    assert result["color_temp_kelvin"] == 2000


def test_normal_day_signed_offsets_are_not_clipped():
    zone = "Australia/Sydney"
    day = datetime(2026,6,21).date()
    normal = sun_events(day,-33.87,151.21,zone,defaults())
    adjusted = sun_events(day,-33.87,151.21,zone,defaults()|{
        "sunrise_offset":600,"sunset_offset":-1200,
    })
    assert adjusted["sunrise"] == normal["sunrise"]+timedelta(seconds=600)
    assert adjusted["sunset"] == normal["sunset"]-timedelta(seconds=1200)
    assert adjusted["noon"] == normal["noon"]
    assert adjusted["midnight"] == normal["midnight"]


def test_timeslot_sunset_anchor_and_fade_then_hold():
    profile = defaults()
    now = datetime(2026,3,21,17,15,tzinfo=timezone.utc)
    result = timeslot(now,profile["timeslots"],events(),30)
    assert result == {"kelvin":3600,"brightness":90}
    profile.update(sleep=True,intensity=0)
    assert evaluate(now,profile,events())["brightness_pct"] == 1


async def test_start_restores_only_on_daylight_and_manual_owners():
    from unittest.mock import AsyncMock

    from custom_components.scene_library.daylight.manual import ManualDetector
    from custom_components.scene_library.engine.owner import Ownership

    profile=defaults()|{"enabled":True,"only_once":True,
                        "target":{"entity_id":["light.daylight","light.manual","light.off"]}}
    states={
        "light.daylight":SimpleNamespace(state="on"),
        "light.manual":SimpleNamespace(state="on"),
        "light.off":SimpleNamespace(state="off"),
    }
    store=SimpleNamespace(data={
        "daylightProfiles":{"room":profile},
        "daylightSceneHolds":{},
        "daylightManual":{
            "light.daylight":{"flags":["brightness"],"paused":["brightness"]},
            "light.manual":{"flags":["color"],"paused":[]},
        },
        "lightOwner":{
            "light.daylight":{"kind":"daylight","token":"old-daylight"},
            "light.manual":{"kind":"manual","token":"old-manual"},
            "light.off":{"kind":"daylight","token":"old-daylight"},
        },
    },notify=lambda:None)
    runtime=SimpleNamespace(
        store=store,
        targets=SimpleNamespace(resolve=lambda _:profile["target"]["entity_id"]),
        hass=SimpleNamespace(states=SimpleNamespace(get=states.get)),
        limiter=SimpleNamespace(submit=AsyncMock()),
    )
    runtime.owner=Ownership()
    runtime.manual=ManualDetector(runtime)
    manager=DaylightManager(runtime)
    runtime.daylight=manager
    manager.managed_elsewhere=lambda _:False

    await manager.start()
    assert runtime.owner.owners["light.daylight"].kind=="daylight"
    assert runtime.owner.owners["light.manual"].kind=="manual"
    assert "light.off" not in runtime.owner.owners
    assert manager.tokens["room"]==runtime.owner.owners["light.daylight"].token
    assert runtime.manual.flags=={
        "light.daylight":{"brightness"},"light.manual":{"color"},
    }
    assert runtime.manual.paused=={"light.daylight":{"brightness"}}
    runtime.limiter.submit.assert_not_awaited()
    await manager.close()


async def test_external_turn_on_persists_daylight_ownership():
    from unittest.mock import AsyncMock

    from custom_components.scene_library.daylight.manual import ManualDetector
    from custom_components.scene_library.engine.owner import Ownership
    from custom_components.scene_library.runtime import Runtime

    profile=defaults()|{"enabled":True,"target":{"entity_id":["light.on"]}}
    store=SimpleNamespace(
        data={"daylightProfiles":{"room":profile},"daylightManual":{}},
        async_save=AsyncMock(),notify=lambda:None,
    )
    runtime=SimpleNamespace(
        store=store,
        targets=SimpleNamespace(resolve=lambda _:["light.on"]),
        hass=SimpleNamespace(),
    )
    runtime.owner=Ownership(lambda:Runtime._owners_changed(runtime))
    runtime.manual=ManualDetector(runtime)
    manager=DaylightManager(runtime)
    runtime.daylight=manager
    manager.managed_elsewhere=lambda _:False
    manager.apply=AsyncMock()

    await manager.turned_on("light.on",service_call=True)

    assert runtime.owner.owners["light.on"].kind=="daylight"
    assert store.data["lightOwner"]["light.on"]["kind"]=="daylight"
    store.async_save.assert_awaited_once()
    await runtime.manual.close()


async def test_startup_adaptation_does_not_turn_on_off_light():
    import asyncio
    from unittest.mock import AsyncMock

    from custom_components.scene_library.daylight.manual import ManualDetector
    from custom_components.scene_library.engine.owner import Ownership

    profile=defaults()|{"enabled":True,"target":{"entity_id":["light.off"]}}
    runtime=SimpleNamespace(
        store=SimpleNamespace(data={
            "daylightProfiles":{"room":profile},"daylightSceneHolds":{},
            "daylightManual":{},"lightOwner":{},
        },notify=lambda:None),
        targets=SimpleNamespace(resolve=lambda _:["light.off"]),
        hass=SimpleNamespace(
            states=SimpleNamespace(get=lambda _:SimpleNamespace(state="off")),
            config=SimpleNamespace(time_zone="UTC",latitude=0,longitude=0),
        ),
        limiter=SimpleNamespace(submit=AsyncMock()),
    )
    runtime.owner=Ownership()
    runtime.manual=ManualDetector(runtime)
    manager=DaylightManager(runtime)
    runtime.daylight=manager
    manager.managed_elsewhere=lambda _:False

    await manager.start()
    await asyncio.sleep(0)

    runtime.limiter.submit.assert_not_awaited()
    await manager.close()


async def test_manual_rechecks_run_for_detect_non_ha_profiles_even_when_only_once(monkeypatch):
    import asyncio
    from unittest.mock import AsyncMock
    import custom_components.scene_library.daylight.manager as manager_module

    profile=defaults()|{"enabled":True,"only_once":True,"detect_non_ha_changes":True,
                        "target":{"entity_id":["light.on"]}}
    manual=SimpleNamespace(recheck=AsyncMock())
    runtime=SimpleNamespace(
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
        targets=SimpleNamespace(resolve=lambda _:["light.on"]),
        manual=manual,
        hass=SimpleNamespace(bus=SimpleNamespace(async_fire=lambda *_:None)),
    )
    manager=DaylightManager(runtime)
    async def stop(_):
        raise asyncio.CancelledError
    monkeypatch.setattr(manager_module.asyncio,"sleep",stop)

    with pytest.raises(asyncio.CancelledError):
        await manager._loop()

    manual.recheck.assert_awaited_once_with("light.on")


async def test_resume_does_not_send_turn_on_to_off_lights():
    from unittest.mock import AsyncMock

    from custom_components.scene_library.daylight.manual import ManualDetector
    from custom_components.scene_library.engine.owner import Ownership

    profile=defaults()|{"enabled":True,"only_once":True,
                        "target":{"entity_id":["light.on","light.off"]}}
    states={
        "light.on":SimpleNamespace(state="on",attributes={
            "supported_color_modes":["color_temp"],"color_mode":"color_temp",
            "brightness":90,"color_temp_kelvin":2500,
        }),
        "light.off":SimpleNamespace(state="off",attributes={
            "supported_color_modes":["color_temp"],"color_mode":"color_temp",
            "brightness":90,"color_temp_kelvin":2500,
        }),
    }
    store=SimpleNamespace(
        data={"daylightProfiles":{"room":profile},"daylightSceneHolds":{}},
        async_save=AsyncMock(),notify=lambda:None,
    )
    runtime=SimpleNamespace(
        store=store,
        targets=SimpleNamespace(resolve=lambda _:profile["target"]["entity_id"]),
        hass=SimpleNamespace(states=SimpleNamespace(get=states.get)),
        limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
    )
    runtime.owner=Ownership()
    runtime.manual=ManualDetector(runtime)
    manager=DaylightManager(runtime)
    runtime.daylight=manager
    manager.managed_elsewhere=lambda _:False
    manager.attributes=lambda _:{"brightness_pct":70,"color_temp_kelvin":4000}

    await manager.resume(profile["target"])

    assert runtime.limiter.submit.await_count==1
    assert runtime.limiter.submit.await_args.args[0]=="light.on"
    assert runtime.limiter.submit.await_args.args[2]=="turn_on"


def test_missing_home_location_disables_anchors_even_if_confirmed():
    from types import SimpleNamespace
    from custom_components.scene_library.daylight.manager import DaylightManager

    config=SimpleNamespace(time_zone="UTC",latitude=None,longitude=None)
    manager=DaylightManager(SimpleNamespace(hass=SimpleNamespace(config=config)))
    now=datetime(2026,3,21,18,30,tzinfo=timezone.utc)
    profile=defaults()|{"curve_source":"timeslots","anchors_confirmed":True}
    _,missing=manager.samples(profile,day=now)
    result=evaluate(now,profile,missing)
    assert result["color_temp_kelvin"] == 4300
    assert result["brightness_pct"] == 100
    assert result["sun_position"] is None
    with pytest.raises(ValueError,match="Home location"):
        evaluate(now,defaults(),missing)

    config.latitude=0
    config.longitude=0
    _,available=manager.samples(profile,day=now)
    assert all("sunset" in daily for daily in available)


def test_sunset_anchors_require_confirmation():
    now=datetime(2026,3,21,18,30,tzinfo=timezone.utc)
    profile=defaults()|{"curve_source":"timeslots"}
    assert evaluate(now,profile,events())["color_temp_kelvin"] == 4300
    assert evaluate(now,profile|{"anchors_confirmed":True},events())["color_temp_kelvin"] == 2400


def test_daylight_transitions_use_elapsed_time_during_dst_fallback():
    from zoneinfo import ZoneInfo

    zone=ZoneInfo("Europe/Amsterdam")
    now=datetime(2026,10,25,2,30,tzinfo=zone,fold=1)
    sunrise=datetime(2026,10,25,2,15,tzinfo=zone,fold=0)
    sunset=datetime(2026,10,25,18,tzinfo=zone)
    assert ramp(now,[{"sunrise":sunrise,"sunset":sunset}],"linear",0,7200,0,100)==pytest.approx(62.5)
    slots=[{"time":"01:45","kelvin":2000,"brightness":20},
           {"time":"02:15","kelvin":5000,"brightness":100}]
    assert timeslot(now,slots,[{"sunset":sunset}],60)=={"kelvin":5000,"brightness":100}
    anchored=[{"time":"01:45","kelvin":2000,"brightness":20},
              {"anchor":"sunset","offset":3600,"kelvin":5000,"brightness":100}]
    assert timeslot(now,anchored,[{"sunset":sunrise}],60)=={"kelvin":2750,"brightness":40}


def test_timeslot_requires_previous_point():
    with pytest.raises(ValueError,match="bracket"):
        timeslot(datetime(2026,3,21,8,tzinfo=timezone.utc),
                 [{"time":"07:00","kelvin":5000,"brightness":100}],
                 [{"sunset":datetime(2026,3,21,18,tzinfo=timezone.utc)}])


def test_sun_offset_is_elapsed_time_during_dst_fallback():
    profile=defaults()|{"sunrise_time":"02:15","sunset_time":"18:00","sunrise_offset":3600}
    result=sun_events(datetime(2026,10,25).date(),52.37,4.90,"Europe/Amsterdam",profile)
    assert result["sunrise"].hour==2
    assert result["sunrise"].minute==15
    assert result["sunrise"].fold==1


def test_daylight_transitions_use_elapsed_time_during_dst_spring_forward():
    from zoneinfo import ZoneInfo

    zone=ZoneInfo("Europe/Amsterdam")
    now=datetime(2026,3,29,3,15,tzinfo=zone)
    sunrise=datetime(2026,3,29,1,45,tzinfo=zone)
    sunset=datetime(2026,3,29,18,tzinfo=zone)
    assert ramp(now,[{"sunrise":sunrise,"sunset":sunset}],"linear",0,7200,0,100)==pytest.approx(25)
    profile=defaults()|{"sunrise_time":"01:45","sunset_time":"18:00","sunrise_offset":3600}
    result=sun_events(now.date(),52.37,4.90,"Europe/Amsterdam",profile)
    assert (result["sunrise"].hour,result["sunrise"].minute)==(3,45)


def test_lux_hysteresis_changes_brightness_only():
    cap = LuxCap()
    assert cap.apply(80,600,50,500,20)==20
    assert cap.apply(80,200,50,500,20)==20
    assert cap.apply(80,40,50,500,20)==80
    assert cap.apply(82,40,50,500,20)==80


def test_profile_rejects_bad_ranges():
    with pytest.raises(vol.Invalid, match="min_color_temp must be below max_color_temp"):
        validate_profile({"min_color_temp":6000,"max_color_temp":2000})


@pytest.mark.parametrize("kind",["manual","scene"])
async def test_group_option_false_respects_member_ownership(kind,caplog):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.engine.owner import Ownership
    from custom_components.scene_library.targets import resolve

    target = {"entity_id":["light.group"]}
    profile = defaults()|{"target":target,"expand_light_groups":False}
    attributes = {
        "light.group":{"entity_id":["light.a","light.nested"]},
        "light.nested":{"entity_id":["light.b"]},
        "light.a":{"supported_color_modes":["brightness"]},
        "light.b":{"supported_color_modes":["brightness"]},
    }
    states = {light:SimpleNamespace(state="on",attributes=value) for light,value in attributes.items()}
    owner = Ownership()
    owner.claim(["light.b"],kind)
    limiter = SimpleNamespace(submit=AsyncMock(return_value=True))
    runtime = SimpleNamespace(
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
        owner=owner,targets=SimpleNamespace(resolve=lambda target:resolve(target,attributes,{},{},{},{})),
        hass=SimpleNamespace(states=SimpleNamespace(get=states.get)),
        limiter=limiter,manual=SimpleNamespace(paused={}),
    )
    manager = DaylightManager(runtime)
    manager.managed_elsewhere = lambda _:False
    manager.attributes = lambda _:{"brightness_pct":50,"color_temp_kelvin":3500,"rgb_color":[255,180,120]}
    assert await manager.apply("room") == ["light.a"]
    assert [call.args[0] for call in limiter.submit.await_args_list] == ["light.a"]
    assert owner.owners["light.b"].kind == kind
    assert "groups are still expanded" in caplog.text


@pytest.mark.parametrize("wake_up",[
    {"source":"fixed","duration":30},{"source":"sun","duration":0},
    {"source":"sun","duration":30,"extra":True},
])
def test_profile_validates_wake_up_source_and_duration(wake_up):
    with pytest.raises(Exception):
        validate_profile({"wake_up":wake_up})


def test_profile_merges_wake_up_defaults():
    profile=validate_profile({"wake_up":{"duration":45}})
    assert profile["wake_up"]=={"source":"sun","duration":45}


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


async def test_turn_off_at_minimum_honours_profile():
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.engine.owner import Ownership

    profile=defaults()|{
        "target":{"entity_id":["light.a"]},
        "min_brightness":10,
        "turn_off_at_minimum":True,
    }
    owner=Ownership()
    runtime=SimpleNamespace(
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
        owner=owner,targets=SimpleNamespace(resolve=lambda _:["light.a"]),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:SimpleNamespace(
            state="on",attributes={"supported_color_modes":["rgb"]}
        ))),
        limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
        manual=SimpleNamespace(paused={}),
    )
    manager=DaylightManager(runtime)
    manager.managed_elsewhere=lambda _:False
    manager.tokens["room"]=owner.claim([],"daylight")
    owner.claim(["light.a"],"daylight",token=manager.tokens["room"])

    manager.attributes=lambda _:{"brightness_pct":10,"color_temp_kelvin":3500,"rgb_color":[255,180,120]}
    assert await manager.apply("room")==["light.a"]
    _,_,service,data=runtime.limiter.submit.await_args.args
    assert service=="turn_off"
    assert data=={}

    runtime.limiter.submit.reset_mock()
    manager.attributes=lambda _:{"brightness_pct":11,"color_temp_kelvin":3500,"rgb_color":[255,180,120]}
    assert await manager.apply("room")==["light.a"]
    assert runtime.limiter.submit.await_args.args[2]=="turn_on"


async def test_colour_only_adaptation_does_not_turn_off_at_zero_brightness():
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.engine.owner import Ownership

    profile=defaults()|{"target":{"entity_id":["light.a"]},"adapt_brightness":False,
                        "turn_off_at_minimum":True}
    light=SimpleNamespace(state="on",attributes={"supported_color_modes":["rgb"]})
    runtime=SimpleNamespace(
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
        owner=Ownership(),targets=SimpleNamespace(resolve=lambda _:["light.a"]),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda entity:light)),
        limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
    )
    manager=DaylightManager(runtime)
    manager.managed_elsewhere=lambda _:False
    manager.attributes=lambda _:{"brightness_pct":0,"color_temp_kelvin":3500,"rgb_color":[255,180,120]}
    assert await manager.apply("room")==["light.a"]
    _,_,service,data=runtime.limiter.submit.await_args.args
    assert service=="turn_on"
    assert "brightness_pct" not in data
    assert "rgb_color" in data
    runtime.limiter.submit.reset_mock()
    assert await manager.apply("room",adapt_color=False)==[]
    runtime.limiter.submit.assert_not_awaited()


@pytest.mark.parametrize(("sleep","override","expected"),[
    (False,None,45),(True,None,7),(True,12,12),
])
async def test_daylight_uses_sleep_transition_unless_explicitly_overridden(sleep,override,expected):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.engine.owner import Ownership

    profile=defaults()|{"target":{"entity_id":["light.a"]},"sleep":sleep,"sleep_transition":7}
    light=SimpleNamespace(state="on",attributes={"supported_color_modes":["rgb"],"supported_features":32})
    runtime=SimpleNamespace(store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
                            owner=Ownership(),targets=SimpleNamespace(resolve=lambda _:["light.a"]),
                            hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:light)),
                            limiter=SimpleNamespace(submit=AsyncMock(return_value=True)))
    manager=DaylightManager(runtime)
    manager.managed_elsewhere=lambda _:False
    manager.attributes=lambda _:{"brightness_pct":30,"color_temp_kelvin":3500,"rgb_color":[255,180,120]}
    await manager.apply("room",transition=override)
    assert runtime.limiter.submit.await_args.args[3]["transition"]==expected


async def test_activate_clears_previous_manual_pause():
    from types import SimpleNamespace
    from unittest.mock import AsyncMock,Mock
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.engine.owner import Ownership
    from custom_components.scene_library.saved import target_key

    target={"entity_id":["light.a"]}
    profile=defaults()|{"target":target}
    manual=SimpleNamespace(paused={"light.a":{"brightness"}},clear_reset=Mock())
    runtime=SimpleNamespace(
        store=SimpleNamespace(data={"daylightProfiles":{target_key(target):profile}},
                              async_save=AsyncMock(),notify=lambda:None),
        owner=Ownership(),targets=SimpleNamespace(resolve=lambda _:["light.a"]),manual=manual,
        runners=SimpleNamespace(stop=AsyncMock()),
    )
    manager=DaylightManager(runtime)
    manager.managed_elsewhere=lambda _:False
    manager.apply=AsyncMock()
    await manager.activate(target,{"type":"daylight","preset":"balanced"})
    assert manual.paused=={}
    manual.clear_reset.assert_called_once_with("light.a")


@pytest.mark.parametrize(("routine","override","expected"),[
    ("wake_up",None,11),("wind_down",None,17),("wake_up",6,6),
])
async def test_routine_uses_profile_duration_unless_overridden(monkeypatch,routine,override,expected):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight import routines
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.engine.owner import Ownership
    from custom_components.scene_library.saved import target_key

    target={"entity_id":["light.a"]}
    profile=defaults()|{"target":target,"sleep_rgb_or_color_temp":"rgb_color",
                        "wake_up":{"duration":11},"wind_down":{"duration":17,"lights_off":False}}
    runtime=SimpleNamespace(store=SimpleNamespace(data={"daylightProfiles":{target_key(target):profile}}),
                            owner=Ownership(),targets=SimpleNamespace(resolve=lambda _:["light.a"]))
    manager=DaylightManager(runtime)
    manager.managed_elsewhere=lambda _:False
    manager.samples=lambda _: (datetime(2026,3,21,12,tzinfo=timezone.utc),events())
    run=AsyncMock()
    monkeypatch.setattr(routines,"run_routine",run)
    await manager.routine(target,routine,override)
    await manager.routines[target_key(target)]
    assert run.await_args.args[5]==expected
    assert run.await_args.kwargs["lights_off"] is False
    assert run.await_args.kwargs["start_brightness"]==(
        profile["sleep_brightness"] if routine=="wake_up" else 100
    )
    assert run.await_args.kwargs["end_brightness"]==(
        100 if routine=="wake_up" else profile["sleep_brightness"]
    )
    assert run.await_args.kwargs["start_kelvin"]==(
        profile["sleep_color_temp"] if routine=="wake_up" else 5500
    )
    assert run.await_args.kwargs["end_kelvin"]==(
        5500 if routine=="wake_up" else profile["sleep_color_temp"]
    )
    if routine=="wake_up":
        assert run.await_args.kwargs["start_rgb"]==tuple(profile["sleep_rgb_color"])


async def test_routine_ramps_between_profile_sleep_and_sun_values(monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight import routines
    from custom_components.scene_library.engine.owner import Ownership

    instants=iter((0,0,60))
    monkeypatch.setattr(routines,"time",SimpleNamespace(monotonic=lambda:next(instants)))
    monkeypatch.setattr(routines,"asyncio",SimpleNamespace(sleep=AsyncMock()))
    owner=Ownership()
    token=owner.claim(["light.a"],"routine")
    runtime=SimpleNamespace(
        owner=owner,limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:SimpleNamespace(attributes={
            "supported_color_modes":["rgb"],"supported_features":32,
        }))),
    )
    await routines.run_routine(runtime,{},["light.a"],token,"wake_up",1,
                               start_brightness=4,end_brightness=80,
                               start_kelvin=1800,end_kelvin=6000)
    calls=runtime.limiter.submit.await_args_list
    assert calls[0].args[3]["brightness_pct"]==4
    assert calls[0].args[3]["rgb_color"]==list(routines.kelvin_rgb(1800))
    assert calls[-1].args[3]["brightness_pct"]==80
    assert calls[-1].args[3]["rgb_color"]==list(routines.kelvin_rgb(6000))


async def test_wind_down_ramps_from_reported_light_values_to_sleep_profile(monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight import routines
    from custom_components.scene_library.engine.owner import Ownership

    instants=iter((0,0,60))
    monkeypatch.setattr(routines,"time",SimpleNamespace(monotonic=lambda:next(instants)))
    monkeypatch.setattr(routines,"asyncio",SimpleNamespace(sleep=AsyncMock()))
    owner=Ownership()
    token=owner.claim(["light.a"],"routine")
    runtime=SimpleNamespace(
        owner=owner,limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:SimpleNamespace(attributes={
            "supported_color_modes":["rgb"],"supported_features":32,"brightness":128,
            "color_mode":"rgb","rgb_color":[200,100,50],
        }))),
    )
    await routines.run_routine(runtime,{},["light.a"],token,"wind_down",1,lights_off=False,
                               start_brightness=80,end_brightness=5,
                               start_kelvin=5000,end_kelvin=2200,end_rgb=(255,56,0))
    calls=runtime.limiter.submit.await_args_list
    assert calls[0].args[3]["brightness_pct"]==pytest.approx(128*100/255)
    assert calls[0].args[3]["rgb_color"]==[200,100,50]
    assert calls[-1].args[3]["brightness_pct"]==5
    assert calls[-1].args[3]["rgb_color"]==[255,56,0]


async def test_wind_down_does_not_require_location_when_live_state_is_missing(monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight import routines
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.engine.owner import Ownership
    from custom_components.scene_library.saved import target_key

    target={"entity_id":["light.a"]}
    profile=defaults()|{"target":target,"max_brightness":76,"max_color_temp":4900,
                        "sleep_brightness":4,"sleep_color_temp":2100,
                        "wind_down":{"duration":8,"lights_off":False}}
    runtime=SimpleNamespace(
        store=SimpleNamespace(data={"daylightProfiles":{target_key(target):profile}}),
        owner=Ownership(),targets=SimpleNamespace(resolve=lambda _:["light.a"]),
    )
    manager=DaylightManager(runtime)
    manager.managed_elsewhere=lambda _:False
    manager.samples=lambda _:pytest.fail("Wind Down must not sample solar events")
    run=AsyncMock()
    monkeypatch.setattr(routines,"run_routine",run)

    await manager.routine(target,"wind_down")
    await manager.routines[target_key(target)]

    assert run.await_args.kwargs["start_brightness"]==76
    assert run.await_args.kwargs["end_brightness"]==4
    assert run.await_args.kwargs["start_kelvin"]==4900
    assert run.await_args.kwargs["end_kelvin"]==2100
    assert run.await_args.kwargs["lights_off"] is False


async def test_wind_down_uses_profile_fallback_for_unreported_light_values(monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight import routines
    from custom_components.scene_library.engine.owner import Ownership

    instants=iter((0,0,60))
    monkeypatch.setattr(routines,"time",SimpleNamespace(monotonic=lambda:next(instants)))
    monkeypatch.setattr(routines,"asyncio",SimpleNamespace(sleep=AsyncMock()))
    owner=Ownership()
    token=owner.claim(["light.a"],"routine")
    runtime=SimpleNamespace(
        owner=owner,limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:SimpleNamespace(attributes={
            "supported_color_modes":["rgb"],"supported_features":32,
        }))),
    )
    await routines.run_routine(runtime,{},["light.a"],token,"wind_down",1,lights_off=False,
                               start_brightness=76,end_brightness=4,
                               start_kelvin=4900,end_kelvin=2100)
    calls=runtime.limiter.submit.await_args_list
    assert calls[0].args[3]["brightness_pct"]==76
    assert calls[0].args[3]["rgb_color"]==list(routines.kelvin_rgb(4900))
    assert calls[-1].args[3]["brightness_pct"]==4
    assert calls[-1].args[3]["rgb_color"]==list(routines.kelvin_rgb(2100))


@pytest.mark.parametrize(("paused_attribute","omitted_field"),[
    ("brightness","brightness_pct"),("color","rgb_color"),
])
async def test_pause_changed_adapts_only_unpaused_daylight_attribute(paused_attribute,omitted_field):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.engine.owner import Ownership

    profile=defaults()|{"target":{"entity_id":["light.a"]}}
    owner=Ownership()
    runtime=SimpleNamespace(
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
        owner=owner,targets=SimpleNamespace(resolve=lambda _:["light.a"]),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:SimpleNamespace(
            state="on",attributes={"supported_color_modes":["rgb"]}
        ))),
        limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
        manual=SimpleNamespace(paused={"light.a":{paused_attribute}}),
    )
    manager=DaylightManager(runtime)
    manager.managed_elsewhere=lambda _:False
    manager.tokens["room"]=owner.claim([],"daylight")
    owner.claim(["light.a"],"daylight",token=manager.tokens["room"])
    manager.attributes=lambda _:{"brightness_pct":75,"color_temp_kelvin":3500,"rgb_color":[255,180,120]}

    assert await manager.apply("room")==["light.a"]
    _,_,_,data=runtime.limiter.submit.await_args.args
    assert omitted_field not in data
    assert data


async def test_colour_only_profile_skips_lights_without_colour_support():
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.engine.owner import Ownership

    profile=defaults()|{"target":{"entity_id":["light.a"]},"adapt_brightness":False}
    runtime=SimpleNamespace(
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
        owner=Ownership(),targets=SimpleNamespace(resolve=lambda _:["light.a"]),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:SimpleNamespace(
            state="on",attributes={"supported_color_modes":["brightness"]}
        ))),
        limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
    )
    manager=DaylightManager(runtime)
    manager.managed_elsewhere=lambda _:False
    manager.attributes=lambda _:{"brightness_pct":75,"color_temp_kelvin":3500,"rgb_color":[255,180,120]}

    assert await manager.apply("room")==[]
    runtime.limiter.submit.assert_not_awaited()


def test_profile_reads_and_changes_do_not_mutate_stored_data():
    from types import SimpleNamespace
    from custom_components.scene_library.daylight.manager import DaylightManager

    profile=defaults()|{"target":{"entity_id":["light.a"]}}
    runtime=SimpleNamespace(store=SimpleNamespace(data={"daylightProfiles":{"room":profile}}))
    manager=DaylightManager(runtime)
    edited=manager.profiles()["room"]
    edited["timeslots"][0]["brightness"]=10
    assert profile["timeslots"][0]["brightness"]==100
    manager.change("room",edited,persist=True)
    edited["timeslots"][0]["brightness"]=20
    assert manager.profiles()["room"]["timeslots"][0]["brightness"]==10
    manager.change("room",edited)
    edited["timeslots"][0]["brightness"]=30
    transient=manager.profiles()["room"]
    transient["timeslots"][0]["brightness"]=40
    assert manager.profiles()["room"]["timeslots"][0]["brightness"]==20


def test_older_daylight_profiles_receive_new_defaults_without_mutating_storage():
    from types import SimpleNamespace
    from custom_components.scene_library.daylight.manager import DaylightManager

    stored={"target":{"entity_id":["light.a"]},"enabled":True}
    runtime=SimpleNamespace(store=SimpleNamespace(data={"daylightProfiles":{"room":stored}}))
    profile=DaylightManager(runtime).profiles()["room"]
    assert profile["take_over_control_mode"]=="pause_all"
    assert profile["adapt_only_on_bare_turn_on"] is False
    assert "take_over_control_mode" not in stored


@pytest.mark.parametrize("include_config",[False,True])
def test_daylight_attributes_include_only_requested_profile_configuration(include_config):
    from types import SimpleNamespace
    from custom_components.scene_library.daylight.manager import DaylightManager

    target={"entity_id":["light.a"]}
    profile=defaults()|{
        "target":target,
        "include_config_in_attributes":include_config,
        "runtime_marker":"must not be exposed",
    }
    runtime=SimpleNamespace(
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}}),
        targets=SimpleNamespace(resolve=lambda _:target["entity_id"]),
        owner=SimpleNamespace(owners={}),
        manual=None,
    )
    manager=DaylightManager(runtime)
    manager.samples=lambda _:(
        datetime(2026,3,21,12,tzinfo=timezone.utc),events()
    )

    attributes=manager.attributes("room")

    if include_config:
        assert attributes["config"]==defaults()|{
            "target":target,"include_config_in_attributes":True,
        }
        assert "runtime_marker" not in attributes["config"]
    else:
        assert "config" not in attributes
    assert "last_apply" not in attributes
    assert "runtime_marker" not in attributes


async def test_scheduler_continues_after_one_profile_fails(caplog):
    import asyncio
    from types import SimpleNamespace
    from unittest.mock import Mock
    from custom_components.scene_library.daylight.manager import DaylightManager

    profile=defaults()|{"enabled":True}
    runtime=SimpleNamespace(store=SimpleNamespace(data={"daylightProfiles":{"bad":profile,"good":profile}}),
                            hass=SimpleNamespace(bus=SimpleNamespace(async_fire=Mock())))
    manager=DaylightManager(runtime)
    completed=asyncio.Event()
    async def apply(key, *, scheduled):
        assert scheduled
        if key=="bad":
            raise RuntimeError("lamp error")
        completed.set()
    manager.apply=apply
    task=asyncio.create_task(manager._loop())
    try:
        await asyncio.wait_for(completed.wait(),timeout=1)
    finally:
        task.cancel()
        await asyncio.gather(task,return_exceptions=True)
    assert manager.last_apply["bad"]>0
    runtime.hass.bus.async_fire.assert_called_once_with("scene_library_daylight_error",{"profile":"bad"})
    assert "Daylight update failed for profile bad" in caplog.text


async def test_wind_down_can_leave_lights_on(monkeypatch):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight import routines
    from custom_components.scene_library.engine.owner import Ownership

    now=iter((0,60))
    monkeypatch.setattr(routines,"time",SimpleNamespace(monotonic=lambda:next(now)))
    owner=Ownership()
    token=owner.claim(["light.a"],"routine")
    runtime=SimpleNamespace(owner=owner,limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
                            hass=SimpleNamespace(states=SimpleNamespace(
                                get=lambda _:SimpleNamespace(attributes={"supported_color_modes":["rgb"]}))))
    await routines.run_routine(runtime,{},["light.a"],token,"wind_down",1,lights_off=False)
    assert [call.args[2] for call in runtime.limiter.submit.await_args_list]==["turn_on"]


@pytest.fixture
def daylight_command_setup():
    from types import SimpleNamespace
    from unittest.mock import AsyncMock
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.engine.owner import Ownership

    profile=defaults()|{"target":{"entity_id":["light.a"]},"skip_redundant_commands":True}
    light=SimpleNamespace(state="on",attributes={
        "supported_color_modes":["color_temp"],"supported_features":32,
        "color_mode":"color_temp","brightness":128,"color_temp_kelvin":3500,
    })
    runtime=SimpleNamespace(
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
        owner=Ownership(),targets=SimpleNamespace(resolve=lambda _:["light.a"]),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:light)),
        limiter=SimpleNamespace(submit=AsyncMock(return_value=True)),
        manual=SimpleNamespace(paused={}),
    )
    manager=DaylightManager(runtime)
    manager.managed_elsewhere=lambda _:False
    manager.attributes=lambda _:{"brightness_pct":50,"color_temp_kelvin":3500,"rgb_color":[255,180,120]}
    return manager,runtime,profile,light


async def test_skip_redundant_uses_current_state_and_is_opt_in(daylight_command_setup):
    manager,runtime,profile,light=daylight_command_setup
    assert await manager.apply("room")==["light.a"]
    runtime.limiter.submit.assert_not_awaited()

    profile["skip_redundant_commands"]=False
    assert await manager.apply("room")==["light.a"]
    runtime.limiter.submit.assert_awaited_once()

    profile["skip_redundant_commands"]=True
    runtime.limiter.submit.reset_mock()
    light.attributes["brightness"]=127
    assert await manager.apply("room")==["light.a"]
    runtime.limiter.submit.assert_awaited_once()


async def test_scheduled_daylight_ignores_quantized_reports_even_with_redundancy_option_off(
    daylight_command_setup, monkeypatch,
):
    import asyncio
    import custom_components.scene_library.daylight.manager as manager_module

    manager,runtime,profile,light=daylight_command_setup
    profile.update(enabled=True,skip_redundant_commands=False)
    light.attributes.update(brightness=127,color_temp_kelvin=3496)

    async def stop(_):
        raise asyncio.CancelledError

    monkeypatch.setattr(manager_module.asyncio,"sleep",stop)
    with pytest.raises(asyncio.CancelledError):
        await manager._loop()
    runtime.limiter.submit.assert_not_awaited()


@pytest.mark.parametrize(("reported","expected"),[
    ({"brightness":90},{"brightness_pct":50,"transition":45}),
    ({"color_temp_kelvin":3400},{"color_temp_kelvin":3500,"transition":45}),
    ({"color_mode":"rgb"},{"color_temp_kelvin":3500,"transition":45}),
])
async def test_scheduled_daylight_sends_only_changed_axes(daylight_command_setup,reported,expected):
    manager,runtime,profile,light=daylight_command_setup
    profile.update(skip_redundant_commands=False,separate_turn_on_commands=True)
    light.attributes.update(reported)

    assert await manager.apply("room",scheduled=True)==["light.a"]
    runtime.limiter.submit.assert_awaited_once_with("light.a",manager.token("room"),"turn_on",expected)


@pytest.mark.parametrize("change",[
    {"color_mode":"rgb"}, {"color_temp_kelvin":None}, {"brightness":None},
])
async def test_skip_redundant_requires_known_active_attributes(daylight_command_setup,change):
    manager,runtime,_,light=daylight_command_setup
    light.attributes.update(change)
    assert await manager.apply("room")==["light.a"]
    runtime.limiter.submit.assert_awaited_once()


async def test_skip_redundant_color_sequence_and_manual_ownership(daylight_command_setup):
    manager,runtime,profile,light=daylight_command_setup
    profile.update(sleep=True,sleep_rgb_or_color_temp="rgb_color")
    light.attributes.update(supported_color_modes=["rgb"],color_mode="rgb",rgb_color=(255,180,120))
    assert await manager.apply("room")==["light.a"]
    runtime.limiter.submit.assert_not_awaited()
    light.attributes["rgb_color"]=(255,180,121)
    runtime.owner.claim(["light.a"],"manual")
    assert await manager.apply("room")==[]
    runtime.limiter.submit.assert_not_awaited()


async def test_skip_redundant_respects_partial_pause_and_explicit_turn_on(daylight_command_setup):
    manager,runtime,_,light=daylight_command_setup
    runtime.manual.paused["light.a"]={"brightness"}
    light.attributes["brightness"]=1
    assert await manager.apply("room")==["light.a"]
    runtime.limiter.submit.assert_not_awaited()
    light.state="off"
    assert await manager.apply("room",turn_on_lights=True)==["light.a"]
    runtime.limiter.submit.assert_awaited_once()
    assert "brightness_pct" not in runtime.limiter.submit.await_args.args[3]


@pytest.mark.parametrize(("brightness","kelvin","expected"),[
    (128,3600,[{"color_temp_kelvin","transition"}]),
    (127,3500,[{"brightness_pct"}]),
    (127,3600,[{"brightness_pct"},{"color_temp_kelvin","transition"}]),
])
async def test_skip_redundant_with_split_commands(daylight_command_setup,brightness,kelvin,expected):
    manager,runtime,profile,light=daylight_command_setup
    profile["separate_turn_on_commands"]=True
    light.attributes.update(brightness=brightness,color_temp_kelvin=kelvin)
    assert await manager.apply("room")==["light.a"]
    fields=[set(call.args[3]) for call in runtime.limiter.submit.await_args_list]
    assert fields==expected


async def test_skip_redundant_does_not_hide_failed_split_command(daylight_command_setup):
    manager,runtime,profile,light=daylight_command_setup
    profile["separate_turn_on_commands"]=True
    light.attributes["brightness"]=127
    runtime.limiter.submit.return_value=False
    assert await manager.apply("room")==[]
    runtime.limiter.submit.assert_awaited_once()


async def test_skip_redundant_rechecks_state_between_split_commands(daylight_command_setup):
    manager,runtime,profile,light=daylight_command_setup
    profile["separate_turn_on_commands"]=True
    light.attributes["brightness"]=127

    async def submit(*args):
        light.attributes["color_temp_kelvin"]=3600
        return True

    runtime.limiter.submit.side_effect=submit
    assert await manager.apply("room")==["light.a"]
    assert runtime.limiter.submit.await_count==2


async def test_skip_redundant_preserves_turn_off_at_minimum(daylight_command_setup):
    manager,runtime,profile,_=daylight_command_setup
    profile.update(turn_off_at_minimum=True,min_brightness=50)
    assert await manager.apply("room")==["light.a"]
    assert runtime.limiter.submit.await_args.args[2:] == ("turn_off",{})
