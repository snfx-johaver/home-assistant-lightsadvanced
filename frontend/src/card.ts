import { LitElement, html } from "lit";
import { theme } from "./theme";

export class SceneLibraryCard extends LitElement {
  static styles = theme;
  setConfig(config: Record<string, unknown>) { this.requestUpdate(); }
  getCardSize() { return 8; }
  getGridOptions() { return { columns:12, rows:8, min_columns:6, min_rows:4 }; }
  static getStubConfig() { return { type:"custom:scene-library-card" }; }
  render() { return html`<ha-card><h2>Scene Library</h2></ha-card>`; }
}
customElements.define("scene-library-card", SceneLibraryCard);
const registry = window as Window & { customCards?: Record<string, unknown>[] };
(registry.customCards ??= []).push({ type:"scene-library-card", name:"Scene Library", preview:true, description:"Local scene gallery" });
