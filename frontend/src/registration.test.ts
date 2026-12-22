// @vitest-environment jsdom

import { expect, it, vi } from "vitest";

it("keeps the first registered components and avoids duplicate card picker entries across bundle loads", async () => {
  class OlderTemplateChip extends HTMLElement {}
  customElements.define("scene-library-template-chip", OlderTemplateChip);

  await import("./card");
  await import("./panel");
  await import("./card-editor");
  const firstRoom = customElements.get("scene-library-room-view");
  expect(firstRoom).toBeDefined();

  vi.resetModules();
  await import("./panel");
  await import("./card");
  await import("./card-editor");

  expect(customElements.get("scene-library-template-chip")).toBe(OlderTemplateChip);
  expect(customElements.get("scene-library-room-view")).toBe(firstRoom);
  const cards = (window as Window & {customCards?: {type: string}[]}).customCards ?? [];
  const types = cards.map(card => card.type);
  expect(types).toEqual(["scene-library-card"]);
  for(const suffix of ["room","scene","daylight","effect","chips","gallery"]){
    expect(customElements.get(`scene-library-${suffix}-card`)).toBeDefined();
  }
});
