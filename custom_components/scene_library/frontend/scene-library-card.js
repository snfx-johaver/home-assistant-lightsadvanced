import { i as l, t as u, r as f, v as h, b as m } from "./chunks/room-DaoCsMGs.js";
const i = class i extends l {
  constructor() {
    super(...arguments), this.config = {};
  }
  setConfig(e) {
    const t = f({ view: this.constructor.defaultView, ...e }), s = h(t);
    if (s.length) throw new Error(`Scene Library: ${s.join(", ")}`);
    this.config = t;
  }
  getCardSize() {
    return this.getGridOptions().rows;
  }
  getGridOptions() {
    const e = String(this.config.view ?? this.constructor.defaultView), [t, s, n, a] = e === "room" ? [6, 4, 3, 2] : e === "scene" ? [3, 2, 2, 1] : e === "daylight" ? [6, 5, 3, 3] : e === "effects" ? [6, 3, 3, 2] : e === "chips" ? [12, 1, 2, 1] : [12, 8, 6, 4];
    return { columns: t, rows: s, min_columns: n, min_rows: a };
  }
  static async getConfigElement() {
    return await import("./chunks/card-editor-dxmmCTQk.js"), document.createElement("scene-library-card-editor");
  }
  static getStubConfig() {
    return { type: "custom:scene-library-card" };
  }
  render() {
    return m`<ha-card><scene-library-room-view .hass=${this.hass} .config=${this.config}></scene-library-room-view></ha-card>`;
  }
};
i.properties = { hass: { attribute: !1 }, config: { state: !0 } }, i.defaultView = "full", i.styles = u;
let o = i;
customElements.define("scene-library-card", o);
const c = window;
(c.customCards ?? (c.customCards = [])).push({ type: "scene-library-card", name: "Scene Library", preview: !0, description: "Local scene gallery" });
for (const [r, e] of [["room", "room"], ["scene", "scene"], ["daylight", "daylight"], ["effect", "effects"], ["chips", "chips"], ["gallery", "gallery"]]) {
  const s = class s extends o {
    static getStubConfig() {
      return { type: `custom:scene-library-${r}-card`, view: e };
    }
  };
  s.defaultView = e;
  let t = s;
  customElements.define(`scene-library-${r}-card`, t), c.customCards.push({ type: `scene-library-${r}-card`, name: `Scene Library ${r}`, preview: !0, description: `${r} controls` });
}
export {
  o as SceneLibraryCard
};
