"""Isolated, reversible light.turn_on handler boundary.

If HA's handler shape changes, setup logs an explicit compatibility warning and
the state-change path still adapts after turn-on. No private global monkeypatch.
"""

import inspect
import logging

_LOGGER = logging.getLogger(__name__)
BARE_FIELDS = {"entity_id","transition"}


class TurnOnInterceptor:
    def __init__(self,runtime):
        self.runtime = runtime
        self.original = None
        self.handler = None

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

        async def handler(call):
            context = call.context
            if context.id in self.runtime.manual.contexts or context.parent_id in self.runtime.manual.contexts:
                result = target(call)
                return await result if inspect.isawaitable(result) else result
            data = dict(call.data)
            ids = data.get("entity_id",[])
            ids = [ids] if isinstance(ids,str) else ids
            if not ids or any(not light.startswith("light.") for light in ids):
                result = target(call)
                return await result if inspect.isawaitable(result) else result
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
                    or self.runtime.daylight.scene_held(light,profile)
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
                for light in remaining:
                    self.runtime.manual.record_turn_on(light,context,data)
                from homeassistant.core import ServiceCall
                modified = ServiceCall(hass,call.domain,call.service,
                                       {**data,"entity_id":remaining},context,call.return_response)
                result = target(modified)
                return await result if inspect.isawaitable(result) else result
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
