import { describe, it, expect, vi } from "vitest";
import { client } from "./ws-client";
import type { Hass } from "./types";

describe("shared connection", () => {
  it("uses one websocket subscription for twenty cards", async () => {
    const unsubscribe = vi.fn();
    const subscribeMessage = vi.fn().mockResolvedValue(unsubscribe);
    const hass = { connection:{ subscribeMessage } } as unknown as Hass;
    const removers = await Promise.all(Array.from({length:20},()=>client(hass).subscribe(vi.fn())));
    expect(subscribeMessage).toHaveBeenCalledTimes(1);
    removers.forEach(remove=>remove());
  });
});
