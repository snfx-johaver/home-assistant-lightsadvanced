import { i as m, t as p, a as g, w as _, b as r, c as n, A as l, f as b } from "./room-jh_pCEfz.js";
const h = class h extends m {
  constructor() {
    super(...arguments), this.samples = [], this.hour = (/* @__PURE__ */ new Date()).getHours() + (/* @__PURE__ */ new Date()).getMinutes() / 60;
  }
  render() {
    const t = (s, e) => {
      const a = (s / 24 * 360 - 90) * Math.PI / 180;
      return [100 + e * Math.cos(a), 100 + e * Math.sin(a)];
    }, i = t(this.hour, 72);
    return r`<svg viewBox="0 0 200 200" role="img" aria-label="Daylight 24h">
      ${this.samples.map((s) => {
      const e = t(s.hour, 82), a = t(s.hour + 0.25, 82);
      return _`<path d=${`M${e.join(" ")} A82 82 0 0 1 ${a.join(" ")}`} fill="none"
          stroke=${`rgb(${s.rgb_color.join(",")})`} stroke-width=${4 + s.brightness_pct / 10}></path>`;
    })}
      ${[0, 6, 12, 18].map((s) => {
      const e = t(s, 62);
      return _`<text x=${e[0]} y=${e[1]} text-anchor="middle" dominant-baseline="middle">${s}</text>`;
    })}
      <line x1="100" y1="100" x2=${i[0]} y2=${i[1]} stroke="var(--sl-accent)" stroke-width="2"></line>
      <circle cx="100" cy="100" r="5" fill="var(--sl-accent)"></circle>
    </svg>`;
  }
};
h.properties = { samples: { attribute: !1 }, hour: { type: Number } }, h.styles = [p, g`:host{display:block;max-width:380px;margin:auto}svg{width:100%;overflow:visible}text{fill:var(--sl-text);font:10px system-ui}`];
let u = h;
customElements.define("scene-library-sun-dial", u);
const c = class c extends m {
  constructor() {
    super(...arguments), this.profile = {}, this.samples = [], this.error = "", this.readOnly = !1;
  }
  updated(t) {
    this.hass && this.target && t.has("target") && this.run(() => this.load()), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  async run(t) {
    try {
      await t(), this.error = "";
    } catch (i) {
      this.error = String(i);
    }
  }
  async load() {
    const t = await n(this.hass).call("daylight/profiles");
    this.profile = Object.values(t.profiles).find((i) => JSON.stringify(i.target) === JSON.stringify(this.target.target)) ?? { ...t.defaults, target: this.target.target }, await this.preview();
  }
  async preview() {
    this.samples = await n(this.hass).call("daylight/preview", { profile: this.profile });
  }
  change(t, i) {
    this.profile = { ...this.profile, [t]: i }, this.run(() => this.preview());
  }
  render() {
    var s;
    if (!this.hass || !this.target) return l;
    const t = (e) => b(this.hass.locale.language, e), i = {
      "mdi:thermometer": ["min_brightness", "max_brightness", "min_color_temp", "max_color_temp", "prefer_rgb_color", "use_xy_for_color_temp"],
      "mdi:chart-bell-curve": ["brightness_mode", "brightness_mode_time_dark", "brightness_mode_time_light", "color_temp_mode", "color_temp_mode_time_dark", "color_temp_mode_time_light", "curve_source", "auto_adjust_sunset"],
      "mdi:weather-sunset": ["sunrise_time", "min_sunrise_time", "max_sunrise_time", "sunrise_offset", "sunset_time", "min_sunset_time", "max_sunset_time", "sunset_offset"],
      "mdi:weather-night": ["sleep_brightness", "sleep_rgb_or_color_temp", "sleep_color_temp", "sleep_transition", "transition_until_sleep", "intensity_floor"],
      "mdi:clock": ["interval", "transition", "initial_transition", "adapt_delay", "only_once"],
      "mdi:hand-back-right": ["take_over_control", "take_over_control_mode", "detect_non_ha_changes", "detect_color_mode_changes", "autoreset_control_seconds", "adapt_only_on_bare_turn_on", "manual_control_on_external_turn_on", "reset_manual_control_on_sleep_mode_change"],
      "mdi:tune": ["intercept", "multi_light_intercept", "separate_turn_on_commands", "send_split_delay", "skip_redundant_commands", "include_config_in_attributes", "expand_light_groups"],
      "mdi:brightness-auto": ["lux_sensor", "low_lux", "high_lux", "daylight_max_brightness", "weather_entity", "cloudy_boost", "brightness_offset", "kelvin_offset", "schedule_entity", "turn_off_at_minimum"]
    };
    return r`<scene-library-sun-dial .samples=${this.samples}></scene-library-sun-dial>
      ${this.error ? r`<div class="error" role="alert">${this.error}</div>` : l}
      ${this.readOnly ? l : r`<div class="row"><button aria-label=${t("daylight")} @click=${() => void this.run(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-natural-light" }))}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>
      <button aria-label=${t("sleep")} @click=${() => void this.run(() => this.hass.callService("scene_library", "activate", { target: this.target.target, scene: "daylight-sleep" }))}><ha-icon icon="mdi:weather-night"></ha-icon></button>
      <button aria-label=${t("resume")} @click=${() => void this.run(() => n(this.hass).call("daylight/resume", { target: this.target.target }))}><ha-icon icon="mdi:hand-back-right-off"></ha-icon></button>
      ${["wake_up", "wind_down"].map((e) => r`<button aria-label=${e} @click=${() => void this.run(() => n(this.hass).call("daylight/routine", { target: this.target.target, routine: e, duration: 30 }))}><ha-icon icon=${e === "wake_up" ? "mdi:weather-sunset-up" : "mdi:weather-sunset-down"}></ha-icon></button>`)}</div>`}
      ${(s = this.hass.user) != null && s.is_admin && !this.readOnly ? r`
        <label>${t("brightness")}<input type="range" min="0" max="100" .value=${String(this.profile.intensity ?? 100)}
          @change=${(e) => this.change("intensity", Number(e.target.value))}></label>
        ${Object.entries(i).map(([e, a]) => r`<details><summary><ha-icon icon=${e}></ha-icon></summary><div class="options">
          ${a.map((o) => this.field(o))}
        </div></details>`)}
        <button aria-label=${t("save")} @click=${() => void this.run(() => n(this.hass).call("daylight/profiles", { action: "save", target: this.target.target, profile: this.profile }))}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : l}`;
  }
  field(t) {
    const i = this.profile[t], s = {
      brightness_mode: ["default", "linear", "tanh"],
      color_temp_mode: ["default", "linear", "tanh"],
      curve_source: ["sun", "timeslots"],
      sleep_rgb_or_color_temp: ["color_temp", "rgb_color"],
      intensity_floor: ["sleep", "minimum"],
      take_over_control_mode: ["pause_all", "pause_changed"]
    }, e = t.replaceAll("_", " ");
    return r`<label>${e}${s[t] ? r`<select .value=${String(i)} @change=${(a) => this.change(t, a.target.value)}>
      ${s[t].map((a) => r`<option value=${a}>${a}</option>`)}</select>` : typeof i == "boolean" ? r`<input type="checkbox" .checked=${i} @change=${(a) => this.change(t, a.target.checked)}>` : r`<input type=${typeof i == "number" ? "number" : t.endsWith("_time") ? "time" : "text"} .value=${i == null ? "" : String(i)}
        @change=${(a) => {
      const o = a.target;
      this.change(t, typeof i == "number" ? Number(o.value) : o.value || null);
    }}>`}
      </label>`;
  }
};
c.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, profile: { state: !0 }, samples: { state: !0 }, error: { state: !0 }, readOnly: { type: Boolean } }, c.styles = [p, g`
    label { display:grid; gap:6px; margin:12px 0 } .options { display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px }
    summary { cursor:pointer; padding:16px } details { border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:12px 0;padding:0 12px }
  `];
let d = c;
customElements.define("scene-library-daylight-view", d);
export {
  d as DaylightView
};
