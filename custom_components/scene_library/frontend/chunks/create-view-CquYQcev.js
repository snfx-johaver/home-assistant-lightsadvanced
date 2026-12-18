import { i as O, t as B, a as C, e as d, c as v, A as g, b as r, d as k } from "./room-wyJym59S.js";
import { c as N } from "./copy-action-DaGKNTFy.js";
const M = ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"], f = class f extends O {
  constructor() {
    super(...arguments), this.name = "", this.editScene = "", this.sceneIds = [], this.dynamicSupported = !1, this.brightnessSupported = !0, this.brightnessModeSupported = !0, this.shuffleSupported = !1, this.spatialSupported = !1, this.spatial = !1, this.spatialDirty = !1, this.dynamic = !1, this.sceneBrightness = null, this.brightnessMode = "scene", this.sceneSpeed = 3, this.saving = !1, this.lights = {}, this.palette = [], this.focusX = 0.5, this.focusY = 0.5, this.error = "", this.room = "", this.initializedScene = "", this.lightsDirty = !1, this.removedLights = {}, this.spatialTarget = "", this.spatialBaseline = !1;
  }
  willUpdate(t) {
    var s, i, n, a, e, h;
    if (t.has("target")) {
      const u = JSON.stringify((s = this.target) == null ? void 0 : s.target), o = ((n = (i = this.target) == null ? void 0 : i.settings) == null ? void 0 : n.spatial_spread) ?? !1;
      (u !== this.spatialTarget || !this.spatialDirty) && (this.spatial = o), this.spatialTarget = u, this.spatialBaseline = o, this.spatialDirty = this.spatial !== o;
    }
    this.editScene ? ((a = this.savedScene) == null ? void 0 : a.id) === this.editScene && this.initializedScene !== this.editScene && (this.initializedScene = this.editScene, (e = this.photo) == null || e.close(), this.photo = void 0, this.cropped = void 0, this.palette = [], this.name = this.savedScene.name ?? "", this.dynamic = this.savedScene.dynamic ?? !1, this.sceneBrightness = this.savedScene.brightness ?? null, this.brightnessMode = this.savedScene.brightness_mode ?? "scene", this.sceneSpeed = this.savedScene.speed ?? 3, this.lights = structuredClone(((h = this.savedScene.custom) == null ? void 0 : h.lights) ?? {}), this.lightsDirty = !1, this.removedLights = {}) : this.initializedScene = "";
  }
  updated(t) {
    var s;
    t.has("editScene") && this.editScene && ((s = this.renderRoot.querySelector('input[name="scene-name"]')) == null || s.focus()), this.target && this.room !== this.target.id && (this.room = this.target.id, this.editScene || (this.lights = Object.fromEntries(this.target.lights.map((i) => [i, { colour: "#ffb880", brightness: 70 }])))), this.photo && (t.has("photo") || t.has("focusX") || t.has("focusY")) && this.crop(), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.photo) == null || t.close();
  }
  async run(t) {
    try {
      await t(), this.error = "";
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
    var t, s;
    if (!this.isConnected || !this.hass || !this.target || !this.editScene || ((t = this.savedScene) == null ? void 0 : t.id) !== this.editScene || JSON.stringify(this.savedScene.target) !== JSON.stringify(this.target.target))
      throw new Error(d((s = this.hass) == null ? void 0 : s.locale.language, "scene_edit_unavailable"));
    return { scene: this.editScene, target: structuredClone(this.target.target) };
  }
  async editorAction(t) {
    if (!this.saving) {
      this.saving = !0;
      try {
        await this.run(t);
      } finally {
        this.saving = !1;
      }
    }
  }
  async copySavedAction() {
    const { scene: t, target: s } = this.editContext();
    await navigator.clipboard.writeText(N("scene_library.activate", s, { scene: t }));
  }
  async reorder(t) {
    const { scene: s, target: i } = this.editContext();
    await v(this.hass).call("scene/reorder", { scene: s, target: i, direction: t });
  }
  async deleteSaved() {
    var n, a, e;
    const { scene: t, target: s } = this.editContext();
    if (!window.confirm(d((n = this.hass) == null ? void 0 : n.locale.language, "confirm_delete_scene"))) return;
    const i = this.editContext();
    if (i.scene !== t || JSON.stringify(i.target) !== JSON.stringify(s))
      throw new Error(d((a = this.hass) == null ? void 0 : a.locale.language, "target_unavailable"));
    await v(this.hass).call("scene/delete", { scene: t, target: s }), this.isConnected && this.editScene === t && JSON.stringify((e = this.target) == null ? void 0 : e.target) === JSON.stringify(s) && this.dispatchEvent(new CustomEvent("scene-deleted", { bubbles: !0, composed: !0 }));
  }
  async saveSpatial() {
    var n, a;
    const { scene: t, target: s } = this.editContext();
    if (!this.spatialSupported) throw new Error(d((n = this.hass) == null ? void 0 : n.locale.language, "scene_edit_unavailable"));
    const i = this.spatial;
    await v(this.hass).call("target/save", { target: s, spatial_spread: i }), this.isConnected && this.editScene === t && JSON.stringify((a = this.target) == null ? void 0 : a.target) === JSON.stringify(s) && (this.spatialBaseline = i, this.spatialDirty = this.spatial !== i);
  }
  crop() {
    var u;
    const t = this.renderRoot.querySelector("canvas");
    if (!t || !this.photo) return;
    const s = t.getContext("2d", { willReadFrequently: !0 });
    if (!s) throw new Error(d((u = this.hass) == null ? void 0 : u.locale.language, "canvas_unavailable"));
    const i = Math.max(480 / this.photo.width, 300 / this.photo.height), n = 480 / i, a = 300 / i;
    s.drawImage(this.photo, (this.photo.width - n) * this.focusX, (this.photo.height - a) * this.focusY, n, a, 0, 0, 480, 300), this.cropped = t;
    const e = s.getImageData(0, 0, 480, 300).data, h = /* @__PURE__ */ new Map();
    for (let o = 0; o < e.length; o += 64) {
      const b = "#" + [e[o], e[o + 1], e[o + 2]].map((m) => Math.min(255, Math.round(m / 32) * 32)).map((m) => m.toString(16).padStart(2, "0")).join("");
      h.set(b, (h.get(b) ?? 0) + 1);
    }
    this.palette = [...h].sort((o, c) => c[1] - o[1]).slice(0, 5).map(([o]) => o), this.editScene || this.assignPalette();
  }
  assignPalette() {
    this.lights = Object.fromEntries(Object.keys(this.lights).map((t, s) => [t, {
      ...this.lights[t],
      colour: this.palette[s % this.palette.length]
    }]));
  }
  async choose(t) {
    var n, a;
    const s = (n = t.target.files) == null ? void 0 : n[0];
    if (!s) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(s.type) || s.size > 20 * 1024 * 1024) throw new Error("JPEG / PNG / WebP, max 20 MB");
    const i = await createImageBitmap(s);
    (a = this.photo) == null || a.close(), this.photo = i;
  }
  blob(t) {
    return new Promise((s, i) => t.toBlob((n) => {
      var a;
      return n ? s(n) : i(new Error(d((a = this.hass) == null ? void 0 : a.locale.language, "webp_unavailable")));
    }, "image/webp", 0.8));
  }
  async save() {
    var b, m, w, _, x;
    if (!this.editScene && !this.name.trim()) throw new Error(d(this.hass.locale.language, "name"));
    if (this.editScene && this.spatialSupported && this.spatialDirty)
      throw new Error(d(this.hass.locale.language, "save_room_distribution_first"));
    if (this.name.trim().length > 80) throw new Error(d(this.hass.locale.language, "name"));
    if (this.editScene && this.dynamic && !this.dynamicSupported) throw new Error(d(this.hass.locale.language, "dynamic_unavailable"));
    if (this.editScene && (this.brightnessSupported && this.sceneBrightness !== null && (!Number.isFinite(this.sceneBrightness) || this.sceneBrightness < 0 || this.sceneBrightness > 100) || this.dynamicSupported && (!Number.isInteger(this.sceneSpeed) || this.sceneSpeed < 1 || this.sceneSpeed > 5)))
      throw new Error(d(this.hass.locale.language, "invalid_playback_settings"));
    if (this.editScene && this.lightsDirty && !Object.keys(this.lights).length)
      throw new Error(d(this.hass.locale.language, "light_assignment_required"));
    if (this.editScene && this.lightsDirty && Object.keys(this.lights).some((l) => {
      var p;
      return !((p = this.target) != null && p.lights.includes(l));
    }))
      throw new Error(d(this.hass.locale.language, "light_assignment_outside_target"));
    if (this.editScene && this.lightsDirty && Object.values(this.lights).some((l) => !Number.isFinite(l.brightness) || l.brightness < 0 || l.brightness > 100 || l.kelvin !== void 0 && (!Number.isInteger(l.kelvin) || l.kelvin < 1e3 || l.kelvin > 1e4) || l.colour !== void 0 && !/^#[0-9a-f]{6}$/i.test(l.colour)))
      throw new Error(d(this.hass.locale.language, "invalid_light_settings"));
    const t = this.editScene, s = (b = this.target) == null ? void 0 : b.id, i = JSON.stringify((m = this.target) == null ? void 0 : m.target), n = this.name.trim(), a = this.dynamic, e = this.cropped, h = {
      ...this.brightnessSupported ? { brightness: this.sceneBrightness } : {},
      ...this.brightnessModeSupported ? { brightness_mode: this.brightnessMode } : {},
      ...this.dynamicSupported ? { speed: this.sceneSpeed } : {}
    }, u = this.editScene && ((_ = (w = this.savedScene) == null ? void 0 : w.custom) != null && _.lights) && this.lightsDirty ? structuredClone(this.lights) : void 0, o = () => {
      var l, p;
      if (t && (!this.isConnected || !s || this.editScene !== t || ((l = this.target) == null ? void 0 : l.id) !== s || JSON.stringify(this.target.target) !== i))
        throw new Error(d((p = this.hass) == null ? void 0 : p.locale.language, "target_unavailable"));
    }, c = {};
    if (e)
      for (const l of ["card", "thumb"]) {
        const p = document.createElement("canvas");
        p.width = l === "card" ? 480 : 256, p.height = l === "card" ? 300 : 256;
        const $ = p.getContext("2d");
        if (!$) throw new Error(d((x = this.hass) == null ? void 0 : x.locale.language, "canvas_unavailable"));
        l === "thumb" ? $.drawImage(e, 90, 0, 300, 300, 0, 0, 256, 256) : $.drawImage(e, 0, 0);
        const E = await this.blob(p);
        o();
        const S = await this.hass.fetchWithAuth(`/api/scene_library/upload/${l}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: E
        });
        if (!S.ok) throw new Error(await S.text());
        c[l] = (await S.json()).id;
      }
    t ? (o(), await v(this.hass).call("scene/update", {
      scene: t,
      target: this.target.target,
      name: n,
      dynamic: a,
      ...h,
      ...e ? { uploads: c } : {},
      ...u ? { lights: u } : {}
    })) : await v(this.hass).call("scene/save", { target: this.target.target, custom: {
      name: { en: this.name, nl: this.name },
      type: this.photo ? "photo" : "custom",
      lights: this.lights,
      uploads: c
    } }), this.dispatchEvent(new CustomEvent("scene-saved", { bubbles: !0, composed: !0 }));
  }
  render() {
    var s, i, n, a;
    if (!this.hass || !this.target) return g;
    const t = (e) => d(this.hass.locale.language, e);
    return r`
      ${this.error ? r`<div class="error" role="alert">${this.error}</div>` : g}
      ${this.editScene ? r`<h3>${t("edit_scene")}</h3>` : g}
      <label>${t("name")}<input name="scene-name" maxlength="80" .value=${this.name} @input=${(e) => {
      this.name = e.target.value;
    }}></label>
      ${this.editScene ? r`<span class="muted">${t("default_scene_name")}</span>
        ${this.brightnessSupported ? r`<label>${t("scene_brightness")}<input type="number" min="0" max="100" step="any"
          .value=${this.sceneBrightness === null ? "" : String(this.sceneBrightness)} ?disabled=${this.brightnessMode === "keep"}
          @input=${(e) => {
      const h = e.target;
      this.sceneBrightness = h.value === "" ? null : h.valueAsNumber;
    }}></label>
          <span class="muted">${t("default_brightness")}</span>` : g}
        ${this.brightnessModeSupported ? r`<label>${t("brightness_mode")}<select .value=${this.brightnessMode}
          @change=${(e) => {
      this.brightnessMode = e.target.value;
    }}>
          ${["scene", "keep", "only_on"].map((e) => r`<option value=${e} ?selected=${e === this.brightnessMode}>${k(this.hass.locale.language, e)}</option>`)}</select></label>
          ${this.brightnessMode === "only_on" ? r`<span class="muted">${t("only_on")}</span>` : g}` : g}
        <label><input type="checkbox" .checked=${this.dynamic} ?disabled=${!this.dynamicSupported && !this.dynamic}
          @change=${(e) => {
      this.dynamic = e.target.checked;
    }}>${t("dynamic")}</label>
        ${this.dynamicSupported ? r`<label>${t("speed")}<input type="number" min="1" max="5" step="1" .value=${String(this.sceneSpeed)}
          @input=${(e) => {
      this.sceneSpeed = e.target.valueAsNumber;
    }}></label>` : g}
        ${this.shuffleSupported ? r`<p class="muted">${t("smart_shuffle_info")}</p>` : g}
        ${this.spatialSupported ? r`<section>
          <label><input type="checkbox" .checked=${this.spatial} ?disabled=${this.saving}
            @change=${(e) => {
      this.spatial = e.target.checked, this.spatialDirty = this.spatial !== this.spatialBaseline;
    }}>${t("spatial_spread")}</label>
          <p class="muted">${t("spatial_spread_room_hint")}</p>
          <button ?disabled=${this.saving || !this.spatialDirty} @click=${() => void this.editorAction(() => this.saveSpatial())}>${t("save_room_distribution")}</button>
        </section>` : g}
        ${this.dynamicSupported ? g : r`<span class="muted">${t("dynamic_unavailable")}</span>`}` : g}
      <label>${t("photo")}<input type="file" accept="image/jpeg,image/png,image/webp" @change=${(e) => void this.run(() => this.choose(e))}></label>
      ${this.photo ? r`<canvas width="480" height="300"></canvas><div class="row">
        <input aria-label=${t("crop_horizontal")} type="range" min="0" max="1" step=".01" .value=${String(this.focusX)} @input=${(e) => {
      this.focusX = Number(e.target.value);
    }}>
        <input aria-label=${t("crop_vertical")} type="range" min="0" max="1" step=".01" .value=${String(this.focusY)} @input=${(e) => {
      this.focusY = Number(e.target.value);
    }}>
      </div><div class="row">${this.editScene ? g : this.palette.map((e, h) => r`<input type="color" aria-label=${`${t("colour")} ${h + 1}`} .value=${e} @change=${(u) => {
      this.palette = this.palette.map((o, c) => c === h ? u.target.value : o), this.assignPalette();
    }}>`)}</div>` : g}
      ${!this.editScene || (i = (s = this.savedScene) == null ? void 0 : s.custom) != null && i.lights ? r`<div class="lights">${Object.entries(this.lights).map(([e, h]) => {
      var u, o;
      return r`<div class="light"><span>${((u = this.hass.states[e]) == null ? void 0 : u.attributes.friendly_name) ?? e}</span>
        <input type="color" aria-label=${t("colour")} .value=${h.colour ?? "#ffb880"} @input=${(c) => this.setLight(e, { colour: c.target.value, kelvin: void 0 })}>
        <input type="range" aria-label=${t("brightness")} min="0" max="100" .value=${String(h.brightness)} @input=${(c) => this.setLight(e, { brightness: Number(c.target.value) })}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(h.kelvin ?? 3e3)} @change=${(c) => this.setLight(e, { kelvin: Number(c.target.value), colour: void 0 })}>
        <select aria-label=${t("effects")} .value=${h.effect ?? ""} @change=${(c) => this.setLight(e, { effect: c.target.value || void 0 })}>
          <option value="">—</option>${M.map((c) => r`<option value=${c}>${k(this.hass.locale.language, c)}</option>`)}</select>
        ${this.editScene ? r`<button data-remove-light=${e} ?disabled=${this.saving || Object.keys(this.lights).length <= 1}
          aria-label=${`${t("remove_light")} ${((o = this.hass.states[e]) == null ? void 0 : o.attributes.friendly_name) ?? e} (${e})`}
          @click=${() => void this.run(() => this.removeLight(e))}>${t("remove")}</button>` : g}
      </div>`;
    })}</div>` : g}
      ${this.editScene && ((a = (n = this.savedScene) == null ? void 0 : n.custom) != null && a.lights) ? r`
        <p class="muted">${t("unassigned_lights_hint")}</p>
        ${Object.keys(this.lights).some((e) => !this.target.lights.includes(e)) ? r`
          <p role="status">${t("light_assignment_outside_target")}</p>` : g}
        <div class="row">${this.target.lights.filter((e) => !(e in this.lights)).map((e) => {
      var h, u;
      return r`
          <button data-add-light=${e} ?disabled=${this.saving}
            aria-label=${`${t("add_light")} ${((h = this.hass.states[e]) == null ? void 0 : h.attributes.friendly_name) ?? e} (${e})`}
            @click=${() => void this.run(() => this.addLight(e))}>${t("add")} ${((u = this.hass.states[e]) == null ? void 0 : u.attributes.friendly_name) ?? e}</button>`;
    })}</div>` : g}
      <button data-save aria-label=${t("save")} ?disabled=${this.saving} @click=${() => void this.submit()}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ${this.editScene ? r`<button ?disabled=${this.saving} @click=${() => this.dispatchEvent(new CustomEvent("scene-edit-cancelled", { bubbles: !0, composed: !0 }))}>${t("cancel")}</button>
        <div class="row"><button ?disabled=${this.saving || this.sceneIds.indexOf(this.editScene) <= 0}
          @click=${() => void this.editorAction(() => this.reorder("up"))}>${t("move_scene_up")}</button>
        <button ?disabled=${this.saving || this.sceneIds.indexOf(this.editScene) < 0 || this.sceneIds.indexOf(this.editScene) >= this.sceneIds.length - 1}
          @click=${() => void this.editorAction(() => this.reorder("down"))}>${t("move_scene_down")}</button>
        <button ?disabled=${this.saving} @click=${() => void this.editorAction(() => this.copySavedAction())}>${t("copy_saved_action")}</button>
        <button ?disabled=${this.saving} @click=${() => void this.editorAction(() => this.deleteSaved())}>${t("delete")}</button></div>` : g}`;
  }
  setLight(t, s) {
    this.lights = { ...this.lights, [t]: { ...this.lights[t], ...s } }, this.editScene && (this.lightsDirty = !0);
  }
  async addLight(t) {
    var s, i, n, a, e;
    if (this.editContext(), !((i = (s = this.savedScene) == null ? void 0 : s.custom) != null && i.lights) || !((n = this.target) != null && n.lights.includes(t)) || t in this.lights)
      throw new Error(d((a = this.hass) == null ? void 0 : a.locale.language, "light_assignment_outside_target"));
    this.lights = { ...this.lights, [t]: this.removedLights[t] ?? { colour: "#ffb880", brightness: 70 } }, delete this.removedLights[t], this.lightsDirty = !0, await this.updateComplete, (e = [...this.renderRoot.querySelectorAll("[data-remove-light]")].find((h) => h.dataset.removeLight === t)) == null || e.focus();
  }
  async removeLight(t) {
    var a, e;
    if (this.editContext(), !(t in this.lights) || Object.keys(this.lights).length <= 1)
      throw new Error(d((a = this.hass) == null ? void 0 : a.locale.language, "light_assignment_required"));
    const { [t]: s, ...i } = this.lights;
    this.removedLights[t] = s, this.lights = i, this.lightsDirty = !0, await this.updateComplete, (e = [...this.renderRoot.querySelectorAll("[data-add-light]")].find((h) => h.dataset.addLight === t) ?? this.renderRoot.querySelector("[data-save]")) == null || e.focus();
  }
};
f.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, editScene: { type: String }, savedScene: { attribute: !1 }, sceneIds: { attribute: !1 }, dynamicSupported: { type: Boolean }, brightnessSupported: { type: Boolean }, brightnessModeSupported: { type: Boolean }, shuffleSupported: { type: Boolean }, spatialSupported: { type: Boolean }, spatial: { state: !0 }, spatialDirty: { state: !0 }, name: { state: !0 }, dynamic: { state: !0 }, sceneBrightness: { state: !0 }, brightnessMode: { state: !0 }, sceneSpeed: { state: !0 }, saving: { state: !0 }, lights: { state: !0 }, photo: { state: !0 }, palette: { state: !0 }, focusX: { state: !0 }, focusY: { state: !0 }, error: { state: !0 } }, f.styles = [B, C`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
  `];
let y = f;
customElements.define("scene-library-create-view", y);
export {
  y as CreateView
};
