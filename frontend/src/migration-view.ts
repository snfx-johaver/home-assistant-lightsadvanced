import { html,css,nothing } from "lit";
import { defineSceneLibraryElement, SceneLibraryElement } from "./scene-library-element";
import type { Hass } from "./types";
import { client } from "./ws-client";
import { theme } from "./theme";
import {t,localizedRequestError,type TranslationKey} from "./i18n";
import "./sun-dial";
import type { CurveSample } from "./sun-dial";

interface LegacyEntry {entry_id:string;title:string;profile:Record<string,unknown>;warnings:string[];warning_codes?:string[];unrecognised:string[];disabled:boolean}
const warningKeys=new Set<TranslationKey>(["migration_partial","migration_compatibility","migration_rewrite"]);
export class MigrationView extends SceneLibraryElement {
  static properties={hass:{attribute:false},entries:{state:true},journals:{state:true},error:{state:true},acknowledged:{state:true},disable:{state:true},adopt:{state:true},samples:{state:true}};
  static styles=[theme,css`label{display:flex;align-items:center;gap:12px;margin:12px 0}article{border:1px solid var(--sl-divider);border-radius:16px;padding:12px;margin:12px 0}p{line-height:1.6}`];
  hass?:Hass;entries:LegacyEntry[]=[];journals:{id:string;status:string}[]=[];
  error="";acknowledged=false;disable=false;adopt=false;samples:CurveSample[]=[];
  private loaded=false;
  protected updated(){if(this.hass)this.toggleAttribute("dark",this.hass.themes.darkMode);if(this.hass&&!this.loaded){this.loaded=true;void this.run(()=>this.load());}}
  private async run(work:()=>Promise<unknown>){try{await work();this.error="";}catch(error){this.error=await localizedRequestError(this.hass,error);}}
  private async load(){const state=await client(this.hass!).call<{entries:LegacyEntry[];journals:{id:string;status:string}[]}>("migration/preview");this.entries=state.entries;this.journals=state.journals;}
  render(){
    if(!this.hass?.user?.is_admin)return nothing;
    const nl=this.hass.locale.language.startsWith("nl");
    return html`
      ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      <label><input type="checkbox" .checked=${this.acknowledged} @change=${(event:Event)=>{this.acknowledged=(event.target as HTMLInputElement).checked;}}>
        ${nl?"Ongeverifieerde pariteit":"Unverified parity"}</label>
      <label><input type="checkbox" .checked=${this.disable} @change=${(event:Event)=>{this.disable=(event.target as HTMLInputElement).checked;}}>${nl?"Oude uitschakelen":"Disable original"}</label>
      <label><input type="checkbox" .checked=${this.adopt} @change=${(event:Event)=>{this.adopt=(event.target as HTMLInputElement).checked;}}>${nl?"Entiteiten overnemen":"Adopt entities"}</label>
      ${this.entries.map(entry=>html`<article><h3>${entry.title}</h3>
        <details><summary aria-label=${t(this.hass!.locale.language,"migration_notes")}><ha-icon icon="mdi:information-outline"></ha-icon></summary>
          ${entry.warnings.map((warning,index)=>{
            const key=entry.warning_codes?.[index] as TranslationKey|undefined;
            return html`<p>${key&&warningKeys.has(key)?t(this.hass!.locale.language,key):warning}</p>`;
          })}${entry.unrecognised.length?html`<p>${entry.unrecognised.join(", ")}</p>`:nothing}
        </details>
        <button aria-label=${nl?"Voorbeeld":"Preview"} @click=${()=>void this.run(async()=>{this.samples=await client(this.hass!).call("daylight/preview",{profile:entry.profile});})}><ha-icon icon="mdi:eye"></ha-icon></button>
        <button aria-label=${nl?"Importeren":"Import"} ?disabled=${!this.acknowledged||entry.unrecognised.length>0} @click=${()=>void this.run(async()=>{
          await client(this.hass!).call("migration/apply",{entry_id:entry.entry_id,acknowledge_unverified:this.acknowledged,disable_original:this.disable,adopt_entity_ids:this.adopt});await this.load();
        })}><ha-icon icon="mdi:import"></ha-icon></button>
      </article>`)}
      <scene-library-sun-dial .samples=${this.samples}></scene-library-sun-dial>
      ${this.journals.filter(journal=>journal.status!=="rolled_back").map(journal=>html`<button aria-label=${nl?"Terugdraaien":"Rollback"} @click=${()=>void this.run(async()=>{
        await client(this.hass!).call("migration/rollback",{journal:journal.id});await this.load();
      })}><ha-icon icon="mdi:undo"></ha-icon></button>`)}`;
  }
}
defineSceneLibraryElement("scene-library-migration-view",MigrationView);
