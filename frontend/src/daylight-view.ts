import { LitElement, html, css, nothing } from "lit";
import type { Hass } from "./types";
import { client, type Target } from "./ws-client";
import { theme } from "./theme";
import { t,daylightName,daylightValue } from "./i18n";
import { getPath, type CardConfig } from "./card-schema";
import "./sun-dial";
import type { CurveSample } from "./sun-dial";

export class DaylightView extends LitElement {
  static properties = { hass:{attribute:false},target:{attribute:false},config:{attribute:false},profile:{state:true},samples:{state:true},error:{state:true},readOnly:{type:Boolean} };
  static styles = [theme,css`
    label { display:grid; gap:6px; margin:12px 0 } .options { display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px }
    summary { cursor:pointer; padding:16px } details { border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:12px 0;padding:0 12px }
    .dial-small { max-width:260px } .dial-large { max-width:500px }
  `];
  hass?:Hass;
  target?:Target;
  config:CardConfig={};
  profile:Record<string,unknown> = {};
  samples:CurveSample[] = [];
  error = "";
  readOnly=false;
  private room="";
  private loadedTarget?:Target;
  private show(key:string) { return getPath(this.config,`daylight.show_${key}`)!==false; }
  private get canEditSettings() {
    return !!this.target&&this.loadedTarget?.id===this.target.id&&!this.readOnly
      &&this.hass?.user?.is_admin===true&&getPath(this.config,"daylight.allow_settings")!=="never";
  }
  private control(work:()=>Promise<unknown>) {
    if(!this.readOnly) void this.run(work);
  }
  protected updated() {
    if (this.hass && this.target && this.room!==this.target.id){this.room=this.target.id;void this.run(()=>this.load());}
    if (this.hass) this.toggleAttribute("dark",this.hass.themes.darkMode);
  }
  private async run(work:()=>Promise<unknown>) {
    try { await work();this.error=""; } catch(error) { this.error=String(error); }
  }
  private async load() {
    const target=this.target!;
    const result = await client(this.hass!).call<{profiles:Record<string,Record<string,unknown>>;defaults:Record<string,unknown>}>("daylight/profiles");
    if(!this.isConnected||this.target?.id!==target.id) return;
    this.loadedTarget=target;
    this.profile=Object.values(result.profiles).find(profile=>JSON.stringify(profile.target)===JSON.stringify(target.target))??{...result.defaults,target:target.target};
    await this.preview();
  }
  private async preview() {
    this.samples=await client(this.hass!).call("daylight/preview",{profile:this.profile});
  }
  private change(key:string,value:unknown) {
    if(!this.canEditSettings) return;
    this.profile={...this.profile,[key]:value}; void this.run(()=>this.preview());
  }
  render() {
    if (!this.hass || !this.target) return nothing;
    const label=(key:Parameters<typeof t>[1])=>t(this.hass!.locale.language,key);
    const latitude=this.hass.config?.latitude,longitude=this.hass.config?.longitude;
    const locationAvailable=typeof latitude==="number"&&Number.isFinite(latitude)&&Math.abs(latitude)<=90
      &&typeof longitude==="number"&&Number.isFinite(longitude)&&Math.abs(longitude)<=180;
    const groups:Record<string,string[]> = {
      "mdi:thermometer":["min_brightness","max_brightness","min_color_temp","max_color_temp","prefer_rgb_color","use_xy_for_color_temp"],
      "mdi:chart-bell-curve":["brightness_mode","brightness_mode_time_dark","brightness_mode_time_light","color_temp_mode","color_temp_mode_time_dark","color_temp_mode_time_light","curve_source","auto_adjust_sunset"],
      "mdi:weather-sunset":["sunrise_time","min_sunrise_time","max_sunrise_time","sunrise_offset","sunset_time","min_sunset_time","max_sunset_time","sunset_offset"],
      "mdi:weather-night":["sleep_brightness","sleep_rgb_or_color_temp","sleep_color_temp","sleep_transition","transition_until_sleep","intensity_floor"],
      "mdi:clock":["interval","transition","initial_transition","adapt_delay","only_once"],
      "mdi:hand-back-right":["take_over_control","take_over_control_mode","detect_non_ha_changes","detect_color_mode_changes","autoreset_control_seconds","adapt_only_on_bare_turn_on","manual_control_on_external_turn_on","reset_manual_control_on_sleep_mode_change"],
      "mdi:tune":["intercept","multi_light_intercept","separate_turn_on_commands","send_split_delay","skip_redundant_commands","include_config_in_attributes","expand_light_groups"],
      "mdi:brightness-auto":["lux_sensor","low_lux","high_lux","daylight_max_brightness","weather_entity","cloudy_boost","brightness_offset","kelvin_offset","schedule_entity","turn_off_at_minimum"],
    };
    const size=getPath(this.config,"daylight.dial_size");
    return html`<scene-library-sun-dial class=${size==="small"?"dial-small":size==="large"?"dial-large":""} .samples=${this.samples}></scene-library-sun-dial>
      ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      ${this.profile.curve_source==="timeslots"&&!locationAvailable?html`<div role="status"><ha-icon icon="mdi:information-outline"></ha-icon> ${label("location_missing")}</div>`:
        this.profile.curve_source==="timeslots"&&!this.profile.anchors_confirmed&&this.canEditSettings?html`
          <div role="status"><p>${label("location_confirmation")}</p>
            <p>${latitude}, ${longitude}</p>
            <button @click=${()=>this.change("anchors_confirmed",true)}>${label("confirm_location")}</button>
          </div>`:nothing}
      ${!this.readOnly?html`<div class="row"><button aria-label=${label("daylight")} @click=${()=>this.control(()=>this.hass!.callService("scene_library","activate",{target:this.target!.target,scene:"daylight-natural-light"}))}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>
      ${this.show("sleep")?html`<button aria-label=${label("sleep")} @click=${()=>this.control(()=>this.hass!.callService("scene_library","activate",{target:this.target!.target,scene:"daylight-sleep"}))}><ha-icon icon="mdi:weather-night"></ha-icon></button>`:nothing}
      ${this.show("resume")?html`<button aria-label=${label("resume")} @click=${()=>this.control(()=>client(this.hass!).call("daylight/resume",{target:this.target!.target}))}><ha-icon icon="mdi:hand-back-right-off"></ha-icon></button>`:nothing}
      ${this.show("routines")?["wake_up","wind_down"].map(routine=>html`<button aria-label=${daylightName(this.hass!.locale.language,routine)} @click=${()=>this.control(()=>client(this.hass!).call("daylight/routine",{target:this.target!.target,routine}))}><ha-icon icon=${routine==="wake_up"?"mdi:weather-sunset-up":"mdi:weather-sunset-down"}></ha-icon></button>`):nothing}</div>`:nothing}
      ${this.canEditSettings?html`
        ${this.show("intensity")?html`<label>${label("brightness")}<input type="range" min="0" max="100" .value=${String(this.profile.intensity??100)}
          @change=${(event:Event)=>this.change("intensity",Number((event.target as HTMLInputElement).value))}></label>`:nothing}
        ${Object.entries(groups).map(([icon,keys])=>html`<details><summary><ha-icon icon=${icon}></ha-icon></summary><div class="options">
          ${keys.map(key=>key==="curve_source"&&!this.show("curve_source")?nothing:this.field(key))}
        </div></details>`)}
        <button aria-label=${label("save")} @click=${()=>{if(this.canEditSettings) this.control(()=>client(this.hass!).call("daylight/profiles",{action:"save",target:this.target!.target,profile:this.profile}));}}><ha-icon icon="mdi:content-save"></ha-icon></button>
      `:nothing}`;
  }
  private field(key:string) {
    const value=this.profile[key];
    const enums:Record<string,string[]> = {
      brightness_mode:["default","linear","tanh"],color_temp_mode:["default","linear","tanh"],
      curve_source:["sun","timeslots"],sleep_rgb_or_color_temp:["color_temp","rgb_color"],
      intensity_floor:["sleep","minimum"],take_over_control_mode:["pause_all","pause_changed"],
    };
    const language=this.hass?.locale.language??"en";
    const name=daylightName(language,key);
    return html`<label>${name}${key==="curve_source"?html`<select @change=${(event:Event)=>this.change(key,(event.target as HTMLSelectElement).value)}>
      ${enums[key].map(option=>html`<option value=${option} .selected=${String(value)===option}>${daylightValue(language,option)}</option>`)}</select>`:
      enums[key]?html`<select .value=${String(value)} @change=${(event:Event)=>this.change(key,(event.target as HTMLSelectElement).value)}>
      ${enums[key].map(option=>html`<option value=${option}>${daylightValue(language,option)}</option>`)}</select>`:
      typeof value==="boolean"?html`<input type="checkbox" .checked=${value} @change=${(event:Event)=>this.change(key,(event.target as HTMLInputElement).checked)}>`:
      html`<input type=${typeof value==="number"?"number":key.endsWith("_time")?"time":"text"} .value=${value==null?"":String(value)}
        @change=${(event:Event)=>{const input=event.target as HTMLInputElement;this.change(key,typeof value==="number"?Number(input.value):input.value||null);}}>`}
      </label>`;
  }
}
customElements.define("scene-library-daylight-view",DaylightView);
