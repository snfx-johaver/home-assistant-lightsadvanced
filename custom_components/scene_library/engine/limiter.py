"""One queue for every light command, coalescing and rechecking ownership."""

import asyncio
from collections import OrderedDict
import time


class CommandLimiter:
    def __init__(self, send, ownership, rate=10, *, clock=time.monotonic, sleep=asyncio.sleep,
                 can_send=lambda light: True):
        if not 1 <= rate <= 50:
            raise ValueError("Command rate must be between 1 and 50")
        self.send = send
        self.ownership = ownership
        self.interval = 1/rate
        self.clock, self.sleep = clock, sleep
        self.can_send = can_send
        self.pending = OrderedDict()
        self.last = {}
        self.worker = None
        self.last_sent = -float("inf")
        self.closed = False

    async def submit(self, light, token, service, data):
        if self.closed:
            raise RuntimeError("Command limiter is closed")
        if not self.ownership.permits(light, token) or not self.can_send(light):
            return False
        future = asyncio.get_running_loop().create_future()
        old = self.pending.get(light)
        if old and not old[-1].done():
            old[-1].set_result(False)
        self.pending[light] = (token, service, dict(data), future)
        if self.worker is None or self.worker.done():
            self.worker = asyncio.create_task(self._run())
        return await future

    async def _run(self):
        try:
            while self.pending:
                await self.sleep(max(0, self.last_sent+self.interval-self.clock()))
                light, (token, service, data, future) = self.pending.popitem(last=False)
                if not self.ownership.permits(light, token) or not self.can_send(light):
                    if not future.done():
                        future.set_result(False)
                    continue
                signature = (token, service, data)
                if self.last.get(light) == signature:
                    if not future.done():
                        future.set_result(True)
                    continue
                try:
                    self.last_sent = self.clock()
                    await self.send(light, token, service, data)
                    self.last[light] = signature
                    if not future.done():
                        future.set_result(True)
                except asyncio.CancelledError:
                    if not future.done():
                        future.set_result(False)
                    raise
                except Exception as err:
                    # Propagate the original service error to the waiting caller.
                    if not future.done():
                        future.set_exception(err)
        finally:
            for *_, future in self.pending.values():
                if not future.done():
                    future.set_result(False)
            self.pending.clear()

    async def close(self):
        self.closed = True
        if self.worker and not self.worker.done():
            self.worker.cancel()
            try:
                await self.worker
            except asyncio.CancelledError:
                pass
