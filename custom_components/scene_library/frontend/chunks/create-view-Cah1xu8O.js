import { S as C, t as M, a as B, a9 as D, l as N, h as m, c as j, A as d, P as L, b as r, k as O, a6 as S, d as A, o as x } from "./room-BxH-OaQd.js";
const I = ["candle", "fireplace", "sparkle", "prism", "opal", "underwater", "cosmos", "thunderstorm", "breathe", "party-pulse", "glisten", "enchant", "sunbeam", "colour-loop", "random"], w = class w extends C {
  constructor() {
    super(...arguments), this.categoryOptions = [], this.categories = [], this.moodOptions = [], this.occasionOptions = [], this.styleOptions = [], this.moods = [], this.occasions = [], this.styles = [], this.roomDefault = !1, this.name = "", this.allowCustom = !0, this.allowPhoto = !0, this.allowEffectsPerLight = !0, this.dynamicSupported = !1, this.brightnessSupported = !0, this.brightnessModeSupported = !0, this.dynamic = !1, this.sceneBrightness = null, this.brightnessMode = "scene", this.sceneSpeed = 3, this.saving = !1, this.lights = {}, this.palette = [], this.focusX = 0.5, this.focusY = 0.5, this.error = "", this.lightsDirty = !1;
  }
  get canChoosePhoto() {
    return this.allowPhoto && (!this.definition || !D(this.definition.base_id ?? this.definition.id));
  }
  willUpdate(i) {
    var e, p, l, c, t, s, a, h;
    if (i.has("definition") || !this.hasUpdated) {
      (e = this.photo) == null || e.close(), this.photo = void 0, this.cropped = void 0, this.palette = [], this.name = ((p = this.definition) == null ? void 0 : p.name.en) ?? "", this.categories = [...((l = this.definition) == null ? void 0 : l.categories) ?? []], this.moods = [...((c = this.definition) == null ? void 0 : c.moods) ?? []], this.occasions = [...((t = this.definition) == null ? void 0 : t.occasions) ?? []], this.styles = [...((s = this.definition) == null ? void 0 : s.styles) ?? []], this.roomDefault = ((a = this.definition) == null ? void 0 : a.roomDefault) === !0;
      const o = (h = this.definition) == null ? void 0 : h.playback;
      this.dynamic = (o == null ? void 0 : o.dynamic) ?? !1, this.sceneBrightness = (o == null ? void 0 : o.brightness) ?? null, this.brightnessMode = (o == null ? void 0 : o.brightness_mode) ?? "scene", this.sceneSpeed = (o == null ? void 0 : o.speed) ?? 3;
      const u = this.definition ? this.definition.lightSlots ?? [] : [{ colour: "#ffb880", brightness: 70 }];
      this.lights = Object.fromEntries(u.flatMap((g, $) => g ? [[String($), g]] : [])), this.lightsDirty = !1;
    }
  }
  updated(i) {
    !this.canChoosePhoto && this.photo && (this.photo.close(), this.photo = void 0, this.cropped = void 0, this.palette = []), this.photo && (i.has("photo") || i.has("focusX") || i.has("focusY")) && this.crop(), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  disconnectedCallback() {
    var i;
    super.disconnectedCallback(), (i = this.photo) == null || i.close();
  }
  async run(i) {
    try {
      await i(), this.error = "";
    } catch (e) {
      this.error = await N(this.hass, e);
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
    var a;
    const i = this.renderRoot.querySelector("canvas");
    if (!i || !this.photo) return;
    const e = i.getContext("2d", { willReadFrequently: !0 });
    if (!e) throw new Error(m((a = this.hass) == null ? void 0 : a.locale.language, "canvas_unavailable"));
    const p = Math.max(480 / this.photo.width, 300 / this.photo.height), l = 480 / p, c = 300 / p;
    e.drawImage(this.photo, (this.photo.width - l) * this.focusX, (this.photo.height - c) * this.focusY, l, c, 0, 0, 480, 300), this.cropped = i;
    const t = e.getImageData(0, 0, 480, 300).data, s = /* @__PURE__ */ new Map();
    for (let h = 0; h < t.length; h += 64) {
      const u = "#" + [t[h], t[h + 1], t[h + 2]].map((g) => Math.min(255, Math.round(g / 32) * 32)).map((g) => g.toString(16).padStart(2, "0")).join("");
      s.set(u, (s.get(u) ?? 0) + 1);
    }
    this.palette = [...s].sort((h, o) => o[1] - h[1]).slice(0, 5).map(([h]) => h), this.definition || this.assignPalette();
  }
  assignPalette() {
    this.lights = Object.fromEntries(Object.keys(this.lights).map((i, e) => [i, {
      ...this.lights[i],
      colour: this.palette[e % this.palette.length]
    }]));
  }
  async choose(i) {
    var l, c;
    if (!this.canChoosePhoto) return;
    const e = (l = i.target.files) == null ? void 0 : l[0];
    if (!e) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(e.type) || e.size > 20 * 1024 * 1024) throw new Error("JPEG / PNG / WebP, max 20 MB");
    const p = await createImageBitmap(e);
    if (!this.isConnected || !this.canChoosePhoto) {
      p.close();
      return;
    }
    (c = this.photo) == null || c.close(), this.photo = p;
  }
  blob(i) {
    return new Promise((e, p) => i.toBlob((l) => {
      var c;
      return l ? e(l) : p(new Error(m((c = this.hass) == null ? void 0 : c.locale.language, "webp_unavailable")));
    }, "image/webp", 0.8));
  }
  async save() {
    var $, k;
    const i = this.canChoosePhoto ? this.cropped : void 0;
    if (this.canChoosePhoto && this.photo && !i) throw new Error(m(this.hass.locale.language, "canvas_unavailable"));
    if (!this.definition && !this.allowCustom && !i) throw new Error(m(this.hass.locale.language, "photo_required"));
    if (!this.name.trim() || this.name.trim().length > 80) throw new Error(m(this.hass.locale.language, "name"));
    if (this.dynamic && !this.dynamicSupported) throw new Error(m(this.hass.locale.language, "dynamic_unavailable"));
    if (this.definition && (this.brightnessSupported && this.sceneBrightness !== null && (!Number.isFinite(this.sceneBrightness) || this.sceneBrightness < 0 || this.sceneBrightness > 100) || this.dynamicSupported && (!Number.isInteger(this.sceneSpeed) || this.sceneSpeed < 1 || this.sceneSpeed > 5)))
      throw new Error(m(this.hass.locale.language, "invalid_playback_settings"));
    if (Object.values(this.lights).some((n) => !Number.isFinite(n.brightness) || n.brightness < 0 || n.brightness > 100 || n.kelvin !== void 0 && (!Number.isInteger(n.kelvin) || n.kelvin < 1e3 || n.kelvin > 1e4) || n.colour !== void 0 && !/^#[0-9a-f]{6}$/i.test(n.colour)))
      throw new Error(m(this.hass.locale.language, "invalid_light_settings"));
    const e = this.definition, p = this.name.trim(), l = this.dynamic, c = this.categories, t = {
      ...this.moodOptions.length ? { moods: this.moods } : {},
      ...this.occasionOptions.length ? { occasions: this.occasions } : {},
      ...this.styleOptions.length ? { styles: this.styles } : {},
      ...this.roomDefault || e != null && e.roomDefault ? { roomDefault: this.roomDefault } : {}
    }, s = Object.fromEntries(Object.entries(this.lights).map(([n, b]) => {
      var y, v, f;
      return [
        n,
        this.allowEffectsPerLight ? b : { ...b, effect: (f = (v = (y = this.definition) == null ? void 0 : y.lightSlots) == null ? void 0 : v[Number(n)]) == null ? void 0 : f.effect }
      ];
    })), a = {
      ...this.brightnessSupported ? { brightness: this.sceneBrightness } : {},
      ...this.brightnessModeSupported ? { brightness_mode: this.brightnessMode } : {},
      ...this.dynamicSupported ? { speed: this.sceneSpeed } : {}
    }, h = () => {
      var n;
      if (!this.isConnected || this.definition !== e || i && !this.canChoosePhoto)
        throw new Error(m((n = this.hass) == null ? void 0 : n.locale.language, "scene_edit_unavailable"));
    }, o = {};
    if (i)
      for (const n of ["card", "thumb"]) {
        const b = document.createElement("canvas");
        b.width = n === "card" ? 480 : 256, b.height = n === "card" ? 300 : 256;
        const y = b.getContext("2d");
        if (!y) throw new Error(m(($ = this.hass) == null ? void 0 : $.locale.language, "canvas_unavailable"));
        n === "thumb" ? y.drawImage(i, 90, 0, 300, 300, 0, 0, 256, 256) : y.drawImage(i, 0, 0);
        const v = await this.blob(b);
        h();
        const f = await this.hass.fetchWithAuth(`/api/scene_library/upload/${n}`, {
          method: "POST",
          headers: { "Content-Type": "image/webp" },
          body: v
        });
        if (!f.ok) {
          const P = await f.text(), E = f.headers.get("X-Scene-Library-Error");
          throw Object.assign(new Error(P), E ? { translation_domain: "scene_library", translation_key: E } : {});
        }
        o[n] = (await f.json()).id;
      }
    h();
    const u = Object.keys(s).map(Number), g = Array.from({ length: Math.max(-1, ...u) + 1 }, (n, b) => s[b] ?? null);
    await j(this.hass).call("catalog/save", {
      ...e ? { scene: e.id } : {},
      name: p,
      ...this.categoryOptions.length || (k = e == null ? void 0 : e.categories) != null && k.length ? { categories: c } : {},
      ...t,
      ...!e || this.lightsDirty ? { slots: g } : {},
      ...i ? { uploads: o } : {},
      ...e ? { playback: { ...a, dynamic: l } } : {}
    }), this.dispatchEvent(new CustomEvent("scene-saved", { bubbles: !0, composed: !0 }));
  }
  render() {
    if (!this.hass) return d;
    const i = this.hass.locale.language, e = (t) => m(i, t), p = (t, s, a, h) => {
      const o = [.../* @__PURE__ */ new Set([...s, ...a])].sort((u, g) => x(i, u).localeCompare(x(i, g)));
      return o.length ? r`<details><summary>${e(t)}</summary><div class="category-options">
        ${o.map((u) => r`<label><input type="checkbox" .checked=${a.includes(u)}
          @change=${(g) => h(u, g.target.checked)}>${x(i, u)}</label>`)}
      </div></details>` : d;
    }, l = (t, s, a) => a ? [.../* @__PURE__ */ new Set([...t, s])] : t.filter((h) => h !== s), c = !!this.definition && L.includes(this.definition.id);
    return r`
      ${this.error ? r`<div class="error" role="alert">${this.error}</div>` : d}
      <label>${e("name")}<input name="scene-name" maxlength="80" .value=${this.name} @input=${(t) => {
      this.name = t.target.value;
    }}></label>
      ${p("moods", this.moodOptions, this.moods, (t, s) => {
      this.moods = l(this.moods, t, s);
    })}
      ${p("occasions", this.occasionOptions, this.occasions, (t, s) => {
      this.occasions = l(this.occasions, t, s);
    })}
      ${p("styles", [
      ...this.categoryOptions.filter((t) => {
        var s;
        return t !== ((s = this.definition) == null ? void 0 : s.category);
      }),
      ...this.styleOptions.filter((t) => {
        var s;
        return t !== ((s = this.definition) == null ? void 0 : s.style);
      })
    ], [...this.categories, ...this.styles], (t, s) => {
      (this.categoryOptions.includes(t) || this.categories.includes(t)) && (this.categories = l(this.categories, t, s)), (this.styleOptions.includes(t) || this.styles.includes(t)) && (this.styles = l(this.styles, t, s));
    })}
      <label><input type="checkbox" name="room-default" .checked=${c || this.roomDefault} ?disabled=${c}
        @change=${(t) => {
      this.roomDefault = t.target.checked;
    }}>${e("default_scenes")}</label>
      ${c ? d : r`<span class="muted">${e("room_default_help")}</span>`}
      ${this.definition ? r`
        ${this.brightnessSupported ? r`<label>${e("scene_brightness")}<input type="number" min="0" max="100" step="any"
          .value=${this.sceneBrightness === null ? "" : String(this.sceneBrightness)} ?disabled=${this.brightnessMode === "keep"}
          @input=${(t) => {
      const s = t.target;
      this.sceneBrightness = s.value === "" ? null : s.valueAsNumber;
    }}></label>
          <span class="muted">${e("default_brightness")}</span>` : d}
        ${this.brightnessModeSupported ? r`<label>${e("brightness_mode")}<select .value=${this.brightnessMode}
          @change=${(t) => {
      this.brightnessMode = t.target.value;
    }}>
          ${["scene", "keep", "only_on"].map((t) => r`<option value=${t} ?selected=${t === this.brightnessMode}>${O(this.hass.locale.language, t)}</option>`)}</select></label>
          ${this.brightnessMode === "only_on" ? r`<span class="muted">${e("only_on")}</span>` : d}` : d}
        <label><input type="checkbox" .checked=${this.dynamic} ?disabled=${!this.dynamicSupported && !this.dynamic}
          @change=${(t) => {
      this.dynamic = t.target.checked;
    }}>${e("dynamic")}</label>
        ${this.dynamicSupported ? r`<label>${e("speed")}<input type="number" min="1" max="5" step="1" .value=${String(this.sceneSpeed)}
          @input=${(t) => {
      this.sceneSpeed = t.target.valueAsNumber;
    }}></label>` : d}
        ${this.dynamicSupported ? d : r`<span class="muted">${e("dynamic_unavailable")}</span>`}` : d}
      ${this.canChoosePhoto ? r`<label>${e("photo")}<input type="file" accept="image/jpeg,image/png,image/webp" @change=${(t) => void this.run(() => this.choose(t))}></label>` : d}
      ${this.canChoosePhoto && this.photo ? r`<canvas width="480" height="300"></canvas><div class="row">
        <input aria-label=${e("crop_horizontal")} type="range" min="0" max="1" step=".01" .value=${String(this.focusX)} style=${S(this.focusX, 0, 1)} @input=${(t) => {
      this.focusX = Number(t.target.value);
    }}>
        <input aria-label=${e("crop_vertical")} type="range" min="0" max="1" step=".01" .value=${String(this.focusY)} style=${S(this.focusY, 0, 1)} @input=${(t) => {
      this.focusY = Number(t.target.value);
    }}>
      </div><div class="row">${this.definition ? d : this.palette.map((t, s) => r`<input type="color" aria-label=${`${e("colour")} ${s + 1}`} .value=${t} @change=${(a) => {
      this.palette = this.palette.map((h, o) => o === s ? a.target.value : h), this.assignPalette();
    }}>`)}</div>` : d}
      ${!this.definition || this.definition.lightSlots ? r`<p class="muted">${e("light_slots_hint")}</p>
        <div class="lights">${Object.entries(this.lights).map(([t, s]) => r`<div class="light"><span>${e("light_slot")} ${Number(t) + 1}</span>
        <input type="color" aria-label=${e("colour")} .value=${s.colour ?? "#ffb880"} @input=${(a) => this.setLight(t, { colour: a.target.value, kelvin: void 0 })}>
        <input type="range" aria-label=${e("brightness")} min="0" max="100" .value=${String(s.brightness)} style=${S(s.brightness, 0, 100)} @input=${(a) => this.setLight(t, { brightness: Number(a.target.value) })}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(s.kelvin ?? 3e3)} @change=${(a) => this.setLight(t, { kelvin: Number(a.target.value), colour: void 0 })}>
        ${this.allowEffectsPerLight ? r`<select aria-label=${e("effects")} .value=${s.effect ?? ""} @change=${(a) => this.setLight(t, { effect: a.target.value || void 0 })}>
          <option value="">—</option>${I.map((a) => r`<option value=${a}>${O(this.hass.locale.language, a)}</option>`)}</select>` : d}
        <button ?disabled=${this.saving || Object.keys(this.lights).length <= 1}
          aria-label=${`${e("remove")} ${e("light_slot")} ${Number(t) + 1}`}
          @click=${() => {
      const a = { ...this.lights };
      delete a[t], this.lights = a, this.lightsDirty = !0;
    }}>${e("remove")}</button>
      </div>`)}</div><button ?disabled=${this.saving || Object.keys(this.lights).length >= 256}
        @click=${() => {
      const t = Array.from({ length: 256 }, (s, a) => a).find((s) => !(s in this.lights));
      t !== void 0 && (this.lights = { ...this.lights, [t]: { colour: this.palette[t % this.palette.length] ?? "#ffb880", brightness: 70 } }, this.lightsDirty = !0);
    }}>${e("add_light_slot")}</button>` : d}
      ${!this.definition && !this.allowCustom && !this.photo ? r`<p class="muted">${e("photo_required")}</p>` : d}
      <button data-save aria-label=${e("save")} ?disabled=${this.saving || !this.definition && !this.allowCustom && !this.photo}
        @click=${() => void this.submit()}><ha-icon icon="mdi:content-save"></ha-icon></button>`;
  }
  setLight(i, e) {
    this.lights = { ...this.lights, [i]: { ...this.lights[i], ...e } }, this.lightsDirty = !0;
  }
};
w.properties = {
  definition: { attribute: !1 },
  categoryOptions: { attribute: !1 },
  categories: { state: !0 },
  hass: { attribute: !1 },
  allowCustom: { type: Boolean },
  allowPhoto: { type: Boolean },
  moodOptions: { attribute: !1 },
  occasionOptions: { attribute: !1 },
  styleOptions: { attribute: !1 },
  moods: { state: !0 },
  occasions: { state: !0 },
  styles: { state: !0 },
  roomDefault: { state: !0 },
  allowEffectsPerLight: { type: Boolean },
  dynamicSupported: { type: Boolean },
  brightnessSupported: { type: Boolean },
  brightnessModeSupported: { type: Boolean },
  name: { state: !0 },
  dynamic: { state: !0 },
  sceneBrightness: { state: !0 },
  brightnessMode: { state: !0 },
  sceneSpeed: { state: !0 },
  saving: { state: !0 },
  lights: { state: !0 },
  photo: { state: !0 },
  palette: { state: !0 },
  focusX: { state: !0 },
  focusY: { state: !0 },
  error: { state: !0 }
}, w.styles = [M, B`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
    .category-options { display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:4px 12px }
    .category-options label { display:flex;align-items:center;margin:3px 0 }
  `];
let _ = w;
A("scene-library-create-view", _);
export {
  _ as CreateView
};
