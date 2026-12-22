"""Single authority for per-light ownership and generation tokens."""

from collections import deque
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import datetime, timezone
from uuid import uuid4

KINDS = {"daylight", "scene", "routine", "manual"}


@dataclass(frozen=True)
class Owner:
    kind: str
    token: str
    scope: Callable[[str], bool] | None = field(default=None, repr=False, compare=False)


class Ownership:
    def __init__(self, changed=lambda:None):
        self.owners = {}
        self.log = deque(maxlen=200)
        self.changed = changed

    def claim(self, lights, kind, *, token=None, only_from=None, scope=None):
        if kind not in KINDS:
            raise ValueError("Invalid ownership kind")
        token = token or uuid4().hex
        for light in lights:
            old = self.owners.get(light)
            if only_from is not None and (old.kind if old else "none") not in only_from:
                continue
            owner = Owner(kind, token, scope)
            self.owners[light] = owner
            self.log.append({"light":light, "from":old.kind if old else "none", "to":kind,
                             "at":datetime.now(timezone.utc).isoformat()})
        self.changed()
        return token

    def owns(self, light, token):
        return (owner := self.owners.get(light)) is not None and owner.token == token

    def permits(self, light, token):
        owner = self.owners.get(light)
        return owner is not None and owner.token == token and (owner.scope is None or owner.scope(light))

    def release(self, lights, token=None):
        for light in lights:
            if token is None or self.owns(light, token):
                old = self.owners.pop(light, None)
                if old:
                    self.log.append({"light":light,"from":old.kind,"to":"none",
                                     "at":datetime.now(timezone.utc).isoformat()})
        self.changed()

    def snapshot(self):
        return {light:{"kind":owner.kind,"token":owner.token} for light, owner in self.owners.items()}
