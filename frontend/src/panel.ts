import { LitElement, html } from "lit";
import { theme } from "./theme";

export class SceneLibraryPanel extends LitElement {
  static styles = theme;
  render() { return html`<h2>Scene Library</h2>`; }
}
customElements.define("scene-library-panel", SceneLibraryPanel);
