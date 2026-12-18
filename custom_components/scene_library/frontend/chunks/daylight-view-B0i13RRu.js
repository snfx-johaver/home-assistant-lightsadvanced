import { i as N, t as O, a as q, h as g, c as m, A as r, b as o, z as w, B as k, e as A } from "./room-Bd5XBm7V.js";
import "./sun-dial-BYL2YuZT.js";
const E = (f) => "anchor" in f ? `sunset:${f.offset ?? 0}` : f.time, p = class p extends N {
  constructor() {
    super(...arguments), this.config = {}, this.profile = {}, this.samples = [], this.error = "", this.readOnly = !1, this.room = "", this.latestRun = 0;
  }
  show(t) {
    return g(this.config, `daylight.show_${t}`) !== !1;
  }
  get settingsAvailable() {
    var t;
    return !!this.target && ((t = this.loadedTarget) == null ? void 0 : t.id) === this.target.id && !this.readOnly && g(this.config, "daylight.allow_settings") !== "never";
  }
  get canEditSettings() {
    var t, e;
    return this.settingsAvailable && ((e = (t = this.hass) == null ? void 0 : t.user) == null ? void 0 : e.is_admin) === !0;
  }
  control(t) {
    this.readOnly || this.run(t);
  }
  updated() {
    this.hass && this.target && this.room !== this.target.id && (this.room = this.target.id, this.run(() => this.load())), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  async run(t) {
    const e = ++this.latestRun;
    try {
      await t(), e === this.latestRun && (this.error = "");
    } catch (s) {
      const i = await this.errorMessage(s);
      e === this.latestRun && (this.error = i);
    }
  }
  async errorMessage(t) {
    if (!t || typeof t != "object") return String(t);
    const e = "message" in t && typeof t.message == "string" ? t.message : String(t), s = this.hass;
    if (!(s != null && s.loadBackendTranslation) || !("translation_domain" in t) || t.translation_domain !== "scene_library" || !("translation_key" in t) || typeof t.translation_key != "string" || !t.translation_key.startsWith("daylight_profile_")) return e;
    const i = "translation_placeholders" in t ? t.translation_placeholders : void 0, a = i && typeof i == "object" ? Object.fromEntries(Object.entries(i).filter(([, n]) => typeof n == "string")) : void 0, l = `component.scene_library.exceptions.${t.translation_key}.message`;
    return s.loadBackendTranslation("exceptions", "scene_library").then((n) => n(l, a) || e, () => e);
  }
  async load() {
    var s;
    const t = this.target, e = await m(this.hass).call("daylight/profiles");
    !this.isConnected || ((s = this.target) == null ? void 0 : s.id) !== t.id || (this.loadedTarget = t, this.slotDraft = void 0, this.slotError = void 0, this.profile = Object.values(e.profiles).find((i) => JSON.stringify(i.target) === JSON.stringify(t.target)) ?? { ...e.defaults, target: t.target }, await this.preview());
  }
  async preview() {
    var s, i, a;
    const t = this.profile, e = (s = this.target) == null ? void 0 : s.id;
    try {
      const l = await m(this.hass).call("daylight/preview", { profile: t });
      this.profile === t && ((i = this.target) == null ? void 0 : i.id) === e && (this.samples = l);
    } catch (l) {
      if (this.profile === t && ((a = this.target) == null ? void 0 : a.id) === e) throw l;
    }
  }
  change(t, e) {
    this.canEditSettings && (t === "curve_source" && (this.slotDraft = void 0, this.slotError = void 0), this.profile = { ...this.profile, [t]: e }, this.run(() => this.preview()));
  }
  get slots() {
    return Array.isArray(this.profile.timeslots) ? this.profile.timeslots : [];
  }
  focusSlotControl(t) {
    this.updateComplete.then(() => {
      var e;
      return (e = this.renderRoot.querySelector(t)) == null ? void 0 : e.focus();
    });
  }
  editSlot(t) {
    !this.canEditSettings || this.slotDraft || (this.slotError = void 0, this.slotDraft = { index: t, sunset: !!this.slots[t] && "anchor" in this.slots[t] }, this.focusSlotControl('[name="slot-timing"]'));
  }
  editDialSlot(t) {
    const e = t.detail, s = this.slots[e];
    !this.canEditSettings || this.profile.curve_source !== "timeslots" || this.slotDraft || !s || !("time" in s) || (this.slotError = void 0, this.slotDraft = { index: e, sunset: !1, dial: !0 }, this.focusSlotControl('.dial-slot [name="time"]'));
  }
  moveDialSlot(t) {
    var a;
    const { handle: e, time: s } = t.detail, i = this.slots[e.index];
    if (!(!this.canEditSettings || this.profile.curve_source !== "timeslots" || this.slotDraft || i !== e.slot || !("time" in i) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(s)) && !this.applySlot(e.index, { ...i, time: s })) {
      const l = (a = this.renderRoot.querySelector(".slots")) == null ? void 0 : a.closest("details");
      l && (l.open = !0);
    }
  }
  closeSlot(t) {
    var s;
    const e = (s = this.slotDraft) == null ? void 0 : s.dial;
    this.slotDraft = void 0, this.slotError = void 0, e ? this.updateComplete.then(() => {
      var i;
      return (i = this.renderRoot.querySelector("scene-library-sun-dial")) == null ? void 0 : i.focusHandle(t);
    }) : this.focusSlotControl(t < 0 ? "#add-slot" : `#edit-slot-${t}`);
  }
  updateSlots(t) {
    const e = new Set(t.flatMap((s) => "time" in s ? [s.time] : []));
    return e.size < 2 && !e.has("00:00") ? (this.slotError = "fixed_slots_required", !1) : (this.slotError = void 0, this.change("timeslots", t), !0);
  }
  removeSlot(t) {
    if (!this.canEditSettings || this.slotDraft) return;
    const e = this.slots.filter((s, i) => i !== t);
    this.updateSlots(e) && this.focusSlotControl(
      t < e.length ? `#edit-slot-${t}` : "#add-slot"
    );
  }
  submitSlot(t) {
    t.preventDefault();
    const e = t.currentTarget, s = this.slotDraft;
    if (!this.canEditSettings || this.profile.curve_source !== "timeslots" || !s || !e.reportValidity()) return;
    const i = new FormData(e);
    if (s.dial) {
      const c = this.slots[s.index];
      c && "time" in c && this.applySlot(s.index, { ...c, time: String(i.get("time")) }) && this.closeSlot(s.index);
      return;
    }
    const a = { kelvin: Number(i.get("kelvin")), brightness: Number(i.get("brightness")) }, l = s.sunset ? { ...a, anchor: "sunset", offset: Number(i.get("offset")) * 60 } : { ...a, time: String(i.get("time")) }, n = s.index < 0 ? this.slots.length : s.index;
    this.applySlot(s.index, l) && this.closeSlot(n);
  }
  applySlot(t, e) {
    if (this.slots.some((i, a) => a !== t && E(i) === E(e)))
      return this.slotError = "duplicate_time_slot", !1;
    const s = t < 0 ? [...this.slots, e] : this.slots.map((i, a) => a === t ? e : i);
    return this.updateSlots(s);
  }
  slotEditor(t) {
    const e = this.slotDraft, s = e && this.slots[e.index];
    return o`<section class="slots" aria-labelledby="slot-heading">
      <h3 id="slot-heading">${t("time_slots")}</h3>
      <ol>${this.slots.map((i, a) => o`<li>
        <span>${"time" in i ? i.time : `${t("sunset_anchor")} (${(i.offset ?? 0) / 60} ${t("minutes")})`}
          &middot; ${i.kelvin} K &middot; ${i.brightness}%</span>
        <button id="edit-slot-${a}" type="button" ?disabled=${!!e}
          aria-label=${`${t("edit_time_slot")} ${a + 1}`} @click=${() => this.editSlot(a)}>${t("edit_time_slot")}</button>
        <button type="button" ?disabled=${!!e} aria-label=${`${t("remove_time_slot")} ${a + 1}`}
          @click=${() => this.removeSlot(a)}>${t("remove")}</button>
      </li>`)}</ol>
      ${e != null && e.dial ? r : e ? o`<form @submit=${this.submitSlot}><fieldset>
        <legend>${e.index < 0 ? t("add_time_slot") : `${t("edit_time_slot")} ${e.index + 1}`}</legend>
        <label>${t("time_slot_type")}<select name="slot-timing"
          @change=${(i) => {
      this.slotDraft = { ...e, sunset: i.target.value === "sunset" };
    }}>
          <option value="fixed" .selected=${!e.sunset}>${t("fixed_time")}</option>
          <option value="sunset" .selected=${e.sunset}>${t("sunset_anchor")}</option>
        </select></label>
        ${e.sunset ? o`<label>${t("sunset_slot_offset")}<input name="offset" type="number" step="any"
          min="-1440" max="1440" required .value=${String(s && "anchor" in s ? (s.offset ?? 0) / 60 : 0)}></label>` : o`<label>${t("fixed_time")}<input name="time" type="time" required .value=${s && "time" in s ? s.time : ""}></label>`}
        <label>${t("slot_temperature")}<input name="kelvin" type="number" min="1000" max="10000" step="any"
          required .value=${String((s == null ? void 0 : s.kelvin) ?? "")}></label>
        <label>${t("slot_brightness")}<input name="brightness" type="number" min="0" max="100" step="any"
          required .value=${String((s == null ? void 0 : s.brightness) ?? "")}></label>
        <button type="submit">${t("apply_time_slot")}</button>
        <button type="button" @click=${() => this.closeSlot(e.index)}>${t("cancel")}</button>
      </fieldset></form>` : o`<button id="add-slot" type="button" @click=${() => this.editSlot(-1)}>${t("add_time_slot")}</button>`}
      ${this.slotError && !(e != null && e.dial) ? o`<div role="alert">${t(this.slotError)}</div>` : r}
    </section>`;
  }
  render() {
    var v, y, S, x;
    if (!this.hass || !this.target) return r;
    const t = (h) => A(this.hass.locale.language, h), e = (v = this.hass.config) == null ? void 0 : v.latitude, s = (y = this.hass.config) == null ? void 0 : y.longitude, i = typeof e == "number" && Number.isFinite(e) && Math.abs(e) <= 90 && typeof s == "number" && Number.isFinite(s) && Math.abs(s) <= 180, a = {
      "mdi:thermometer": ["min_brightness", "max_brightness", "min_color_temp", "max_color_temp", "prefer_rgb_color", "use_xy_for_color_temp"],
      "mdi:chart-bell-curve": ["brightness_mode", "brightness_mode_time_dark", "brightness_mode_time_light", "color_temp_mode", "color_temp_mode_time_dark", "color_temp_mode_time_light", "curve_source", "auto_adjust_sunset"],
      "mdi:weather-sunset": ["sunrise_time", "min_sunrise_time", "max_sunrise_time", "sunrise_offset", "sunset_time", "min_sunset_time", "max_sunset_time", "sunset_offset"],
      "mdi:weather-night": ["sleep_brightness", "sleep_rgb_or_color_temp", "sleep_color_temp", "sleep_transition", "transition_until_sleep", "intensity_floor"],
      "mdi:clock": ["interval", "transition", "initial_transition", "adapt_delay", "only_once"],
      "mdi:hand-back-right": ["take_over_control", "take_over_control_mode", "detect_non_ha_changes", "detect_color_mode_changes", "autoreset_control_seconds", "adapt_only_on_bare_turn_on", "manual_control_on_external_turn_on", "reset_manual_control_on_sleep_mode_change"],
      "mdi:tune": ["intercept", "multi_light_intercept", "separate_turn_on_commands", "send_split_delay", "skip_redundant_commands", "include_config_in_attributes", "expand_light_groups"],
      "mdi:brightness-auto": ["lux_sensor", "low_lux", "high_lux", "daylight_max_brightness", "weather_entity", "cloudy_boost", "brightness_offset", "kelvin_offset", "schedule_entity", "turn_off_at_minimum"]
    }, l = g(this.config, "daylight.dial_size"), n = this.canEditSettings && this.profile.curve_source === "timeslots", c = n ? this.slots.flatMap((h, u) => {
      if (!("time" in h)) return [];
      const [_, D] = h.time.split(":").map(Number);
      return [{ index: u, hour: _ + D / 60, label: `${t("edit_time_slot")} ${u + 1}: ${h.time}`, slot: h }];
    }) : [], d = (S = this.slotDraft) != null && S.dial ? this.slotDraft : void 0, b = n && d ? this.slots[d.index] : void 0;
    return o`<scene-library-sun-dial class=${l === "small" ? "dial-small" : l === "large" ? "dial-large" : ""} .samples=${this.samples}
      .handles=${c} .editing=${!!this.slotDraft} .selectedHandle=${d == null ? void 0 : d.index}
      @dial-slot-select=${this.editDialSlot} @dial-slot-move=${this.moveDialSlot}></scene-library-sun-dial>
      ${d && b && "time" in b ? o`<form class="dial-slot" @submit=${this.submitSlot}>
        <label>${t("fixed_time")}<input name="time" type="time" required .value=${b.time}></label>
        <button type="submit">${t("apply_time_slot")}</button>
        <button type="button" @click=${() => this.closeSlot(d.index)}>${t("cancel")}</button>
        ${this.slotError ? o`<div role="alert">${t(this.slotError)}</div>` : r}
      </form>` : r}
      ${this.error ? o`<div class="error" role="alert">${this.error}</div>` : r}
      ${this.profile.curve_source === "timeslots" && !i ? o`<div role="status"><ha-icon icon="mdi:information-outline"></ha-icon> ${t("location_missing")}</div>` : this.profile.curve_source === "timeslots" && !this.profile.anchors_confirmed && this.canEditSettings ? o`
          <div role="status"><p>${t("location_confirmation")}</p>
            <p>${e}, ${s}</p>
            <button @click=${() => this.change("anchors_confirmed", !0)}>${t("confirm_location")}</button>
          </div>` : r}
      ${this.readOnly ? r : o`<div class="row"><button aria-label=${t("daylight")} @click=${() => this.control(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-natural-light" }))}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>
      ${this.show("sleep") ? o`<button aria-label=${t("sleep")} @click=${() => this.control(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-sleep" }))}><ha-icon icon="mdi:weather-night"></ha-icon></button>` : r}
      ${this.show("resume") ? o`<button aria-label=${t("resume")} @click=${() => this.control(() => m(this.hass).call("daylight/resume", { target: this.target.target }))}><ha-icon icon="mdi:hand-back-right-off"></ha-icon></button>` : r}
      ${this.show("routines") ? ["wake_up", "wind_down"].map((h) => o`<button aria-label=${w(this.hass.locale.language, h)} @click=${() => this.control(() => m(this.hass).call("daylight/routine", { target: this.target.target, routine: h }))}><ha-icon icon=${h === "wake_up" ? "mdi:weather-sunset-up" : "mdi:weather-sunset-down"}></ha-icon></button>`) : r}</div>`}
      ${this.canEditSettings ? o`
        ${this.show("intensity") ? o`<label>${t("brightness")}<input type="range" min="0" max="100" .value=${String(this.profile.intensity ?? 100)}
          @change=${(h) => this.change("intensity", Number(h.target.value))}></label>` : r}
        ${Object.entries(a).map(([h, u]) => o`<details><summary><ha-icon icon=${h}></ha-icon>
          ${u.includes("curve_source") && this.profile.curve_source === "timeslots" ? t("time_slots") : r}</summary><div class="options">
          ${u.map((_) => _ === "curve_source" && !this.show("curve_source") ? r : this.field(_))}
        </div>${u.includes("curve_source") && this.profile.curve_source === "timeslots" ? this.slotEditor(t) : r}</details>`)}
        <button aria-label=${t("save")} ?disabled=${!!this.slotDraft} @click=${() => {
      this.canEditSettings && !this.slotDraft && this.control(() => m(this.hass).call("daylight/profiles", { action: "save", target: this.target.target, profile: this.profile }));
    }}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : this.settingsAvailable && ((x = this.hass.user) == null ? void 0 : x.is_admin) === !1 && g(this.config, "access.hide_admin_settings_for_non_admins") === !1 ? o`<p role="status">${t("admin_settings_required")}</p>` : r}`;
  }
  field(t) {
    var l;
    const e = this.profile[t], s = {
      brightness_mode: ["default", "linear", "tanh"],
      color_temp_mode: ["default", "linear", "tanh"],
      curve_source: ["sun", "timeslots"],
      sleep_rgb_or_color_temp: ["color_temp", "rgb_color"],
      intensity_floor: ["sleep", "minimum"],
      take_over_control_mode: ["pause_all", "pause_changed"]
    }, i = ((l = this.hass) == null ? void 0 : l.locale.language) ?? "en", a = w(i, t);
    return o`<label>${a}${t === "curve_source" ? o`<select @change=${(n) => this.change(t, n.target.value)}>
      ${s[t].map((n) => o`<option value=${n} .selected=${String(e) === n}>${k(i, n)}</option>`)}</select>` : s[t] ? o`<select .value=${String(e)} @change=${(n) => this.change(t, n.target.value)}>
      ${s[t].map((n) => o`<option value=${n}>${k(i, n)}</option>`)}</select>` : typeof e == "boolean" ? o`<input type="checkbox" .checked=${e} @change=${(n) => this.change(t, n.target.checked)}>` : o`<input type=${typeof e == "number" ? "number" : t.endsWith("_time") ? "time" : "text"} .value=${e == null ? "" : String(e)}
        @change=${(n) => {
      const c = n.target;
      this.change(t, typeof e == "number" ? Number(c.value) : c.value || null);
    }}>`}
      </label>`;
  }
};
p.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, config: { attribute: !1 }, profile: { state: !0 }, samples: { state: !0 }, error: { state: !0 }, readOnly: { type: Boolean }, slotDraft: { state: !0 }, slotError: { state: !0 } }, p.styles = [O, q`
    label { display:grid; gap:6px; margin:12px 0 } .options { display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px }
    summary { cursor:pointer; padding:16px } details { border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:12px 0;padding:0 12px }
    .dial-small { max-width:260px } .dial-large { max-width:500px }
    .slots { margin-block:12px } .slots li { margin-block:8px }
    .slots button { margin:4px } .slots fieldset { min-inline-size:0 }
    .slots input,.slots select { max-inline-size:100%;box-sizing:border-box }
    .dial-slot { margin-inline:auto;max-width:380px }
  `];
let $ = p;
customElements.define("scene-library-daylight-view", $);
export {
  $ as DaylightView
};
