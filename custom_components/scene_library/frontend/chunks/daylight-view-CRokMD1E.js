import { i as v, g as $, t as y, a as w, c as h, A as o, b as s, o as p, p as f, e as x } from "./room-DspJYopu.js";
import "./sun-dial-BMgTj0Gw.js";
const u = class u extends v {
  constructor() {
    super(...arguments), this.profile = {}, this.samples = [], this.error = "", this.readOnly = !1, this.room = "", this.showCurveSource = !0, this.configController = { hostUpdated: () => {
      var e;
      const t = $(((e = this.configHost) == null ? void 0 : e.config) ?? {}, "daylight.show_curve_source") !== !1;
      t !== this.showCurveSource && (this.showCurveSource = t, this.requestUpdate());
    } };
  }
  connectedCallback() {
    super.connectedCallback();
    const t = this.getRootNode();
    t instanceof ShadowRoot && t.host.localName === "scene-library-room-view" && (this.configHost = t.host, this.configHost.addController(this.configController)), this.configController.hostUpdated();
  }
  disconnectedCallback() {
    var t;
    (t = this.configHost) == null || t.removeController(this.configController), this.configHost = void 0, super.disconnectedCallback();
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
    const t = await h(this.hass).call("daylight/profiles");
    this.profile = Object.values(t.profiles).find((e) => JSON.stringify(e.target) === JSON.stringify(this.target.target)) ?? { ...t.defaults, target: this.target.target }, await this.preview();
  }
  async preview() {
    this.samples = await h(this.hass).call("daylight/preview", { profile: this.profile });
  }
  change(t, e) {
    this.profile = { ...this.profile, [t]: e }, this.run(() => this.preview());
  }
  render() {
    var l, i, c, m;
    if (!this.hass || !this.target) return o;
    const t = (a) => x(this.hass.locale.language, a), e = (l = this.hass.config) == null ? void 0 : l.latitude, r = (i = this.hass.config) == null ? void 0 : i.longitude, n = typeof e == "number" && Number.isFinite(e) && Math.abs(e) <= 90 && typeof r == "number" && Number.isFinite(r) && Math.abs(r) <= 180, d = {
      "mdi:thermometer": ["min_brightness", "max_brightness", "min_color_temp", "max_color_temp", "prefer_rgb_color", "use_xy_for_color_temp"],
      "mdi:chart-bell-curve": ["brightness_mode", "brightness_mode_time_dark", "brightness_mode_time_light", "color_temp_mode", "color_temp_mode_time_dark", "color_temp_mode_time_light", "curve_source", "auto_adjust_sunset"],
      "mdi:weather-sunset": ["sunrise_time", "min_sunrise_time", "max_sunrise_time", "sunrise_offset", "sunset_time", "min_sunset_time", "max_sunset_time", "sunset_offset"],
      "mdi:weather-night": ["sleep_brightness", "sleep_rgb_or_color_temp", "sleep_color_temp", "sleep_transition", "transition_until_sleep", "intensity_floor"],
      "mdi:clock": ["interval", "transition", "initial_transition", "adapt_delay", "only_once"],
      "mdi:hand-back-right": ["take_over_control", "take_over_control_mode", "detect_non_ha_changes", "detect_color_mode_changes", "autoreset_control_seconds", "adapt_only_on_bare_turn_on", "manual_control_on_external_turn_on", "reset_manual_control_on_sleep_mode_change"],
      "mdi:tune": ["intercept", "multi_light_intercept", "separate_turn_on_commands", "send_split_delay", "skip_redundant_commands", "include_config_in_attributes", "expand_light_groups"],
      "mdi:brightness-auto": ["lux_sensor", "low_lux", "high_lux", "daylight_max_brightness", "weather_entity", "cloudy_boost", "brightness_offset", "kelvin_offset", "schedule_entity", "turn_off_at_minimum"]
    };
    return s`<scene-library-sun-dial .samples=${this.samples}></scene-library-sun-dial>
      ${this.error ? s`<div class="error" role="alert">${this.error}</div>` : o}
      ${this.profile.curve_source === "timeslots" && !n ? s`<div role="status"><ha-icon icon="mdi:information-outline"></ha-icon> ${t("location_missing")}</div>` : this.profile.curve_source === "timeslots" && !this.profile.anchors_confirmed && ((c = this.hass.user) != null && c.is_admin) && !this.readOnly ? s`
          <div role="status"><p>${t("location_confirmation")}</p>
            <p>${e}, ${r}</p>
            <button @click=${() => this.change("anchors_confirmed", !0)}>${t("confirm_location")}</button>
          </div>` : o}
      ${this.readOnly ? o : s`<div class="row"><button aria-label=${t("daylight")} @click=${() => void this.run(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-natural-light" }))}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>
      <button aria-label=${t("sleep")} @click=${() => void this.run(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-sleep" }))}><ha-icon icon="mdi:weather-night"></ha-icon></button>
      <button aria-label=${t("resume")} @click=${() => void this.run(() => h(this.hass).call("daylight/resume", { target: this.target.target }))}><ha-icon icon="mdi:hand-back-right-off"></ha-icon></button>
      ${["wake_up", "wind_down"].map((a) => s`<button aria-label=${p(this.hass.locale.language, a)} @click=${() => void this.run(() => h(this.hass).call("daylight/routine", { target: this.target.target, routine: a }))}><ha-icon icon=${a === "wake_up" ? "mdi:weather-sunset-up" : "mdi:weather-sunset-down"}></ha-icon></button>`)}</div>`}
      ${(m = this.hass.user) != null && m.is_admin && !this.readOnly ? s`
        <label>${t("brightness")}<input type="range" min="0" max="100" .value=${String(this.profile.intensity ?? 100)}
          @change=${(a) => this.change("intensity", Number(a.target.value))}></label>
        ${Object.entries(d).map(([a, b]) => s`<details><summary><ha-icon icon=${a}></ha-icon></summary><div class="options">
          ${b.map((g) => g === "curve_source" && !this.showCurveSource ? o : this.field(g))}
        </div></details>`)}
        <button aria-label=${t("save")} @click=${() => void this.run(() => h(this.hass).call("daylight/profiles", { action: "save", target: this.target.target, profile: this.profile }))}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : o}`;
  }
  field(t) {
    var l;
    const e = this.profile[t], r = {
      brightness_mode: ["default", "linear", "tanh"],
      color_temp_mode: ["default", "linear", "tanh"],
      curve_source: ["sun", "timeslots"],
      sleep_rgb_or_color_temp: ["color_temp", "rgb_color"],
      intensity_floor: ["sleep", "minimum"],
      take_over_control_mode: ["pause_all", "pause_changed"]
    }, n = ((l = this.hass) == null ? void 0 : l.locale.language) ?? "en", d = p(n, t);
    return s`<label>${d}${t === "curve_source" ? s`<select @change=${(i) => this.change(t, i.target.value)}>
      ${r[t].map((i) => s`<option value=${i} .selected=${String(e) === i}>${f(n, i)}</option>`)}</select>` : r[t] ? s`<select .value=${String(e)} @change=${(i) => this.change(t, i.target.value)}>
      ${r[t].map((i) => s`<option value=${i}>${f(n, i)}</option>`)}</select>` : typeof e == "boolean" ? s`<input type="checkbox" .checked=${e} @change=${(i) => this.change(t, i.target.checked)}>` : s`<input type=${typeof e == "number" ? "number" : t.endsWith("_time") ? "time" : "text"} .value=${e == null ? "" : String(e)}
        @change=${(i) => {
      const c = i.target;
      this.change(t, typeof e == "number" ? Number(c.value) : c.value || null);
    }}>`}
      </label>`;
  }
};
u.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, profile: { state: !0 }, samples: { state: !0 }, error: { state: !0 }, readOnly: { type: Boolean } }, u.styles = [y, w`
    label { display:grid; gap:6px; margin:12px 0 } .options { display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px }
    summary { cursor:pointer; padding:16px } details { border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:12px 0;padding:0 12px }
  `];
let _ = u;
customElements.define("scene-library-daylight-view", _);
export {
  _ as DaylightView
};
