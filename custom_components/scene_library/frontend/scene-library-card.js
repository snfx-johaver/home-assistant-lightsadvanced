import { i as l, t as u, a as f, r as h, v as g, b as d } from "./chunks/room-H5t-c3LQ.js";
const r = class r extends l {
  constructor() {
    super(...arguments), this.config = {};
  }
  setConfig(e) {
    const t = h({ view: this.constructor.defaultView, ...e }), s = g(t);
    if (s.length) throw new Error(`Scene Library: ${s.join(", ")}`);
    this.config = t, this.toggleAttribute("fill-container", t.fill_container === !0);
  }
  getCardSize() {
    return this.getGridOptions().rows;
  }
  getGridOptions() {
    const e = String(this.config.view ?? this.constructor.defaultView), [t, s, n, a] = e === "room" ? [6, 4, 3, 2] : e === "scene" ? [3, 2, 2, 1] : e === "daylight" ? [6, 5, 3, 3] : e === "effects" ? [6, 3, 3, 2] : e === "chips" ? [12, 1, 2, 1] : [12, 8, 6, 4];
    return { columns: t, rows: s, min_columns: n, min_rows: a };
  }
  static async getConfigElement() {
    return await import("./chunks/card-editor-BGYuKRJl.js"), document.createElement("scene-library-card-editor");
  }
  static getStubConfig() {
    return { type: "custom:scene-library-card" };
  }
  render() {
    return d`<ha-card><scene-library-room-view .hass=${this.hass} .config=${this.config}></scene-library-room-view></ha-card>`;
  }
};
r.properties = { hass: { attribute: !1 }, config: { state: !0 } }, r.defaultView = "full", r.styles = [u, f`:host([fill-container]), :host([fill-container]) ha-card { height:100% }`];
let o = r;
customElements.define("scene-library-card", o);
const c = window;
(c.customCards ?? (c.customCards = [])).push({ type: "scene-library-card", name: "Scene Library", preview: !0, description: "Local scene gallery" });
for (const [i, e] of [["room", "room"], ["scene", "scene"], ["daylight", "daylight"], ["effect", "effects"], ["chips", "chips"], ["gallery", "gallery"]]) {
  const s = class s extends o {
    static getStubConfig() {
      return { type: `custom:scene-library-${i}-card`, view: e };
    }
  };
  s.defaultView = e;
  let t = s;
  customElements.define(`scene-library-${i}-card`, t), c.customCards.push({ type: `scene-library-${i}-card`, name: `Scene Library ${i}`, preview: !0, description: `${i} controls` });
}
export {
  o as SceneLibraryCard
};
