import { i as $, t as w, a as y, e as c, c as f, A as l, b as h, d as x } from "./room-DgbDQHu0.js";
const S = ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"], m = class m extends $ {
  constructor() {
    super(...arguments), this.name = "", this.editScene = "", this.lights = {}, this.palette = [], this.focusX = 0.5, this.focusY = 0.5, this.error = "", this.room = "";
  }
  updated(e) {
    var t;
    e.has("editScene") && this.editScene && ((t = this.renderRoot.querySelector('input[type="file"]')) == null || t.focus()), this.target && this.room !== this.target.id && (this.room = this.target.id, this.lights = Object.fromEntries(this.target.lights.map((a) => [a, { colour: "#ffb880", brightness: 70 }]))), this.photo && (e.has("photo") || e.has("focusX") || e.has("focusY")) && this.crop(), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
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
    var g;
    const e = this.renderRoot.querySelector("canvas");
    if (!e || !this.photo) return;
    const t = e.getContext("2d", { willReadFrequently: !0 });
    if (!t) throw new Error(c((g = this.hass) == null ? void 0 : g.locale.language, "canvas_unavailable"));
    const a = Math.max(480 / this.photo.width, 300 / this.photo.height), r = 480 / a, s = 300 / a;
    t.drawImage(this.photo, (this.photo.width - r) * this.focusX, (this.photo.height - s) * this.focusY, r, s, 0, 0, 480, 300), this.cropped = e;
    const n = t.getImageData(0, 0, 480, 300).data, p = /* @__PURE__ */ new Map();
    for (let i = 0; i < n.length; i += 64) {
      const u = "#" + [n[i], n[i + 1], n[i + 2]].map((d) => Math.min(255, Math.round(d / 32) * 32)).map((d) => d.toString(16).padStart(2, "0")).join("");
      p.set(u, (p.get(u) ?? 0) + 1);
    }
    this.palette = [...p].sort((i, o) => o[1] - i[1]).slice(0, 5).map(([i]) => i), this.assignPalette();
  }
  assignPalette() {
    this.lights = Object.fromEntries(Object.keys(this.lights).map((e, t) => [e, {
      ...this.lights[e],
      colour: this.palette[t % this.palette.length]
    }]));
  }
  async choose(e) {
    var r, s;
    const t = (r = e.target.files) == null ? void 0 : r[0];
    if (!t) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(t.type) || t.size > 20 * 1024 * 1024) throw new Error("JPEG / PNG / WebP, max 20 MB");
    const a = await createImageBitmap(t);
    (s = this.photo) == null || s.close(), this.photo = a;
  }
  blob(e) {
    return new Promise((t, a) => e.toBlob((r) => {
      var s;
      return r ? t(r) : a(new Error(c((s = this.hass) == null ? void 0 : s.locale.language, "webp_unavailable")));
    }, "image/webp", 0.8));
  }
  async save() {
    var n, p, g;
    if (!this.editScene && !this.name.trim()) throw new Error(c(this.hass.locale.language, "name"));
    const e = this.editScene, t = (n = this.target) == null ? void 0 : n.id, a = JSON.stringify((p = this.target) == null ? void 0 : p.target), r = () => {
      var i, o;
      if (e && (!this.isConnected || !t || this.editScene !== e || ((i = this.target) == null ? void 0 : i.id) !== t || JSON.stringify(this.target.target) !== a))
        throw new Error(c((o = this.hass) == null ? void 0 : o.locale.language, "target_unavailable"));
    }, s = {};
    if (this.cropped)
      for (const i of ["card", "thumb"]) {
        const o = document.createElement("canvas");
        o.width = i === "card" ? 480 : 256, o.height = i === "card" ? 300 : 256;
        const u = o.getContext("2d");
        if (!u) throw new Error(c((g = this.hass) == null ? void 0 : g.locale.language, "canvas_unavailable"));
        i === "thumb" ? u.drawImage(this.cropped, 90, 0, 300, 300, 0, 0, 256, 256) : u.drawImage(this.cropped, 0, 0);
        const d = await this.blob(o);
        r();
        const b = await this.hass.fetchWithAuth(`/api/scene_library/upload/${i}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: d
        });
        if (!b.ok) throw new Error(await b.text());
        s[i] = (await b.json()).id;
      }
    if (e) {
      if (!s.thumb || !s.card) throw new Error(c(this.hass.locale.language, "photo"));
      r(), await f(this.hass).call("scene/image", { scene: e, uploads: s });
    } else await f(this.hass).call("scene/save", { target: this.target.target, custom: {
      name: { en: this.name, nl: this.name },
      type: this.photo ? "photo" : "custom",
      lights: this.lights,
      uploads: s
    } });
    this.dispatchEvent(new CustomEvent("scene-saved", { bubbles: !0, composed: !0 }));
  }
  render() {
    if (!this.hass || !this.target) return l;
    const e = (t) => c(this.hass.locale.language, t);
    return h`
      ${this.error ? h`<div class="error" role="alert">${this.error}</div>` : l}
      ${this.editScene ? h`<h3>${e("edit_scene_photo")}</h3>` : l}
      ${this.editScene ? l : h`<label>${e("name")}<input maxlength="80" .value=${this.name} @input=${(t) => {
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
      </div><div class="row">${this.editScene ? l : this.palette.map((t, a) => h`<input type="color" aria-label=${`${e("colour")} ${a + 1}`} .value=${t} @change=${(r) => {
      this.palette = this.palette.map((s, n) => n === a ? r.target.value : s), this.assignPalette();
    }}>`)}</div>` : l}
      ${this.editScene ? l : h`<div class="lights">${Object.entries(this.lights).map(([t, a]) => {
      var r;
      return h`<div class="light"><span>${((r = this.hass.states[t]) == null ? void 0 : r.attributes.friendly_name) ?? t}</span>
        <input type="color" aria-label=${e("colour")} .value=${a.colour ?? "#ffb880"} @input=${(s) => this.setLight(t, { colour: s.target.value, kelvin: void 0 })}>
        <input type="range" aria-label=${e("brightness")} min="0" max="100" .value=${String(a.brightness)} @input=${(s) => this.setLight(t, { brightness: Number(s.target.value) })}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(a.kelvin ?? 3e3)} @change=${(s) => this.setLight(t, { kelvin: Number(s.target.value) })}>
        <select aria-label=${e("effects")} .value=${a.effect ?? ""} @change=${(s) => this.setLight(t, { effect: s.target.value || void 0 })}>
          <option value="">—</option>${S.map((s) => h`<option value=${s}>${x(this.hass.locale.language, s)}</option>`)}</select>
      </div>`;
    })}</div>`}
      <button aria-label=${e("save")} @click=${() => void this.run(() => this.save())}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ${this.editScene ? h`<button @click=${() => this.dispatchEvent(new CustomEvent("scene-edit-cancelled", { bubbles: !0, composed: !0 }))}>${e("cancel")}</button>` : l}`;
  }
  setLight(e, t) {
    this.lights = { ...this.lights, [e]: { ...this.lights[e], ...t } };
  }
};
m.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, editScene: { type: String }, name: { state: !0 }, lights: { state: !0 }, photo: { state: !0 }, palette: { state: !0 }, focusX: { state: !0 }, focusY: { state: !0 }, error: { state: !0 } }, m.styles = [w, y`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
  `];
let v = m;
customElements.define("scene-library-create-view", v);
export {
  v as CreateView
};
