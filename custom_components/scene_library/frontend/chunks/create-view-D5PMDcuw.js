import { i as N, t as M, a as B, e as c, c as v, A as l, b as o, d as k } from "./room-DhHKhTC0.js";
import { c as C } from "./copy-action-DaGKNTFy.js";
const O = ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"], f = class f extends N {
  constructor() {
    super(...arguments), this.name = "", this.editScene = "", this.sceneIds = [], this.dynamicSupported = !1, this.brightnessSupported = !0, this.brightnessModeSupported = !0, this.dynamic = !1, this.sceneBrightness = null, this.brightnessMode = "scene", this.sceneSpeed = 3, this.saving = !1, this.lights = {}, this.palette = [], this.focusX = 0.5, this.focusY = 0.5, this.error = "", this.room = "", this.initializedScene = "", this.lightsDirty = !1;
  }
  willUpdate() {
    var e, s, a;
    this.editScene ? ((e = this.savedScene) == null ? void 0 : e.id) === this.editScene && this.initializedScene !== this.editScene && (this.initializedScene = this.editScene, (s = this.photo) == null || s.close(), this.photo = void 0, this.cropped = void 0, this.palette = [], this.name = this.savedScene.name ?? "", this.dynamic = this.savedScene.dynamic ?? !1, this.sceneBrightness = this.savedScene.brightness ?? null, this.brightnessMode = this.savedScene.brightness_mode ?? "scene", this.sceneSpeed = this.savedScene.speed ?? 3, this.lights = structuredClone(((a = this.savedScene.custom) == null ? void 0 : a.lights) ?? {}), this.lightsDirty = !1) : this.initializedScene = "";
  }
  updated(e) {
    var s;
    e.has("editScene") && this.editScene && ((s = this.renderRoot.querySelector('input[name="scene-name"]')) == null || s.focus()), this.target && this.room !== this.target.id && (this.room = this.target.id, this.editScene || (this.lights = Object.fromEntries(this.target.lights.map((a) => [a, { colour: "#ffb880", brightness: 70 }])))), this.photo && (e.has("photo") || e.has("focusX") || e.has("focusY")) && this.crop(), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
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
  editContext() {
    var e, s;
    if (!this.isConnected || !this.hass || !this.target || !this.editScene || ((e = this.savedScene) == null ? void 0 : e.id) !== this.editScene || JSON.stringify(this.savedScene.target) !== JSON.stringify(this.target.target))
      throw new Error(c((s = this.hass) == null ? void 0 : s.locale.language, "scene_edit_unavailable"));
    return { scene: this.editScene, target: structuredClone(this.target.target) };
  }
  async editorAction(e) {
    if (!this.saving) {
      this.saving = !0;
      try {
        await this.run(e);
      } finally {
        this.saving = !1;
      }
    }
  }
  async copySavedAction() {
    const { scene: e, target: s } = this.editContext();
    await navigator.clipboard.writeText(C("scene_library.activate", s, { scene: e }));
  }
  async reorder(e) {
    const { scene: s, target: a } = this.editContext();
    await v(this.hass).call("scene/reorder", { scene: s, target: a, direction: e });
  }
  async deleteSaved() {
    var t, i, r;
    const { scene: e, target: s } = this.editContext();
    if (!window.confirm(c((t = this.hass) == null ? void 0 : t.locale.language, "confirm_delete_scene"))) return;
    const a = this.editContext();
    if (a.scene !== e || JSON.stringify(a.target) !== JSON.stringify(s))
      throw new Error(c((i = this.hass) == null ? void 0 : i.locale.language, "target_unavailable"));
    await v(this.hass).call("scene/delete", { scene: e, target: s }), this.isConnected && this.editScene === e && JSON.stringify((r = this.target) == null ? void 0 : r.target) === JSON.stringify(s) && this.dispatchEvent(new CustomEvent("scene-deleted", { bubbles: !0, composed: !0 }));
  }
  crop() {
    var u;
    const e = this.renderRoot.querySelector("canvas");
    if (!e || !this.photo) return;
    const s = e.getContext("2d", { willReadFrequently: !0 });
    if (!s) throw new Error(c((u = this.hass) == null ? void 0 : u.locale.language, "canvas_unavailable"));
    const a = Math.max(480 / this.photo.width, 300 / this.photo.height), t = 480 / a, i = 300 / a;
    s.drawImage(this.photo, (this.photo.width - t) * this.focusX, (this.photo.height - i) * this.focusY, t, i, 0, 0, 480, 300), this.cropped = e;
    const r = s.getImageData(0, 0, 480, 300).data, n = /* @__PURE__ */ new Map();
    for (let d = 0; d < r.length; d += 64) {
      const b = "#" + [r[d], r[d + 1], r[d + 2]].map((m) => Math.min(255, Math.round(m / 32) * 32)).map((m) => m.toString(16).padStart(2, "0")).join("");
      n.set(b, (n.get(b) ?? 0) + 1);
    }
    this.palette = [...n].sort((d, p) => p[1] - d[1]).slice(0, 5).map(([d]) => d), this.editScene || this.assignPalette();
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
    const a = await createImageBitmap(s);
    (i = this.photo) == null || i.close(), this.photo = a;
  }
  blob(e) {
    return new Promise((s, a) => e.toBlob((t) => {
      var i;
      return t ? s(t) : a(new Error(c((i = this.hass) == null ? void 0 : i.locale.language, "webp_unavailable")));
    }, "image/webp", 0.8));
  }
  async save() {
    var b, m, w, x, _;
    if (!this.editScene && !this.name.trim()) throw new Error(c(this.hass.locale.language, "name"));
    if (this.name.trim().length > 80) throw new Error(c(this.hass.locale.language, "name"));
    if (this.editScene && this.dynamic && !this.dynamicSupported) throw new Error(c(this.hass.locale.language, "dynamic_unavailable"));
    if (this.editScene && (this.brightnessSupported && this.sceneBrightness !== null && (!Number.isFinite(this.sceneBrightness) || this.sceneBrightness < 0 || this.sceneBrightness > 100) || this.dynamicSupported && (!Number.isInteger(this.sceneSpeed) || this.sceneSpeed < 1 || this.sceneSpeed > 5)))
      throw new Error(c(this.hass.locale.language, "invalid_playback_settings"));
    if (this.editScene && this.lightsDirty && Object.values(this.lights).some((h) => !Number.isFinite(h.brightness) || h.brightness < 0 || h.brightness > 100 || h.kelvin !== void 0 && (!Number.isInteger(h.kelvin) || h.kelvin < 1e3 || h.kelvin > 1e4) || h.colour !== void 0 && !/^#[0-9a-f]{6}$/i.test(h.colour)))
      throw new Error(c(this.hass.locale.language, "invalid_light_settings"));
    const e = this.editScene, s = (b = this.target) == null ? void 0 : b.id, a = JSON.stringify((m = this.target) == null ? void 0 : m.target), t = this.name.trim(), i = this.dynamic, r = this.cropped, n = {
      ...this.brightnessSupported ? { brightness: this.sceneBrightness } : {},
      ...this.brightnessModeSupported ? { brightness_mode: this.brightnessMode } : {},
      ...this.dynamicSupported ? { speed: this.sceneSpeed } : {}
    }, u = this.editScene && ((x = (w = this.savedScene) == null ? void 0 : w.custom) != null && x.lights) && this.lightsDirty ? structuredClone(this.lights) : void 0, d = () => {
      var h, g;
      if (e && (!this.isConnected || !s || this.editScene !== e || ((h = this.target) == null ? void 0 : h.id) !== s || JSON.stringify(this.target.target) !== a))
        throw new Error(c((g = this.hass) == null ? void 0 : g.locale.language, "target_unavailable"));
    }, p = {};
    if (r)
      for (const h of ["card", "thumb"]) {
        const g = document.createElement("canvas");
        g.width = h === "card" ? 480 : 256, g.height = h === "card" ? 300 : 256;
        const S = g.getContext("2d");
        if (!S) throw new Error(c((_ = this.hass) == null ? void 0 : _.locale.language, "canvas_unavailable"));
        h === "thumb" ? S.drawImage(r, 90, 0, 300, 300, 0, 0, 256, 256) : S.drawImage(r, 0, 0);
        const E = await this.blob(g);
        d();
        const y = await this.hass.fetchWithAuth(`/api/scene_library/upload/${h}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: E
        });
        if (!y.ok) throw new Error(await y.text());
        p[h] = (await y.json()).id;
      }
    e ? (d(), await v(this.hass).call("scene/update", {
      scene: e,
      target: this.target.target,
      name: t,
      dynamic: i,
      ...n,
      ...r ? { uploads: p } : {},
      ...u ? { lights: u } : {}
    })) : await v(this.hass).call("scene/save", { target: this.target.target, custom: {
      name: { en: this.name, nl: this.name },
      type: this.photo ? "photo" : "custom",
      lights: this.lights,
      uploads: p
    } }), this.dispatchEvent(new CustomEvent("scene-saved", { bubbles: !0, composed: !0 }));
  }
  render() {
    var s, a;
    if (!this.hass || !this.target) return l;
    const e = (t) => c(this.hass.locale.language, t);
    return o`
      ${this.error ? o`<div class="error" role="alert">${this.error}</div>` : l}
      ${this.editScene ? o`<h3>${e("edit_scene")}</h3>` : l}
      <label>${e("name")}<input name="scene-name" maxlength="80" .value=${this.name} @input=${(t) => {
      this.name = t.target.value;
    }}></label>
      ${this.editScene ? o`<span class="muted">${e("default_scene_name")}</span>
        ${this.brightnessSupported ? o`<label>${e("scene_brightness")}<input type="number" min="0" max="100" step="any"
          .value=${this.sceneBrightness === null ? "" : String(this.sceneBrightness)} ?disabled=${this.brightnessMode === "keep"}
          @input=${(t) => {
      const i = t.target;
      this.sceneBrightness = i.value === "" ? null : i.valueAsNumber;
    }}></label>
          <span class="muted">${e("default_brightness")}</span>` : l}
        ${this.brightnessModeSupported ? o`<label>${e("brightness_mode")}<select .value=${this.brightnessMode}
          @change=${(t) => {
      this.brightnessMode = t.target.value;
    }}>
          ${["scene", "keep", "only_on"].map((t) => o`<option value=${t} ?selected=${t === this.brightnessMode}>${k(this.hass.locale.language, t)}</option>`)}</select></label>
          ${this.brightnessMode === "only_on" ? o`<span class="muted">${e("only_on")}</span>` : l}` : l}
        <label><input type="checkbox" .checked=${this.dynamic} ?disabled=${!this.dynamicSupported && !this.dynamic}
          @change=${(t) => {
      this.dynamic = t.target.checked;
    }}>${e("dynamic")}</label>
        ${this.dynamicSupported ? o`<label>${e("speed")}<input type="number" min="1" max="5" step="1" .value=${String(this.sceneSpeed)}
          @input=${(t) => {
      this.sceneSpeed = t.target.valueAsNumber;
    }}></label>` : l}
        ${this.dynamicSupported ? l : o`<span class="muted">${e("dynamic_unavailable")}</span>`}` : l}
      <label>${e("photo")}<input type="file" accept="image/jpeg,image/png,image/webp" @change=${(t) => void this.run(() => this.choose(t))}></label>
      ${this.photo ? o`<canvas width="480" height="300"></canvas><div class="row">
        <input aria-label=${e("crop_horizontal")} type="range" min="0" max="1" step=".01" .value=${String(this.focusX)} @input=${(t) => {
      this.focusX = Number(t.target.value);
    }}>
        <input aria-label=${e("crop_vertical")} type="range" min="0" max="1" step=".01" .value=${String(this.focusY)} @input=${(t) => {
      this.focusY = Number(t.target.value);
    }}>
      </div><div class="row">${this.editScene ? l : this.palette.map((t, i) => o`<input type="color" aria-label=${`${e("colour")} ${i + 1}`} .value=${t} @change=${(r) => {
      this.palette = this.palette.map((n, u) => u === i ? r.target.value : n), this.assignPalette();
    }}>`)}</div>` : l}
      ${!this.editScene || (a = (s = this.savedScene) == null ? void 0 : s.custom) != null && a.lights ? o`<div class="lights">${Object.entries(this.lights).map(([t, i]) => {
      var r;
      return o`<div class="light"><span>${((r = this.hass.states[t]) == null ? void 0 : r.attributes.friendly_name) ?? t}</span>
        <input type="color" aria-label=${e("colour")} .value=${i.colour ?? "#ffb880"} @input=${(n) => this.setLight(t, { colour: n.target.value, kelvin: void 0 })}>
        <input type="range" aria-label=${e("brightness")} min="0" max="100" .value=${String(i.brightness)} @input=${(n) => this.setLight(t, { brightness: Number(n.target.value) })}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(i.kelvin ?? 3e3)} @change=${(n) => this.setLight(t, { kelvin: Number(n.target.value), colour: void 0 })}>
        <select aria-label=${e("effects")} .value=${i.effect ?? ""} @change=${(n) => this.setLight(t, { effect: n.target.value || void 0 })}>
          <option value="">—</option>${O.map((n) => o`<option value=${n}>${k(this.hass.locale.language, n)}</option>`)}</select>
      </div>`;
    })}</div>` : l}
      <button aria-label=${e("save")} ?disabled=${this.saving} @click=${() => void this.submit()}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ${this.editScene ? o`<button ?disabled=${this.saving} @click=${() => this.dispatchEvent(new CustomEvent("scene-edit-cancelled", { bubbles: !0, composed: !0 }))}>${e("cancel")}</button>
        <div class="row"><button ?disabled=${this.saving || this.sceneIds.indexOf(this.editScene) <= 0}
          @click=${() => void this.editorAction(() => this.reorder("up"))}>${e("move_scene_up")}</button>
        <button ?disabled=${this.saving || this.sceneIds.indexOf(this.editScene) < 0 || this.sceneIds.indexOf(this.editScene) >= this.sceneIds.length - 1}
          @click=${() => void this.editorAction(() => this.reorder("down"))}>${e("move_scene_down")}</button>
        <button ?disabled=${this.saving} @click=${() => void this.editorAction(() => this.copySavedAction())}>${e("copy_saved_action")}</button>
        <button ?disabled=${this.saving} @click=${() => void this.editorAction(() => this.deleteSaved())}>${e("delete")}</button></div>` : l}`;
  }
  setLight(e, s) {
    this.lights = { ...this.lights, [e]: { ...this.lights[e], ...s } }, this.editScene && (this.lightsDirty = !0);
  }
};
f.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, editScene: { type: String }, savedScene: { attribute: !1 }, sceneIds: { attribute: !1 }, dynamicSupported: { type: Boolean }, brightnessSupported: { type: Boolean }, brightnessModeSupported: { type: Boolean }, name: { state: !0 }, dynamic: { state: !0 }, sceneBrightness: { state: !0 }, brightnessMode: { state: !0 }, sceneSpeed: { state: !0 }, saving: { state: !0 }, lights: { state: !0 }, photo: { state: !0 }, palette: { state: !0 }, focusX: { state: !0 }, focusY: { state: !0 }, error: { state: !0 } }, f.styles = [M, B`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
  `];
let $ = f;
customElements.define("scene-library-create-view", $);
export {
  $ as CreateView
};
