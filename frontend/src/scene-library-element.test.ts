// @vitest-environment jsdom

import { html } from "lit";
import { expect, it } from "vitest";
import { SceneLibraryElement } from "./scene-library-element";

class TooltipFixture extends SceneLibraryElement {
  static properties = {language: {type: String}};
  language = "en";

  render() {
    const nl = this.language === "nl";
    return html`
      <button id="icon" aria-label=${nl ? "Afspelen" : "Play"}><ha-icon>play glyph</ha-icon></button>
      <button id="text" disabled><span aria-hidden="true">+</span>${nl ? "Toevoegen" : "Add"}</button>
      <button id="explicit" title="Copy effect action" aria-label="Copy"></button>
      <div id="role" role="button">Living room</div>
      <details><summary aria-label=${nl ? "Instellingen" : "Settings"}><ha-icon></ha-icon></summary></details>`;
  }
}
customElements.define("scene-library-tooltip-fixture", TooltipFixture);

it("adds mouseover descriptions from rendered labels without replacing explicit titles", async () => {
  const fixture = new TooltipFixture();
  document.body.append(fixture);
  try {
    const title = (selector: string) => fixture.shadowRoot!.querySelector<HTMLElement>(selector)?.title;
    await fixture.updateComplete;
    expect([title("#icon"), title("#text"), title("#explicit"), title("#role"), title("summary")])
      .toEqual(["Play", "Add", "Copy effect action", "Living room", "Settings"]);

    fixture.language = "nl";
    await fixture.updateComplete;
    expect([title("#icon"), title("#text"), title("#explicit"), title("summary")])
      .toEqual(["Afspelen", "Toevoegen", "Copy effect action", "Instellingen"]);
  } finally {
    fixture.remove();
  }
});
