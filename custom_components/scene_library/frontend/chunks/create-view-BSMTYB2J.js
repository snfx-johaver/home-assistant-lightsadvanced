import { i as f, t as w, a as $, d as l, c as v, A as c, b as h } from "./room-CcyESlte.js";
import { c as y } from "./editor-i18n-Dcr6ORp7.js";
const x = ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"], p = class p extends f {
  constructor() {
    super(...arguments), this.name = "", this.editScene = "", this.lights = {}, this.palette = [], this.focusX = 0.5, this.focusY = 0.5, this.error = "", this.room = "";
  }
  updated(e) {
    this.target && this.room !== this.target.id && (this.room = this.target.id, this.lights = Object.fromEntries(this.target.lights.map((t) => [t, { colour: "#ffb880", brightness: 70 }]))), this.photo && (e.has("photo") || e.has("focusX") || e.has("focusY")) && this.crop(), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this.photo) == null || e.close();
  }
  async run(e) {
    try {
      await e(), this.error = "";
    } catch (t) {
      this.error = String(t);
    }
  }
  crop() {
    var m;
    const e = this.renderRoot.querySelector("canvas");
    if (!e || !this.photo) return;
    const t = e.getContext("2d", { willReadFrequently: !0 });
    if (!t) throw new Error(l((m = this.hass) == null ? void 0 : m.locale.language, "canvas_unavailable"));
    const s = Math.max(480 / this.photo.width, 300 / this.photo.height), i = 480 / s, a = 300 / s;
    t.drawImage(this.photo, (this.photo.width - i) * this.focusX, (this.photo.height - a) * this.focusY, i, a, 0, 0, 480, 300), this.cropped = e;
    const o = t.getImageData(0, 0, 480, 300).data, n = /* @__PURE__ */ new Map();
    for (let r = 0; r < o.length; r += 64) {
      const b = "#" + [o[r], o[r + 1], o[r + 2]].map((u) => Math.min(255, Math.round(u / 32) * 32)).map((u) => u.toString(16).padStart(2, "0")).join("");
      n.set(b, (n.get(b) ?? 0) + 1);
    }
    this.palette = [...n].sort((r, d) => d[1] - r[1]).slice(0, 5).map(([r]) => r), this.assignPalette();
  }
  assignPalette() {
    this.lights = Object.fromEntries(Object.keys(this.lights).map((e, t) => [e, {
      ...this.lights[e],
      colour: this.palette[t % this.palette.length]
    }]));
  }
  async choose(e) {
    var i, a;
    const t = (i = e.target.files) == null ? void 0 : i[0];
    if (!t) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(t.type) || t.size > 20 * 1024 * 1024) throw new Error("JPEG / PNG / WebP, max 20 MB");
    const s = await createImageBitmap(t);
    (a = this.photo) == null || a.close(), this.photo = s;
  }
  blob(e) {
    return new Promise((t, s) => e.toBlob((i) => {
      var a;
      return i ? t(i) : s(new Error(l((a = this.hass) == null ? void 0 : a.locale.language, "webp_unavailable")));
    }, "image/webp", 0.8));
  }
  async save() {
    var t;
    if (!this.editScene && !this.name.trim()) throw new Error(l(this.hass.locale.language, "name"));
    const e = {};
    if (this.cropped)
      for (const s of ["card", "thumb"]) {
        const i = document.createElement("canvas");
        i.width = s === "card" ? 480 : 256, i.height = s === "card" ? 300 : 256;
        const a = i.getContext("2d");
        if (!a) throw new Error(l((t = this.hass) == null ? void 0 : t.locale.language, "canvas_unavailable"));
        s === "thumb" ? a.drawImage(this.cropped, 90, 0, 300, 300, 0, 0, 256, 256) : a.drawImage(this.cropped, 0, 0);
        const o = await this.blob(i), n = await this.hass.fetchWithAuth(`/api/scene_library/upload/${s}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: o
        });
        if (!n.ok) throw new Error(await n.text());
        e[s] = (await n.json()).id;
      }
    if (this.editScene) {
      if (!e.thumb || !e.card) throw new Error(l(this.hass.locale.language, "photo"));
      await v(this.hass).call("scene/image", { scene: this.editScene, uploads: e });
    } else await v(this.hass).call("scene/save", { target: this.target.target, custom: {
      name: { en: this.name, nl: this.name },
      type: this.photo ? "photo" : "custom",
      lights: this.lights,
      uploads: e
    } });
    this.dispatchEvent(new CustomEvent("scene-saved", { bubbles: !0, composed: !0 }));
  }
  render() {
    if (!this.hass || !this.target) return c;
    const e = (t) => l(this.hass.locale.language, t);
    return h`
      ${this.error ? h`<div class="error" role="alert">${this.error}</div>` : c}
      ${this.editScene ? c : h`<label>${e("name")}<input maxlength="80" .value=${this.name} @input=${(t) => {
      this.name = t.target.value;
    }}></label>`}
      <label>${e("photo")}<input type="file" accept="image/jpeg,image/png,image/webp" @change=${(t) => void this.run(() => this.choose(t))}></label>
      ${this.photo ? h`<canvas width="480" height="300"></canvas><div class="row">
        <input aria-label=${e("crop_horizontal")} type="range" min="0" max="1" step=".01" .value=${String(this.focusX)} @input=${(t) => {
      this.focusX = Number(t.target.value);
    }}>
        <input aria-label=${e("crop_vertical")} type="range" min="0" max="1" step=".01" .value=${String(this.focusY)} @input=${(t) => {
      this.focusY = Number(t.target.value);
    }}>
      </div><div class="row">${this.editScene ? c : this.palette.map((t, s) => h`<input type="color" aria-label=${`${e("colour")} ${s + 1}`} .value=${t} @change=${(i) => {
      this.palette = this.palette.map((a, o) => o === s ? i.target.value : a), this.assignPalette();
    }}>`)}</div>` : c}
      ${this.editScene ? c : h`<div class="lights">${Object.entries(this.lights).map(([t, s]) => {
      var i;
      return h`<div class="light"><span>${((i = this.hass.states[t]) == null ? void 0 : i.attributes.friendly_name) ?? t}</span>
        <input type="color" aria-label=${e("colour")} .value=${s.colour ?? "#ffb880"} @input=${(a) => this.setLight(t, { colour: a.target.value, kelvin: void 0 })}>
        <input type="range" aria-label=${e("brightness")} min="0" max="100" .value=${String(s.brightness)} @input=${(a) => this.setLight(t, { brightness: Number(a.target.value) })}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(s.kelvin ?? 3e3)} @change=${(a) => this.setLight(t, { kelvin: Number(a.target.value) })}>
        <select aria-label=${e("effects")} .value=${s.effect ?? ""} @change=${(a) => this.setLight(t, { effect: a.target.value || void 0 })}>
          <option value="">—</option>${x.map((a) => h`<option value=${a}>${y(this.hass.locale.language, a)}</option>`)}</select>
      </div>`;
    })}</div>`}
      <button aria-label=${e("save")} @click=${() => void this.run(() => this.save())}><ha-icon icon="mdi:content-save"></ha-icon></button>`;
  }
  setLight(e, t) {
    this.lights = { ...this.lights, [e]: { ...this.lights[e], ...t } };
  }
};
p.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, editScene: { type: String }, name: { state: !0 }, lights: { state: !0 }, photo: { state: !0 }, palette: { state: !0 }, focusX: { state: !0 }, focusY: { state: !0 }, error: { state: !0 } }, p.styles = [w, $`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
  `];
let g = p;
customElements.define("scene-library-create-view", g);
export {
  g as CreateView
};
