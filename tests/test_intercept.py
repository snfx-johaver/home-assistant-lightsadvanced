from types import SimpleNamespace
from unittest.mock import AsyncMock

from custom_components.scene_library.daylight.curves import defaults
from custom_components.scene_library.daylight.intercept import TurnOnInterceptor
from custom_components.scene_library.engine.owner import Ownership


async def test_interception_is_reversible_and_internal_commands_are_not_intercepted():
    original = AsyncMock()
    services = {"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                  schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name] = SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    runtime = SimpleNamespace(
        hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                             states=SimpleNamespace(is_state=lambda *_:False)),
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


async def test_adapt_only_on_bare_turn_on_controls_non_bare_calls():
    async def invoke(adapt_only_on_bare_turn_on):
        original=AsyncMock()
        services={"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                     schema=None,supports_response=None)}}
        def register(domain,name,handler,**kwargs):
            services[domain][name]=SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
        profile=defaults()|{"adapt_only_on_bare_turn_on":adapt_only_on_bare_turn_on}
        daylight=SimpleNamespace(
            profile_for=lambda _:("room",profile),managed_elsewhere=lambda _:False,
            tokens={},apply=AsyncMock(return_value=["light.a"]),
        )
        runtime=SimpleNamespace(
            hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register),
                                 states=SimpleNamespace(is_state=lambda *_:False)),
            manual=SimpleNamespace(contexts={}),owner=Ownership(),daylight=daylight,command_contexts={},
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
    original.assert_not_awaited()
    apply.assert_awaited_once()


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
                             states=SimpleNamespace(is_state=lambda *_:False)),
        manual=SimpleNamespace(contexts={}),owner=Ownership(),daylight=daylight,command_contexts={},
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
                             states=SimpleNamespace(is_state=lambda light,state:True)),
        manual=SimpleNamespace(contexts={}),owner=Ownership(),daylight=daylight,
    )
    interceptor=TurnOnInterceptor(runtime)
    interceptor.install()
    call=SimpleNamespace(context=SimpleNamespace(id="external",parent_id=None,user_id=None),
                         data={"entity_id":["light.a"],"brightness_pct":45},
                         domain="light",service="turn_on",return_response=None)
    await services["light"]["turn_on"].job.target(call)
    assert original.await_args.args[0].data==call.data
    daylight.apply.assert_not_awaited()
