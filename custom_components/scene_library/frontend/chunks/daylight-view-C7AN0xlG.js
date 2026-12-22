import { S as A, t as O, a as R, g as $, l as z, c as _, A as n, b as o, L as k, a4 as C, a5 as F, a6 as M, k as L, a7 as N, h as P, d as T } from "./room-BxH-OaQd.js";
import "./sun-dial-B7XNpNjF.js";
const q = (v) => "anchor" in v ? `sunset:${v.offset ?? 0}` : v.time, b = class b extends A {
  constructor() {
    super(...arguments), this.config = {}, this.profile = {}, this.samples = [], this.error = "", this.readOnly = !1, this.sceneControls = !1, this.room = "", this.latestRun = 0;
  }
  show(t) {
    return $(this.config, `daylight.show_${t}`) !== !1;
  }
  get settingsAvailable() {
    var t;
    return !!this.target && ((t = this.loadedTarget) == null ? void 0 : t.id) === this.target.id && !this.readOnly && $(this.config, "daylight.allow_settings") !== "never";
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
      const i = await z(this.hass, s);
      e === this.latestRun && (this.error = i);
    }
  }
  async load() {
    var s;
    const t = this.target, e = await _(this.hass).call("daylight/profiles");
    !this.isConnected || ((s = this.target) == null ? void 0 : s.id) !== t.id || (this.loadedTarget = t, this.slotDraft = void 0, this.slotError = void 0, this.profile = Object.values(e.profiles).find((i) => JSON.stringify(i.target) === JSON.stringify(t.target)) ?? { ...e.defaults, target: t.target }, await this.preview());
  }
  async preview() {
    var s, i, a;
    const t = this.profile, e = (s = this.target) == null ? void 0 : s.id;
    try {
      const h = await _(this.hass).call("daylight/preview", { profile: t });
      this.profile === t && ((i = this.target) == null ? void 0 : i.id) === e && (this.samples = h);
    } catch (h) {
      if (this.profile === t && ((a = this.target) == null ? void 0 : a.id) === e) throw h;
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
      const h = (a = this.renderRoot.querySelector(".slots")) == null ? void 0 : a.closest("details");
      h && (h.open = !0);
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
      const r = this.slots[s.index];
      r && "time" in r && this.applySlot(s.index, { ...r, time: String(i.get("time")) }) && this.closeSlot(s.index);
      return;
    }
    const a = { kelvin: Number(i.get("kelvin")), brightness: Number(i.get("brightness")) }, h = s.sunset ? { ...a, anchor: "sunset", offset: Number(i.get("offset")) * 60 } : { ...a, time: String(i.get("time")) }, m = s.index < 0 ? this.slots.length : s.index;
    this.applySlot(s.index, h) && this.closeSlot(m);
  }
  applySlot(t, e) {
    if (this.slots.some((i, a) => a !== t && q(i) === q(e)))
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
      ${e != null && e.dial ? n : e ? o`<form @submit=${this.submitSlot}><fieldset>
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
      ${this.slotError && !(e != null && e.dial) ? o`<div role="alert">${t(this.slotError)}</div>` : n}
    </section>`;
  }
  render() {
    var d, S, x, w, E, D;
    if (!this.hass || !this.target) return n;
    const t = (u) => P(this.hass.locale.language, u), e = (d = this.hass.config) == null ? void 0 : d.latitude, s = (S = this.hass.config) == null ? void 0 : S.longitude, i = typeof e == "number" && Number.isFinite(e) && Math.abs(e) <= 90 && typeof s == "number" && Number.isFinite(s) && Math.abs(s) <= 180, a = [
      ["mdi:thermometer", "daylight_group_limits", ["min_brightness", "max_brightness", "min_color_temp", "max_color_temp", "prefer_rgb_color", "use_xy_for_color_temp"]],
      ["mdi:chart-bell-curve", "daylight_group_curves", ["brightness_mode", "brightness_mode_time_dark", "brightness_mode_time_light", "color_temp_mode", "color_temp_mode_time_dark", "color_temp_mode_time_light", "curve_source", "auto_adjust_sunset"]],
      ["mdi:weather-sunset", "daylight_group_sun", ["sunrise_time", "min_sunrise_time", "max_sunrise_time", "sunrise_offset", "sunset_time", "min_sunset_time", "max_sunset_time", "sunset_offset"]],
      ["mdi:weather-night", "daylight_group_sleep", ["sleep_brightness", "sleep_rgb_or_color_temp", "sleep_color_temp", "sleep_transition", "transition_until_sleep", "intensity_floor"]],
      ["mdi:clock", "daylight_group_timing", ["interval", "transition", "initial_transition", "adapt_delay", "only_once"]],
      ["mdi:hand-back-right", "daylight_group_manual", ["take_over_control", "take_over_control_mode", "detect_non_ha_changes", "detect_color_mode_changes", "autoreset_control_seconds", "adapt_only_on_bare_turn_on", "manual_control_on_external_turn_on", "reset_manual_control_on_sleep_mode_change"]],
      ["mdi:tune", "daylight_group_commands", ["adapt_brightness", "adapt_color", "intercept", "multi_light_intercept", "separate_turn_on_commands", "send_split_delay", "skip_redundant_commands", "include_config_in_attributes", "expand_light_groups"]],
      ["mdi:brightness-auto", "daylight_group_environment", ["lux_sensor", "low_lux", "high_lux", "daylight_max_brightness", "weather_entity", "cloudy_boost", "brightness_offset", "kelvin_offset", "schedule_entity", "turn_off_at_minimum"]]
    ], h = $(this.config, "daylight.dial_size"), m = this.canEditSettings && this.profile.curve_source === "timeslots", r = m ? this.slots.flatMap((u, p) => {
      if (!("time" in u)) return [];
      const [g, f] = u.time.split(":").map(Number);
      return [{ index: p, hour: g + f / 60, label: `${t("edit_time_slot")} ${p + 1}: ${u.time}`, slot: u }];
    }) : [], c = (x = this.slotDraft) != null && x.dial ? this.slotDraft : void 0, l = m && c ? this.slots[c.index] : void 0;
    return o`<scene-library-sun-dial class=${h === "small" ? "dial-small" : h === "large" ? "dial-large" : ""} .samples=${this.samples}
      .handles=${r} .editing=${!!this.slotDraft} .selectedHandle=${c == null ? void 0 : c.index}
      @dial-slot-select=${this.editDialSlot} @dial-slot-move=${this.moveDialSlot}></scene-library-sun-dial>
      ${c && l && "time" in l ? o`<form class="dial-slot" @submit=${this.submitSlot}>
        <label>${t("fixed_time")}<input name="time" type="time" required .value=${l.time}></label>
        <button type="submit">${t("apply_time_slot")}</button>
        <button type="button" @click=${() => this.closeSlot(c.index)}>${t("cancel")}</button>
        ${this.slotError ? o`<div role="alert">${t(this.slotError)}</div>` : n}
      </form>` : n}
      ${this.error ? o`<div class="error" role="alert">${this.error}</div>` : n}
      ${this.profile.curve_source === "timeslots" && !i ? o`<div role="status"><ha-icon icon="mdi:information-outline"></ha-icon> ${t("location_missing")}</div>` : this.profile.curve_source === "timeslots" && !this.profile.anchors_confirmed && this.canEditSettings ? o`
          <div role="status"><p>${t("location_confirmation")}</p>
            <p>${e}, ${s}</p>
            <button @click=${() => this.change("anchors_confirmed", !0)}>${t("confirm_location")}</button>
          </div>` : n}
      ${this.readOnly ? n : o`<div class="row">${this.sceneControls ? n : o`<button aria-label=${t("daylight")} @click=${() => this.control(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: k }))}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>`}
      ${this.show("sleep") ? o`<button aria-label=${t("sleep")} aria-pressed=${!!(((w = this.liveProfile) == null ? void 0 : w.sleep) ?? this.profile.sleep)}
        @click=${() => this.control(() => _(this.hass).call("daylight/toggle", { target: this.target.target, control: "sleep" }))}><ha-icon icon="mdi:weather-night"></ha-icon></button>` : n}
      ${this.show("resume") ? o`<button aria-label=${t("resume")} @click=${() => this.control(() => this.sceneControls ? this.hass.callService("scene_library", "activate", { target: this.target.target, scene: k }) : _(this.hass).call("daylight/resume", { target: this.target.target }))}><ha-icon icon="mdi:hand-back-right-off"></ha-icon></button>` : n}
      ${this.sceneControls ? o`<button aria-label=${t("stop_daylight")} ?disabled=${!(((E = this.liveProfile) == null ? void 0 : E.enabled) ?? this.profile.enabled)}
        @click=${() => this.control(() => _(this.hass).call("daylight/toggle", { target: this.target.target, control: "enabled", value: !1 }))}><ha-icon icon="mdi:stop"></ha-icon></button>` : n}
      ${this.show("routines") ? ["wake_up", "wind_down"].map((u) => o`<button aria-label=${C(this.hass.locale.language, u)} @click=${() => this.control(() => _(this.hass).call("daylight/routine", { target: this.target.target, routine: u }))}><ha-icon icon=${u === "wake_up" ? "mdi:weather-sunset-up" : "mdi:weather-sunset-down"}></ha-icon></button>`) : n}</div>`}
      ${this.canEditSettings ? o`
        ${this.show("intensity") ? o`<label>${t(this.sceneControls ? "daylight_intensity" : "brightness")}<input type="range" min="0" max="100" .value=${String(this.profile.intensity ?? 100)} style=${M(Number(this.profile.intensity ?? 100), 0, 100)} @input=${F}
          @change=${(u) => this.change("intensity", Number(u.target.value))}></label>` : n}
        ${a.map(([u, p, g]) => o`<details><summary aria-label=${t(p)}><ha-icon icon=${u}></ha-icon>
          ${g.includes("curve_source") && this.profile.curve_source === "timeslots" ? t("time_slots") : n}</summary><div class="options">
          ${g.map((f) => f === "curve_source" && !this.show("curve_source") ? n : this.field(f))}
        </div>${g.includes("curve_source") && this.profile.curve_source === "timeslots" ? this.slotEditor(t) : n}</details>`)}
        <button aria-label=${t("save")} ?disabled=${!!this.slotDraft} @click=${() => {
      this.canEditSettings && !this.slotDraft && this.control(() => _(this.hass).call("daylight/profiles", { action: "save", target: this.target.target, profile: this.profile, ...this.sceneControls ? { preserve_state: !0 } : {} }));
    }}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : this.settingsAvailable && ((D = this.hass.user) == null ? void 0 : D.is_admin) === !1 && $(this.config, "access.hide_admin_settings_for_non_admins") === !1 ? o`<p role="status">${t("admin_settings_required")}</p>` : n}`;
  }
  field(t) {
    var h, m;
    const e = this.profile[t], s = {
      brightness_mode: ["default", "linear", "tanh"],
      color_temp_mode: ["default", "linear", "tanh"],
      curve_source: ["sun", "timeslots"],
      sleep_rgb_or_color_temp: ["color_temp", "rgb_color"],
      intensity_floor: ["sleep", "minimum"],
      take_over_control_mode: ["pause_all", "pause_changed"]
    }, i = ((h = this.hass) == null ? void 0 : h.locale.language) ?? "en", a = C(i, t);
    if (["lux_sensor", "weather_entity", "schedule_entity"].includes(t)) {
      const c = Object.entries(((m = this.hass) == null ? void 0 : m.states) ?? {}).filter(([l, d]) => t === "weather_entity" ? l.startsWith("weather.") : t === "lux_sensor" ? l.startsWith("sensor.") && (d.attributes.device_class === "illuminance" || /^(lx|lux)$/i.test(String(d.attributes.unit_of_measurement ?? ""))) : /^(schedule|binary_sensor|input_boolean|switch)\./.test(l) || /^(sensor|template)\./.test(l) && ["on", "off"].includes(d.state)).map(([l, d]) => ({ id: l, name: d.attributes.friendly_name ?? l })).sort((l, d) => l.name.localeCompare(d.name, i) || l.id.localeCompare(d.id));
      return typeof e == "string" && e && !c.some((l) => l.id === e) && c.push({ id: e, name: e }), o`<label>${a}<select name=${t} @change=${(l) => this.change(t, l.target.value || null)}>
        <option value="" .selected=${!e}>${L(i, "none")}</option>
        ${c.map((l) => o`<option value=${l.id} .selected=${l.id === e} title=${l.id}>${l.name}</option>`)}
      </select></label>`;
    }
    return o`<label>${a}${t === "curve_source" ? o`<select @change=${(r) => this.change(t, r.target.value)}>
      ${s[t].map((r) => o`<option value=${r} .selected=${String(e) === r}>${N(i, r)}</option>`)}</select>` : s[t] ? o`<select .value=${String(e)} @change=${(r) => this.change(t, r.target.value)}>
      ${s[t].map((r) => o`<option value=${r}>${N(i, r)}</option>`)}</select>` : typeof e == "boolean" ? o`<input type="checkbox" .checked=${e} @change=${(r) => this.change(t, r.target.checked)}>` : o`<input type=${typeof e == "number" ? "number" : t.endsWith("_time") ? "time" : "text"} .value=${e == null ? "" : String(e)}
        @change=${(r) => {
      const c = r.target;
      this.change(t, typeof e == "number" ? Number(c.value) : c.value || null);
    }}>`}
      </label>`;
  }
};
b.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, config: { attribute: !1 }, profile: { state: !0 }, samples: { state: !0 }, error: { state: !0 }, readOnly: { type: Boolean }, sceneControls: { type: Boolean }, liveProfile: { attribute: !1 }, slotDraft: { state: !0 }, slotError: { state: !0 } }, b.styles = [O, R`
    label { display:grid; gap:6px; margin:12px 0 } .options { display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px }
    summary { cursor:pointer; padding:16px } details { border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:12px 0;padding:0 12px }
    .dial-small { max-width:260px } .dial-large { max-width:500px }
    .slots { margin-block:12px } .slots li { margin-block:8px }
    .slots button { margin:4px } .slots fieldset { min-inline-size:0 }
    .slots input,.slots select { max-inline-size:100%;box-sizing:border-box }
    .dial-slot { margin-inline:auto;max-width:380px }
  `];
let y = b;
T("scene-library-daylight-view", y);
export {
  y as DaylightView
};
