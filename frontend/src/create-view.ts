import { html, css, nothing } from "lit";
import { defineSceneLibraryElement, SceneLibraryElement } from "./scene-library-element";
import type { Hass } from "./types";
import { client } from "./ws-client";
import { t,tagName,localizedRequestError } from "./i18n";
import { rangeFill, theme } from "./theme";
import { choiceName } from "./editor-i18n";
import { DEFAULT_SCENE_IDS, hasFixedSceneArtwork, type CatalogScene, type LightSettings } from "./catalog-types";

const effects=["candle","fireplace","sparkle","prism","opal","underwater","cosmos","thunderstorm","breathe","party-pulse","glisten","enchant","sunbeam","colour-loop","random"];

export class CreateView extends SceneLibraryElement {
  static properties = {
    definition:{attribute:false},categoryOptions:{attribute:false},categories:{state:true},hass:{attribute:false},allowCustom:{type:Boolean},allowPhoto:{type:Boolean},
    moodOptions:{attribute:false},occasionOptions:{attribute:false},styleOptions:{attribute:false},
    moods:{state:true},occasions:{state:true},styles:{state:true},roomDefault:{state:true},
    allowEffectsPerLight:{type:Boolean},dynamicSupported:{type:Boolean},brightnessSupported:{type:Boolean},
    brightnessModeSupported:{type:Boolean},name:{state:true},dynamic:{state:true},sceneBrightness:{state:true},
    brightnessMode:{state:true},sceneSpeed:{state:true},saving:{state:true},lights:{state:true},
    photo:{state:true},palette:{state:true},focusX:{state:true},focusY:{state:true},error:{state:true},
  };
  static styles = [theme,css`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
    .category-options { display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:4px 12px }
    .category-options label { display:flex;align-items:center;margin:3px 0 }
  `];
  hass?:Hass;
  definition?:CatalogScene;
  categoryOptions:string[]=[];
  categories:string[]=[];
  moodOptions:string[]=[]; occasionOptions:string[]=[]; styleOptions:string[]=[];
  moods:string[]=[]; occasions:string[]=[]; styles:string[]=[]; roomDefault=false;
  name="";
  allowCustom=true;
  allowPhoto=true;
  allowEffectsPerLight=true;
  dynamicSupported=false;
  brightnessSupported=true;
  brightnessModeSupported=true;
  dynamic=false;
  sceneBrightness:number|null=null;
  brightnessMode:"scene"|"keep"|"only_on"="scene";
  sceneSpeed=3;
  saving=false;
  lights:Record<string,LightSettings>={};
  photo?:ImageBitmap;
  palette:string[]=[];
  focusX=.5;
  focusY=.5;
  error="";
  private cropped?:HTMLCanvasElement;
  private lightsDirty=false;
  private get canChoosePhoto() {
    return this.allowPhoto&&(!this.definition||!hasFixedSceneArtwork(this.definition.base_id??this.definition.id));
  }
  protected willUpdate(changed:Map<PropertyKey,unknown>) {
    if(changed.has("definition")||!this.hasUpdated) {
        this.photo?.close();this.photo=undefined;this.cropped=undefined;this.palette=[];
        this.name=this.definition?.name.en??"";
        this.categories=[...(this.definition?.categories??[])];
        this.moods=[...(this.definition?.moods??[])];
        this.occasions=[...(this.definition?.occasions??[])];
        this.styles=[...(this.definition?.styles??[])];
        this.roomDefault=this.definition?.roomDefault===true;
        const playback=this.definition?.playback;
        this.dynamic=playback?.dynamic??false;
        this.sceneBrightness=playback?.brightness??null;
        this.brightnessMode=playback?.brightness_mode??"scene";
        this.sceneSpeed=playback?.speed??3;
        const slots=this.definition?this.definition.lightSlots??[]:[{colour:"#ffb880",brightness:70}];
        this.lights=Object.fromEntries(slots.flatMap((slot,index)=>slot?[[String(index),slot]]:[]));
        this.lightsDirty=false;
    }
  }
  protected updated(changed:Map<PropertyKey,unknown>) {
    if(!this.canChoosePhoto&&this.photo){this.photo.close();this.photo=undefined;this.cropped=undefined;this.palette=[];}
    if (this.photo && (changed.has("photo")||changed.has("focusX")||changed.has("focusY"))) this.crop();
    if (this.hass) this.toggleAttribute("dark",this.hass.themes.darkMode);
  }
  disconnectedCallback() { super.disconnectedCallback();this.photo?.close(); }
  private async run(work:()=>Promise<unknown>) {
    try { await work();this.error=""; } catch(error) { this.error=await localizedRequestError(this.hass,error); }
  }
  private async submit() {
    if(this.saving) return;
    this.saving=true;
    try { await this.run(()=>this.save()); } finally { this.saving=false; }
  }
  private crop() {
    const canvas=this.renderRoot.querySelector<HTMLCanvasElement>("canvas");
    if (!canvas || !this.photo) return;
    const context=canvas.getContext("2d",{willReadFrequently:true});
    if (!context) throw new Error(t(this.hass?.locale.language,"canvas_unavailable"));
    const scale=Math.max(480/this.photo.width,300/this.photo.height);
    const sw=480/scale,sh=300/scale;
    context.drawImage(this.photo,(this.photo.width-sw)*this.focusX,(this.photo.height-sh)*this.focusY,sw,sh,0,0,480,300);
    this.cropped=canvas;
    const pixels=context.getImageData(0,0,480,300).data;
    const bins=new Map<string,number>();
    for(let index=0;index<pixels.length;index+=64) {
      const rgb=[pixels[index],pixels[index+1],pixels[index+2]].map(value=>Math.min(255,Math.round(value/32)*32));
      const key="#"+rgb.map(value=>value.toString(16).padStart(2,"0")).join("");
      bins.set(key,(bins.get(key)??0)+1);
    }
    this.palette=[...bins].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([colour])=>colour);
    if(!this.definition) this.assignPalette();
  }
  private assignPalette() {
    this.lights=Object.fromEntries(Object.keys(this.lights).map((light,index)=>[light,{
      ...this.lights[light],colour:this.palette[index%this.palette.length],
    }]));
  }
  private async choose(event:Event) {
    if(!this.canChoosePhoto) return;
    const file=(event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size>20*1024*1024) throw new Error("JPEG / PNG / WebP, max 20 MB");
    const bitmap=await createImageBitmap(file);
    if(!this.isConnected||!this.canChoosePhoto){bitmap.close();return;}
    this.photo?.close();this.photo=bitmap;
  }
  private blob(canvas:HTMLCanvasElement) {
    return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error(t(this.hass?.locale.language,"webp_unavailable"))),"image/webp",.8));
  }
  private async save() {
    const cropped=this.canChoosePhoto?this.cropped:undefined;
    if(this.canChoosePhoto&&this.photo&&!cropped) throw new Error(t(this.hass!.locale.language,"canvas_unavailable"));
    if(!this.definition&&!this.allowCustom&&!cropped) throw new Error(t(this.hass!.locale.language,"photo_required"));
    if(!this.name.trim()||this.name.trim().length>80) throw new Error(t(this.hass!.locale.language,"name"));
    if(this.dynamic&&!this.dynamicSupported) throw new Error(t(this.hass!.locale.language,"dynamic_unavailable"));
    if(this.definition&&((this.brightnessSupported&&this.sceneBrightness!==null&&
      (!Number.isFinite(this.sceneBrightness)||this.sceneBrightness<0||this.sceneBrightness>100))
      ||(this.dynamicSupported&&(!Number.isInteger(this.sceneSpeed)||this.sceneSpeed<1||this.sceneSpeed>5))))
      throw new Error(t(this.hass!.locale.language,"invalid_playback_settings"));
    if(Object.values(this.lights).some(light=>
      !Number.isFinite(light.brightness)||light.brightness<0||light.brightness>100
      ||(light.kelvin!==undefined&&(!Number.isInteger(light.kelvin)||light.kelvin<1000||light.kelvin>10000))
      ||(light.colour!==undefined&&!/^#[0-9a-f]{6}$/i.test(light.colour))))
      throw new Error(t(this.hass!.locale.language,"invalid_light_settings"));
    const definition=this.definition;
    const name=this.name.trim(),dynamic=this.dynamic,categories=this.categories;
    const classification={
      ...(this.moodOptions.length?{moods:this.moods}:{}),
      ...(this.occasionOptions.length?{occasions:this.occasions}:{}),
      ...(this.styleOptions.length?{styles:this.styles}:{}),
      ...(this.roomDefault||definition?.roomDefault?{roomDefault:this.roomDefault}:{}),
    };
    const lightSettings=Object.fromEntries(Object.entries(this.lights).map(([id,settings])=>[
      id,this.allowEffectsPerLight?settings:{...settings,effect:this.definition?.lightSlots?.[Number(id)]?.effect},
    ]));
    const playback={...(this.brightnessSupported?{brightness:this.sceneBrightness}:{}),
      ...(this.brightnessModeSupported?{brightness_mode:this.brightnessMode}:{}),
      ...(this.dynamicSupported?{speed:this.sceneSpeed}:{})};
    const ensureEditContext=()=>{
      if(!this.isConnected||this.definition!==definition||(cropped&&!this.canChoosePhoto))
        throw new Error(t(this.hass?.locale.language,"scene_edit_unavailable"));
    };
    const uploads:Record<string,string>={};
    if (cropped) {
      for (const kind of ["card","thumb"]) {
        const canvas=document.createElement("canvas");
        canvas.width=kind==="card"?480:256;canvas.height=kind==="card"?300:256;
        const context=canvas.getContext("2d");
        if (!context) throw new Error(t(this.hass?.locale.language,"canvas_unavailable"));
        if(kind==="thumb") context.drawImage(cropped,90,0,300,300,0,0,256,256);
        else context.drawImage(cropped,0,0);
        const blob=await this.blob(canvas);
        ensureEditContext();
        const response=await this.hass!.fetchWithAuth(`/api/scene_library/upload/${kind}`,{
          method:"POST",headers:{"Content-Type":"image/webp"},body:blob,
        });
        if(!response.ok) {
          const message=await response.text();
          const key=response.headers.get("X-Scene-Library-Error");
          throw Object.assign(new Error(message),key?{translation_domain:"scene_library",translation_key:key}:{});
        }
        uploads[kind]=(await response.json()).id;
      }
    }
    ensureEditContext();
    const positions=Object.keys(lightSettings).map(Number);
    const slots=Array.from({length:Math.max(-1,...positions)+1},(_,index)=>lightSettings[index]??null);
    await client(this.hass!).call("catalog/save",{
      ...(definition?{scene:definition.id}:{}),name,
      ...(this.categoryOptions.length||definition?.categories?.length?{categories}:{}),
      ...classification,
      ...(!definition||this.lightsDirty?{slots}:{}),...(cropped?{uploads}:{}),
      ...(definition?{playback:{...playback,dynamic}}:{}),
    });
    this.dispatchEvent(new CustomEvent("scene-saved",{bubbles:true,composed:true}));
  }
  render() {
    if(!this.hass) return nothing;
    const language=this.hass.locale.language,label=(key:Parameters<typeof t>[1])=>t(language,key);
    const choices=(key:Parameters<typeof t>[1],options:string[],selected:string[],change:(value:string,checked:boolean)=>void)=>{
      const sorted=[...new Set([...options,...selected])].sort((a,b)=>tagName(language,a).localeCompare(tagName(language,b)));
      return sorted.length?html`<details><summary>${label(key)}</summary><div class="category-options">
        ${sorted.map(value=>html`<label><input type="checkbox" .checked=${selected.includes(value)}
          @change=${(event:Event)=>change(value,(event.target as HTMLInputElement).checked)}>${tagName(language,value)}</label>`)}
      </div></details>`:nothing;
    };
    const toggle=(values:string[],value:string,checked:boolean)=>checked?[...new Set([...values,value])]:values.filter(item=>item!==value);
    const builtinDefault=!!this.definition&&DEFAULT_SCENE_IDS.includes(this.definition.id);
    return html`
      ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      <label>${label("name")}<input name="scene-name" maxlength="80" .value=${this.name} @input=${(event:Event)=>{this.name=(event.target as HTMLInputElement).value;}}></label>
      ${choices("moods",this.moodOptions,this.moods,(value,checked)=>{this.moods=toggle(this.moods,value,checked);})}
      ${choices("occasions",this.occasionOptions,this.occasions,(value,checked)=>{this.occasions=toggle(this.occasions,value,checked);})}
      ${choices("styles",[
        ...this.categoryOptions.filter(value=>value!==this.definition?.category),
        ...this.styleOptions.filter(value=>value!==this.definition?.style),
      ],[...this.categories,...this.styles],(value,checked)=>{
        if(this.categoryOptions.includes(value)||this.categories.includes(value))this.categories=toggle(this.categories,value,checked);
        if(this.styleOptions.includes(value)||this.styles.includes(value))this.styles=toggle(this.styles,value,checked);
      })}
      <label><input type="checkbox" name="room-default" .checked=${builtinDefault||this.roomDefault} ?disabled=${builtinDefault}
        @change=${(event:Event)=>{this.roomDefault=(event.target as HTMLInputElement).checked;}}>${label("default_scenes")}</label>
      ${!builtinDefault?html`<span class="muted">${label("room_default_help")}</span>`:nothing}
      ${this.definition?html`
        ${this.brightnessSupported?html`<label>${label("scene_brightness")}<input type="number" min="0" max="100" step="any"
          .value=${this.sceneBrightness===null?"":String(this.sceneBrightness)} ?disabled=${this.brightnessMode==="keep"}
          @input=${(event:Event)=>{const input=event.target as HTMLInputElement;this.sceneBrightness=input.value===""?null:input.valueAsNumber;}}></label>
          <span class="muted">${label("default_brightness")}</span>`:nothing}
        ${this.brightnessModeSupported?html`<label>${label("brightness_mode")}<select .value=${this.brightnessMode}
          @change=${(event:Event)=>{this.brightnessMode=(event.target as HTMLSelectElement).value as "scene"|"keep"|"only_on";}}>
          ${["scene","keep","only_on"].map(mode=>html`<option value=${mode} ?selected=${mode===this.brightnessMode}>${choiceName(this.hass!.locale.language,mode)}</option>`)}</select></label>
          ${this.brightnessMode==="only_on"?html`<span class="muted">${label("only_on")}</span>`:nothing}`:nothing}
        <label><input type="checkbox" .checked=${this.dynamic} ?disabled=${!this.dynamicSupported&&!this.dynamic}
          @change=${(event:Event)=>{this.dynamic=(event.target as HTMLInputElement).checked;}}>${label("dynamic")}</label>
        ${this.dynamicSupported?html`<label>${label("speed")}<input type="number" min="1" max="5" step="1" .value=${String(this.sceneSpeed)}
          @input=${(event:Event)=>{this.sceneSpeed=(event.target as HTMLInputElement).valueAsNumber;}}></label>`:nothing}
        ${!this.dynamicSupported?html`<span class="muted">${label("dynamic_unavailable")}</span>`:nothing}`:nothing}
      ${this.canChoosePhoto?html`<label>${label("photo")}<input type="file" accept="image/jpeg,image/png,image/webp" @change=${(event:Event)=>void this.run(()=>this.choose(event))}></label>`:nothing}
      ${this.canChoosePhoto&&this.photo?html`<canvas width="480" height="300"></canvas><div class="row">
        <input aria-label=${label("crop_horizontal")} type="range" min="0" max="1" step=".01" .value=${String(this.focusX)} style=${rangeFill(this.focusX,0,1)} @input=${(event:Event)=>{this.focusX=Number((event.target as HTMLInputElement).value);}}>
        <input aria-label=${label("crop_vertical")} type="range" min="0" max="1" step=".01" .value=${String(this.focusY)} style=${rangeFill(this.focusY,0,1)} @input=${(event:Event)=>{this.focusY=Number((event.target as HTMLInputElement).value);}}>
      </div><div class="row">${!this.definition?this.palette.map((colour,index)=>html`<input type="color" aria-label=${`${label("colour")} ${index+1}`} .value=${colour} @change=${(event:Event)=>{
        this.palette=this.palette.map((old,i)=>i===index?(event.target as HTMLInputElement).value:old);this.assignPalette();
      }}>`):nothing}</div>`:nothing}
      ${!this.definition||this.definition.lightSlots?html`<p class="muted">${label("light_slots_hint")}</p>
        <div class="lights">${Object.entries(this.lights).map(([light,settings])=>html`<div class="light"><span>${label("light_slot")} ${Number(light)+1}</span>
        <input type="color" aria-label=${label("colour")} .value=${settings.colour??"#ffb880"} @input=${(event:Event)=>this.setLight(light,{colour:(event.target as HTMLInputElement).value,kelvin:undefined})}>
        <input type="range" aria-label=${label("brightness")} min="0" max="100" .value=${String(settings.brightness)} style=${rangeFill(settings.brightness,0,100)} @input=${(event:Event)=>this.setLight(light,{brightness:Number((event.target as HTMLInputElement).value)})}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(settings.kelvin??3000)} @change=${(event:Event)=>this.setLight(light,{kelvin:Number((event.target as HTMLInputElement).value),colour:undefined})}>
        ${this.allowEffectsPerLight?html`<select aria-label=${label("effects")} .value=${settings.effect??""} @change=${(event:Event)=>this.setLight(light,{effect:(event.target as HTMLSelectElement).value||undefined})}>
          <option value="">—</option>${effects.map(effect=>html`<option value=${effect}>${choiceName(this.hass!.locale.language,effect)}</option>`)}</select>`:nothing}
        <button ?disabled=${this.saving||Object.keys(this.lights).length<=1}
          aria-label=${`${label("remove")} ${label("light_slot")} ${Number(light)+1}`}
          @click=${()=>{const slots={...this.lights};delete slots[light];this.lights=slots;this.lightsDirty=true;}}>${label("remove")}</button>
      </div>`)}</div><button ?disabled=${this.saving||Object.keys(this.lights).length>=256}
        @click=${()=>{const index=Array.from({length:256},(_,i)=>i).find(i=>!(i in this.lights));
          if(index!==undefined){this.lights={...this.lights,[index]:{colour:this.palette[index%this.palette.length]??"#ffb880",brightness:70}};this.lightsDirty=true;}}}>${label("add_light_slot")}</button>`:nothing}
      ${!this.definition&&!this.allowCustom&&!this.photo?html`<p class="muted">${label("photo_required")}</p>`:nothing}
      <button data-save aria-label=${label("save")} ?disabled=${this.saving||(!this.definition&&!this.allowCustom&&!this.photo)}
        @click=${()=>void this.submit()}><ha-icon icon="mdi:content-save"></ha-icon></button>`;
  }
  private setLight(light:string,settings:Partial<LightSettings>) {
    this.lights={...this.lights,[light]:{...this.lights[light],...settings}};
    this.lightsDirty=true;
  }
}
defineSceneLibraryElement("scene-library-create-view",CreateView);
