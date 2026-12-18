import { i as M, t as B, a as N, e as d, c as k, A as l, b as r, d as _ } from "./room-ydosy-jM.js";
const j = ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"], v = class v extends M {
  constructor() {
    super(...arguments), this.name = "", this.editScene = "", this.dynamicSupported = !1, this.brightnessSupported = !0, this.brightnessModeSupported = !0, this.dynamic = !1, this.sceneBrightness = null, this.brightnessMode = "scene", this.sceneSpeed = 3, this.saving = !1, this.lights = {}, this.palette = [], this.focusX = 0.5, this.focusY = 0.5, this.error = "", this.room = "", this.initializedScene = "", this.lightsDirty = !1;
  }
  willUpdate() {
    var e, s, h;
    this.editScene ? ((e = this.savedScene) == null ? void 0 : e.id) === this.editScene && this.initializedScene !== this.editScene && (this.initializedScene = this.editScene, (s = this.photo) == null || s.close(), this.photo = void 0, this.cropped = void 0, this.palette = [], this.name = this.savedScene.name ?? "", this.dynamic = this.savedScene.dynamic ?? !1, this.sceneBrightness = this.savedScene.brightness ?? null, this.brightnessMode = this.savedScene.brightness_mode ?? "scene", this.sceneSpeed = this.savedScene.speed ?? 3, this.lights = structuredClone(((h = this.savedScene.custom) == null ? void 0 : h.lights) ?? {}), this.lightsDirty = !1) : this.initializedScene = "";
  }
  updated(e) {
    var s;
    e.has("editScene") && this.editScene && ((s = this.renderRoot.querySelector('input[name="scene-name"]')) == null || s.focus()), this.target && this.room !== this.target.id && (this.room = this.target.id, this.editScene || (this.lights = Object.fromEntries(this.target.lights.map((h) => [h, { colour: "#ffb880", brightness: 70 }])))), this.photo && (e.has("photo") || e.has("focusX") || e.has("focusY")) && this.crop(), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this.photo) == null || e.close();
  }
  async run(e) {
    try {
      await e(), this.error = "";
    } catch (s) {
      this.error = String(s);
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
    var p;
    const e = this.renderRoot.querySelector("canvas");
    if (!e || !this.photo) return;
    const s = e.getContext("2d", { willReadFrequently: !0 });
    if (!s) throw new Error(d((p = this.hass) == null ? void 0 : p.locale.language, "canvas_unavailable"));
    const h = Math.max(480 / this.photo.width, 300 / this.photo.height), t = 480 / h, i = 300 / h;
    s.drawImage(this.photo, (this.photo.width - t) * this.focusX, (this.photo.height - i) * this.focusY, t, i, 0, 0, 480, 300), this.cropped = e;
    const o = s.getImageData(0, 0, 480, 300).data, a = /* @__PURE__ */ new Map();
    for (let c = 0; c < o.length; c += 64) {
      const b = "#" + [o[c], o[c + 1], o[c + 2]].map((m) => Math.min(255, Math.round(m / 32) * 32)).map((m) => m.toString(16).padStart(2, "0")).join("");
      a.set(b, (a.get(b) ?? 0) + 1);
    }
    this.palette = [...a].sort((c, g) => g[1] - c[1]).slice(0, 5).map(([c]) => c), this.editScene || this.assignPalette();
  }
  assignPalette() {
    this.lights = Object.fromEntries(Object.keys(this.lights).map((e, s) => [e, {
      ...this.lights[e],
      colour: this.palette[s % this.palette.length]
    }]));
  }
  async choose(e) {
    var t, i;
    const s = (t = e.target.files) == null ? void 0 : t[0];
    if (!s) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(s.type) || s.size > 20 * 1024 * 1024) throw new Error("JPEG / PNG / WebP, max 20 MB");
    const h = await createImageBitmap(s);
    (i = this.photo) == null || i.close(), this.photo = h;
  }
  blob(e) {
    return new Promise((s, h) => e.toBlob((t) => {
      var i;
      return t ? s(t) : h(new Error(d((i = this.hass) == null ? void 0 : i.locale.language, "webp_unavailable")));
    }, "image/webp", 0.8));
  }
  async save() {
    var b, m, y, w, x;
    if (!this.editScene && !this.name.trim()) throw new Error(d(this.hass.locale.language, "name"));
    if (this.name.trim().length > 80) throw new Error(d(this.hass.locale.language, "name"));
    if (this.editScene && this.dynamic && !this.dynamicSupported) throw new Error(d(this.hass.locale.language, "dynamic_unavailable"));
    if (this.editScene && (this.brightnessSupported && this.sceneBrightness !== null && (!Number.isFinite(this.sceneBrightness) || this.sceneBrightness < 0 || this.sceneBrightness > 100) || this.dynamicSupported && (!Number.isInteger(this.sceneSpeed) || this.sceneSpeed < 1 || this.sceneSpeed > 5)))
      throw new Error(d(this.hass.locale.language, "invalid_playback_settings"));
    if (this.editScene && this.lightsDirty && Object.values(this.lights).some((n) => !Number.isFinite(n.brightness) || n.brightness < 0 || n.brightness > 100 || n.kelvin !== void 0 && (!Number.isInteger(n.kelvin) || n.kelvin < 1e3 || n.kelvin > 1e4) || n.colour !== void 0 && !/^#[0-9a-f]{6}$/i.test(n.colour)))
      throw new Error(d(this.hass.locale.language, "invalid_light_settings"));
    const e = this.editScene, s = (b = this.target) == null ? void 0 : b.id, h = JSON.stringify((m = this.target) == null ? void 0 : m.target), t = this.name.trim(), i = this.dynamic, o = this.cropped, a = {
      ...this.brightnessSupported ? { brightness: this.sceneBrightness } : {},
      ...this.brightnessModeSupported ? { brightness_mode: this.brightnessMode } : {},
      ...this.dynamicSupported ? { speed: this.sceneSpeed } : {}
    }, p = this.editScene && ((w = (y = this.savedScene) == null ? void 0 : y.custom) != null && w.lights) && this.lightsDirty ? structuredClone(this.lights) : void 0, c = () => {
      var n, u;
      if (e && (!this.isConnected || !s || this.editScene !== e || ((n = this.target) == null ? void 0 : n.id) !== s || JSON.stringify(this.target.target) !== h))
        throw new Error(d((u = this.hass) == null ? void 0 : u.locale.language, "target_unavailable"));
    }, g = {};
    if (o)
      for (const n of ["card", "thumb"]) {
        const u = document.createElement("canvas");
        u.width = n === "card" ? 480 : 256, u.height = n === "card" ? 300 : 256;
        const f = u.getContext("2d");
        if (!f) throw new Error(d((x = this.hass) == null ? void 0 : x.locale.language, "canvas_unavailable"));
        n === "thumb" ? f.drawImage(o, 90, 0, 300, 300, 0, 0, 256, 256) : f.drawImage(o, 0, 0);
        const E = await this.blob(u);
        c();
        const S = await this.hass.fetchWithAuth(`/api/scene_library/upload/${n}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: E
        });
        if (!S.ok) throw new Error(await S.text());
        g[n] = (await S.json()).id;
      }
    e ? (c(), await k(this.hass).call("scene/update", {
      scene: e,
      target: this.target.target,
      name: t,
      dynamic: i,
      ...a,
      ...o ? { uploads: g } : {},
      ...p ? { lights: p } : {}
    })) : await k(this.hass).call("scene/save", { target: this.target.target, custom: {
      name: { en: this.name, nl: this.name },
      type: this.photo ? "photo" : "custom",
      lights: this.lights,
      uploads: g
    } }), this.dispatchEvent(new CustomEvent("scene-saved", { bubbles: !0, composed: !0 }));
  }
  render() {
    var s, h;
    if (!this.hass || !this.target) return l;
    const e = (t) => d(this.hass.locale.language, t);
    return r`
      ${this.error ? r`<div class="error" role="alert">${this.error}</div>` : l}
      ${this.editScene ? r`<h3>${e("edit_scene")}</h3>` : l}
      <label>${e("name")}<input name="scene-name" maxlength="80" .value=${this.name} @input=${(t) => {
      this.name = t.target.value;
    }}></label>
      ${this.editScene ? r`<span class="muted">${e("default_scene_name")}</span>
        ${this.brightnessSupported ? r`<label>${e("scene_brightness")}<input type="number" min="0" max="100" step="any"
          .value=${this.sceneBrightness === null ? "" : String(this.sceneBrightness)} ?disabled=${this.brightnessMode === "keep"}
          @input=${(t) => {
      const i = t.target;
      this.sceneBrightness = i.value === "" ? null : i.valueAsNumber;
    }}></label>
          <span class="muted">${e("default_brightness")}</span>` : l}
        ${this.brightnessModeSupported ? r`<label>${e("brightness_mode")}<select .value=${this.brightnessMode}
          @change=${(t) => {
      this.brightnessMode = t.target.value;
    }}>
          ${["scene", "keep", "only_on"].map((t) => r`<option value=${t} ?selected=${t === this.brightnessMode}>${_(this.hass.locale.language, t)}</option>`)}</select></label>
          ${this.brightnessMode === "only_on" ? r`<span class="muted">${e("only_on")}</span>` : l}` : l}
        <label><input type="checkbox" .checked=${this.dynamic} ?disabled=${!this.dynamicSupported && !this.dynamic}
          @change=${(t) => {
      this.dynamic = t.target.checked;
    }}>${e("dynamic")}</label>
        ${this.dynamicSupported ? r`<label>${e("speed")}<input type="number" min="1" max="5" step="1" .value=${String(this.sceneSpeed)}
          @input=${(t) => {
      this.sceneSpeed = t.target.valueAsNumber;
    }}></label>` : l}
        ${this.dynamicSupported ? l : r`<span class="muted">${e("dynamic_unavailable")}</span>`}` : l}
      <label>${e("photo")}<input type="file" accept="image/jpeg,image/png,image/webp" @change=${(t) => void this.run(() => this.choose(t))}></label>
      ${this.photo ? r`<canvas width="480" height="300"></canvas><div class="row">
        <input aria-label=${e("crop_horizontal")} type="range" min="0" max="1" step=".01" .value=${String(this.focusX)} @input=${(t) => {
      this.focusX = Number(t.target.value);
    }}>
        <input aria-label=${e("crop_vertical")} type="range" min="0" max="1" step=".01" .value=${String(this.focusY)} @input=${(t) => {
      this.focusY = Number(t.target.value);
    }}>
      </div><div class="row">${this.editScene ? l : this.palette.map((t, i) => r`<input type="color" aria-label=${`${e("colour")} ${i + 1}`} .value=${t} @change=${(o) => {
      this.palette = this.palette.map((a, p) => p === i ? o.target.value : a), this.assignPalette();
    }}>`)}</div>` : l}
      ${!this.editScene || (h = (s = this.savedScene) == null ? void 0 : s.custom) != null && h.lights ? r`<div class="lights">${Object.entries(this.lights).map(([t, i]) => {
      var o;
      return r`<div class="light"><span>${((o = this.hass.states[t]) == null ? void 0 : o.attributes.friendly_name) ?? t}</span>
        <input type="color" aria-label=${e("colour")} .value=${i.colour ?? "#ffb880"} @input=${(a) => this.setLight(t, { colour: a.target.value, kelvin: void 0 })}>
        <input type="range" aria-label=${e("brightness")} min="0" max="100" .value=${String(i.brightness)} @input=${(a) => this.setLight(t, { brightness: Number(a.target.value) })}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(i.kelvin ?? 3e3)} @change=${(a) => this.setLight(t, { kelvin: Number(a.target.value), colour: void 0 })}>
        <select aria-label=${e("effects")} .value=${i.effect ?? ""} @change=${(a) => this.setLight(t, { effect: a.target.value || void 0 })}>
          <option value="">—</option>${j.map((a) => r`<option value=${a}>${_(this.hass.locale.language, a)}</option>`)}</select>
      </div>`;
    })}</div>` : l}
      <button aria-label=${e("save")} ?disabled=${this.saving} @click=${() => void this.submit()}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ${this.editScene ? r`<button @click=${() => this.dispatchEvent(new CustomEvent("scene-edit-cancelled", { bubbles: !0, composed: !0 }))}>${e("cancel")}</button>` : l}`;
  }
  setLight(e, s) {
    this.lights = { ...this.lights, [e]: { ...this.lights[e], ...s } }, this.editScene && (this.lightsDirty = !0);
  }
};
v.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, editScene: { type: String }, savedScene: { attribute: !1 }, dynamicSupported: { type: Boolean }, brightnessSupported: { type: Boolean }, brightnessModeSupported: { type: Boolean }, name: { state: !0 }, dynamic: { state: !0 }, sceneBrightness: { state: !0 }, brightnessMode: { state: !0 }, sceneSpeed: { state: !0 }, saving: { state: !0 }, lights: { state: !0 }, photo: { state: !0 }, palette: { state: !0 }, focusX: { state: !0 }, focusY: { state: !0 }, error: { state: !0 } }, v.styles = [B, N`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
  `];
let $ = v;
customElements.define("scene-library-create-view", $);
export {
  $ as CreateView
};
