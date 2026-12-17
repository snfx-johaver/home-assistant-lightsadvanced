import { i as r, t as i, b as n } from "./chunks/room-DHAtf9QI.js";
const e = class e extends r {
  setConfig(a) {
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
    return n`<ha-card><scene-library-room-view .hass=${this.hass}></scene-library-room-view></ha-card>`;
  }
};
e.properties = { hass: { attribute: !1 } }, e.styles = i;
let t = e;
customElements.define("scene-library-card", t);
const s = window;
(s.customCards ?? (s.customCards = [])).push({ type: "scene-library-card", name: "Scene Library", preview: !0, description: "Local scene gallery" });
export {
  t as SceneLibraryCard
};
