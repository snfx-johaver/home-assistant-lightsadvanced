import { i as s, t as n, b as c } from "./chunks/theme-C9kPpU6K.js";
const r = class r extends s {
  setConfig(i) {
    this.requestUpdate();
  }
  getCardSize() {
    return 8;
  }
  getGridOptions() {
    return { columns: 12, rows: 8, min_columns: 6, min_rows: 4 };
  }
  static getStubConfig() {
    return { type: "custom:scene-library-card" };
  }
  render() {
    return c`<ha-card><h2>Scene Library</h2></ha-card>`;
  }
};
r.styles = n;
let t = r;
customElements.define("scene-library-card", t);
const e = window;
(e.customCards ?? (e.customCards = [])).push({ type: "scene-library-card", name: "Scene Library", preview: !0, description: "Local scene gallery" });
export {
  t as SceneLibraryCard
};
