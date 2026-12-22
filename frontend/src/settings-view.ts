import { html,css,nothing } from "lit";
import { defineSceneLibraryElement, SceneLibraryElement } from "./scene-library-element";
import type { Hass } from "./types";
import { client,isAllRooms,type Target,type SavedScene } from "./ws-client";
import { theme } from "./theme";
import "./spatial-plan";
import type {Positions} from "./spatial-plan";
import { t,localizedRequestError } from "./i18n";
import { sceneName,type CatalogScene } from "./catalog-types";

export class SettingsView extends SceneLibraryElement {
  static properties={hass:{attribute:false},target:{attribute:false},scenes:{attribute:false},catalogue:{attribute:false},hideAdminSettings:{attribute:false},error:{state:true},zoneName:{state:true},selectedLights:{state:true},migration:{state:true},positions:{state:true},spatial:{state:true}};
  static styles=[theme,css`label{display:grid;gap:8px;margin:12px 0}.tiles{display:flex;flex-wrap:wrap;gap:12px}.tiles button{width:96px;height:80px;background:linear-gradient(140deg,var(--sl-tile),var(--sl-active))}`];
  hass?:Hass;target?:Target;scenes:Record<string,SavedScene>={};
  catalogue?:Map<string,CatalogScene>;
  error="";zoneName="";selectedLights:string[]=[];
  hideAdminSettings=true;
  migration=false;
  positions:Positions={};spatial=false;private room="";
  protected updated(){if(this.hass)this.toggleAttribute("dark",this.hass.themes.darkMode);if(this.target&&this.room!==this.target.id){this.room=this.target.id;this.positions=this.target.settings?.positions??{};this.spatial=this.target.settings?.spatial_spread??false;}}
  private async run(work:()=>Promise<unknown>){try{await work();this.error="";}catch(error){this.error=await localizedRequestError(this.hass,error);}}
  private async exportPack(){
    const scenes=Object.values(this.scenes).filter(scene=>JSON.stringify(scene.target)===JSON.stringify(this.target?.target)).map(scene=>scene.id);
    const result=await client(this.hass!).call<{pack:string}>("pack/export",{scenes});
    const bytes=Uint8Array.from(atob(result.pack),value=>value.charCodeAt(0));
    const url=URL.createObjectURL(new Blob([bytes],{type:"application/zip"}));
    const link=document.createElement("a");link.href=url;link.download="scene-library.zip";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  private async importPack(event:Event){
    const file=(event.target as HTMLInputElement).files?.[0];if(!file)return;
    if(file.size>20*1024*1024)throw new Error("20 MB");
    const bytes=new Uint8Array(await file.arrayBuffer());let binary="";
    for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.slice(i,i+8192));
    await client(this.hass!).call("pack/import",{pack:btoa(binary),target:this.target!.target});
  }
  render(){
    if(!this.hass||!this.target)return nothing;
    const language=this.hass.locale.language,nl=language.startsWith("nl");
    const target=this.target.target;
    const scenes=Object.values(this.scenes??{}).filter(scene=>JSON.stringify(scene.target)===JSON.stringify(target))
      .sort((a,b)=>(a.order??Infinity)-(b.order??Infinity));
    return html`
      ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      ${scenes.length?html`<details><summary>${t(language,"scenes")}</summary>${scenes.map((link,index)=>{
        const definition=this.catalogue?.get(link.scene);
        const name=definition?sceneName(definition,language):link.scene;
        const command=(direction:"up"|"down")=>this.run(()=>client(this.hass!).call("scene/reorder",{scene:link.id,target,direction}));
        return html`<div class="row"><span>${name}</span>
          <button ?disabled=${index===0} aria-label=${`${t(language,"move_scene_up")}: ${name}`} @click=${()=>void command("up")}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
          <button ?disabled=${index===scenes.length-1} aria-label=${`${t(language,"move_scene_down")}: ${name}`} @click=${()=>void command("down")}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
          <button aria-label=${`${t(language,"remove")}: ${name}`} @click=${()=>{
            if(window.confirm(t(language,"confirm_remove_room_scene"))) void this.run(()=>client(this.hass!).call("scene/delete",{scene:link.id,target}));
          }}><ha-icon icon="mdi:link-off"></ha-icon></button></div>`;
      })}</details>`:nothing}
      ${!isAllRooms(target)?html`<label><input type="checkbox" aria-label=${t(language,"spatial_spread")} .checked=${this.spatial} @change=${(event:Event)=>{this.spatial=(event.target as HTMLInputElement).checked;}}><ha-icon icon="mdi:axis-arrow"></ha-icon></label>
      <scene-library-spatial-plan ?dark=${this.hass.themes.darkMode} .lights=${this.target.lights} .positions=${this.positions}
        .language=${language}
        .names=${Object.fromEntries(this.target.lights.map(light=>[light,this.hass!.states[light]?.attributes.friendly_name??light]))}
        @positions-change=${(event:CustomEvent<Positions>)=>{this.positions=event.detail;}}></scene-library-spatial-plan>
      <button aria-label=${t(language,"save")} @click=${()=>void this.run(()=>client(this.hass!).call("target/save",{target:this.target!.target,positions:this.positions,spatial_spread:this.spatial}))}><ha-icon icon="mdi:content-save"></ha-icon></button>`:nothing}
      <div class="tiles">
        <button aria-label=${nl?"Standaardscènes":"Restore defaults"} @click=${()=>void this.run(()=>client(this.hass!).call("defaults/restore",{target:this.target!.target}))}><ha-icon icon="mdi:restore"></ha-icon></button>
        <button aria-label=${nl?"Scenepakket exporteren":"Export pack"} @click=${()=>void this.run(()=>this.exportPack())}><ha-icon icon="mdi:package-up"></ha-icon></button>
      </div>
      ${this.hass.user?.is_admin?html`
        <button aria-label="Adaptive Lighting" @click=${()=>void this.run(async()=>{await import("./migration-view");this.migration=!this.migration;})}><ha-icon icon="mdi:sun-compass"></ha-icon></button>
        ${this.migration?html`<scene-library-migration-view .hass=${this.hass}></scene-library-migration-view>`:nothing}
        <label>${nl?"Pakket importeren":"Import pack"}<input type="file" accept=".zip,application/zip" @change=${(event:Event)=>void this.run(()=>this.importPack(event))}></label>
        <div class="tiles">${["mimic_presence","arrive_leave","sun_routine"].map((blueprint,index)=>html`
          <button aria-label=${t(language,(["blueprint_mimic","blueprint_arrive","blueprint_sun"] as const)[index])} @click=${()=>void this.run(()=>client(this.hass!).call("blueprint/import",{blueprint}))}>
            <ha-icon icon=${["mdi:home-clock","mdi:home-switch","mdi:weather-sunset"][index]}></ha-icon></button>`)}</div>
        <label>Zone<input .value=${this.zoneName} @input=${(event:Event)=>{this.zoneName=(event.target as HTMLInputElement).value;}}></label>
        <select multiple aria-label=${t(language,"lights")} @change=${(event:Event)=>{this.selectedLights=Array.from((event.target as HTMLSelectElement).selectedOptions).map(option=>option.value);}}>
          ${Object.entries(this.hass.states).filter(([id])=>id.startsWith("light.")).map(([id,state])=>html`<option value=${id}>${state.attributes.friendly_name??id}</option>`)}</select>
        <button aria-label=${t(language,"save")} @click=${()=>void this.run(()=>client(this.hass!).call("zone/save",{
          id:this.zoneName.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name:this.zoneName,target:{entity_id:this.selectedLights},
        }))}><ha-icon icon="mdi:content-save"></ha-icon></button>
      `:this.hass.user?.is_admin===false&&!this.hideAdminSettings
        ?html`<p role="status">${t(language,"admin_settings_required")}</p>`:nothing}`;
  }
}
defineSceneLibraryElement("scene-library-settings-view",SettingsView);
