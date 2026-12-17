import { i as v, t as f, a as w, f as u, c as b, A as n, b as h } from "./room-Cnue44nJ.js";
const $ = ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"], l = class l extends v {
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
    const e = this.renderRoot.querySelector("canvas");
    if (!e || !this.photo) return;
    const t = e.getContext("2d", { willReadFrequently: !0 });
    if (!t) throw new Error("Canvas unavailable");
    const a = Math.max(480 / this.photo.width, 300 / this.photo.height), i = 480 / a, s = 300 / a;
    t.drawImage(this.photo, (this.photo.width - i) * this.focusX, (this.photo.height - s) * this.focusY, i, s, 0, 0, 480, 300), this.cropped = e;
    const r = t.getImageData(0, 0, 480, 300).data, c = /* @__PURE__ */ new Map();
    for (let o = 0; o < r.length; o += 64) {
      const m = "#" + [r[o], r[o + 1], r[o + 2]].map((p) => Math.min(255, Math.round(p / 32) * 32)).map((p) => p.toString(16).padStart(2, "0")).join("");
      c.set(m, (c.get(m) ?? 0) + 1);
    }
    this.palette = [...c].sort((o, d) => d[1] - o[1]).slice(0, 5).map(([o]) => o), this.assignPalette();
  }
  assignPalette() {
    this.lights = Object.fromEntries(Object.keys(this.lights).map((e, t) => [e, {
      ...this.lights[e],
      colour: this.palette[t % this.palette.length]
    }]));
  }
  async choose(e) {
    var i, s;
    const t = (i = e.target.files) == null ? void 0 : i[0];
    if (!t) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(t.type) || t.size > 20 * 1024 * 1024) throw new Error("JPEG / PNG / WebP, max 20 MB");
    const a = await createImageBitmap(t);
    (s = this.photo) == null || s.close(), this.photo = a;
  }
  blob(e) {
    return new Promise((t, a) => e.toBlob((i) => i ? t(i) : a(new Error("WebP unavailable")), "image/webp", 0.8));
  }
  async save() {
    if (!this.editScene && !this.name.trim()) throw new Error(u(this.hass.locale.language, "name"));
    const e = {};
    if (this.cropped)
      for (const t of ["card", "thumb"]) {
        const a = document.createElement("canvas");
        a.width = t === "card" ? 480 : 256, a.height = t === "card" ? 300 : 256;
        const i = a.getContext("2d");
        if (!i) throw new Error("Canvas unavailable");
        t === "thumb" ? i.drawImage(this.cropped, 90, 0, 300, 300, 0, 0, 256, 256) : i.drawImage(this.cropped, 0, 0);
        const s = await this.blob(a), r = await this.hass.fetchWithAuth(`/api/scene_library/upload/${t}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: s
        });
        if (!r.ok) throw new Error(await r.text());
        e[t] = (await r.json()).id;
      }
    if (this.editScene) {
      if (!e.thumb || !e.card) throw new Error(u(this.hass.locale.language, "photo"));
      await b(this.hass).call("scene/image", { scene: this.editScene, uploads: e });
    } else await b(this.hass).call("scene/save", { target: this.target.target, custom: {
      name: { en: this.name, nl: this.name },
      type: this.photo ? "photo" : "custom",
      lights: this.lights,
      uploads: e
    } });
    this.dispatchEvent(new CustomEvent("scene-saved", { bubbles: !0, composed: !0 }));
  }
  render() {
    if (!this.hass || !this.target) return n;
    const e = (t) => u(this.hass.locale.language, t);
    return h`
      ${this.error ? h`<div class="error" role="alert">${this.error}</div>` : n}
      ${this.editScene ? n : h`<label>${e("name")}<input maxlength="80" .value=${this.name} @input=${(t) => {
      this.name = t.target.value;
    }}></label>`}
      <label>${e("photo")}<input type="file" accept="image/jpeg,image/png,image/webp" @change=${(t) => void this.run(() => this.choose(t))}></label>
      ${this.photo ? h`<canvas width="480" height="300"></canvas><div class="row">
        <input aria-label="X" type="range" min="0" max="1" step=".01" .value=${String(this.focusX)} @input=${(t) => {
      this.focusX = Number(t.target.value);
    }}>
        <input aria-label="Y" type="range" min="0" max="1" step=".01" .value=${String(this.focusY)} @input=${(t) => {
      this.focusY = Number(t.target.value);
    }}>
      </div><div class="row">${this.editScene ? n : this.palette.map((t, a) => h`<input type="color" aria-label=${`${e("colour")} ${a + 1}`} .value=${t} @change=${(i) => {
      this.palette = this.palette.map((s, r) => r === a ? i.target.value : s), this.assignPalette();
    }}>`)}</div>` : n}
      ${this.editScene ? n : h`<div class="lights">${Object.entries(this.lights).map(([t, a]) => {
      var i;
      return h`<div class="light"><span>${((i = this.hass.states[t]) == null ? void 0 : i.attributes.friendly_name) ?? t}</span>
        <input type="color" aria-label=${e("colour")} .value=${a.colour ?? "#ffb880"} @input=${(s) => this.setLight(t, { colour: s.target.value, kelvin: void 0 })}>
        <input type="range" aria-label=${e("brightness")} min="0" max="100" .value=${String(a.brightness)} @input=${(s) => this.setLight(t, { brightness: Number(s.target.value) })}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(a.kelvin ?? 3e3)} @change=${(s) => this.setLight(t, { kelvin: Number(s.target.value) })}>
        <select aria-label=${e("effects")} .value=${a.effect ?? ""} @change=${(s) => this.setLight(t, { effect: s.target.value || void 0 })}>
          <option value="">—</option>${$.map((s) => h`<option value=${s}>${s}</option>`)}</select>
      </div>`;
    })}</div>`}
      <button aria-label=${e("save")} @click=${() => void this.run(() => this.save())}><ha-icon icon="mdi:content-save"></ha-icon></button>`;
  }
  setLight(e, t) {
    this.lights = { ...this.lights, [e]: { ...this.lights[e], ...t } };
  }
};
l.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, editScene: { type: String }, name: { state: !0 }, lights: { state: !0 }, photo: { state: !0 }, palette: { state: !0 }, focusX: { state: !0 }, focusY: { state: !0 }, error: { state: !0 } }, l.styles = [f, w`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
  `];
let g = l;
customElements.define("scene-library-create-view", g);
export {
  g as CreateView
};
