from types import SimpleNamespace
from unittest.mock import AsyncMock

from custom_components.scene_library.daylight.intercept import TurnOnInterceptor
from custom_components.scene_library.engine.owner import Ownership


async def test_interception_is_reversible_and_internal_commands_are_not_intercepted():
    original = AsyncMock()
    services = {"light":{"turn_on":SimpleNamespace(job=SimpleNamespace(target=original),
                                                  schema=None,supports_response=None)}}
    def register(domain,name,handler,**kwargs):
        services[domain][name] = SimpleNamespace(job=SimpleNamespace(target=handler),**kwargs)
    runtime = SimpleNamespace(
        hass=SimpleNamespace(services=SimpleNamespace(async_services=lambda:services,async_register=register)),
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
