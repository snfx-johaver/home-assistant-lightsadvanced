import { LitElement, html, css, nothing } from "lit";
import type { Hass } from "./types";
import { client, type Target, type SavedScene } from "./ws-client";
import { t,requestError } from "./i18n";
import { theme } from "./theme";
import { choiceName } from "./editor-i18n";
import { writeAction } from "./copy-action";

type LightSettings = {colour?:string;kelvin?:number;brightness:number;effect?:string};
const effects=["candle","fireplace","sparkle","prism","opal","underwater","cosmos","thunderstorm","breathe","party-pulse","glisten","enchant","sunbeam","colour-loop","random"];

export class CreateView extends LitElement {
  static properties = { hass:{attribute:false},target:{attribute:false},editScene:{type:String},allowCustom:{type:Boolean},allowPhoto:{type:Boolean},allowEffectsPerLight:{type:Boolean},savedScene:{attribute:false},sceneIds:{attribute:false},dynamicSupported:{type:Boolean},brightnessSupported:{type:Boolean},brightnessModeSupported:{type:Boolean},shuffleSupported:{type:Boolean},spatialSupported:{type:Boolean},spatial:{state:true},spatialDirty:{state:true},name:{state:true},dynamic:{state:true},sceneBrightness:{state:true},brightnessMode:{state:true},sceneSpeed:{state:true},saving:{state:true},lights:{state:true},photo:{state:true},palette:{state:true},focusX:{state:true},focusY:{state:true},error:{state:true} };
  static styles = [theme,css`
    label { display:grid;gap:6px;margin:12px 0 } .light { display:grid;grid-template-columns:1fr 60px 1fr;gap:8px;align-items:center;margin:10px 0 }
    canvas { width:100%;border-radius:16px } .dot { width:36px;height:36px;border-radius:50%;padding:0 }
    input[type=color] { padding:2px;width:50px;height:38px } .lights { overflow:auto }
  `];
  hass?:Hass;
  target?:Target;
  name="";
  editScene="";
  allowCustom=true;
  allowPhoto=true;
  allowEffectsPerLight=true;
  savedScene?:SavedScene;
  sceneIds:string[]=[];
  dynamicSupported=false;
  brightnessSupported=true;
  brightnessModeSupported=true;
  shuffleSupported=false;
  spatialSupported=false;
  spatial=false;
  spatialDirty=false;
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
  private room="";
  private initializedScene="";
  private lightsDirty=false;
  private removedLights:Record<string,LightSettings>={};
  private spatialTarget="";
  private spatialBaseline=false;
  protected willUpdate(changed:Map<PropertyKey,unknown>) {
    if(changed.has("target")) {
      const target=JSON.stringify(this.target?.target);
      const setting=this.target?.settings?.spatial_spread??false;
      if(target!==this.spatialTarget||!this.spatialDirty) this.spatial=setting;
      this.spatialTarget=target;
      this.spatialBaseline=setting;
      this.spatialDirty=this.spatial!==setting;
    }
    if(!this.editScene) this.initializedScene="";
    else if(this.savedScene?.id===this.editScene&&this.initializedScene!==this.editScene) {
      this.initializedScene=this.editScene;
      this.photo?.close();this.photo=undefined;this.cropped=undefined;this.palette=[];
      this.name=this.savedScene.name??"";
      this.dynamic=this.savedScene.dynamic??false;
      this.sceneBrightness=this.savedScene.brightness??null;
      this.brightnessMode=this.savedScene.brightness_mode??"scene";
      this.sceneSpeed=this.savedScene.speed??3;
      this.lights=structuredClone(this.savedScene.custom?.lights??{});
      this.lightsDirty=false;
      this.removedLights={};
    }
  }
  protected updated(changed:Map<PropertyKey,unknown>) {
    if(changed.has("editScene")&&this.editScene) this.renderRoot.querySelector<HTMLInputElement>('input[name="scene-name"]')?.focus();
    if (this.target&&this.room!==this.target.id){
      this.room=this.target.id;
      if(!this.editScene) this.lights=Object.fromEntries(this.target.lights.map(light=>[light,{colour:"#ffb880",brightness:70}]));
    }
    if(!this.allowPhoto&&this.photo){this.photo.close();this.photo=undefined;this.cropped=undefined;this.palette=[];}
    if (this.photo && (changed.has("photo")||changed.has("focusX")||changed.has("focusY"))) this.crop();
    if (this.hass) this.toggleAttribute("dark",this.hass.themes.darkMode);
  }
  disconnectedCallback() { super.disconnectedCallback();this.photo?.close(); }
  private async run(work:()=>Promise<unknown>) {
    try { await work();this.error=""; } catch(error) { this.error=requestError(this.hass?.locale.language,error); }
  }
  private async submit() {
    if(this.saving) return;
    this.saving=true;
    try { await this.run(()=>this.save()); } finally { this.saving=false; }
  }
  private editContext() {
    if(!this.isConnected||!this.hass||!this.target||!this.editScene||this.savedScene?.id!==this.editScene
      ||JSON.stringify(this.savedScene.target)!==JSON.stringify(this.target.target))
      throw new Error(t(this.hass?.locale.language,"scene_edit_unavailable"));
    return {scene:this.editScene,target:structuredClone(this.target.target)};
  }
  private async editorAction(work:()=>Promise<void>) {
    if(this.saving) return;
    this.saving=true;
    try { await this.run(work); } finally { this.saving=false; }
  }
  private async copySavedAction() {
    const {scene,target}=this.editContext();
    await writeAction("scene_library.activate",target,{scene});
  }
  private async reorder(direction:"up"|"down") {
    const {scene,target}=this.editContext();
    await client(this.hass!).call("scene/reorder",{scene,target,direction});
  }
  private async deleteSaved() {
    const {scene,target}=this.editContext();
    if(!window.confirm(t(this.hass?.locale.language,"confirm_delete_scene"))) return;
    const current=this.editContext();
    if(current.scene!==scene||JSON.stringify(current.target)!==JSON.stringify(target))
      throw new Error(t(this.hass?.locale.language,"target_unavailable"));
    await client(this.hass!).call("scene/delete",{scene,target});
    if(this.isConnected&&this.editScene===scene&&JSON.stringify(this.target?.target)===JSON.stringify(target))
      this.dispatchEvent(new CustomEvent("scene-deleted",{bubbles:true,composed:true}));
  }
  private async saveSpatial() {
    const {scene,target}=this.editContext();
    if(!this.spatialSupported) throw new Error(t(this.hass?.locale.language,"scene_edit_unavailable"));
    const spatial=this.spatial;
    await client(this.hass!).call("target/save",{target,spatial_spread:spatial});
    if(this.isConnected&&this.editScene===scene&&JSON.stringify(this.target?.target)===JSON.stringify(target)) {
      this.spatialBaseline=spatial;
      this.spatialDirty=this.spatial!==spatial;
    }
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
    if(!this.editScene) this.assignPalette();
  }
  private assignPalette() {
    this.lights=Object.fromEntries(Object.keys(this.lights).map((light,index)=>[light,{
      ...this.lights[light],colour:this.palette[index%this.palette.length],
    }]));
  }
  private async choose(event:Event) {
    if(!this.allowPhoto) return;
    const file=(event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size>20*1024*1024) throw new Error("JPEG / PNG / WebP, max 20 MB");
    const bitmap=await createImageBitmap(file);
    if(!this.isConnected||!this.allowPhoto){bitmap.close();return;}
    this.photo?.close();this.photo=bitmap;
  }
  private blob(canvas:HTMLCanvasElement) {
    return new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error(t(this.hass?.locale.language,"webp_unavailable"))),"image/webp",.8));
  }
  private async save() {
    const cropped=this.allowPhoto?this.cropped:undefined;
    if(this.allowPhoto&&this.photo&&!cropped) throw new Error(t(this.hass!.locale.language,"canvas_unavailable"));
    if(!this.editScene&&!this.allowCustom&&!cropped) throw new Error(t(this.hass!.locale.language,"photo_required"));
    if (!this.editScene&&!this.name.trim()) throw new Error(t(this.hass!.locale.language,"name"));
    if(this.editScene&&this.spatialSupported&&this.spatialDirty)
      throw new Error(t(this.hass!.locale.language,"save_room_distribution_first"));
    if(this.name.trim().length>80) throw new Error(t(this.hass!.locale.language,"name"));
    if(this.editScene&&this.dynamic&&!this.dynamicSupported) throw new Error(t(this.hass!.locale.language,"dynamic_unavailable"));
    if(this.editScene&&((this.brightnessSupported&&this.sceneBrightness!==null&&
      (!Number.isFinite(this.sceneBrightness)||this.sceneBrightness<0||this.sceneBrightness>100))
      ||(this.dynamicSupported&&(!Number.isInteger(this.sceneSpeed)||this.sceneSpeed<1||this.sceneSpeed>5))))
      throw new Error(t(this.hass!.locale.language,"invalid_playback_settings"));
    if(this.editScene&&this.lightsDirty&&!Object.keys(this.lights).length)
      throw new Error(t(this.hass!.locale.language,"light_assignment_required"));
    if(this.editScene&&this.lightsDirty&&Object.keys(this.lights).some(light=>!this.target?.lights.includes(light)))
      throw new Error(t(this.hass!.locale.language,"light_assignment_outside_target"));
    if(this.editScene&&this.lightsDirty&&Object.values(this.lights).some(light=>
      !Number.isFinite(light.brightness)||light.brightness<0||light.brightness>100
      ||(light.kelvin!==undefined&&(!Number.isInteger(light.kelvin)||light.kelvin<1000||light.kelvin>10000))
      ||(light.colour!==undefined&&!/^#[0-9a-f]{6}$/i.test(light.colour))))
      throw new Error(t(this.hass!.locale.language,"invalid_light_settings"));
    const editingScene=this.editScene,editingTargetId=this.target?.id,editingTarget=JSON.stringify(this.target?.target);
    const name=this.name.trim(),dynamic=this.dynamic;
    const lightSettings=Object.fromEntries(Object.entries(this.lights).map(([id,settings])=>[
      id,this.allowEffectsPerLight?settings:{...settings,effect:this.savedScene?.custom?.lights?.[id]?.effect},
    ]));
    const playback={...(this.brightnessSupported?{brightness:this.sceneBrightness}:{}),
      ...(this.brightnessModeSupported?{brightness_mode:this.brightnessMode}:{}),
      ...(this.dynamicSupported?{speed:this.sceneSpeed}:{})};
    const lights=this.editScene&&this.savedScene?.custom?.lights&&this.lightsDirty?lightSettings:undefined;
    const ensureEditContext=()=>{
      if(editingScene&&(!this.isConnected||!editingTargetId||this.editScene!==editingScene
        ||this.target?.id!==editingTargetId||JSON.stringify(this.target.target)!==editingTarget))
        throw new Error(t(this.hass?.locale.language,"target_unavailable"));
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
        if(!response.ok) throw new Error(await response.text());
        uploads[kind]=(await response.json()).id;
      }
    }
    if(editingScene){
      ensureEditContext();
      await client(this.hass!).call("scene/update",{scene:editingScene,target:this.target!.target,
        name,dynamic,...playback,...(cropped?{uploads}:{}),...(lights?{lights}:{})});
    }else await client(this.hass!).call("scene/save",{target:this.target!.target,custom:{
      name:{en:name,nl:name},type:cropped?"photo":"custom",lights:lightSettings,uploads,
    }});
    this.dispatchEvent(new CustomEvent("scene-saved",{bubbles:true,composed:true}));
  }
  render() {
    if(!this.hass||!this.target) return nothing;
    const label=(key:Parameters<typeof t>[1])=>t(this.hass!.locale.language,key);
    return html`
      ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      ${this.editScene?html`<h3>${label("edit_scene")}</h3>`:nothing}
      <label>${label("name")}<input name="scene-name" maxlength="80" .value=${this.name} @input=${(event:Event)=>{this.name=(event.target as HTMLInputElement).value;}}></label>
      ${this.editScene?html`<span class="muted">${label("default_scene_name")}</span>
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
        ${this.shuffleSupported?html`<p class="muted">${label("smart_shuffle_info")}</p>`:nothing}
        ${this.spatialSupported?html`<section>
          <label><input type="checkbox" .checked=${this.spatial} ?disabled=${this.saving}
            @change=${(event:Event)=>{this.spatial=(event.target as HTMLInputElement).checked;this.spatialDirty=this.spatial!==this.spatialBaseline;}}>${label("spatial_spread")}</label>
          <p class="muted">${label("spatial_spread_room_hint")}</p>
          <button ?disabled=${this.saving||!this.spatialDirty} @click=${()=>void this.editorAction(()=>this.saveSpatial())}>${label("save_room_distribution")}</button>
        </section>`:nothing}
        ${!this.dynamicSupported?html`<span class="muted">${label("dynamic_unavailable")}</span>`:nothing}`:nothing}
      ${this.allowPhoto?html`<label>${label("photo")}<input type="file" accept="image/jpeg,image/png,image/webp" @change=${(event:Event)=>void this.run(()=>this.choose(event))}></label>`:nothing}
      ${this.allowPhoto&&this.photo?html`<canvas width="480" height="300"></canvas><div class="row">
        <input aria-label=${label("crop_horizontal")} type="range" min="0" max="1" step=".01" .value=${String(this.focusX)} @input=${(event:Event)=>{this.focusX=Number((event.target as HTMLInputElement).value);}}>
        <input aria-label=${label("crop_vertical")} type="range" min="0" max="1" step=".01" .value=${String(this.focusY)} @input=${(event:Event)=>{this.focusY=Number((event.target as HTMLInputElement).value);}}>
      </div><div class="row">${!this.editScene?this.palette.map((colour,index)=>html`<input type="color" aria-label=${`${label("colour")} ${index+1}`} .value=${colour} @change=${(event:Event)=>{
        this.palette=this.palette.map((old,i)=>i===index?(event.target as HTMLInputElement).value:old);this.assignPalette();
      }}>`):nothing}</div>`:nothing}
      ${!this.editScene||this.savedScene?.custom?.lights?html`<div class="lights">${Object.entries(this.lights).map(([light,settings])=>html`<div class="light"><span>${this.hass!.states[light]?.attributes.friendly_name??light}</span>
        <input type="color" aria-label=${label("colour")} .value=${settings.colour??"#ffb880"} @input=${(event:Event)=>this.setLight(light,{colour:(event.target as HTMLInputElement).value,kelvin:undefined})}>
        <input type="range" aria-label=${label("brightness")} min="0" max="100" .value=${String(settings.brightness)} @input=${(event:Event)=>this.setLight(light,{brightness:Number((event.target as HTMLInputElement).value)})}>
        <ha-icon icon="mdi:thermometer"></ha-icon><input type="number" aria-label="Kelvin" min="1000" max="10000" .value=${String(settings.kelvin??3000)} @change=${(event:Event)=>this.setLight(light,{kelvin:Number((event.target as HTMLInputElement).value),colour:undefined})}>
        ${this.allowEffectsPerLight?html`<select aria-label=${label("effects")} .value=${settings.effect??""} @change=${(event:Event)=>this.setLight(light,{effect:(event.target as HTMLSelectElement).value||undefined})}>
          <option value="">—</option>${effects.map(effect=>html`<option value=${effect}>${choiceName(this.hass!.locale.language,effect)}</option>`)}</select>`:nothing}
        ${this.editScene?html`<button data-remove-light=${light} ?disabled=${this.saving||Object.keys(this.lights).length<=1}
          aria-label=${`${label("remove_light")} ${this.hass!.states[light]?.attributes.friendly_name??light} (${light})`}
          @click=${()=>void this.run(()=>this.removeLight(light))}>${label("remove")}</button>`:nothing}
      </div>`)}</div>`:nothing}
      ${this.editScene&&this.savedScene?.custom?.lights?html`
        <p class="muted">${label("unassigned_lights_hint")}</p>
        ${Object.keys(this.lights).some(light=>!this.target!.lights.includes(light))?html`
          <p role="status">${label("light_assignment_outside_target")}</p>`:nothing}
        <div class="row">${this.target.lights.filter(light=>!(light in this.lights)).map(light=>html`
          <button data-add-light=${light} ?disabled=${this.saving}
            aria-label=${`${label("add_light")} ${this.hass!.states[light]?.attributes.friendly_name??light} (${light})`}
            @click=${()=>void this.run(()=>this.addLight(light))}>${label("add")} ${this.hass!.states[light]?.attributes.friendly_name??light}</button>`)}</div>`:nothing}
      <slot name="recent-scenes"></slot>
      ${!this.editScene&&!this.allowCustom&&!this.photo?html`<p class="muted">${label("photo_required")}</p>`:nothing}
      <button data-save aria-label=${label("save")} ?disabled=${this.saving||(!this.editScene&&!this.allowCustom&&(!this.allowPhoto||!this.photo))} @click=${()=>void this.submit()}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ${this.editScene?html`<button ?disabled=${this.saving} @click=${()=>this.dispatchEvent(new CustomEvent("scene-edit-cancelled",{bubbles:true,composed:true}))}>${label("cancel")}</button>
        <div class="row"><button ?disabled=${this.saving||this.sceneIds.indexOf(this.editScene)<=0}
          @click=${()=>void this.editorAction(()=>this.reorder("up"))}>${label("move_scene_up")}</button>
        <button ?disabled=${this.saving||this.sceneIds.indexOf(this.editScene)<0||this.sceneIds.indexOf(this.editScene)>=this.sceneIds.length-1}
          @click=${()=>void this.editorAction(()=>this.reorder("down"))}>${label("move_scene_down")}</button>
        <button ?disabled=${this.saving} @click=${()=>void this.editorAction(()=>this.copySavedAction())}>${label("copy_saved_action")}</button>
        <button ?disabled=${this.saving} @click=${()=>void this.editorAction(()=>this.deleteSaved())}>${label("delete")}</button></div>`:nothing}`;
  }
  private setLight(light:string,settings:Partial<LightSettings>) {
    this.lights={...this.lights,[light]:{...this.lights[light],...settings}};
    if(this.editScene) this.lightsDirty=true;
  }
  private async addLight(light:string) {
    this.editContext();
    if(!this.savedScene?.custom?.lights||!this.target?.lights.includes(light)||light in this.lights)
      throw new Error(t(this.hass?.locale.language,"light_assignment_outside_target"));
    this.lights={...this.lights,[light]:this.removedLights[light]??{colour:"#ffb880",brightness:70}};
    delete this.removedLights[light];
    this.lightsDirty=true;
    await this.updateComplete;
    [...this.renderRoot.querySelectorAll<HTMLButtonElement>("[data-remove-light]")]
      .find(button=>button.dataset.removeLight===light)?.focus();
  }
  private async removeLight(light:string) {
    this.editContext();
    if(!(light in this.lights)||Object.keys(this.lights).length<=1)
      throw new Error(t(this.hass?.locale.language,"light_assignment_required"));
    const {[light]:removed,...remaining}=this.lights;
    this.removedLights[light]=removed;
    this.lights=remaining;
    this.lightsDirty=true;
    await this.updateComplete;
    const add=[...this.renderRoot.querySelectorAll<HTMLButtonElement>("[data-add-light]")]
      .find(button=>button.dataset.addLight===light);
    (add??this.renderRoot.querySelector<HTMLButtonElement>("[data-save]"))?.focus();
  }
}
customElements.define("scene-library-create-view",CreateView);
