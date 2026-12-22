import { html, css, nothing } from "lit";
import { defineSceneLibraryElement, SceneLibraryElement } from "./scene-library-element";
import type { Hass } from "./types";
import { client, type Target } from "./ws-client";
import { rangeFill, theme, updateRangeFill } from "./theme";
import { t,daylightName,daylightValue,localizedRequestError,type TranslationKey } from "./i18n";
import { getPath, type CardConfig } from "./card-schema";
import { choiceName } from "./editor-i18n";
import { DAYLIGHT_SCENE } from "./catalog-types";
import "./sun-dial";
import type { CurveSample,DialHandle,SunDial } from "./sun-dial";

type TimeSlot = {kelvin:number;brightness:number} & ({time:string}|{anchor:"sunset";offset?:number});
const timing = (slot:TimeSlot) => "anchor" in slot ? `sunset:${slot.offset??0}` : slot.time;

export class DaylightView extends SceneLibraryElement {
  static properties = { hass:{attribute:false},target:{attribute:false},config:{attribute:false},profile:{state:true},samples:{state:true},error:{state:true},readOnly:{type:Boolean},sceneControls:{type:Boolean},liveProfile:{attribute:false},slotDraft:{state:true},slotError:{state:true} };
  static styles = [theme,css`
    label { display:grid; gap:6px; margin:12px 0 } .options { display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px }
    summary { cursor:pointer; padding:16px } details { border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:12px 0;padding:0 12px }
    .dial-small { max-width:260px } .dial-large { max-width:500px }
    .slots { margin-block:12px } .slots li { margin-block:8px }
    .slots button { margin:4px } .slots fieldset { min-inline-size:0 }
    .slots input,.slots select { max-inline-size:100%;box-sizing:border-box }
    .dial-slot { margin-inline:auto;max-width:380px }
  `];
  hass?:Hass;
  target?:Target;
  config:CardConfig={};
  profile:Record<string,unknown> = {};
  samples:CurveSample[] = [];
  error = "";
  readOnly=false;
  sceneControls=false;
  liveProfile?:{enabled?:boolean;sleep?:boolean};
  private room="";
  private loadedTarget?:Target;
  private slotDraft?:{index:number;sunset:boolean;dial?:boolean};
  private slotError?:TranslationKey;
  private latestRun=0;
  private show(key:string) { return getPath(this.config,`daylight.show_${key}`)!==false; }
  private get settingsAvailable() {
    return !!this.target&&this.loadedTarget?.id===this.target.id&&!this.readOnly
      &&getPath(this.config,"daylight.allow_settings")!=="never";
  }
  private get canEditSettings() {
    return this.settingsAvailable&&this.hass?.user?.is_admin===true;
  }
  private control(work:()=>Promise<unknown>) {
    if(!this.readOnly) void this.run(work);
  }
  protected updated() {
    if (this.hass && this.target && this.room!==this.target.id){this.room=this.target.id;void this.run(()=>this.load());}
    if (this.hass) this.toggleAttribute("dark",this.hass.themes.darkMode);
  }
  private async run(work:()=>Promise<unknown>) {
    const run=++this.latestRun;
    try {
      await work();
      if(run===this.latestRun) this.error="";
    } catch(error) {
      const message=await localizedRequestError(this.hass,error);
      if(run===this.latestRun) this.error=message;
    }
  }
  private async load() {
    const target=this.target!;
    const result = await client(this.hass!).call<{profiles:Record<string,Record<string,unknown>>;defaults:Record<string,unknown>}>("daylight/profiles");
    if(!this.isConnected||this.target?.id!==target.id) return;
    this.loadedTarget=target;
    this.slotDraft=undefined;
    this.slotError=undefined;
    this.profile=Object.values(result.profiles).find(profile=>JSON.stringify(profile.target)===JSON.stringify(target.target))??{...result.defaults,target:target.target};
    await this.preview();
  }
  private async preview() {
    const profile=this.profile,targetId=this.target?.id;
    try {
      const samples=await client(this.hass!).call<CurveSample[]>("daylight/preview",{profile});
      if(this.profile===profile&&this.target?.id===targetId) this.samples=samples;
    } catch(error) {
      if(this.profile===profile&&this.target?.id===targetId) throw error;
    }
  }
  private change(key:string,value:unknown) {
    if(!this.canEditSettings) return;
    if(key==="curve_source") { this.slotDraft=undefined;this.slotError=undefined; }
    this.profile={...this.profile,[key]:value}; void this.run(()=>this.preview());
  }
  private get slots():TimeSlot[] {
    return Array.isArray(this.profile.timeslots)?this.profile.timeslots:[];
  }
  private focusSlotControl(selector:string) {
    void this.updateComplete.then(()=>this.renderRoot.querySelector<HTMLElement>(selector)?.focus());
  }
  private editSlot(index:number) {
    if(!this.canEditSettings||this.slotDraft) return;
    this.slotError=undefined;
    this.slotDraft={index,sunset:!!this.slots[index]&&"anchor" in this.slots[index]};
    this.focusSlotControl('[name="slot-timing"]');
  }
  private editDialSlot(event:CustomEvent<number>) {
    const index=event.detail,slot=this.slots[index];
    if(!this.canEditSettings||this.profile.curve_source!=="timeslots"||this.slotDraft||!slot||!("time" in slot)) return;
    this.slotError=undefined;
    this.slotDraft={index,sunset:false,dial:true};
    this.focusSlotControl('.dial-slot [name="time"]');
  }
  private moveDialSlot(event:CustomEvent<{handle:DialHandle;time:string}>) {
    const {handle,time}=event.detail,slot=this.slots[handle.index];
    if(!this.canEditSettings||this.profile.curve_source!=="timeslots"||this.slotDraft
      ||slot!==handle.slot||!("time" in slot)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return;
    if(!this.applySlot(handle.index,{...slot,time})) {
      const settings=this.renderRoot.querySelector(".slots")?.closest("details");
      if(settings) settings.open=true;
    }
  }
  private closeSlot(index:number) {
    const dial=this.slotDraft?.dial;
    this.slotDraft=undefined;
    this.slotError=undefined;
    if(dial) void this.updateComplete.then(()=>this.renderRoot.querySelector<SunDial>("scene-library-sun-dial")?.focusHandle(index));
    else this.focusSlotControl(index<0?"#add-slot":`#edit-slot-${index}`);
  }
  private updateSlots(slots:TimeSlot[]) {
    const fixed=new Set(slots.flatMap(slot=>"time" in slot?[slot.time]:[]));
    if(fixed.size<2&&!fixed.has("00:00")) {
      this.slotError="fixed_slots_required";
      return false;
    }
    this.slotError=undefined;
    this.change("timeslots",slots);
    return true;
  }
  private removeSlot(index:number) {
    if(!this.canEditSettings||this.slotDraft) return;
    const slots=this.slots.filter((_,i)=>i!==index);
    if(this.updateSlots(slots)) this.focusSlotControl(
      index<slots.length?`#edit-slot-${index}`:"#add-slot",
    );
  }
  private submitSlot(event:SubmitEvent) {
    event.preventDefault();
    const form=event.currentTarget as HTMLFormElement,draft=this.slotDraft;
    if(!this.canEditSettings||this.profile.curve_source!=="timeslots"||!draft||!form.reportValidity()) return;
    const values=new FormData(form);
    if(draft.dial) {
      const slot=this.slots[draft.index];
      if(slot&&"time" in slot&&this.applySlot(draft.index,{...slot,time:String(values.get("time"))})) this.closeSlot(draft.index);
      return;
    }
    const levels={kelvin:Number(values.get("kelvin")),brightness:Number(values.get("brightness"))};
    const slot:TimeSlot=draft.sunset
      ? {...levels,anchor:"sunset",offset:Number(values.get("offset"))*60}
      : {...levels,time:String(values.get("time"))};
    const index=draft.index<0?this.slots.length:draft.index;
    if(this.applySlot(draft.index,slot)) this.closeSlot(index);
  }
  private applySlot(index:number,slot:TimeSlot) {
    if(this.slots.some((existing,i)=>i!==index&&timing(existing)===timing(slot))) {
      this.slotError="duplicate_time_slot";
      return false;
    }
    const slots=index<0?[...this.slots,slot]:this.slots.map((existing,i)=>i===index?slot:existing);
    return this.updateSlots(slots);
  }
  private slotEditor(label:(key:TranslationKey)=>string) {
    const draft=this.slotDraft,slot=draft&&this.slots[draft.index];
    return html`<section class="slots" aria-labelledby="slot-heading">
      <h3 id="slot-heading">${label("time_slots")}</h3>
      <ol>${this.slots.map((item,index)=>html`<li>
        <span>${"time" in item?item.time:`${label("sunset_anchor")} (${(item.offset??0)/60} ${label("minutes")})`}
          &middot; ${item.kelvin} K &middot; ${item.brightness}%</span>
        <button id="edit-slot-${index}" type="button" ?disabled=${!!draft}
          aria-label=${`${label("edit_time_slot")} ${index+1}`} @click=${()=>this.editSlot(index)}>${label("edit_time_slot")}</button>
        <button type="button" ?disabled=${!!draft} aria-label=${`${label("remove_time_slot")} ${index+1}`}
          @click=${()=>this.removeSlot(index)}>${label("remove")}</button>
      </li>`)}</ol>
      ${draft?.dial?nothing:draft?html`<form @submit=${this.submitSlot}><fieldset>
        <legend>${draft.index<0?label("add_time_slot"):`${label("edit_time_slot")} ${draft.index+1}`}</legend>
        <label>${label("time_slot_type")}<select name="slot-timing"
          @change=${(event:Event)=>{this.slotDraft={...draft,sunset:(event.target as HTMLSelectElement).value==="sunset"};}}>
          <option value="fixed" .selected=${!draft.sunset}>${label("fixed_time")}</option>
          <option value="sunset" .selected=${draft.sunset}>${label("sunset_anchor")}</option>
        </select></label>
        ${draft.sunset?html`<label>${label("sunset_slot_offset")}<input name="offset" type="number" step="any"
          min="-1440" max="1440" required .value=${String(slot&&"anchor" in slot?(slot.offset??0)/60:0)}></label>`:
          html`<label>${label("fixed_time")}<input name="time" type="time" required .value=${slot&&"time" in slot?slot.time:""}></label>`}
        <label>${label("slot_temperature")}<input name="kelvin" type="number" min="1000" max="10000" step="any"
          required .value=${String(slot?.kelvin??"")}></label>
        <label>${label("slot_brightness")}<input name="brightness" type="number" min="0" max="100" step="any"
          required .value=${String(slot?.brightness??"")}></label>
        <button type="submit">${label("apply_time_slot")}</button>
        <button type="button" @click=${()=>this.closeSlot(draft.index)}>${label("cancel")}</button>
      </fieldset></form>`:html`<button id="add-slot" type="button" @click=${()=>this.editSlot(-1)}>${label("add_time_slot")}</button>`}
      ${this.slotError&&!draft?.dial?html`<div role="alert">${label(this.slotError)}</div>`:nothing}
    </section>`;
  }
  render() {
    if (!this.hass || !this.target) return nothing;
    const label=(key:Parameters<typeof t>[1])=>t(this.hass!.locale.language,key);
    const latitude=this.hass.config?.latitude,longitude=this.hass.config?.longitude;
    const locationAvailable=typeof latitude==="number"&&Number.isFinite(latitude)&&Math.abs(latitude)<=90
      &&typeof longitude==="number"&&Number.isFinite(longitude)&&Math.abs(longitude)<=180;
    const groups = [
      ["mdi:thermometer","daylight_group_limits",["min_brightness","max_brightness","min_color_temp","max_color_temp","prefer_rgb_color","use_xy_for_color_temp"]],
      ["mdi:chart-bell-curve","daylight_group_curves",["brightness_mode","brightness_mode_time_dark","brightness_mode_time_light","color_temp_mode","color_temp_mode_time_dark","color_temp_mode_time_light","curve_source","auto_adjust_sunset"]],
      ["mdi:weather-sunset","daylight_group_sun",["sunrise_time","min_sunrise_time","max_sunrise_time","sunrise_offset","sunset_time","min_sunset_time","max_sunset_time","sunset_offset"]],
      ["mdi:weather-night","daylight_group_sleep",["sleep_brightness","sleep_rgb_or_color_temp","sleep_color_temp","sleep_transition","transition_until_sleep","intensity_floor"]],
      ["mdi:clock","daylight_group_timing",["interval","transition","initial_transition","adapt_delay","only_once"]],
      ["mdi:hand-back-right","daylight_group_manual",["take_over_control","take_over_control_mode","detect_non_ha_changes","detect_color_mode_changes","autoreset_control_seconds","adapt_only_on_bare_turn_on","manual_control_on_external_turn_on","reset_manual_control_on_sleep_mode_change"]],
      ["mdi:tune","daylight_group_commands",["adapt_brightness","adapt_color","intercept","multi_light_intercept","separate_turn_on_commands","send_split_delay","skip_redundant_commands","include_config_in_attributes","expand_light_groups"]],
      ["mdi:brightness-auto","daylight_group_environment",["lux_sensor","low_lux","high_lux","daylight_max_brightness","weather_entity","cloudy_boost","brightness_offset","kelvin_offset","schedule_entity","turn_off_at_minimum"]],
    ] satisfies [string,Parameters<typeof label>[0],string[]][];
    const size=getPath(this.config,"daylight.dial_size");
    const dialEditable=this.canEditSettings&&this.profile.curve_source==="timeslots";
    const handles:DialHandle[]=dialEditable?this.slots.flatMap((slot,index)=>{
      if(!("time" in slot)) return [];
      const [hour,minute]=slot.time.split(":").map(Number);
      return [{index,hour:hour+minute/60,label:`${label("edit_time_slot")} ${index+1}: ${slot.time}`,slot}];
    }):[];
    const dialDraft=this.slotDraft?.dial?this.slotDraft:undefined;
    const dialSlot=dialEditable&&dialDraft?this.slots[dialDraft.index]:undefined;
    return html`<scene-library-sun-dial class=${size==="small"?"dial-small":size==="large"?"dial-large":""} .samples=${this.samples}
      .handles=${handles} .editing=${!!this.slotDraft} .selectedHandle=${dialDraft?.index}
      @dial-slot-select=${this.editDialSlot} @dial-slot-move=${this.moveDialSlot}></scene-library-sun-dial>
      ${dialDraft&&dialSlot&&"time" in dialSlot?html`<form class="dial-slot" @submit=${this.submitSlot}>
        <label>${label("fixed_time")}<input name="time" type="time" required .value=${dialSlot.time}></label>
        <button type="submit">${label("apply_time_slot")}</button>
        <button type="button" @click=${()=>this.closeSlot(dialDraft.index)}>${label("cancel")}</button>
        ${this.slotError?html`<div role="alert">${label(this.slotError)}</div>`:nothing}
      </form>`:nothing}
      ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      ${this.profile.curve_source==="timeslots"&&!locationAvailable?html`<div role="status"><ha-icon icon="mdi:information-outline"></ha-icon> ${label("location_missing")}</div>`:
        this.profile.curve_source==="timeslots"&&!this.profile.anchors_confirmed&&this.canEditSettings?html`
          <div role="status"><p>${label("location_confirmation")}</p>
            <p>${latitude}, ${longitude}</p>
            <button @click=${()=>this.change("anchors_confirmed",true)}>${label("confirm_location")}</button>
          </div>`:nothing}
      ${!this.readOnly?html`<div class="row">${!this.sceneControls?html`<button aria-label=${label("daylight")} @click=${()=>this.control(()=>this.hass!.callService("scene_library","activate",{target:this.target!.target,scene:DAYLIGHT_SCENE}))}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>`:nothing}
      ${this.show("sleep")?html`<button aria-label=${label("sleep")} aria-pressed=${Boolean(this.liveProfile?.sleep??this.profile.sleep)}
        @click=${()=>this.control(()=>client(this.hass!).call("daylight/toggle",{target:this.target!.target,control:"sleep"}))}><ha-icon icon="mdi:weather-night"></ha-icon></button>`:nothing}
      ${this.show("resume")?html`<button aria-label=${label("resume")} @click=${()=>this.control(()=>this.sceneControls
        ?this.hass!.callService("scene_library","activate",{target:this.target!.target,scene:DAYLIGHT_SCENE})
        :client(this.hass!).call("daylight/resume",{target:this.target!.target}))}><ha-icon icon="mdi:hand-back-right-off"></ha-icon></button>`:nothing}
      ${this.sceneControls?html`<button aria-label=${label("stop_daylight")} ?disabled=${!(this.liveProfile?.enabled??this.profile.enabled)}
        @click=${()=>this.control(()=>client(this.hass!).call("daylight/toggle",{target:this.target!.target,control:"enabled",value:false}))}><ha-icon icon="mdi:stop"></ha-icon></button>`:nothing}
      ${this.show("routines")?["wake_up","wind_down"].map(routine=>html`<button aria-label=${daylightName(this.hass!.locale.language,routine)} @click=${()=>this.control(()=>client(this.hass!).call("daylight/routine",{target:this.target!.target,routine}))}><ha-icon icon=${routine==="wake_up"?"mdi:weather-sunset-up":"mdi:weather-sunset-down"}></ha-icon></button>`):nothing}</div>`:nothing}
      ${this.canEditSettings?html`
        ${this.show("intensity")?html`<label>${label(this.sceneControls?"daylight_intensity":"brightness")}<input type="range" min="0" max="100" .value=${String(this.profile.intensity??100)} style=${rangeFill(Number(this.profile.intensity??100),0,100)} @input=${updateRangeFill}
          @change=${(event:Event)=>this.change("intensity",Number((event.target as HTMLInputElement).value))}></label>`:nothing}
        ${groups.map(([icon,name,keys])=>html`<details><summary aria-label=${label(name)}><ha-icon icon=${icon}></ha-icon>
          ${keys.includes("curve_source")&&this.profile.curve_source==="timeslots"?label("time_slots"):nothing}</summary><div class="options">
          ${keys.map(key=>key==="curve_source"&&!this.show("curve_source")?nothing:this.field(key))}
        </div>${keys.includes("curve_source")&&this.profile.curve_source==="timeslots"?this.slotEditor(label):nothing}</details>`)}
        <button aria-label=${label("save")} ?disabled=${!!this.slotDraft} @click=${()=>{if(this.canEditSettings&&!this.slotDraft) this.control(()=>client(this.hass!).call("daylight/profiles",{action:"save",target:this.target!.target,profile:this.profile,...(this.sceneControls?{preserve_state:true}:{})}));}}><ha-icon icon="mdi:content-save"></ha-icon></button>
      `:this.settingsAvailable&&this.hass.user?.is_admin===false
        &&getPath(this.config,"access.hide_admin_settings_for_non_admins")===false
        ?html`<p role="status">${label("admin_settings_required")}</p>`:nothing}`;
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
    if(["lux_sensor","weather_entity","schedule_entity"].includes(key)){
      const entities=Object.entries(this.hass?.states??{}).filter(([id,state])=>key==="weather_entity"?id.startsWith("weather."):
        key==="lux_sensor"?id.startsWith("sensor.")&&(state.attributes.device_class==="illuminance"||
          /^(lx|lux)$/i.test(String(state.attributes.unit_of_measurement??""))):
          /^(schedule|binary_sensor|input_boolean|switch)\./.test(id)||
            /^(sensor|template)\./.test(id)&&["on","off"].includes(state.state));
      const options=entities.map(([id,state])=>({id,name:state.attributes.friendly_name??id}))
        .sort((a,b)=>a.name.localeCompare(b.name,language)||a.id.localeCompare(b.id));
      if(typeof value==="string"&&value&&!options.some(option=>option.id===value))options.push({id:value,name:value});
      return html`<label>${name}<select name=${key} @change=${(event:Event)=>this.change(key,(event.target as HTMLSelectElement).value||null)}>
        <option value="" .selected=${!value}>${choiceName(language,"none")}</option>
        ${options.map(option=>html`<option value=${option.id} .selected=${option.id===value} title=${option.id}>${option.name}</option>`)}
      </select></label>`;
    }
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
defineSceneLibraryElement("scene-library-daylight-view",DaylightView);
