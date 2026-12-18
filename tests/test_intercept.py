from types import SimpleNamespace
from unittest.mock import AsyncMock,Mock

import pytest

from custom_components.scene_library.daylight.curves import defaults
from custom_components.scene_library.daylight.intercept import TurnOnInterceptor
from custom_components.scene_library.engine.owner import Ownership


@pytest.mark.parametrize("service",["turn_on","toggle"])
def test_service_call_records_fallback_turn_on_without_rewriting(service):
    states={"light.a":SimpleNamespace(attributes={},state="off"),
            "light.b":SimpleNamespace(attributes={},state="on")}
    runtime=SimpleNamespace(
        hass=SimpleNamespace(states=SimpleNamespace(get=states.get,
                             is_state=lambda light,state:states[light].state==state)),
        manual=SimpleNamespace(contexts={},record_turn_on=Mock()),
    )
    context=SimpleNamespace(id="service",parent_id=None)
    params={"entity_id":["light.a","light.b"],"brightness_pct":45}
    TurnOnInterceptor(runtime).service_called(SimpleNamespace(
        context=context,data={"domain":"light","service":service,"service_data":params},
    ))
    runtime.manual.record_turn_on.assert_any_call("light.a",context,params)
    assert runtime.manual.record_turn_on.call_count==(1 if service=="toggle" else 2)


async def test_interception_is_reversible_and_internal_commands_are_not_intercepted():
    original = AsyncMock()
    services = {"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                  schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name] = SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    runtime = SimpleNamespace(
        hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                             states=SimpleNamespace(is_state=lambda *_:False,get=lambda _:None)),
        manual=SimpleNamespace(contexts={"internal":1}),owner=Ownership(),
    )
    intercept = TurnOnInterceptor(runtime)
    intercept.install()
    handler = services["light"]["turn_on"].job.target
    call = SimpleNamespace(context=SimpleNamespace(id="internal",parent_id=None))
    await handler(call)
    original.assert_awaited_once_with(call)
    intercept.uninstall()
    assert services["light"]["turn_on"].job.target is original


async def test_non_bare_turn_on_is_forwarded_with_either_bare_only_setting():
    async def invoke(adapt_only_on_bare_turn_on):
        original=AsyncMock()
        services={"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                     schema=None,supports_response=None)}}
        def register(domain,name,handler,**kwargs):
            services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
        profile=defaults()|{"adapt_only_on_bare_turn_on":adapt_only_on_bare_turn_on}
        daylight=SimpleNamespace(
            profile_for=lambda _:("room",profile),managed_elsewhere=lambda _:False,
            scene_held=lambda *_:False,
            tokens={},apply=AsyncMock(return_value=["light.a"]),
        )
        runtime=SimpleNamespace(
            hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                                 states=SimpleNamespace(is_state=lambda *_:False,get=lambda _:None)),
            manual=SimpleNamespace(contexts={},record_turn_on=Mock()),owner=Ownership(),daylight=daylight,command_contexts={},
        )
        interceptor=TurnOnInterceptor(runtime)
        interceptor.install()
        call=SimpleNamespace(
            context=SimpleNamespace(id="external",parent_id=None,user_id=None),
            data={"entity_id":["light.a"],"brightness_pct":45},domain="light",service="turn_on",
            return_response=None,
        )
        await services["light"]["turn_on"].job.target(call)
        return original,daylight.apply

    original,apply=await invoke(True)
    original.assert_awaited_once()
    apply.assert_not_awaited()
    original,apply=await invoke(False)
    original.assert_awaited_once()
    apply.assert_not_awaited()


async def test_bare_turn_on_is_adapted_by_interceptor():
    original=AsyncMock()
    services={"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                 schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    daylight=SimpleNamespace(profile_for=lambda _:("room",defaults()),managed_elsewhere=lambda _:False,
                             scene_held=lambda *_:False,
                             tokens={},apply=AsyncMock(return_value=["light.a"]))
    runtime=SimpleNamespace(
        hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                             states=SimpleNamespace(is_state=lambda *_:False,get=lambda _:None)),
        manual=SimpleNamespace(contexts={}),owner=Ownership(),daylight=daylight,command_contexts={},
    )
    TurnOnInterceptor(runtime).install()
    call=SimpleNamespace(context=SimpleNamespace(id="service",parent_id=None,user_id=None),
                         data={"entity_id":["light.a"]},domain="light",service="turn_on",return_response=None)
    await services["light"]["turn_on"].job.target(call)
    original.assert_not_awaited()
    daylight.apply.assert_awaited_once()
    assert runtime.command_contexts=={}


async def test_manual_control_on_external_turn_on_bypasses_interception():
    original=AsyncMock()
    services={"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                 schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    profile=defaults()|{"manual_control_on_external_turn_on":True}
    daylight=SimpleNamespace(
        profile_for=lambda _:("room",profile),managed_elsewhere=lambda _:False,
        tokens={},apply=AsyncMock(return_value=["light.a"]),
    )
    runtime=SimpleNamespace(
        hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                             states=SimpleNamespace(is_state=lambda *_:False,get=lambda _:None)),
        manual=SimpleNamespace(contexts={},record_turn_on=Mock()),owner=Ownership(),daylight=daylight,command_contexts={},
    )
    interceptor=TurnOnInterceptor(runtime)
    interceptor.install()
    call=SimpleNamespace(
        context=SimpleNamespace(id="external",parent_id=None,user_id=None),
        data={"entity_id":["light.a"]},domain="light",service="turn_on",return_response=None,
    )

    await services["light"]["turn_on"].job.target(call)

    original.assert_awaited_once()
    forwarded=original.await_args.args[0]
    assert forwarded.data==call.data
    assert forwarded.context is call.context
    daylight.apply.assert_not_awaited()


async def test_existing_light_turn_on_is_forwarded_for_manual_takeover():
    original=AsyncMock()
    services={"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                 schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    daylight=SimpleNamespace(profile_for=lambda _:("room",defaults()),
                             managed_elsewhere=lambda _:False,apply=AsyncMock())
    runtime=SimpleNamespace(
        hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                             states=SimpleNamespace(is_state=lambda light,state:True,get=lambda _:None)),
        manual=SimpleNamespace(contexts={},record_turn_on=Mock()),owner=Ownership(),daylight=daylight,
    )
    interceptor=TurnOnInterceptor(runtime)
    interceptor.install()
    call=SimpleNamespace(context=SimpleNamespace(id="external",parent_id=None,user_id=None),
                         data={"entity_id":["light.a"],"brightness_pct":45},
                         domain="light",service="turn_on",return_response=None)
    await services["light"]["turn_on"].job.target(call)
    assert original.await_args.args[0].data==call.data
    daylight.apply.assert_not_awaited()


@pytest.mark.parametrize("target",[{"entity_id":["light.a"]},{"area_id":["living"]}])
async def test_forwarded_turn_on_keeps_explicit_brightness_during_adaptation(monkeypatch,target):
    from custom_components.scene_library.daylight.manual import ManualDetector
    from custom_components.scene_library.daylight.manager import DaylightManager
    from homeassistant.helpers import target as target_helpers

    profile=defaults()|{"enabled":True,"target":{"entity_id":["light.a"]}}
    services={"light":{}}
    light=SimpleNamespace(state="on",attributes={"supported_color_modes":["rgb"]})
    runtime=SimpleNamespace(
        hass=SimpleNamespace(states=SimpleNamespace(is_state=lambda *_:False,get=lambda _:light),
                             services=SimpleNamespace(async_services=lambda:services)),
        owner=Ownership(),limiter=SimpleNamespace(last={},submit=AsyncMock(return_value=True)),
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
        targets=SimpleNamespace(resolve=lambda _:["light.a"]),command_contexts={},
    )
    runtime.manual=ManualDetector(runtime)
    runtime.daylight=DaylightManager(runtime)
    runtime.daylight.managed_elsewhere=lambda _:False
    runtime.daylight.attributes=lambda _:{"brightness_pct":90,"color_temp_kelvin":3500,
                                          "rgb_color":[255,180,120]}
    async def original(call):
        state=SimpleNamespace(state="on",context=call.context)
        await runtime.manual.changed(SimpleNamespace(data={
            "entity_id":"light.a","old_state":SimpleNamespace(state="off"),"new_state":state,
        }))
    services["light"]["turn_on"]=SimpleNamespace(job=SimpleNamespace(target=original),
                                                  schema=None,supports_response=None)
    def register(domain,name,handler,**kwargs):
        services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    runtime.hass.services.async_register=register
    monkeypatch.setattr(target_helpers,"async_extract_referenced_entity_ids",
                        lambda *_args,**_kwargs:SimpleNamespace(referenced=set(),
                                                                indirectly_referenced={"light.a"}))
    TurnOnInterceptor(runtime).install()
    context=SimpleNamespace(id="service",parent_id=None,user_id=None)
    call=SimpleNamespace(context=context,data=target|{"brightness_pct":45},
                         domain="light",service="turn_on",return_response=None)
    await services["light"]["turn_on"].job.target(call)
    _,_,service,adaptation=runtime.limiter.submit.await_args.args
    assert service=="turn_on"
    assert "brightness_pct" not in adaptation
    assert "rgb_color" in adaptation


@pytest.mark.parametrize("selector",[
    {"area_id":["living"]},{"device_id":["device-1"]},{"floor_id":["floor-1"]},
    {"label_id":["label-1"]},{"area_id":["living"],"entity_id":["light.extra"]},
])
async def test_indirect_targets_are_correlated_without_rewriting_call(monkeypatch,selector):
    from homeassistant.helpers import target as target_helpers
    from custom_components.scene_library.daylight.manual import ManualDetector

    original=AsyncMock()
    services={"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                 schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    selection_seen=[]
    def extract(hass,selection,expand_group):
        selection_seen.append(selection)
        assert expand_group is True
        return SimpleNamespace(referenced={"light.extra"},indirectly_referenced={"light.a","switch.a"})
    monkeypatch.setattr(target_helpers,"async_extract_referenced_entity_ids",extract)
    runtime=SimpleNamespace(hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,
                                                                          async_register=register),
                                                states=SimpleNamespace(get=lambda _:None)))
    runtime.manual=ManualDetector(runtime)
    TurnOnInterceptor(runtime).install()
    context=SimpleNamespace(id="service",parent_id=None,user_id=None)
    data=selector|{"brightness_pct":45}
    call=SimpleNamespace(context=context,data=data,domain="light",service="turn_on",return_response=None)
    await services["light"]["turn_on"].job.target(call)
    original.assert_awaited_once_with(call)
    assert selection_seen
    for key,value in selector.items():
        assert getattr(selection_seen[0],key.replace("_id","_ids"))==set(value)
    assert set(runtime.manual.turn_ons)=={("light.a","service"),("light.extra","service")}
    assert runtime.manual.turn_ons[("light.a","service")][1:]==({"brightness"},False)


async def test_all_target_correlates_each_light_and_failure_clears_records():
    from custom_components.scene_library.daylight.manual import ManualDetector

    original=AsyncMock(side_effect=RuntimeError("service failed"))
    services={"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                 schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    runtime=SimpleNamespace(
        hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                             states=SimpleNamespace(async_all=lambda _: [SimpleNamespace(entity_id="light.a")],
                                                    get=lambda _:None)),
    )
    runtime.manual=ManualDetector(runtime)
    TurnOnInterceptor(runtime).install()
    call=SimpleNamespace(context=SimpleNamespace(id="service",parent_id=None,user_id=None),
                         data={"entity_id":"all","brightness_pct":45},domain="light",
                         service="turn_on",return_response=None)
    with pytest.raises(RuntimeError,match="service failed"):
        await services["light"]["turn_on"].job.target(call)
    original.assert_awaited_once_with(call)
    assert runtime.manual.turn_ons=={}


async def test_all_target_records_each_light():
    from custom_components.scene_library.daylight.manual import ManualDetector

    original=AsyncMock()
    services={"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                 schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    runtime=SimpleNamespace(
        hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                             states=SimpleNamespace(get=lambda _:None,async_all=lambda _: [
                                 SimpleNamespace(entity_id="light.a"),SimpleNamespace(entity_id="light.b")
                             ])),
    )
    runtime.manual=ManualDetector(runtime)
    TurnOnInterceptor(runtime).install()
    call=SimpleNamespace(context=SimpleNamespace(id="service",parent_id=None,user_id=None),
                         data={"entity_id":"all","brightness_pct":45},domain="light",
                         service="turn_on",return_response=None)
    await services["light"]["turn_on"].job.target(call)
    assert set(runtime.manual.turn_ons)=={("light.a","service"),("light.b","service")}


async def test_area_target_uses_ha_registry_resolution(monkeypatch):
    from homeassistant.helpers import target as target_helpers
    from custom_components.scene_library.daylight.intercept import referenced_lights

    entity=SimpleNamespace(entity_id="light.a",entity_category=None,hidden_by=None)
    entries=SimpleNamespace(get_entries_for_area_id=lambda area:[entity],
                            get_entries_for_device_id=lambda device:[])
    devices=SimpleNamespace(devices=SimpleNamespace(get_devices_for_area_id=lambda area:[]))
    areas=SimpleNamespace(areas={"living":object()})
    monkeypatch.setattr(target_helpers.er,"async_get",lambda hass:SimpleNamespace(entities=entries))
    monkeypatch.setattr(target_helpers.dr,"async_get",lambda hass:devices)
    monkeypatch.setattr(target_helpers.ar,"async_get",lambda hass:areas)
    call=SimpleNamespace(data={"area_id":["living"],"brightness_pct":45})
    assert referenced_lights(SimpleNamespace(),call)=={"light.a"}


def test_target_resolution_supports_legacy_ha_helper(monkeypatch):
    import sys
    from homeassistant.helpers import service
    from custom_components.scene_library.daylight.intercept import referenced_lights

    calls=[]
    def extract(hass,call,expand_group):
        calls.append((hass,call,expand_group))
        return SimpleNamespace(referenced={"light.a"},indirectly_referenced={"switch.a"})
    monkeypatch.setitem(sys.modules,"homeassistant.helpers.target",None)
    monkeypatch.setattr(service,"async_extract_referenced_entity_ids",extract)
    hass=SimpleNamespace()
    call=SimpleNamespace(data={"device_id":["device-1"]})
    assert referenced_lights(hass,call)=={"light.a"}
    assert calls==[(hass,call,True)]


async def test_forwarded_light_group_records_members_without_changing_target():
    from custom_components.scene_library.daylight.manual import ManualDetector

    original=AsyncMock()
    services={"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                 schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    states={
        "light.group":SimpleNamespace(attributes={"entity_id":["light.a","light.nested","switch.x"]}),
        "light.nested":SimpleNamespace(attributes={"entity_id":["light.group","light.b"]}),
        "light.a":SimpleNamespace(attributes={}),"light.b":SimpleNamespace(attributes={}),
    }
    runtime=SimpleNamespace(
        hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                             states=SimpleNamespace(get=states.get,is_state=lambda *_:False)),
        owner=Ownership(),daylight=SimpleNamespace(profile_for=lambda _:(None,None)),
    )
    runtime.manual=ManualDetector(runtime)
    TurnOnInterceptor(runtime).install()
    call=SimpleNamespace(context=SimpleNamespace(id="service",parent_id=None,user_id=None),
                         data={"entity_id":["light.group"],"brightness_pct":45},
                         domain="light",service="turn_on",return_response=None)
    await services["light"]["turn_on"].job.target(call)
    assert original.await_args.args[0].data==call.data
    assert set(runtime.manual.turn_ons)=={
        ("light.group","service"),("light.nested","service"),
        ("light.a","service"),("light.b","service"),
    }


async def test_mixed_group_and_member_bare_turn_on_is_not_partially_intercepted():
    original=AsyncMock()
    services={"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                 schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    states={"light.group":SimpleNamespace(attributes={"entity_id":["light.a"]}),
            "light.a":SimpleNamespace(attributes={})}
    daylight=SimpleNamespace(profile_for=lambda _:("room",defaults()),apply=AsyncMock())
    from custom_components.scene_library.daylight.manual import ManualDetector
    runtime=SimpleNamespace(
        hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                             states=SimpleNamespace(get=states.get)),
        owner=Ownership(),daylight=daylight,
    )
    runtime.manual=ManualDetector(runtime)
    TurnOnInterceptor(runtime).install()
    call=SimpleNamespace(context=SimpleNamespace(id="service",parent_id=None,user_id=None),
                         data={"entity_id":["light.group","light.a"]},
                         domain="light",service="turn_on",return_response=None)
    await services["light"]["turn_on"].job.target(call)
    original.assert_awaited_once_with(call)
    daylight.apply.assert_not_awaited()


async def test_area_target_with_unsupported_light_action_preserves_manual_control(monkeypatch):
    from homeassistant.helpers import target as target_helpers
    from custom_components.scene_library.daylight.manual import ManualDetector
    from custom_components.scene_library.daylight.manager import DaylightManager

    profile=defaults()|{"enabled":True,"target":{"entity_id":["light.a"]}}
    services={"light":{}}
    runtime=SimpleNamespace(
        hass=SimpleNamespace(states=SimpleNamespace(get=lambda _:None),
                             services=SimpleNamespace(async_services=lambda:services)),
        owner=Ownership(),limiter=SimpleNamespace(last={}),
        store=SimpleNamespace(data={"daylightProfiles":{"room":profile}},notify=lambda:None),
        targets=SimpleNamespace(resolve=lambda _:["light.a"]),command_contexts={},
    )
    runtime.manual=ManualDetector(runtime)
    runtime.daylight=DaylightManager(runtime)
    runtime.daylight.managed_elsewhere=lambda _:False
    runtime.daylight.apply=AsyncMock()
    async def original(call):
        await runtime.manual.changed(SimpleNamespace(data={
            "entity_id":"light.a","old_state":SimpleNamespace(state="off"),
            "new_state":SimpleNamespace(state="on",context=call.context),
        }))
    services["light"]["turn_on"]=SimpleNamespace(job=SimpleNamespace(target=original),
                                                  schema=None,supports_response=None)
    def register(domain,name,handler,**kwargs):
        services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    runtime.hass.services.async_register=register
    monkeypatch.setattr(target_helpers,"async_extract_referenced_entity_ids",
                        lambda *_args,**_kwargs:SimpleNamespace(referenced=set(),
                                                                indirectly_referenced={"light.a"}))
    TurnOnInterceptor(runtime).install()
    call=SimpleNamespace(context=SimpleNamespace(id="service",parent_id=None,user_id=None),
                         data={"area_id":["living"],"flash":"short"},
                         domain="light",service="turn_on",return_response=None)
    await services["light"]["turn_on"].job.target(call)
    assert runtime.owner.owners["light.a"].kind=="manual"
    runtime.daylight.apply.assert_not_awaited()
