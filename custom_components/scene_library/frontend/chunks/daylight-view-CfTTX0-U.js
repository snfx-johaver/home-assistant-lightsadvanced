import { i as v, t as $, a as y, g as _, c, A as r, b as i, o as p, p as f, e as w } from "./room-DYVvA8hV.js";
import "./sun-dial-QL-dAyok.js";
const d = class d extends v {
  constructor() {
    super(...arguments), this.config = {}, this.profile = {}, this.samples = [], this.error = "", this.readOnly = !1, this.room = "";
  }
  show(t) {
    return _(this.config, `daylight.show_${t}`) !== !1;
  }
  get canEditSettings() {
    var t, e, a;
    return !!this.target && ((t = this.loadedTarget) == null ? void 0 : t.id) === this.target.id && !this.readOnly && ((a = (e = this.hass) == null ? void 0 : e.user) == null ? void 0 : a.is_admin) === !0 && _(this.config, "daylight.allow_settings") !== "never";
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
    var a;
    const t = this.target, e = await c(this.hass).call("daylight/profiles");
    !this.isConnected || ((a = this.target) == null ? void 0 : a.id) !== t.id || (this.loadedTarget = t, this.profile = Object.values(e.profiles).find((o) => JSON.stringify(o.target) === JSON.stringify(t.target)) ?? { ...e.defaults, target: t.target }, await this.preview());
  }
  async preview() {
    this.samples = await c(this.hass).call("daylight/preview", { profile: this.profile });
  }
  change(t, e) {
    this.canEditSettings && (this.profile = { ...this.profile, [t]: e }, this.run(() => this.preview()));
  }
  render() {
    var s, h;
    if (!this.hass || !this.target) return r;
    const t = (n) => w(this.hass.locale.language, n), e = (s = this.hass.config) == null ? void 0 : s.latitude, a = (h = this.hass.config) == null ? void 0 : h.longitude, o = typeof e == "number" && Number.isFinite(e) && Math.abs(e) <= 90 && typeof a == "number" && Number.isFinite(a) && Math.abs(a) <= 180, u = {
      "mdi:thermometer": ["min_brightness", "max_brightness", "min_color_temp", "max_color_temp", "prefer_rgb_color", "use_xy_for_color_temp"],
      "mdi:chart-bell-curve": ["brightness_mode", "brightness_mode_time_dark", "brightness_mode_time_light", "color_temp_mode", "color_temp_mode_time_dark", "color_temp_mode_time_light", "curve_source", "auto_adjust_sunset"],
      "mdi:weather-sunset": ["sunrise_time", "min_sunrise_time", "max_sunrise_time", "sunrise_offset", "sunset_time", "min_sunset_time", "max_sunset_time", "sunset_offset"],
      "mdi:weather-night": ["sleep_brightness", "sleep_rgb_or_color_temp", "sleep_color_temp", "sleep_transition", "transition_until_sleep", "intensity_floor"],
      "mdi:clock": ["interval", "transition", "initial_transition", "adapt_delay", "only_once"],
      "mdi:hand-back-right": ["take_over_control", "take_over_control_mode", "detect_non_ha_changes", "detect_color_mode_changes", "autoreset_control_seconds", "adapt_only_on_bare_turn_on", "manual_control_on_external_turn_on", "reset_manual_control_on_sleep_mode_change"],
      "mdi:tune": ["intercept", "multi_light_intercept", "separate_turn_on_commands", "send_split_delay", "skip_redundant_commands", "include_config_in_attributes", "expand_light_groups"],
      "mdi:brightness-auto": ["lux_sensor", "low_lux", "high_lux", "daylight_max_brightness", "weather_entity", "cloudy_boost", "brightness_offset", "kelvin_offset", "schedule_entity", "turn_off_at_minimum"]
    }, l = _(this.config, "daylight.dial_size");
    return i`<scene-library-sun-dial class=${l === "small" ? "dial-small" : l === "large" ? "dial-large" : ""} .samples=${this.samples}></scene-library-sun-dial>
      ${this.error ? i`<div class="error" role="alert">${this.error}</div>` : r}
      ${this.profile.curve_source === "timeslots" && !o ? i`<div role="status"><ha-icon icon="mdi:information-outline"></ha-icon> ${t("location_missing")}</div>` : this.profile.curve_source === "timeslots" && !this.profile.anchors_confirmed && this.canEditSettings ? i`
          <div role="status"><p>${t("location_confirmation")}</p>
            <p>${e}, ${a}</p>
            <button @click=${() => this.change("anchors_confirmed", !0)}>${t("confirm_location")}</button>
          </div>` : r}
      ${this.readOnly ? r : i`<div class="row"><button aria-label=${t("daylight")} @click=${() => this.control(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-natural-light" }))}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>
      ${this.show("sleep") ? i`<button aria-label=${t("sleep")} @click=${() => this.control(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-sleep" }))}><ha-icon icon="mdi:weather-night"></ha-icon></button>` : r}
      ${this.show("resume") ? i`<button aria-label=${t("resume")} @click=${() => this.control(() => c(this.hass).call("daylight/resume", { target: this.target.target }))}><ha-icon icon="mdi:hand-back-right-off"></ha-icon></button>` : r}
      ${this.show("routines") ? ["wake_up", "wind_down"].map((n) => i`<button aria-label=${p(this.hass.locale.language, n)} @click=${() => this.control(() => c(this.hass).call("daylight/routine", { target: this.target.target, routine: n }))}><ha-icon icon=${n === "wake_up" ? "mdi:weather-sunset-up" : "mdi:weather-sunset-down"}></ha-icon></button>`) : r}</div>`}
      ${this.canEditSettings ? i`
        ${this.show("intensity") ? i`<label>${t("brightness")}<input type="range" min="0" max="100" .value=${String(this.profile.intensity ?? 100)}
          @change=${(n) => this.change("intensity", Number(n.target.value))}></label>` : r}
        ${Object.entries(u).map(([n, b]) => i`<details><summary><ha-icon icon=${n}></ha-icon></summary><div class="options">
          ${b.map((m) => m === "curve_source" && !this.show("curve_source") ? r : this.field(m))}
        </div></details>`)}
        <button aria-label=${t("save")} @click=${() => {
      this.canEditSettings && this.control(() => c(this.hass).call("daylight/profiles", { action: "save", target: this.target.target, profile: this.profile }));
    }}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : r}`;
  }
  field(t) {
    var l;
    const e = this.profile[t], a = {
      brightness_mode: ["default", "linear", "tanh"],
      color_temp_mode: ["default", "linear", "tanh"],
      curve_source: ["sun", "timeslots"],
      sleep_rgb_or_color_temp: ["color_temp", "rgb_color"],
      intensity_floor: ["sleep", "minimum"],
      take_over_control_mode: ["pause_all", "pause_changed"]
    }, o = ((l = this.hass) == null ? void 0 : l.locale.language) ?? "en", u = p(o, t);
    return i`<label>${u}${t === "curve_source" ? i`<select @change=${(s) => this.change(t, s.target.value)}>
      ${a[t].map((s) => i`<option value=${s} .selected=${String(e) === s}>${f(o, s)}</option>`)}</select>` : a[t] ? i`<select .value=${String(e)} @change=${(s) => this.change(t, s.target.value)}>
      ${a[t].map((s) => i`<option value=${s}>${f(o, s)}</option>`)}</select>` : typeof e == "boolean" ? i`<input type="checkbox" .checked=${e} @change=${(s) => this.change(t, s.target.checked)}>` : i`<input type=${typeof e == "number" ? "number" : t.endsWith("_time") ? "time" : "text"} .value=${e == null ? "" : String(e)}
        @change=${(s) => {
      const h = s.target;
      this.change(t, typeof e == "number" ? Number(h.value) : h.value || null);
    }}>`}
      </label>`;
  }
};
d.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, config: { attribute: !1 }, profile: { state: !0 }, samples: { state: !0 }, error: { state: !0 }, readOnly: { type: Boolean } }, d.styles = [$, y`
    label { display:grid; gap:6px; margin:12px 0 } .options { display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px }
    summary { cursor:pointer; padding:16px } details { border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:12px 0;padding:0 12px }
    .dial-small { max-width:260px } .dial-large { max-width:500px }
  `];
let g = d;
customElements.define("scene-library-daylight-view", g);
export {
  g as DaylightView
};
