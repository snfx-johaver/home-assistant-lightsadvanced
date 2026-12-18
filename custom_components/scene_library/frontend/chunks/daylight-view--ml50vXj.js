import { i as y, t as x, a as S, g, c as u, A as h, b as o, o as b, p as $, e as w } from "./room-zfKT_zDo.js";
import "./sun-dial-4l4o7wey.js";
const v = (m) => "anchor" in m ? `sunset:${m.offset ?? 0}` : m.time, d = class d extends y {
  constructor() {
    super(...arguments), this.config = {}, this.profile = {}, this.samples = [], this.error = "", this.readOnly = !1, this.room = "";
  }
  show(t) {
    return g(this.config, `daylight.show_${t}`) !== !1;
  }
  get canEditSettings() {
    var t, e, s;
    return !!this.target && ((t = this.loadedTarget) == null ? void 0 : t.id) === this.target.id && !this.readOnly && ((s = (e = this.hass) == null ? void 0 : e.user) == null ? void 0 : s.is_admin) === !0 && g(this.config, "daylight.allow_settings") !== "never";
  }
  control(t) {
    this.readOnly || this.run(t);
  }
  updated() {
    this.hass && this.target && this.room !== this.target.id && (this.room = this.target.id, this.run(() => this.load())), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  async run(t) {
    try {
      await t(), this.error = "";
    } catch (e) {
      this.error = String(e);
    }
  }
  async load() {
    var s;
    const t = this.target, e = await u(this.hass).call("daylight/profiles");
    !this.isConnected || ((s = this.target) == null ? void 0 : s.id) !== t.id || (this.loadedTarget = t, this.slotDraft = void 0, this.slotError = void 0, this.profile = Object.values(e.profiles).find((i) => JSON.stringify(i.target) === JSON.stringify(t.target)) ?? { ...e.defaults, target: t.target }, await this.preview());
  }
  async preview() {
    var s, i, a;
    const t = this.profile, e = (s = this.target) == null ? void 0 : s.id;
    try {
      const n = await u(this.hass).call("daylight/preview", { profile: t });
      this.profile === t && ((i = this.target) == null ? void 0 : i.id) === e && (this.samples = n);
    } catch (n) {
      if (this.profile === t && ((a = this.target) == null ? void 0 : a.id) === e) throw n;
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
  closeSlot(t) {
    this.slotDraft = void 0, this.slotError = void 0, this.focusSlotControl(t < 0 ? "#add-slot" : `#edit-slot-${t}`);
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
    if (!this.canEditSettings || !s || !e.reportValidity()) return;
    const i = new FormData(e), a = { kelvin: Number(i.get("kelvin")), brightness: Number(i.get("brightness")) }, n = s.sunset ? { ...a, anchor: "sunset", offset: Number(i.get("offset")) * 60 } : { ...a, time: String(i.get("time")) };
    if (this.slots.some((c, l) => l !== s.index && v(c) === v(n))) {
      this.slotError = "duplicate_time_slot";
      return;
    }
    const r = s.index < 0 ? [...this.slots, n] : this.slots.map((c, l) => l === s.index ? n : c);
    this.updateSlots(r) && this.closeSlot(s.index < 0 ? r.length - 1 : s.index);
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
      ${e ? o`<form @submit=${this.submitSlot}><fieldset>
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
      ${this.slotError ? o`<div role="alert">${t(this.slotError)}</div>` : h}
    </section>`;
  }
  render() {
    var r, c;
    if (!this.hass || !this.target) return h;
    const t = (l) => w(this.hass.locale.language, l), e = (r = this.hass.config) == null ? void 0 : r.latitude, s = (c = this.hass.config) == null ? void 0 : c.longitude, i = typeof e == "number" && Number.isFinite(e) && Math.abs(e) <= 90 && typeof s == "number" && Number.isFinite(s) && Math.abs(s) <= 180, a = {
      "mdi:thermometer": ["min_brightness", "max_brightness", "min_color_temp", "max_color_temp", "prefer_rgb_color", "use_xy_for_color_temp"],
      "mdi:chart-bell-curve": ["brightness_mode", "brightness_mode_time_dark", "brightness_mode_time_light", "color_temp_mode", "color_temp_mode_time_dark", "color_temp_mode_time_light", "curve_source", "auto_adjust_sunset"],
      "mdi:weather-sunset": ["sunrise_time", "min_sunrise_time", "max_sunrise_time", "sunrise_offset", "sunset_time", "min_sunset_time", "max_sunset_time", "sunset_offset"],
      "mdi:weather-night": ["sleep_brightness", "sleep_rgb_or_color_temp", "sleep_color_temp", "sleep_transition", "transition_until_sleep", "intensity_floor"],
      "mdi:clock": ["interval", "transition", "initial_transition", "adapt_delay", "only_once"],
      "mdi:hand-back-right": ["take_over_control", "take_over_control_mode", "detect_non_ha_changes", "detect_color_mode_changes", "autoreset_control_seconds", "adapt_only_on_bare_turn_on", "manual_control_on_external_turn_on", "reset_manual_control_on_sleep_mode_change"],
      "mdi:tune": ["intercept", "multi_light_intercept", "separate_turn_on_commands", "send_split_delay", "skip_redundant_commands", "include_config_in_attributes", "expand_light_groups"],
      "mdi:brightness-auto": ["lux_sensor", "low_lux", "high_lux", "daylight_max_brightness", "weather_entity", "cloudy_boost", "brightness_offset", "kelvin_offset", "schedule_entity", "turn_off_at_minimum"]
    }, n = g(this.config, "daylight.dial_size");
    return o`<scene-library-sun-dial class=${n === "small" ? "dial-small" : n === "large" ? "dial-large" : ""} .samples=${this.samples}></scene-library-sun-dial>
      ${this.error ? o`<div class="error" role="alert">${this.error}</div>` : h}
      ${this.profile.curve_source === "timeslots" && !i ? o`<div role="status"><ha-icon icon="mdi:information-outline"></ha-icon> ${t("location_missing")}</div>` : this.profile.curve_source === "timeslots" && !this.profile.anchors_confirmed && this.canEditSettings ? o`
          <div role="status"><p>${t("location_confirmation")}</p>
            <p>${e}, ${s}</p>
            <button @click=${() => this.change("anchors_confirmed", !0)}>${t("confirm_location")}</button>
          </div>` : h}
      ${this.readOnly ? h : o`<div class="row"><button aria-label=${t("daylight")} @click=${() => this.control(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-natural-light" }))}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>
      ${this.show("sleep") ? o`<button aria-label=${t("sleep")} @click=${() => this.control(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-sleep" }))}><ha-icon icon="mdi:weather-night"></ha-icon></button>` : h}
      ${this.show("resume") ? o`<button aria-label=${t("resume")} @click=${() => this.control(() => u(this.hass).call("daylight/resume", { target: this.target.target }))}><ha-icon icon="mdi:hand-back-right-off"></ha-icon></button>` : h}
      ${this.show("routines") ? ["wake_up", "wind_down"].map((l) => o`<button aria-label=${b(this.hass.locale.language, l)} @click=${() => this.control(() => u(this.hass).call("daylight/routine", { target: this.target.target, routine: l }))}><ha-icon icon=${l === "wake_up" ? "mdi:weather-sunset-up" : "mdi:weather-sunset-down"}></ha-icon></button>`) : h}</div>`}
      ${this.canEditSettings ? o`
        ${this.show("intensity") ? o`<label>${t("brightness")}<input type="range" min="0" max="100" .value=${String(this.profile.intensity ?? 100)}
          @change=${(l) => this.change("intensity", Number(l.target.value))}></label>` : h}
        ${Object.entries(a).map(([l, _]) => o`<details><summary><ha-icon icon=${l}></ha-icon>
          ${_.includes("curve_source") && this.profile.curve_source === "timeslots" ? t("time_slots") : h}</summary><div class="options">
          ${_.map((f) => f === "curve_source" && !this.show("curve_source") ? h : this.field(f))}
        </div>${_.includes("curve_source") && this.profile.curve_source === "timeslots" ? this.slotEditor(t) : h}</details>`)}
        <button aria-label=${t("save")} ?disabled=${!!this.slotDraft} @click=${() => {
      this.canEditSettings && !this.slotDraft && this.control(() => u(this.hass).call("daylight/profiles", { action: "save", target: this.target.target, profile: this.profile }));
    }}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : h}`;
  }
  field(t) {
    var n;
    const e = this.profile[t], s = {
      brightness_mode: ["default", "linear", "tanh"],
      color_temp_mode: ["default", "linear", "tanh"],
      curve_source: ["sun", "timeslots"],
      sleep_rgb_or_color_temp: ["color_temp", "rgb_color"],
      intensity_floor: ["sleep", "minimum"],
      take_over_control_mode: ["pause_all", "pause_changed"]
    }, i = ((n = this.hass) == null ? void 0 : n.locale.language) ?? "en", a = b(i, t);
    return o`<label>${a}${t === "curve_source" ? o`<select @change=${(r) => this.change(t, r.target.value)}>
      ${s[t].map((r) => o`<option value=${r} .selected=${String(e) === r}>${$(i, r)}</option>`)}</select>` : s[t] ? o`<select .value=${String(e)} @change=${(r) => this.change(t, r.target.value)}>
      ${s[t].map((r) => o`<option value=${r}>${$(i, r)}</option>`)}</select>` : typeof e == "boolean" ? o`<input type="checkbox" .checked=${e} @change=${(r) => this.change(t, r.target.checked)}>` : o`<input type=${typeof e == "number" ? "number" : t.endsWith("_time") ? "time" : "text"} .value=${e == null ? "" : String(e)}
        @change=${(r) => {
      const c = r.target;
      this.change(t, typeof e == "number" ? Number(c.value) : c.value || null);
    }}>`}
      </label>`;
  }
};
d.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, config: { attribute: !1 }, profile: { state: !0 }, samples: { state: !0 }, error: { state: !0 }, readOnly: { type: Boolean }, slotDraft: { state: !0 }, slotError: { state: !0 } }, d.styles = [x, S`
    label { display:grid; gap:6px; margin:12px 0 } .options { display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px }
    summary { cursor:pointer; padding:16px } details { border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:12px 0;padding:0 12px }
    .dial-small { max-width:260px } .dial-large { max-width:500px }
    .slots { margin-block:12px } .slots li { margin-block:8px }
    .slots button { margin:4px } .slots fieldset { min-inline-size:0 }
    .slots input,.slots select { max-inline-size:100%;box-sizing:border-box }
  `];
let p = d;
customElements.define("scene-library-daylight-view", p);
export {
  p as DaylightView
};
