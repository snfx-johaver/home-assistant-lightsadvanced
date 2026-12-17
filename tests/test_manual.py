from types import SimpleNamespace
from unittest.mock import AsyncMock

from custom_components.scene_library.daylight.manual import ManualDetector
from custom_components.scene_library.engine.owner import Ownership


def event(old_brightness,new_brightness):
    context=SimpleNamespace(id="external",parent_id=None)
    state=lambda brightness:SimpleNamespace(state="on",attributes={"brightness":brightness},context=context)
    return SimpleNamespace(data={"entity_id":"light.a","old_state":state(old_brightness),
                                 "new_state":state(new_brightness)})


async def test_manual_takeover_respects_daylight_setting_but_scenes_release():
    profile={"take_over_control":False,"autoreset_control_seconds":0}
    runtime=SimpleNamespace(owner=Ownership(),limiter=SimpleNamespace(last={}),
                            daylight=SimpleNamespace(profile_for=lambda _:("room",profile)))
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
