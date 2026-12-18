from types import SimpleNamespace
from unittest.mock import AsyncMock

from custom_components.scene_library.daylight.manual import ManualDetector
from custom_components.scene_library.daylight.curves import defaults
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
    await detector.changed(event(100,100,(255,180,120),(255,100,80)))
    assert runtime.owner.owners["light.a"].kind=="daylight"
    assert detector.paused=={"light.a":{"brightness","color"}}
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
