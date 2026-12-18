import { LitElement, html } from "lit";
import { theme } from "./theme";
import type { Hass } from "./types";
import "./room";

export class SceneLibraryPanel extends LitElement {
  static properties = { hass:{attribute:false} };
  static styles = theme;
  hass?:Hass;
  render() { return html`<scene-library-room-view .hass=${this.hass}></scene-library-room-view>`; }
}
customElements.define("scene-library-panel", SceneLibraryPanel);
