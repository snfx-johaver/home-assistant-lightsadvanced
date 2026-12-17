"""The only external/manual light-change detector in the integration."""

import time

TRACKED = {"brightness","color_temp_kelvin","rgb_color","hs_color","xy_color","effect"}


class ManualDetector:
    def __init__(self,runtime):
        self.runtime = runtime
        self.contexts = {}

    def sent(self,context,transition=0):
        self.contexts[context.id] = time.monotonic()+max(10,transition+5)

    async def changed(self,event):
        light = event.data.get("entity_id","")
        if not light.startswith("light."):
            return
        old,new = event.data.get("old_state"),event.data.get("new_state")
        if new is None:
            self.runtime.owner.release([light])
            return
        now = time.monotonic()
        self.contexts = {key:expiry for key,expiry in self.contexts.items() if expiry>now}
        internal = new.context.id in self.contexts or new.context.parent_id in self.contexts
        if internal:
            return
        self.runtime.limiter.last.pop(light,None)
        if new.state=="off":
            self.runtime.owner.release([light])
        elif old and old.state=="off" and new.state=="on":
            if hasattr(self.runtime,"daylight"):
                await self.runtime.daylight.turned_on(light)
        elif old and new.state=="on" and (
            old.state!=new.state or any(old.attributes.get(key)!=new.attributes.get(key) for key in TRACKED)
        ):
            if light in self.runtime.owner.owners:
                self.runtime.owner.claim([light],"manual")
