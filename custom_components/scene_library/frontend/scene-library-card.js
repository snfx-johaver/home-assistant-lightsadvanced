var l = (t) => {
  throw TypeError(t);
};
var b = (t, r, e) => r.has(t) || l("Cannot " + e);
var u = (t, r, e) => r.has(t) ? l("Cannot add the same private member more than once") : r instanceof WeakSet ? r.add(t) : r.set(t, e);
var c = (t, r, e) => (b(t, r, "access private method"), e);
import { i as m, t as p, a as v, r as w, v as y, g as x, b as k, d as g, C as $ } from "./chunks/room-BxH-OaQd.js";
var i, d;
const a = class a extends m {
  constructor() {
    super(...arguments);
    u(this, i);
    this.config = {};
  }
  setConfig(e) {
    const s = w({ view: this.constructor.defaultView, ...e }), h = y(s);
    if (h.length) throw new Error(`Scene Library: ${h.join(", ")}`);
    this.config = s, this.toggleAttribute("fill-container", s.fill_container === !0), this.toggleAttribute("ha-theme-tokens", x(s, "appearance.theme_tokens") === "ha");
  }
  getCardSize() {
    return c(this, i, d).call(this)[1];
  }
  getGridOptions() {
    const [e, , s] = c(this, i, d).call(this);
    return { columns: e, rows: "auto", min_columns: s };
  }
  static async getConfigElement() {
    return await import("./chunks/card-editor-FjekxJqn.js"), document.createElement("scene-library-card-editor");
  }
  static getStubConfig() {
    return { type: "custom:scene-library-card" };
  }
  render() {
    return k`<ha-card><scene-library-room-view dashboard-card .hass=${this.hass} .config=${this.config}></scene-library-room-view></ha-card>`;
  }
};
i = new WeakSet(), d = function() {
  const e = String(this.config.view ?? this.constructor.defaultView);
  return e === "room" ? [6, 4, 3] : e === "scene" ? [3, 2, 2] : e === "daylight" ? [6, 5, 3] : e === "effects" ? [6, 3, 3] : e === "chips" ? [12, 1, 2] : [12, 8, 6];
}, a.properties = { hass: { attribute: !1 }, config: { state: !0 } }, a.defaultView = "full", a.styles = [p, v`
    :host { min-width:0 }
    ha-card {
      display:block;
      border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--sl-divider));
      border-radius:var(--mush-card-primary-border-radius,var(--ha-card-border-radius,14px));
      background:var(--ha-card-background,var(--card-background-color));
      box-shadow:none;
    }
    :host([ha-theme-tokens]) ha-card { border-radius:var(--ha-card-border-radius,14px) }
    :host([fill-container]), :host([fill-container]) ha-card { height:100% }
  `];
let o = a;
g("scene-library-card", o);
const n = window, f = n.customCards ?? (n.customCards = []);
f.some((t) => t.type === "scene-library-card") || f.push({
  type: "scene-library-card",
  name: "Light Scene Library",
  preview: !0,
  description: "Room lights, scenes, effects and Daylight in one card."
});
for (const [t, r] of Object.entries($)) {
  const s = class s extends o {
    static getStubConfig() {
      return { type: `custom:scene-library-${t}-card`, view: r };
    }
  };
  s.defaultView = r;
  let e = s;
  g(`scene-library-${t}-card`, e);
}
export {
  o as SceneLibraryCard
};
