import { LitElement, html } from "lit";
import { theme } from "./theme";
import type { Hass } from "./types";
import "./room";

export class SceneLibraryCard extends LitElement {
  static properties = { hass:{attribute:false} };
  static styles = theme;
  hass?:Hass;
  setConfig(config: Record<string, unknown>) { this.requestUpdate(); }
  getCardSize() { return 8; }
  getGridOptions() { return { columns:12, rows:8, min_columns:6, min_rows:4 }; }
  static getStubConfig() { return { type:"custom:scene-library-card" }; }
  render() { return html`<ha-card><scene-library-room-view .hass=${this.hass}></scene-library-room-view></ha-card>`; }
}
customElements.define("scene-library-card", SceneLibraryCard);
const registry = window as Window & { customCards?: Record<string, unknown>[] };
(registry.customCards ??= []).push({ type:"scene-library-card", name:"Scene Library", preview:true, description:"Local scene gallery" });
