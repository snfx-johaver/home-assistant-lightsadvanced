import { i as E, t as _, a as N, e as c, c as x, A as d, b as l, d as j } from "./room-DspJYopu.js";
const C = ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"], v = class v extends E {
  constructor() {
    super(...arguments), this.name = "", this.editScene = "", this.dynamicSupported = !1, this.dynamic = !1, this.saving = !1, this.lights = {}, this.palette = [], this.focusX = 0.5, this.focusY = 0.5, this.error = "", this.room = "", this.initializedScene = "", this.lightsDirty = !1;
  }
  willUpdate() {
    var t, i, h;
    this.editScene ? ((t = this.savedScene) == null ? void 0 : t.id) === this.editScene && this.initializedScene !== this.editScene && (this.initializedScene = this.editScene, (i = this.photo) == null || i.close(), this.photo = void 0, this.cropped = void 0, this.palette = [], this.name = this.savedScene.name ?? "", this.dynamic = this.savedScene.dynamic ?? !1, this.lights = structuredClone(((h = this.savedScene.custom) == null ? void 0 : h.lights) ?? {}), this.lightsDirty = !1) : this.initializedScene = "";
  }
  updated(t) {
    var i;
    t.has("editScene") && this.editScene && ((i = this.renderRoot.querySelector('input[name="scene-name"]')) == null || i.focus()), this.target && this.room !== this.target.id && (this.room = this.target.id, this.editScene || (this.lights = Object.fromEntries(this.target.lights.map((h) => [h, { colour: "#ffb880", brightness: 70 }])))), this.photo && (t.has("photo") || t.has("focusX") || t.has("focusY")) && this.crop(), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.photo) == null || t.close();
  }
  async run(t) {
    try {
      await t(), this.error = "";
    } catch (i) {
      this.error = String(i);
    }
  }
  async submit() {
    if (!this.saving) {
      this.saving = !0;
      try {
        await this.run(() => this.save());
      } finally {
        this.saving = !1;
      }
    }
  }
  crop() {
    var u;
    const t = this.renderRoot.querySelector("canvas");
    if (!t || !this.photo) return;
    const i = t.getContext("2d", { willReadFrequently: !0 });
    if (!i) throw new Error(c((u = this.hass) == null ? void 0 : u.locale.language, "canvas_unavailable"));
    const h = Math.max(480 / this.photo.width, 300 / this.photo.height), e = 480 / h, a = 300 / h;
    i.drawImage(this.photo, (this.photo.width - e) * this.focusX, (this.photo.height - a) * this.focusY, e, a, 0, 0, 480, 300), this.cropped = t;
    const r = i.getImageData(0, 0, 480, 300).data, s = /* @__PURE__ */ new Map();
    for (let o = 0; o < r.length; o += 64) {
      const b = "#" + [r[o], r[o + 1], r[o + 2]].map((g) => Math.min(255, Math.round(g / 32) * 32)).map((g) => g.toString(16).padStart(2, "0")).join("");
      s.set(b, (s.get(b) ?? 0) + 1);
    }
    this.palette = [...s].sort((o, m) => m[1] - o[1]).slice(0, 5).map(([o]) => o), this.editScene || this.assignPalette();
  }
  assignPalette() {
    this.lights = Object.fromEntries(Object.keys(this.lights).map((t, i) => [t, {
      ...this.lights[t],
      colour: this.palette[i % this.palette.length]
    }]));
  }
  async choose(t) {
    var e, a;
    const i = (e = t.target.files) == null ? void 0 : e[0];
    if (!i) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(i.type) || i.size > 20 * 1024 * 1024) throw new Error("JPEG / PNG / WebP, max 20 MB");
    const h = await createImageBitmap(i);
    (a = this.photo) == null || a.close(), this.photo = h;
  }
  blob(t) {
    return new Promise((i, h) => t.toBlob((e) => {
      var a;
      return e ? i(e) : h(new Error(c((a = this.hass) == null ? void 0 : a.locale.language, "webp_unavailable")));
    }, "image/webp", 0.8));
  }
  async save() {
    var m, b, g, w, S;
    if (!this.editScene && !this.name.trim()) throw new Error(c(this.hass.locale.language, "name"));
    if (this.name.trim().length > 80) throw new Error(c(this.hass.locale.language, "name"));
    if (this.editScene && this.dynamic && !this.dynamicSupported) throw new Error(c(this.hass.locale.language, "dynamic_unavailable"));
    if (this.editScene && this.lightsDirty && Object.values(this.lights).some((n) => !Number.isFinite(n.brightness) || n.brightness < 0 || n.brightness > 100 || n.kelvin !== void 0 && (!Number.isInteger(n.kelvin) || n.kelvin < 1e3 || n.kelvin > 1e4) || n.colour !== void 0 && !/^#[0-9a-f]{6}$/i.test(n.colour)))
      throw new Error(c(this.hass.locale.language, "invalid_light_settings"));
    const t = this.editScene, i = (m = this.target) == null ? void 0 : m.id, h = JSON.stringify((b = this.target) == null ? void 0 : b.target), e = this.name.trim(), a = this.dynamic, r = this.cropped, s = this.editScene && ((w = (g = this.savedScene) == null ? void 0 : g.custom) != null && w.lights) && this.lightsDirty ? structuredClone(this.lights) : void 0, u = () => {
      var n, p;
      if (t && (!this.isConnected || !i || this.editScene !== t || ((n = this.target) == null ? void 0 : n.id) !== i || JSON.stringify(this.target.target) !== h))
        throw new Error(c((p = this.hass) == null ? void 0 : p.locale.language, "target_unavailable"));
    }, o = {};
    if (r)
      for (const n of ["card", "thumb"]) {
        const p = document.createElement("canvas");
        p.width = n === "card" ? 480 : 256, p.height = n === "card" ? 300 : 256;
        const f = p.getContext("2d");
        if (!f) throw new Error(c((S = this.hass) == null ? void 0 : S.locale.language, "canvas_unavailable"));
        n === "thumb" ? f.drawImage(r, 90, 0, 300, 300, 0, 0, 256, 256) : f.drawImage(r, 0, 0);
        const k = await this.blob(p);
        u();
        const y = await this.hass.fetchWithAuth(`/api/scene_library/upload/${n}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: k
        });
        if (!y.ok) throw new Error(await y.text());
        o[n] = (await y.json()).id;
      }
    t ? (u(), await x(this.hass).call("scene/update", {
      scene: t,
      target: this.target.target,
      name: e,
      dynamic: a,
      ...r ? { uploads: o } : {},
      ...s ? { lights: s } : {}
    })) : await x(this.hass).call("scene/save", { target: this.target.target, custom: {
      name: { en: this.name, nl: this.name },
      type: this.photo ? "photo" : "custom",
      lights: this.lights,
      uploads: o
    } }), this.dispatchEvent(new CustomEvent("scene-saved", { bubbles: !0, composed: !0 }));
  }
  render() {
    var i, h;
    if (!this.hass || !this.target) return d;
    const t = (e) => c(this.hass.locale.language, e);
    return l`
      ${this.error ? l`<div class="error" role="alert">${this.error}</div>` : d}
      ${this.editScene ? l`<h3>${t("edit_scene")}</h3>` : d}
      <label>${t("name")}<input name="scene-name" maxlength="80" .value=${this.name} @input=${(e) => {
      this.name = e.target.value;
    }}></label>
      ${this.editScene ? l`<span class="muted">${t("default_scene_name")}</span>
        <label><input type="checkbox" .checked=${this.dynamic} ?disabled=${!this.dynamicSupported && !this.dynamic}
          @change=${(e) => {
      this.dynamic = e.target.checked;
    }}>${t("dynamic")}</label>
        ${this.dynamicSupported ? d : l`<span class="muted">${t("dynamic_unavailable")}</span>`}` : d}
      <label>${t("photo")}<input type="file" accept="image/jpeg,image/png,image/webp" @change=${(e) => void this.run(() => this.choose(e))}></label>
      ${this.photo ? l`<canvas width="480" height="300"></canvas><div class="row">
        <input aria-label=${t("crop_horizontal")} type="range" min="0" max="1" step=".01" .value=${String(this.focusX)} @input=${(e) => {
      this.focusX = Number(e.target.value);
    }}>
        <input aria-label=${t("crop_vertical")} type="range" min="0" max="1" step=".01" .value=${String(this.focusY)} @input=${(e) => {
      this.focusY = Number(e.target.value);
    }}>
      </div><div class="row">${this.editScene ? d : this.palette.map((e, a) => l`<input type="color" aria-label=${`${t("colour")} ${a + 1}`} .value=${e} @change=${(r) => {
      this.palette = this.palette.map((s, u) => u === a ? r.target.value : s), this.assignPalette();
    }}>`)}</div>` : d}
      ${!this.editScene || (h = (i = this.savedScene) == null ? void 0 : i.custom) != null && h.lights ? l`<div class="lights">${Object.entries(this.lights).map(([e, a]) => {
      var r;
      return l`<div class="light"><span>${((r = this.hass.states[e]) == null ? void 0 : r.attributes.friendly_name) ?? e}</span>
        <input type="color" aria-label=${t("colour")} .value=${a.colour ?? "#ffb880"} @input=${(s) => this.setLight(e, { colour: s.target.value, kelvin: void 0 })}>
        <input type="range" aria-label=${t("brightness")} min="0" max="100" .value=${String(a.brightness)} @input=${(s) => this.setLight(e, { brightness: Number(s.target.value) })}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(a.kelvin ?? 3e3)} @change=${(s) => this.setLight(e, { kelvin: Number(s.target.value), colour: void 0 })}>
        <select aria-label=${t("effects")} .value=${a.effect ?? ""} @change=${(s) => this.setLight(e, { effect: s.target.value || void 0 })}>
          <option value="">—</option>${C.map((s) => l`<option value=${s}>${j(this.hass.locale.language, s)}</option>`)}</select>
      </div>`;
    })}</div>` : d}
      <button aria-label=${t("save")} ?disabled=${this.saving} @click=${() => void this.submit()}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ${this.editScene ? l`<button @click=${() => this.dispatchEvent(new CustomEvent("scene-edit-cancelled", { bubbles: !0, composed: !0 }))}>${t("cancel")}</button>` : d}`;
  }
  setLight(t, i) {
    this.lights = { ...this.lights, [t]: { ...this.lights[t], ...i } }, this.editScene && (this.lightsDirty = !0);
  }
};
v.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, editScene: { type: String }, savedScene: { attribute: !1 }, dynamicSupported: { type: Boolean }, name: { state: !0 }, dynamic: { state: !0 }, saving: { state: !0 }, lights: { state: !0 }, photo: { state: !0 }, palette: { state: !0 }, focusX: { state: !0 }, focusY: { state: !0 }, error: { state: !0 } }, v.styles = [_, N`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
  `];
let $ = v;
customElements.define("scene-library-create-view", $);
export {
  $ as CreateView
};
