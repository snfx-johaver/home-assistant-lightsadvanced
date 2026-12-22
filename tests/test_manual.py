import asyncio
import json
from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

import custom_components.scene_library.daylight.manager as manager_module
from custom_components.scene_library.daylight.curves import defaults
from custom_components.scene_library.daylight.manager import DaylightManager
from custom_components.scene_library.daylight.manual import ManualDetector
from custom_components.scene_library.engine.owner import Ownership


def event(old_brightness,new_brightness,old_color=(255,180,120),new_color=(255,180,120),user_id="user"):
    context=SimpleNamespace(id="external",parent_id=None,user_id=user_id)
    state=lambda brightness,color:SimpleNamespace(
        state="on",attributes={"brightness":brightness,"rgb_color":color},context=context
    )
    return SimpleNamespace(data={"entity_id":"light.a","old_state":state(old_brightness,old_color),
                                 "new_state":state(new_brightness,new_color)})


async def test_manual_takeover_respects_daylight_setting_but_scenes_release():
    profile=defaults()|{"take_over_control":False,"autoreset_control_seconds":0}
    runtime=SimpleNamespace(owner=Ownership(),limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)),
                            store=SimpleNamespace(notify=lambda:None))
    detector=ManualDetector(runtime)
    runtime.owner.claim(["light.a"],"daylight")
    await detector.changed(event(50,100))
    assert runtime.owner.owners["light.a"].kind=="daylight"
    profile["take_over_control"]=True
    await detector.changed(event(50,100))
    assert runtime.owner.owners["light.a"].kind=="manual"
    profile["take_over_control"]=False
    runtime.owner.claim(["light.a"],"scene")
    await detector.changed(event(50,100))
    assert runtime.owner.owners["light.a"].kind=="manual"
    await detector.close()


async def test_pause_changed_keeps_daylight_owner_and_pauses_only_changed_attributes():
    profile=defaults()|{"take_over_control":True,"take_over_control_mode":"pause_changed"}
    runtime=SimpleNamespace(owner=Ownership(),limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)),
                            store=SimpleNamespace(notify=lambda:None))
    detector=ManualDetector(runtime)
    runtime.owner.claim(["light.a"],"daylight")
    await detector.changed(event(50,100))
    assert runtime.owner.owners["light.a"].kind=="daylight"
    assert detector.paused=={"light.a":{"brightness"}}
    owner=runtime.owner.owners["light.a"]
    assert detector.brightness_commands["light.a"]==(owner,100)
    await detector.changed(event(100,100,(255,180,120),(255,100,80)))
    assert runtime.owner.owners["light.a"].kind=="daylight"
    assert detector.paused=={"light.a":{"brightness","color"}}
    await detector.close()


async def test_pause_changed_persists_manual_flags():
    profile=defaults()|{"take_over_control":True,"take_over_control_mode":"pause_changed"}
    store=SimpleNamespace(data={},async_save=AsyncMock(),notify=lambda:None)
    runtime=SimpleNamespace(owner=Ownership(),store=store,limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)))
    runtime.manual=ManualDetector(runtime)
    runtime.owner.claim(["light.a"],"daylight")

    await runtime.manual.changed(event(50,100))

    assert store.data["daylightManual"]=={
        "light.a":{"flags":["brightness"],"paused":["brightness"]},
    }
    store.async_save.assert_awaited_once()
    await runtime.manual.close()


@pytest.mark.parametrize(("mode","expected_brightness","expected_color"),[
    ("pause_all",["light.a"],[]),
    ("pause_changed",["light.a"],[]),
])
async def test_manual_attributes_report_changed_fields_not_all_paused_fields(
        monkeypatch,mode,expected_brightness,expected_color):
    profile=defaults()|{"enabled":True,"take_over_control_mode":mode,
                        "target":{"entity_id":["light.a"]}}
    owner=Ownership()
    runtime=SimpleNamespace(
        owner=owner,limiter=SimpleNamespace(last={}),
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
        targets=SimpleNamespace(resolve=lambda _:["light.a"]),
    )
    manager=DaylightManager(runtime)
    runtime.daylight=manager
    manager.samples=lambda _: (datetime.now(UTC),[])
    monkeypatch.setattr(manager_module,"evaluate",lambda *_:{"brightness_pct":60})
    detector=ManualDetector(runtime)
    runtime.manual=detector
    runtime.owner.claim(["light.a"],"daylight")
    await detector.changed(event(50,100))
    result=manager.attributes("room")
    assert result["manual_control"]==["light.a"]
    assert result["manual_control_brightness"]==expected_brightness
    assert result["manual_control_color"]==expected_color
    if mode=="pause_all":
        assert detector.paused=={}
        assert owner.owners["light.a"].kind=="manual"
    else:
        assert detector.paused=={"light.a":{"brightness"}}
        assert owner.owners["light.a"].kind=="daylight"
    await detector.close()


async def test_non_ha_manual_changes_follow_daylight_option():
    profile=defaults()|{"take_over_control":True}
    runtime=SimpleNamespace(owner=Ownership(),limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)),
                            store=SimpleNamespace(notify=lambda:None))
    detector=ManualDetector(runtime)
    runtime.owner.claim(["light.a"],"daylight")
    await detector.changed(event(50,100,user_id=None))
    assert runtime.owner.owners["light.a"].kind=="daylight"
    profile["detect_non_ha_changes"]=True
    await detector.changed(event(50,100,user_id=None))
    assert runtime.owner.owners["light.a"].kind=="manual"
    await detector.close()


async def test_untracked_brightness_uses_last_successful_daylight_dispatch():
    from custom_components.scene_library.engine.limiter import CommandLimiter
    from custom_components.scene_library.runtime import Runtime

    profile=defaults()|{"detect_non_ha_changes":True}
    runtime=SimpleNamespace(store=SimpleNamespace(data={},notify=lambda:None),command_contexts={},
                            hass=SimpleNamespace(services=SimpleNamespace(async_call=AsyncMock())),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)))
    runtime.owner=Ownership(lambda:Runtime._owners_changed(runtime))
    runtime.manual=ManualDetector(runtime)

    async def immediate(_):
        pass

    runtime.limiter=CommandLimiter(lambda *args:Runtime._send(runtime,*args),runtime.owner,sleep=immediate)
    light="light.a"
    token=runtime.owner.claim([light],"daylight")
    try:
        superseded=asyncio.create_task(runtime.limiter.submit(light,token,"turn_on",{"brightness_pct":90}))
        sent=asyncio.create_task(runtime.limiter.submit(light,token,"turn_on",{"brightness_pct":50}))
        assert await asyncio.gather(superseded,sent)==[False,True]
        assert await runtime.limiter.submit(light,token,"turn_on",{"color_temp_kelvin":3500})
        runtime.hass.services.async_call.side_effect=RuntimeError("light offline")
        with pytest.raises(RuntimeError,match="light offline"):
            await runtime.limiter.submit(light,token,"turn_on",{"brightness_pct":90})
        runtime.hass.services.async_call.side_effect=None
        # Upstream compares against the requested 128, not against each adjacent report.
        for before,after in ((128,127),(127,118),(118,108),(108,103)):
            await runtime.manual.changed(event(before,after,user_id=None))
            assert runtime.owner.owns(light,token)
        await runtime.manual.changed(event(103,98,user_id=None))
        assert runtime.owner.owners[light].kind=="manual"

        # Daylight reuses its profile token; takeover must invalidate the old baseline.
        runtime.owner.claim([light],"daylight",token=token)
        await runtime.manual.changed(event(128,127,user_id=None))
        assert runtime.owner.owners[light].kind=="manual"
        runtime.owner.claim([light],"daylight",token=token)
        assert await runtime.limiter.submit(light,token,"turn_on",{"brightness_pct":50})
        context=SimpleNamespace(id="external",parent_id=None)
        runtime.manual.record_turn_on(light,context,{"brightness":127})
        await runtime.manual.changed(event(128,127,user_id=None))
        assert runtime.owner.owners[light].kind=="manual"
    finally:
        await runtime.limiter.close()


@pytest.mark.parametrize(("reported","mode","expected_owner"),[
    (118,"pause_all","daylight"),
    (100,"pause_all","manual"),
    (100,"pause_changed","daylight"),
])
async def test_detect_non_ha_recheck_refreshes_and_compares_current_brightness(
        monkeypatch,reported,mode,expected_owner):
    import custom_components.scene_library.daylight.manual as manual_module

    profile=defaults()|{"detect_non_ha_changes":True,"take_over_control":True,
                        "take_over_control_mode":mode}
    state=SimpleNamespace(state="on",attributes={"brightness":128,"color_mode":"color_temp",
                                                 "color_temp_kelvin":3500})
    store=SimpleNamespace(data={},async_save=AsyncMock(),notify=lambda:None)
    runtime=SimpleNamespace(
        owner=Ownership(),store=store,limiter=SimpleNamespace(last={}),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:state)),
        daylight=SimpleNamespace(profile_for=lambda _:("room",profile)),
    )
    detector=ManualDetector(runtime)
    runtime.manual=detector
    owner=runtime.owner.claim(["light.a"],"daylight")
    current_owner=runtime.owner.owners["light.a"]
    detector.record_daylight_command(
        "light.a",current_owner,{"brightness":128,"color_temp_kelvin":3500},
    )
    refreshed=[]

    async def refresh(_hass,light):
        refreshed.append(light)
        state.attributes["brightness"]=reported

    monkeypatch.setattr(manual_module,"_refresh_entity",refresh)
    await detector.recheck("light.a")

    assert refreshed==["light.a"]
    assert runtime.owner.owners["light.a"].kind==expected_owner
    if expected_owner=="daylight":
        assert detector.paused==({"light.a":{"brightness"}} if mode=="pause_changed" and reported==100 else {})
    else:
        assert runtime.owner.owns("light.a",owner) is False
        assert runtime.owner.owners["light.a"].kind=="manual"
        assert store.data["daylightManual"]=={
            "light.a":{"flags":["brightness"],"paused":[]},
        }
        store.async_save.assert_awaited_once()
    await detector.close()


async def test_detect_non_ha_recheck_ignores_off_and_superseded_lights(monkeypatch):
    import custom_components.scene_library.daylight.manual as manual_module

    profile=defaults()|{"detect_non_ha_changes":True}
    state=SimpleNamespace(state="off",attributes={"brightness":20})
    runtime=SimpleNamespace(
        owner=Ownership(),limiter=SimpleNamespace(last={}),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:state)),
        daylight=SimpleNamespace(profile_for=lambda _:("room",profile)),
    )
    detector=ManualDetector(runtime)
    runtime.owner.claim(["light.a"],"daylight")
    owner=runtime.owner.owners["light.a"]
    detector.record_daylight_command("light.a",owner,{"brightness":100})
    refresh=AsyncMock()
    monkeypatch.setattr(manual_module,"_refresh_entity",refresh)

    await detector.recheck("light.a")
    refresh.assert_not_awaited()

    state.state="on"
    async def supersede(_hass,_light):
        runtime.owner.claim(["light.a"],"scene")
        state.attributes["brightness"]=20
    refresh.side_effect=supersede
    await detector.recheck("light.a")
    assert runtime.owner.owners["light.a"].kind=="scene"
    await detector.close()


async def test_detect_non_ha_recheck_detects_kelvin_change(monkeypatch):
    import custom_components.scene_library.daylight.manual as manual_module

    profile=defaults()|{"detect_non_ha_changes":True,"take_over_control":True,
                        "take_over_control_mode":"pause_changed"}
    state=SimpleNamespace(state="on",attributes={"brightness":128,"color_mode":"color_temp",
                                                 "color_temp_kelvin":3500})
    runtime=SimpleNamespace(
        owner=Ownership(),limiter=SimpleNamespace(last={}),
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:state)),
        daylight=SimpleNamespace(profile_for=lambda _:("room",profile)),
    )
    detector=ManualDetector(runtime)
    owner=runtime.owner.claim(["light.a"],"daylight")
    current_owner=runtime.owner.owners["light.a"]
    detector.record_daylight_command("light.a",current_owner,{"color_temp_kelvin":3500})

    async def refresh(_hass,_light):
        state.attributes["color_temp_kelvin"]=3200

    monkeypatch.setattr(manual_module,"_refresh_entity",refresh)
    await detector.recheck("light.a")

    assert runtime.owner.owns("light.a",owner)
    assert detector.paused=={"light.a":{"color"}}
    assert detector.color_commands["light.a"]==(current_owner,"color_temp",3200)
    await detector.close()


@pytest.mark.parametrize("intervening_owner",[None,"scene"])
async def test_dispatch_completion_cannot_restore_baseline_after_reclaim(intervening_owner):
    from custom_components.scene_library.runtime import Runtime

    profile=defaults()|{"detect_non_ha_changes":True}
    runtime=SimpleNamespace(store=SimpleNamespace(data={},notify=lambda:None),command_contexts={},
                            limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)))
    runtime.owner=Ownership(lambda:Runtime._owners_changed(runtime))
    runtime.manual=ManualDetector(runtime)
    light="light.a"
    token=runtime.owner.claim([light],"daylight")

    async def take_over_during_send(*args,**kwargs):
        if intervening_owner:
            runtime.owner.claim([light],intervening_owner)
        runtime.owner.claim([light],"daylight",token=token)

    runtime.hass=SimpleNamespace(services=SimpleNamespace(async_call=take_over_during_send))
    await Runtime._send(runtime,light,token,"turn_on",{"brightness_pct":50})
    await runtime.manual.changed(event(128,127,user_id=None))
    assert runtime.owner.owners[light].kind=="manual"


@pytest.mark.parametrize(("reclaim","reported"),[(True,127),(False,"127"),(False,None)])
async def test_same_token_reclaim_and_non_numeric_reports_preserve_manual_detection(reclaim,reported):
    from custom_components.scene_library.runtime import Runtime

    profile=defaults()|{"detect_non_ha_changes":True}
    runtime=SimpleNamespace(store=SimpleNamespace(data={},notify=lambda:None),command_contexts={},
                            hass=SimpleNamespace(services=SimpleNamespace(async_call=AsyncMock())),
                            limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)))
    runtime.owner=Ownership(lambda:Runtime._owners_changed(runtime))
    runtime.manual=ManualDetector(runtime)
    light="light.a"
    token=runtime.owner.claim([light],"daylight")
    await Runtime._send(runtime,light,token,"turn_on",{"brightness_pct":50})
    if reclaim:
        runtime.owner.claim([light],"daylight",token=token)
    await runtime.manual.changed(event(128,reported,user_id=None))
    assert runtime.owner.owners[light].kind=="manual"


@pytest.mark.parametrize(("scenario","expected"),[
    ("native","daylight"),("tracked","manual"),("mode_change","manual"),
    ("no_baseline","manual"),("same_token_reclaim","manual"),("new_color_command","manual"),
    ("effect_change","manual"),("disabled_axis","daylight"),
])
async def test_temperature_threshold_only_uses_comparable_current_owner_commands(scenario,expected):
    from custom_components.scene_library.runtime import Runtime

    profile=defaults()|{"detect_non_ha_changes":True,"adapt_color":scenario!="disabled_axis"}
    runtime=SimpleNamespace(store=SimpleNamespace(data={},notify=lambda:None),command_contexts={},
                            hass=SimpleNamespace(services=SimpleNamespace(async_call=AsyncMock())),
                            limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)))
    runtime.owner=Ownership(lambda:Runtime._owners_changed(runtime))
    runtime.manual=ManualDetector(runtime)
    light="light.a"
    token=runtime.owner.claim([light],"daylight")
    if scenario not in ("no_baseline","disabled_axis"):
        await Runtime._send(runtime,light,token,"turn_on",{"color_temp_kelvin":3500})
    if scenario=="same_token_reclaim":
        runtime.owner.claim([light],"daylight",token=token)
    if scenario=="new_color_command":
        await Runtime._send(runtime,light,token,"turn_on",{"xy_color":[.4,.4]})
    if scenario=="tracked":
        runtime.manual.record_turn_on(light,SimpleNamespace(id="external"),{"color_temp_kelvin":3475})

    async def report(before,after,**extra):
        change=event(128,128,new_color=(255,190,115),user_id=None)
        change.data["old_state"].attributes.update(color_mode="color_temp",color_temp_kelvin=before)
        change.data["new_state"].attributes.update({"color_mode":"color_temp","color_temp_kelvin":after}|extra)
        await runtime.manual.changed(change)

    extra={"color_mode":"rgb","color_temp_kelvin":None} if scenario=="mode_change" else {}
    if scenario=="effect_change":
        extra={"effect":"candle"}
    await report(3500,3475,**extra)
    assert runtime.owner.owners[light].kind==expected
    if scenario=="native":
        await Runtime._send(runtime,light,token,"turn_on",{"brightness_pct":50})
        await report(3475,3400)
        assert runtime.owner.owns(light,token)
        await report(3400,3375)
        assert runtime.owner.owners[light].kind=="manual"


@pytest.mark.parametrize("scenario",["native","translated","tracked","new_owner","mode_switch"])
async def test_rgb_significance_requires_a_native_command_for_current_owner(scenario):
    from custom_components.scene_library.runtime import Runtime

    profile=defaults()|{"detect_non_ha_changes":True}
    modes=["xy"] if scenario=="translated" else ["rgb","xy"]
    state=SimpleNamespace(attributes={"supported_color_modes":modes})
    runtime=SimpleNamespace(store=SimpleNamespace(data={},notify=lambda:None),command_contexts={},
                            hass=SimpleNamespace(services=SimpleNamespace(async_call=AsyncMock()),
                                                 states=SimpleNamespace(get=lambda _:state)),
                            limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)))
    runtime.owner=Ownership(lambda:Runtime._owners_changed(runtime))
    runtime.manual=ManualDetector(runtime)
    light="light.a"
    token=runtime.owner.claim([light],"daylight")
    await Runtime._send(runtime,light,token,"turn_on",{"rgb_color":[255,160,100]})
    if scenario=="new_owner":
        runtime.owner.claim([light],"daylight",token=token)
    if scenario=="tracked":
        runtime.manual.record_turn_on(light,SimpleNamespace(id="external"),{"rgb_color":[255,154,100]})

    async def report(before,after,mode="rgb"):
        change=event(128,128,(255,before,100),(255,after,100),user_id=None)
        change.data["old_state"].attributes.update(color_mode="rgb",xy_color=(.4,.4))
        change.data["new_state"].attributes.update(color_mode=mode,xy_color=(.41,.4))
        await runtime.manual.changed(change)

    await report(160,154,"xy" if scenario=="mode_switch" else "rgb")
    if scenario!="native":
        assert runtime.owner.owners[light].kind=="manual"
        return
    assert runtime.owner.owns(light,token)
    await Runtime._send(runtime,light,token,"turn_on",{"brightness_pct":50})
    # Pinned upstream redmean distances from the original command are 40, 80 and 82.
    for before,after in ((154,140),(140,120)):
        await report(before,after)
        assert runtime.owner.owns(light,token)
    await report(120,119)
    assert runtime.owner.owners[light].kind=="manual"


@pytest.mark.parametrize(("detect_mode","rgb","paused"),[
    (True,(255,180,120),{"color"}),
    (False,(255,180,120),set()),
    (False,(255,100,80),{"color"}),
])
async def test_external_color_mode_change_preserves_equivalent_color_when_disabled(detect_mode,rgb,paused):
    profile=defaults()|{"detect_non_ha_changes":True,"detect_color_mode_changes":detect_mode,
                        "take_over_control_mode":"pause_changed"}
    runtime=SimpleNamespace(owner=Ownership(),limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)))
    detector=ManualDetector(runtime)
    runtime.owner.claim(["light.a"],"daylight")
    change=event(50,50,new_color=rgb,user_id=None)
    change.data["old_state"].attributes.update(color_mode="color_temp",color_temp_kelvin=3500)
    change.data["new_state"].attributes.update(color_mode="rgb")
    await detector.changed(change)
    assert detector.paused.get("light.a",set())==paused


async def test_manual_changes_to_disabled_attribute_do_not_pause_daylight():
    profile=defaults()|{"adapt_brightness":False}
    runtime=SimpleNamespace(owner=Ownership(),limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)),
                            store=SimpleNamespace(notify=lambda:None))
    detector=ManualDetector(runtime)
    runtime.owner.claim(["light.a"],"daylight")
    await detector.changed(event(50,100))
    assert runtime.owner.owners["light.a"].kind=="daylight"
    await detector.close()


async def test_restart_runner_excludes_off_and_manual_lights():
    from custom_components.scene_library.runtime import Runtime

    lights=["light.on","light.off","light.manual"]
    owner=Ownership()
    owner.claim(["light.manual"],"manual")
    target={"entity_id":lights}
    runtime=SimpleNamespace(
        intercept=SimpleNamespace(install=lambda:None),
        daylight=SimpleNamespace(start=AsyncMock()),
        store=SimpleNamespace(notify=lambda:None),
        options={"resume_after_restart":True,"starter_set":False},
        resume_state={"room":{
            "target":target,"mode":"effect","effect":"candle","speed":3,"brightness":70,
        }},
        targets=SimpleNamespace(resolve=lambda _:lights),
        hass=SimpleNamespace(states=SimpleNamespace(
            is_state=lambda light,state:light!="light.off" if state=="on" else light=="light.off",
        )),
        owner=owner,
        runners=SimpleNamespace(effect=AsyncMock()),
    )

    await Runtime.async_resume(runtime)

    resumed_target=runtime.runners.effect.await_args.args[0]
    assert set(resumed_target["exclude"])=={"light.off","light.manual"}
    assert "light.on" not in resumed_target["exclude"]
    assert runtime.resume_state=={}


async def test_recorded_ha_change_without_user_id_is_detected():
    profile=defaults()
    runtime=SimpleNamespace(owner=Ownership(),limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)),
                            store=SimpleNamespace(notify=lambda:None))
    detector=ManualDetector(runtime)
    runtime.owner.claim(["light.a"],"daylight")
    context=SimpleNamespace(id="external",parent_id=None,user_id=None)
    detector.record_turn_on("light.a",context,{"entity_id":["light.a"],"brightness_pct":45})
    await detector.changed(event(50,100,user_id=None))
    assert runtime.owner.owners["light.a"].kind=="manual"


@pytest.mark.parametrize(("data","bare_only","mode","owner_kind","brightness","color"),[
    ({"brightness_pct":45},False,"pause_all","daylight",False,True),
    ({"rgb_color":[1,2,3]},False,"pause_all","daylight",True,False),
    ({"brightness_pct":45,"rgb_color":[1,2,3]},False,"pause_all","daylight",False,False),
    ({"brightness_pct":45},True,"pause_all","manual",False,True),
    ({"brightness_pct":45},True,"pause_changed","daylight",False,True),
])
async def test_forwarded_turn_on_preserves_explicit_fields(data,bare_only,mode,owner_kind,brightness,color):
    from custom_components.scene_library.daylight.manager import DaylightManager
    profile=defaults()|{"enabled":True,"adapt_only_on_bare_turn_on":bare_only,
                        "take_over_control_mode":mode,"target":{"entity_id":["light.a"]}}
    runtime=SimpleNamespace(owner=Ownership(),limiter=SimpleNamespace(last={}),
                            store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
                            targets=SimpleNamespace(resolve=lambda _:["light.a"]))
    runtime.manual=ManualDetector(runtime)
    runtime.daylight=DaylightManager(runtime)
    runtime.daylight.managed_elsewhere=lambda _:False
    runtime.daylight.apply=AsyncMock()
    context=SimpleNamespace(id="service",parent_id=None,user_id="user")
    runtime.manual.record_turn_on("light.a",context,{"entity_id":["light.a"]}|data)
    device_context=SimpleNamespace(id="state",parent_id="service",user_id="user")
    old=SimpleNamespace(state="off")
    new=SimpleNamespace(state="on",context=device_context)
    await runtime.manual.changed(SimpleNamespace(data={"entity_id":"light.a","old_state":old,"new_state":new}))
    assert runtime.owner.owners["light.a"].kind==owner_kind
    if owner_kind=="manual":
        runtime.daylight.apply.assert_not_awaited()
    else:
        assert runtime.daylight.apply.await_args.kwargs["adapt_brightness"] is brightness
        assert runtime.daylight.apply.await_args.kwargs["adapt_color"] is color
    if bare_only and mode=="pause_changed":
        assert runtime.manual.paused["light.a"]=={"brightness"}


@pytest.mark.parametrize(("detect_non_ha","external_manual","take_over","kind"),[
    (False,False,True,"manual"),
    (True,False,False,"daylight"),
    (True,True,False,"manual"),
    (False,False,False,"daylight"),
])
async def test_external_turn_on_policy_distinguishes_recorded_home_assistant_call(
        detect_non_ha,external_manual,take_over,kind):
    from custom_components.scene_library.daylight.manager import DaylightManager
    profile=defaults()|{"enabled":True,"manual_control_on_external_turn_on":external_manual,
                        "detect_non_ha_changes":detect_non_ha,"take_over_control":take_over,
                        "target":{"entity_id":["light.a"]}}
    runtime=SimpleNamespace(owner=Ownership(),limiter=SimpleNamespace(last={}),
                            store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
                            targets=SimpleNamespace(resolve=lambda _:["light.a"]))
    runtime.manual=ManualDetector(runtime)
    runtime.daylight=DaylightManager(runtime)
    runtime.daylight.managed_elsewhere=lambda _:False
    runtime.daylight.apply=AsyncMock()
    context=SimpleNamespace(id="service",parent_id=None,user_id="user")
    transition=lambda:SimpleNamespace(data={"entity_id":"light.a","old_state":SimpleNamespace(state="off"),
                                            "new_state":SimpleNamespace(state="on",context=context)})
    runtime.manual.record_turn_on("light.a",context,{"entity_id":["light.a"]})
    await runtime.manual.changed(transition())
    assert runtime.owner.owners["light.a"].kind=="daylight"
    runtime.owner.release(["light.a"])
    runtime.daylight.apply.reset_mock()
    await runtime.manual.changed(transition())
    assert runtime.owner.owners["light.a"].kind==kind
    assert runtime.daylight.apply.await_count==(kind=="daylight")


async def test_never_return_only_holds_lights_turned_off_during_scene():
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.store import SceneStore

    profile=defaults()|{"enabled":True,"return_after_scene":"never","target":{"entity_id":["light.a"]}}
    light=SimpleNamespace(state="on",attributes={"supported_color_modes":["rgb"]})
    storage=SimpleNamespace(async_load=AsyncMock(return_value={"daylightProfiles":{"room":profile}}),
                            async_save=AsyncMock())
    store=SceneStore.__new__(SceneStore)
    store.storage,store.listeners=storage,set()
    await store.async_load()
    runtime=SimpleNamespace(owner=Ownership(),limiter=SimpleNamespace(last={},submit=AsyncMock(return_value=True)),
                            store=store,
                            targets=SimpleNamespace(resolve=lambda _:["light.a"]),
                            hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:light)))
    runtime.manual=ManualDetector(runtime)
    runtime.daylight=DaylightManager(runtime)
    runtime.daylight.managed_elsewhere=lambda _:False
    runtime.daylight.attributes=lambda _:{"brightness_pct":75,"color_temp_kelvin":3500,
                                          "rgb_color":[255,180,120]}
    await runtime.daylight.turned_on("light.a",service_call=True)
    assert runtime.limiter.submit.await_count==1

    runtime.owner.claim(["light.a"],"scene")
    context=SimpleNamespace(id="off",parent_id=None,user_id="user")
    await runtime.manual.changed(SimpleNamespace(data={
        "entity_id":"light.a","old_state":SimpleNamespace(state="on"),
        "new_state":SimpleNamespace(state="off",context=context),
    }))
    assert storage.async_save.await_count==2
    saved=storage.async_save.await_args.args[0]
    assert saved["daylightSceneHolds"]=={"light.a":"room"}
    storage.async_load.return_value=json.loads(json.dumps(saved))
    await store.async_load()
    runtime.daylight=DaylightManager(runtime)
    runtime.daylight.managed_elsewhere=lambda _:False
    runtime.daylight.attributes=lambda _:{"brightness_pct":75,"color_temp_kelvin":3500,
                                          "rgb_color":[255,180,120]}
    assert not runtime.owner.owners
    runtime.limiter.submit.reset_mock()
    await runtime.daylight.turned_on("light.a",service_call=True)
    await runtime.daylight.apply("room")
    runtime.limiter.submit.assert_not_awaited()
    await runtime.daylight.resume({"entity_id":["light.a"]})
    runtime.limiter.submit.assert_awaited_once()
    assert storage.async_save.await_args.args[0]["daylightSceneHolds"]=={}


async def test_internal_scene_turn_off_records_never_return():
    from custom_components.scene_library.daylight.manager import DaylightManager
    from custom_components.scene_library.runtime import Runtime

    profile=defaults()|{"enabled":True,"return_after_scene":"never","target":{"entity_id":["light.a"]}}
    runtime=SimpleNamespace(owner=Ownership(),command_contexts={},manual=SimpleNamespace(sent=lambda *_:None),
                            store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},async_save=AsyncMock()),
                            targets=SimpleNamespace(resolve=lambda _:["light.a"]),
                            hass=SimpleNamespace(services=SimpleNamespace(async_call=AsyncMock())))
    runtime.daylight=DaylightManager(runtime)
    token=runtime.owner.claim(["light.a"],"scene")
    await Runtime._send(runtime,"light.a",token,"turn_off",{})
    assert runtime.daylight.scene_held("light.a","room",profile)
    runtime.store.async_save.assert_awaited_once()
    assert "light.a" not in runtime.owner.owners


async def test_manual_auto_reset_does_not_override_new_owner():
    profile={"autoreset_control_seconds":.01}
    daylight=SimpleNamespace(profile_for=lambda _:("room",profile),managed_elsewhere=lambda _:False,
                             resume=AsyncMock())
    runtime=SimpleNamespace(owner=Ownership(),daylight=daylight)
    detector=ManualDetector(runtime)
    detector.take_control("light.a")
    await detector.resets["light.a"]
    daylight.resume.assert_awaited_once_with({"entity_id":["light.a"]})
    daylight.resume.reset_mock()
    detector.take_control("light.a")
    task=detector.resets["light.a"]
    runtime.owner.claim(["light.a"],"scene")
    await task
    daylight.resume.assert_not_awaited()
    assert runtime.owner.owners["light.a"].kind=="scene"
    await detector.close()


async def test_removed_light_clears_partial_manual_pause():
    runtime=SimpleNamespace(owner=Ownership())
    detector=ManualDetector(runtime)
    runtime.owner.claim(["light.a"],"daylight")
    detector.paused["light.a"]={"brightness"}
    await detector.changed(SimpleNamespace(data={"entity_id":"light.a","new_state":None}))
    assert "light.a" not in detector.paused
    assert "light.a" not in runtime.owner.owners


async def test_sleep_reset_only_reclaims_manually_controlled_lights():
    from custom_components.scene_library.switch import DaylightSwitch

    profile=defaults()|{"target":{"entity_id":["light.a","light.b","light.c"]}}
    owner=Ownership()
    owner.claim(["light.a"],"manual")
    owner.claim(["light.b"],"scene")
    owner.claim(["light.c"],"daylight")
    daylight=SimpleNamespace(profiles=lambda:{"room":profile},update_persistent_options=lambda *_:None,
                             resume=AsyncMock())
    runtime=SimpleNamespace(daylight=daylight,owner=owner,
                            targets=SimpleNamespace(resolve=lambda _:["light.a","light.b","light.c"],
                                                    name=lambda _:"Room"),
                            manual=SimpleNamespace(paused={"light.b":{"color"},"light.c":{"brightness"}}),
                            store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},
                                                  async_save=AsyncMock()))
    switch=DaylightSwitch(runtime,"room",profile["target"],"sleep")
    await switch._set(True)
    daylight.resume.assert_awaited_once_with({"entity_id":["light.a","light.c"]})
