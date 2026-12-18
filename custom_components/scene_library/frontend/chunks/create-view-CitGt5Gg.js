import { i as B, t as N, a as P, e as c, c as S, A as d, b as r, d as O } from "./room-alhUMiEE.js";
import { c as L } from "./copy-action-DaGKNTFy.js";
const M = ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"], y = class y extends B {
  constructor() {
    super(...arguments), this.name = "", this.editScene = "", this.allowCustom = !0, this.allowPhoto = !0, this.allowEffectsPerLight = !0, this.sceneIds = [], this.dynamicSupported = !1, this.brightnessSupported = !0, this.brightnessModeSupported = !0, this.shuffleSupported = !1, this.spatialSupported = !1, this.spatial = !1, this.spatialDirty = !1, this.dynamic = !1, this.sceneBrightness = null, this.brightnessMode = "scene", this.sceneSpeed = 3, this.saving = !1, this.lights = {}, this.palette = [], this.focusX = 0.5, this.focusY = 0.5, this.error = "", this.room = "", this.initializedScene = "", this.lightsDirty = !1, this.removedLights = {}, this.spatialTarget = "", this.spatialBaseline = !1;
  }
  willUpdate(t) {
    var s, i, h, a, e, n;
    if (t.has("target")) {
      const p = JSON.stringify((s = this.target) == null ? void 0 : s.target), l = ((h = (i = this.target) == null ? void 0 : i.settings) == null ? void 0 : h.spatial_spread) ?? !1;
      (p !== this.spatialTarget || !this.spatialDirty) && (this.spatial = l), this.spatialTarget = p, this.spatialBaseline = l, this.spatialDirty = this.spatial !== l;
    }
    this.editScene ? ((a = this.savedScene) == null ? void 0 : a.id) === this.editScene && this.initializedScene !== this.editScene && (this.initializedScene = this.editScene, (e = this.photo) == null || e.close(), this.photo = void 0, this.cropped = void 0, this.palette = [], this.name = this.savedScene.name ?? "", this.dynamic = this.savedScene.dynamic ?? !1, this.sceneBrightness = this.savedScene.brightness ?? null, this.brightnessMode = this.savedScene.brightness_mode ?? "scene", this.sceneSpeed = this.savedScene.speed ?? 3, this.lights = structuredClone(((n = this.savedScene.custom) == null ? void 0 : n.lights) ?? {}), this.lightsDirty = !1, this.removedLights = {}) : this.initializedScene = "";
  }
  updated(t) {
    var s;
    t.has("editScene") && this.editScene && ((s = this.renderRoot.querySelector('input[name="scene-name"]')) == null || s.focus()), this.target && this.room !== this.target.id && (this.room = this.target.id, this.editScene || (this.lights = Object.fromEntries(this.target.lights.map((i) => [i, { colour: "#ffb880", brightness: 70 }])))), !this.allowPhoto && this.photo && (this.photo.close(), this.photo = void 0, this.cropped = void 0, this.palette = []), this.photo && (t.has("photo") || t.has("focusX") || t.has("focusY")) && this.crop(), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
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
      throw new Error(c((s = this.hass) == null ? void 0 : s.locale.language, "scene_edit_unavailable"));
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
    await navigator.clipboard.writeText(L("scene_library.activate", s, { scene: t }));
  }
  async reorder(t) {
    const { scene: s, target: i } = this.editContext();
    await S(this.hass).call("scene/reorder", { scene: s, target: i, direction: t });
  }
  async deleteSaved() {
    var h, a, e;
    const { scene: t, target: s } = this.editContext();
    if (!window.confirm(c((h = this.hass) == null ? void 0 : h.locale.language, "confirm_delete_scene"))) return;
    const i = this.editContext();
    if (i.scene !== t || JSON.stringify(i.target) !== JSON.stringify(s))
      throw new Error(c((a = this.hass) == null ? void 0 : a.locale.language, "target_unavailable"));
    await S(this.hass).call("scene/delete", { scene: t, target: s }), this.isConnected && this.editScene === t && JSON.stringify((e = this.target) == null ? void 0 : e.target) === JSON.stringify(s) && this.dispatchEvent(new CustomEvent("scene-deleted", { bubbles: !0, composed: !0 }));
  }
  async saveSpatial() {
    var h, a;
    const { scene: t, target: s } = this.editContext();
    if (!this.spatialSupported) throw new Error(c((h = this.hass) == null ? void 0 : h.locale.language, "scene_edit_unavailable"));
    const i = this.spatial;
    await S(this.hass).call("target/save", { target: s, spatial_spread: i }), this.isConnected && this.editScene === t && JSON.stringify((a = this.target) == null ? void 0 : a.target) === JSON.stringify(s) && (this.spatialBaseline = i, this.spatialDirty = this.spatial !== i);
  }
  crop() {
    var p;
    const t = this.renderRoot.querySelector("canvas");
    if (!t || !this.photo) return;
    const s = t.getContext("2d", { willReadFrequently: !0 });
    if (!s) throw new Error(c((p = this.hass) == null ? void 0 : p.locale.language, "canvas_unavailable"));
    const i = Math.max(480 / this.photo.width, 300 / this.photo.height), h = 480 / i, a = 300 / i;
    s.drawImage(this.photo, (this.photo.width - h) * this.focusX, (this.photo.height - a) * this.focusY, h, a, 0, 0, 480, 300), this.cropped = t;
    const e = s.getImageData(0, 0, 480, 300).data, n = /* @__PURE__ */ new Map();
    for (let l = 0; l < e.length; l += 64) {
      const m = "#" + [e[l], e[l + 1], e[l + 2]].map((b) => Math.min(255, Math.round(b / 32) * 32)).map((b) => b.toString(16).padStart(2, "0")).join("");
      n.set(m, (n.get(m) ?? 0) + 1);
    }
    this.palette = [...n].sort((l, g) => g[1] - l[1]).slice(0, 5).map(([l]) => l), this.editScene || this.assignPalette();
  }
  assignPalette() {
    this.lights = Object.fromEntries(Object.keys(this.lights).map((t, s) => [t, {
      ...this.lights[t],
      colour: this.palette[s % this.palette.length]
    }]));
  }
  async choose(t) {
    var h, a;
    if (!this.allowPhoto) return;
    const s = (h = t.target.files) == null ? void 0 : h[0];
    if (!s) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(s.type) || s.size > 20 * 1024 * 1024) throw new Error("JPEG / PNG / WebP, max 20 MB");
    const i = await createImageBitmap(s);
    if (!this.isConnected || !this.allowPhoto) {
      i.close();
      return;
    }
    (a = this.photo) == null || a.close(), this.photo = i;
  }
  blob(t) {
    return new Promise((s, i) => t.toBlob((h) => {
      var a;
      return h ? s(h) : i(new Error(c((a = this.hass) == null ? void 0 : a.locale.language, "webp_unavailable")));
    }, "image/webp", 0.8));
  }
  async save() {
    var b, _, x, k, E;
    const t = this.allowPhoto ? this.cropped : void 0;
    if (this.allowPhoto && this.photo && !t) throw new Error(c(this.hass.locale.language, "canvas_unavailable"));
    if (!this.editScene && !this.allowCustom && !t) throw new Error(c(this.hass.locale.language, "photo_required"));
    if (!this.editScene && !this.name.trim()) throw new Error(c(this.hass.locale.language, "name"));
    if (this.editScene && this.spatialSupported && this.spatialDirty)
      throw new Error(c(this.hass.locale.language, "save_room_distribution_first"));
    if (this.name.trim().length > 80) throw new Error(c(this.hass.locale.language, "name"));
    if (this.editScene && this.dynamic && !this.dynamicSupported) throw new Error(c(this.hass.locale.language, "dynamic_unavailable"));
    if (this.editScene && (this.brightnessSupported && this.sceneBrightness !== null && (!Number.isFinite(this.sceneBrightness) || this.sceneBrightness < 0 || this.sceneBrightness > 100) || this.dynamicSupported && (!Number.isInteger(this.sceneSpeed) || this.sceneSpeed < 1 || this.sceneSpeed > 5)))
      throw new Error(c(this.hass.locale.language, "invalid_playback_settings"));
    if (this.editScene && this.lightsDirty && !Object.keys(this.lights).length)
      throw new Error(c(this.hass.locale.language, "light_assignment_required"));
    if (this.editScene && this.lightsDirty && Object.keys(this.lights).some((o) => {
      var u;
      return !((u = this.target) != null && u.lights.includes(o));
    }))
      throw new Error(c(this.hass.locale.language, "light_assignment_outside_target"));
    if (this.editScene && this.lightsDirty && Object.values(this.lights).some((o) => !Number.isFinite(o.brightness) || o.brightness < 0 || o.brightness > 100 || o.kelvin !== void 0 && (!Number.isInteger(o.kelvin) || o.kelvin < 1e3 || o.kelvin > 1e4) || o.colour !== void 0 && !/^#[0-9a-f]{6}$/i.test(o.colour)))
      throw new Error(c(this.hass.locale.language, "invalid_light_settings"));
    const s = this.editScene, i = (b = this.target) == null ? void 0 : b.id, h = JSON.stringify((_ = this.target) == null ? void 0 : _.target), a = this.name.trim(), e = this.dynamic, n = Object.fromEntries(Object.entries(this.lights).map(([o, u]) => {
      var v, $, f, C;
      return [
        o,
        this.allowEffectsPerLight ? u : { ...u, effect: (C = (f = ($ = (v = this.savedScene) == null ? void 0 : v.custom) == null ? void 0 : $.lights) == null ? void 0 : f[o]) == null ? void 0 : C.effect }
      ];
    })), p = {
      ...this.brightnessSupported ? { brightness: this.sceneBrightness } : {},
      ...this.brightnessModeSupported ? { brightness_mode: this.brightnessMode } : {},
      ...this.dynamicSupported ? { speed: this.sceneSpeed } : {}
    }, l = this.editScene && ((k = (x = this.savedScene) == null ? void 0 : x.custom) != null && k.lights) && this.lightsDirty ? n : void 0, g = () => {
      var o, u;
      if (s && (!this.isConnected || !i || this.editScene !== s || ((o = this.target) == null ? void 0 : o.id) !== i || JSON.stringify(this.target.target) !== h))
        throw new Error(c((u = this.hass) == null ? void 0 : u.locale.language, "target_unavailable"));
    }, m = {};
    if (t)
      for (const o of ["card", "thumb"]) {
        const u = document.createElement("canvas");
        u.width = o === "card" ? 480 : 256, u.height = o === "card" ? 300 : 256;
        const v = u.getContext("2d");
        if (!v) throw new Error(c((E = this.hass) == null ? void 0 : E.locale.language, "canvas_unavailable"));
        o === "thumb" ? v.drawImage(t, 90, 0, 300, 300, 0, 0, 256, 256) : v.drawImage(t, 0, 0);
        const $ = await this.blob(u);
        g();
        const f = await this.hass.fetchWithAuth(`/api/scene_library/upload/${o}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: $
        });
        if (!f.ok) throw new Error(await f.text());
        m[o] = (await f.json()).id;
      }
    s ? (g(), await S(this.hass).call("scene/update", {
      scene: s,
      target: this.target.target,
      name: a,
      dynamic: e,
      ...p,
      ...t ? { uploads: m } : {},
      ...l ? { lights: l } : {}
    })) : await S(this.hass).call("scene/save", { target: this.target.target, custom: {
      name: { en: a, nl: a },
      type: t ? "photo" : "custom",
      lights: n,
      uploads: m
    } }), this.dispatchEvent(new CustomEvent("scene-saved", { bubbles: !0, composed: !0 }));
  }
  render() {
    var s, i, h, a;
    if (!this.hass || !this.target) return d;
    const t = (e) => c(this.hass.locale.language, e);
    return r`
      ${this.error ? r`<div class="error" role="alert">${this.error}</div>` : d}
      ${this.editScene ? r`<h3>${t("edit_scene")}</h3>` : d}
      <label>${t("name")}<input name="scene-name" maxlength="80" .value=${this.name} @input=${(e) => {
      this.name = e.target.value;
    }}></label>
      ${this.editScene ? r`<span class="muted">${t("default_scene_name")}</span>
        ${this.brightnessSupported ? r`<label>${t("scene_brightness")}<input type="number" min="0" max="100" step="any"
          .value=${this.sceneBrightness === null ? "" : String(this.sceneBrightness)} ?disabled=${this.brightnessMode === "keep"}
          @input=${(e) => {
      const n = e.target;
      this.sceneBrightness = n.value === "" ? null : n.valueAsNumber;
    }}></label>
          <span class="muted">${t("default_brightness")}</span>` : d}
        ${this.brightnessModeSupported ? r`<label>${t("brightness_mode")}<select .value=${this.brightnessMode}
          @change=${(e) => {
      this.brightnessMode = e.target.value;
    }}>
          ${["scene", "keep", "only_on"].map((e) => r`<option value=${e} ?selected=${e === this.brightnessMode}>${O(this.hass.locale.language, e)}</option>`)}</select></label>
          ${this.brightnessMode === "only_on" ? r`<span class="muted">${t("only_on")}</span>` : d}` : d}
        <label><input type="checkbox" .checked=${this.dynamic} ?disabled=${!this.dynamicSupported && !this.dynamic}
          @change=${(e) => {
      this.dynamic = e.target.checked;
    }}>${t("dynamic")}</label>
        ${this.dynamicSupported ? r`<label>${t("speed")}<input type="number" min="1" max="5" step="1" .value=${String(this.sceneSpeed)}
          @input=${(e) => {
      this.sceneSpeed = e.target.valueAsNumber;
    }}></label>` : d}
        ${this.shuffleSupported ? r`<p class="muted">${t("smart_shuffle_info")}</p>` : d}
        ${this.spatialSupported ? r`<section>
          <label><input type="checkbox" .checked=${this.spatial} ?disabled=${this.saving}
            @change=${(e) => {
      this.spatial = e.target.checked, this.spatialDirty = this.spatial !== this.spatialBaseline;
    }}>${t("spatial_spread")}</label>
          <p class="muted">${t("spatial_spread_room_hint")}</p>
          <button ?disabled=${this.saving || !this.spatialDirty} @click=${() => void this.editorAction(() => this.saveSpatial())}>${t("save_room_distribution")}</button>
        </section>` : d}
        ${this.dynamicSupported ? d : r`<span class="muted">${t("dynamic_unavailable")}</span>`}` : d}
      ${this.allowPhoto ? r`<label>${t("photo")}<input type="file" accept="image/jpeg,image/png,image/webp" @change=${(e) => void this.run(() => this.choose(e))}></label>` : d}
      ${this.allowPhoto && this.photo ? r`<canvas width="480" height="300"></canvas><div class="row">
        <input aria-label=${t("crop_horizontal")} type="range" min="0" max="1" step=".01" .value=${String(this.focusX)} @input=${(e) => {
      this.focusX = Number(e.target.value);
    }}>
        <input aria-label=${t("crop_vertical")} type="range" min="0" max="1" step=".01" .value=${String(this.focusY)} @input=${(e) => {
      this.focusY = Number(e.target.value);
    }}>
      </div><div class="row">${this.editScene ? d : this.palette.map((e, n) => r`<input type="color" aria-label=${`${t("colour")} ${n + 1}`} .value=${e} @change=${(p) => {
      this.palette = this.palette.map((l, g) => g === n ? p.target.value : l), this.assignPalette();
    }}>`)}</div>` : d}
      ${!this.editScene || (i = (s = this.savedScene) == null ? void 0 : s.custom) != null && i.lights ? r`<div class="lights">${Object.entries(this.lights).map(([e, n]) => {
      var p, l;
      return r`<div class="light"><span>${((p = this.hass.states[e]) == null ? void 0 : p.attributes.friendly_name) ?? e}</span>
        <input type="color" aria-label=${t("colour")} .value=${n.colour ?? "#ffb880"} @input=${(g) => this.setLight(e, { colour: g.target.value, kelvin: void 0 })}>
        <input type="range" aria-label=${t("brightness")} min="0" max="100" .value=${String(n.brightness)} @input=${(g) => this.setLight(e, { brightness: Number(g.target.value) })}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(n.kelvin ?? 3e3)} @change=${(g) => this.setLight(e, { kelvin: Number(g.target.value), colour: void 0 })}>
        ${this.allowEffectsPerLight ? r`<select aria-label=${t("effects")} .value=${n.effect ?? ""} @change=${(g) => this.setLight(e, { effect: g.target.value || void 0 })}>
          <option value="">—</option>${M.map((g) => r`<option value=${g}>${O(this.hass.locale.language, g)}</option>`)}</select>` : d}
        ${this.editScene ? r`<button data-remove-light=${e} ?disabled=${this.saving || Object.keys(this.lights).length <= 1}
          aria-label=${`${t("remove_light")} ${((l = this.hass.states[e]) == null ? void 0 : l.attributes.friendly_name) ?? e} (${e})`}
          @click=${() => void this.run(() => this.removeLight(e))}>${t("remove")}</button>` : d}
      </div>`;
    })}</div>` : d}
      ${this.editScene && ((a = (h = this.savedScene) == null ? void 0 : h.custom) != null && a.lights) ? r`
        <p class="muted">${t("unassigned_lights_hint")}</p>
        ${Object.keys(this.lights).some((e) => !this.target.lights.includes(e)) ? r`
          <p role="status">${t("light_assignment_outside_target")}</p>` : d}
        <div class="row">${this.target.lights.filter((e) => !(e in this.lights)).map((e) => {
      var n, p;
      return r`
          <button data-add-light=${e} ?disabled=${this.saving}
            aria-label=${`${t("add_light")} ${((n = this.hass.states[e]) == null ? void 0 : n.attributes.friendly_name) ?? e} (${e})`}
            @click=${() => void this.run(() => this.addLight(e))}>${t("add")} ${((p = this.hass.states[e]) == null ? void 0 : p.attributes.friendly_name) ?? e}</button>`;
    })}</div>` : d}
      <slot name="recent-scenes"></slot>
      ${!this.editScene && !this.allowCustom && !this.photo ? r`<p class="muted">${t("photo_required")}</p>` : d}
      <button data-save aria-label=${t("save")} ?disabled=${this.saving || !this.editScene && !this.allowCustom && (!this.allowPhoto || !this.photo)} @click=${() => void this.submit()}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ${this.editScene ? r`<button ?disabled=${this.saving} @click=${() => this.dispatchEvent(new CustomEvent("scene-edit-cancelled", { bubbles: !0, composed: !0 }))}>${t("cancel")}</button>
        <div class="row"><button ?disabled=${this.saving || this.sceneIds.indexOf(this.editScene) <= 0}
          @click=${() => void this.editorAction(() => this.reorder("up"))}>${t("move_scene_up")}</button>
        <button ?disabled=${this.saving || this.sceneIds.indexOf(this.editScene) < 0 || this.sceneIds.indexOf(this.editScene) >= this.sceneIds.length - 1}
          @click=${() => void this.editorAction(() => this.reorder("down"))}>${t("move_scene_down")}</button>
        <button ?disabled=${this.saving} @click=${() => void this.editorAction(() => this.copySavedAction())}>${t("copy_saved_action")}</button>
        <button ?disabled=${this.saving} @click=${() => void this.editorAction(() => this.deleteSaved())}>${t("delete")}</button></div>` : d}`;
  }
  setLight(t, s) {
    this.lights = { ...this.lights, [t]: { ...this.lights[t], ...s } }, this.editScene && (this.lightsDirty = !0);
  }
  async addLight(t) {
    var s, i, h, a, e;
    if (this.editContext(), !((i = (s = this.savedScene) == null ? void 0 : s.custom) != null && i.lights) || !((h = this.target) != null && h.lights.includes(t)) || t in this.lights)
      throw new Error(c((a = this.hass) == null ? void 0 : a.locale.language, "light_assignment_outside_target"));
    this.lights = { ...this.lights, [t]: this.removedLights[t] ?? { colour: "#ffb880", brightness: 70 } }, delete this.removedLights[t], this.lightsDirty = !0, await this.updateComplete, (e = [...this.renderRoot.querySelectorAll("[data-remove-light]")].find((n) => n.dataset.removeLight === t)) == null || e.focus();
  }
  async removeLight(t) {
    var a, e;
    if (this.editContext(), !(t in this.lights) || Object.keys(this.lights).length <= 1)
      throw new Error(c((a = this.hass) == null ? void 0 : a.locale.language, "light_assignment_required"));
    const { [t]: s, ...i } = this.lights;
    this.removedLights[t] = s, this.lights = i, this.lightsDirty = !0, await this.updateComplete, (e = [...this.renderRoot.querySelectorAll("[data-add-light]")].find((n) => n.dataset.addLight === t) ?? this.renderRoot.querySelector("[data-save]")) == null || e.focus();
  }
};
y.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, editScene: { type: String }, allowCustom: { type: Boolean }, allowPhoto: { type: Boolean }, allowEffectsPerLight: { type: Boolean }, savedScene: { attribute: !1 }, sceneIds: { attribute: !1 }, dynamicSupported: { type: Boolean }, brightnessSupported: { type: Boolean }, brightnessModeSupported: { type: Boolean }, shuffleSupported: { type: Boolean }, spatialSupported: { type: Boolean }, spatial: { state: !0 }, spatialDirty: { state: !0 }, name: { state: !0 }, dynamic: { state: !0 }, sceneBrightness: { state: !0 }, brightnessMode: { state: !0 }, sceneSpeed: { state: !0 }, saving: { state: !0 }, lights: { state: !0 }, photo: { state: !0 }, palette: { state: !0 }, focusX: { state: !0 }, focusY: { state: !0 }, error: { state: !0 } }, y.styles = [N, P`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
  `];
let w = y;
customElements.define("scene-library-create-view", w);
export {
  w as CreateView
};
