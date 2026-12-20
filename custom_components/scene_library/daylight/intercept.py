"""Isolated, reversible light.turn_on handler boundary.

If HA's handler shape changes, setup logs an explicit compatibility warning and
the state-change path still adapts after turn-on. No private global monkeypatch.
"""

import inspect
import logging

from homeassistant.core import ServiceCall, callback

from ..targets import GROUP_MEMBER_TYPES

_LOGGER = logging.getLogger(__name__)
BARE_FIELDS = {"entity_id","transition"}
INDIRECT_TARGETS = {"area_id","device_id","floor_id","label_id"}


def referenced_lights(hass,call):
    """Resolve selectors for correlation without changing the original service call."""
    try:
        from homeassistant.helpers.target import TargetSelection, async_extract_referenced_entity_ids
    except ImportError:
        from homeassistant.helpers.service import async_extract_referenced_entity_ids
        selected = async_extract_referenced_entity_ids(hass,call,expand_group=True)
    else:
        selected = async_extract_referenced_entity_ids(hass,TargetSelection(call.data),expand_group=True)
    return {
        entity for entity in selected.referenced | selected.indirectly_referenced
        if entity.startswith("light.")
    }


def correlation_lights(hass,lights):
    """Include light-group members without changing the service target."""
    seen = set()
    pending = list(lights)
    while pending:
        light = pending.pop()
        if light in seen:
            continue
        seen.add(light)
        state = hass.states.get(light)
        members = state.attributes.get("entity_id",[]) if state else []
        if isinstance(members,GROUP_MEMBER_TYPES):
            pending.extend(member for member in members if isinstance(member,str) and member.startswith("light."))
    return seen


class TurnOnInterceptor:
    def __init__(self,runtime):
        self.runtime = runtime
        self.original = None
        self.handler = None

    @callback
    def service_called(self,event):
        data = event.data
        if data["domain"]!="light" or data["service"] not in ("turn_on","toggle"):
            return
        hass = self.runtime.hass
        service = data["service"]
        if service=="turn_on" and self.handler is not None:
            current = hass.services.async_services().get("light",{}).get(service)
            if getattr(getattr(current,"job",None),"target",None) is self.handler:
                return
        context = event.context
        manual = self.runtime.manual
        if context.id in manual.contexts or context.parent_id in manual.contexts:
            return
        params = data["service_data"]
        if params.get("entity_id") in ("all",["all"]):
            lights = {state.entity_id for state in hass.states.async_all("light")}
        elif set(params).isdisjoint(INDIRECT_TARGETS) and params.get("entity_id"):
            ids = params["entity_id"]
            lights = [ids] if isinstance(ids,str) else ids
            lights = [light for light in lights if light.startswith("light.")]
        else:
            lights = referenced_lights(hass,ServiceCall(hass,"light",service,params,context))
        for light in correlation_lights(hass,lights):
            if service!="toggle" or hass.states.is_state(light,"off"):
                manual.record_turn_on(light,context,params)

    def install(self):
        hass = self.runtime.hass
        original = hass.services.async_services().get("light",{}).get("turn_on")
        if original is None:
            _LOGGER.warning("Daylight interception unavailable: light.turn_on is not registered")
            return
        target = getattr(getattr(original,"job",None),"target",None)
        if not callable(target):
            _LOGGER.warning("Daylight interception unavailable: HA light handler API changed")
            return
        self.original = original

        async def forward(call,lights):
            context = call.context
            lights = correlation_lights(hass,lights)
            for light in lights:
                self.runtime.manual.record_turn_on(light,context,call.data)
            succeeded = False
            try:
                result = target(call)
                result = await result if inspect.isawaitable(result) else result
                succeeded = True
                return result
            finally:
                if not succeeded:
                    for light in lights:
                        self.runtime.manual.forget_turn_on(light,context)

        async def handler(call):
            context = call.context
            if context.id in self.runtime.manual.contexts or context.parent_id in self.runtime.manual.contexts:
                result = target(call)
                return await result if inspect.isawaitable(result) else result
            data = dict(call.data)
            ids = data.get("entity_id",[])
            ids = [ids] if isinstance(ids,str) else ids
            if INDIRECT_TARGETS.intersection(data) or not ids or any(not light.startswith("light.") for light in ids):
                if ids==["all"]:
                    lights = {state.entity_id for state in hass.states.async_all("light")}
                else:
                    lights = referenced_lights(hass,call)
                return await forward(call,lights)
            if any((state:=hass.states.get(light)) and state.attributes.get("entity_id") for light in ids):
                return await forward(call,ids)
            remaining = []
            for light in ids:
                key,profile = self.runtime.daylight.profile_for(light)
                owner = self.runtime.owner.owners.get(light)
                bare = set(data).issubset(BARE_FIELDS)
                if (
                    not profile or not profile["intercept"]
                    or hass.states.is_state(light,"on")
                    or profile["manual_control_on_external_turn_on"]
                    or not bare
                    or (len(ids)>1 and not profile["multi_light_intercept"])
                    or self.runtime.daylight.managed_elsewhere(light)
                    or self.runtime.daylight.scene_held(light,key,profile)
                    or (owner and owner.kind not in ("daylight",))
                ):
                    remaining.append(light)
                    continue
                if context.user_id:
                    from homeassistant.auth.permissions.const import POLICY_CONTROL
                    from homeassistant.exceptions import Unauthorized
                    user = await hass.auth.async_get_user(context.user_id)
                    if not user or not user.permissions.check_entity(light,POLICY_CONTROL):
                        raise Unauthorized(context=context,entity_id=light)
                token = self.runtime.daylight.tokens.get(key)
                if token is None:
                    token = self.runtime.daylight.tokens[key] = self.runtime.owner.claim([],"daylight")
                self.runtime.owner.claim([light],"daylight",token=token)
                origin = (token,context)
                self.runtime.command_contexts[light] = origin
                try:
                    applied = await self.runtime.daylight.apply(key,lights=[light],turn_on_lights=True,
                                                                transition=data.get("transition",profile["initial_transition"]))
                finally:
                    if self.runtime.command_contexts.get(light) is origin:
                        self.runtime.command_contexts.pop(light)
                if light not in applied:
                    remaining.append(light)
            if remaining:
                modified = ServiceCall(hass,call.domain,call.service,
                                       {**data,"entity_id":remaining},context,call.return_response)
                return await forward(modified,remaining)
            return None

        self.handler = handler
        hass.services.async_register("light","turn_on",handler,schema=original.schema,
                                     supports_response=original.supports_response)

    def uninstall(self):
        hass = self.runtime.hass
        current = hass.services.async_services().get("light",{}).get("turn_on")
        if self.original and getattr(getattr(current,"job",None),"target",None) is self.handler:
            hass.services.async_register("light","turn_on",self.original.job.target,
                                         schema=self.original.schema,
                                         supports_response=self.original.supports_response)
