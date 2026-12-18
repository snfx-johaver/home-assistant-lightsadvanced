import { i as m, g as p, t as b, a as f, c as n, A as l, b as a, o as _, p as g, e as v } from "./room-BDC2beyn.js";
import "./sun-dial-BS8KMZAM.js";
const h = class h extends m {
  constructor() {
    super(...arguments), this.profile = {}, this.samples = [], this.error = "", this.readOnly = !1, this.room = "", this.showCurveSource = !0, this.configController = { hostUpdated: () => {
      var e;
      const t = p(((e = this.configHost) == null ? void 0 : e.config) ?? {}, "daylight.show_curve_source") !== !1;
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
    const t = await n(this.hass).call("daylight/profiles");
    this.profile = Object.values(t.profiles).find((e) => JSON.stringify(e.target) === JSON.stringify(this.target.target)) ?? { ...t.defaults, target: this.target.target }, await this.preview();
  }
  async preview() {
    this.samples = await n(this.hass).call("daylight/preview", { profile: this.profile });
  }
  change(t, e) {
    this.profile = { ...this.profile, [t]: e }, this.run(() => this.preview());
  }
  render() {
    var r;
    if (!this.hass || !this.target) return l;
    const t = (i) => v(this.hass.locale.language, i), e = {
      "mdi:thermometer": ["min_brightness", "max_brightness", "min_color_temp", "max_color_temp", "prefer_rgb_color", "use_xy_for_color_temp"],
      "mdi:chart-bell-curve": ["brightness_mode", "brightness_mode_time_dark", "brightness_mode_time_light", "color_temp_mode", "color_temp_mode_time_dark", "color_temp_mode_time_light", "curve_source", "auto_adjust_sunset"],
      "mdi:weather-sunset": ["sunrise_time", "min_sunrise_time", "max_sunrise_time", "sunrise_offset", "sunset_time", "min_sunset_time", "max_sunset_time", "sunset_offset"],
      "mdi:weather-night": ["sleep_brightness", "sleep_rgb_or_color_temp", "sleep_color_temp", "sleep_transition", "transition_until_sleep", "intensity_floor"],
      "mdi:clock": ["interval", "transition", "initial_transition", "adapt_delay", "only_once"],
      "mdi:hand-back-right": ["take_over_control", "take_over_control_mode", "detect_non_ha_changes", "detect_color_mode_changes", "autoreset_control_seconds", "adapt_only_on_bare_turn_on", "manual_control_on_external_turn_on", "reset_manual_control_on_sleep_mode_change"],
      "mdi:tune": ["intercept", "multi_light_intercept", "separate_turn_on_commands", "send_split_delay", "skip_redundant_commands", "include_config_in_attributes", "expand_light_groups"],
      "mdi:brightness-auto": ["lux_sensor", "low_lux", "high_lux", "daylight_max_brightness", "weather_entity", "cloudy_boost", "brightness_offset", "kelvin_offset", "schedule_entity", "turn_off_at_minimum"]
    };
    return a`<scene-library-sun-dial .samples=${this.samples}></scene-library-sun-dial>
      ${this.error ? a`<div class="error" role="alert">${this.error}</div>` : l}
      ${this.readOnly ? l : a`<div class="row"><button aria-label=${t("daylight")} @click=${() => void this.run(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-natural-light" }))}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>
      <button aria-label=${t("sleep")} @click=${() => void this.run(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-sleep" }))}><ha-icon icon="mdi:weather-night"></ha-icon></button>
      <button aria-label=${t("resume")} @click=${() => void this.run(() => n(this.hass).call("daylight/resume", { target: this.target.target }))}><ha-icon icon="mdi:hand-back-right-off"></ha-icon></button>
      ${["wake_up", "wind_down"].map((i) => a`<button aria-label=${_(this.hass.locale.language, i)} @click=${() => void this.run(() => n(this.hass).call("daylight/routine", { target: this.target.target, routine: i, duration: 30 }))}><ha-icon icon=${i === "wake_up" ? "mdi:weather-sunset-up" : "mdi:weather-sunset-down"}></ha-icon></button>`)}</div>`}
      ${(r = this.hass.user) != null && r.is_admin && !this.readOnly ? a`
        <label>${t("brightness")}<input type="range" min="0" max="100" .value=${String(this.profile.intensity ?? 100)}
          @change=${(i) => this.change("intensity", Number(i.target.value))}></label>
        ${Object.entries(e).map(([i, c]) => a`<details><summary><ha-icon icon=${i}></ha-icon></summary><div class="options">
          ${c.map((o) => o === "curve_source" && !this.showCurveSource ? l : this.field(o))}
        </div></details>`)}
        <button aria-label=${t("save")} @click=${() => void this.run(() => n(this.hass).call("daylight/profiles", { action: "save", target: this.target.target, profile: this.profile }))}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : l}`;
  }
  field(t) {
    var o;
    const e = this.profile[t], r = {
      brightness_mode: ["default", "linear", "tanh"],
      color_temp_mode: ["default", "linear", "tanh"],
      curve_source: ["sun", "timeslots"],
      sleep_rgb_or_color_temp: ["color_temp", "rgb_color"],
      intensity_floor: ["sleep", "minimum"],
      take_over_control_mode: ["pause_all", "pause_changed"]
    }, i = ((o = this.hass) == null ? void 0 : o.locale.language) ?? "en", c = _(i, t);
    return a`<label>${c}${t === "curve_source" ? a`<select @change=${(s) => this.change(t, s.target.value)}>
      ${r[t].map((s) => a`<option value=${s} .selected=${String(e) === s}>${g(i, s)}</option>`)}</select>` : r[t] ? a`<select .value=${String(e)} @change=${(s) => this.change(t, s.target.value)}>
      ${r[t].map((s) => a`<option value=${s}>${g(i, s)}</option>`)}</select>` : typeof e == "boolean" ? a`<input type="checkbox" .checked=${e} @change=${(s) => this.change(t, s.target.checked)}>` : a`<input type=${typeof e == "number" ? "number" : t.endsWith("_time") ? "time" : "text"} .value=${e == null ? "" : String(e)}
        @change=${(s) => {
      const d = s.target;
      this.change(t, typeof e == "number" ? Number(d.value) : d.value || null);
    }}>`}
      </label>`;
  }
};
h.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, profile: { state: !0 }, samples: { state: !0 }, error: { state: !0 }, readOnly: { type: Boolean } }, h.styles = [b, f`
    label { display:grid; gap:6px; margin:12px 0 } .options { display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px }
    summary { cursor:pointer; padding:16px } details { border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:12px 0;padding:0 12px }
  `];
let u = h;
customElements.define("scene-library-daylight-view", u);
export {
  u as DaylightView
};
