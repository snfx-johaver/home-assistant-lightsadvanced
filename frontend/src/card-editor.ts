import { LitElement,html,css,nothing } from "lit";
import { CARD_SCHEMA,PRESETS,TIMER_END_ACTIONS,DEFAULT_TIMER_COLOUR,getPath,isFieldVisible,setPath,resolveConfig,nonDefaults,unknownKeys,type CardConfig,type Field } from "./card-schema";
import { SL_ACTIONS } from "./actions";
import type { Hass } from "./types";
import type { CatalogScene } from "./catalog-types";
import { client } from "./ws-client";
import { sceneName } from "./catalog-types";
import { theme } from "./theme";
import { choiceName,sectionName,actionFieldName } from "./editor-i18n";
import { t,requestError } from "./i18n";

export class CardEditor extends LitElement {
  static properties={hass:{attribute:false},config:{state:true},catalog:{state:true},query:{state:true},catalogError:{state:true}};
  static styles=[theme,css`
    details{border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:10px 0;padding:12px}
    summary{cursor:pointer;text-transform:capitalize}label{display:grid;gap:6px;margin:12px 0}
    .unused{background:#e8bc52;color:#241e0f;border-radius:20px;padding:4px 8px;display:inline-block;margin:4px}
    .list-item{display:flex;align-items:center;gap:6px;margin:6px 0}.list-item span{flex:1}
    textarea{color:inherit;background:var(--sl-surface);border:1px solid var(--sl-divider);border-radius:var(--sl-control-r);padding:10px;resize:vertical}
  `];
  hass?:Hass;
  config:CardConfig={};
  catalog:CatalogScene[]=[];
  query="";
  private catalogError="";
  private undo?:CardConfig;
  private debounce?:ReturnType<typeof setTimeout>;
  private loaded=false;
  setConfig(config:CardConfig){this.config=resolveConfig(config);}
  protected updated() {
    if(this.hass&&!this.loaded) {
      this.loaded=true;
      void client(this.hass).call<CatalogScene[]>("catalog/search").then(catalog=>{this.catalog=catalog;})
        .catch(error=>{this.catalogError=requestError(this.hass?.locale.language,error);});
    }
  }
  disconnectedCallback(){super.disconnectedCallback();clearTimeout(this.debounce);}
  private change(path:string,value:unknown) {
    this.config=setPath(this.config,path,value);
    clearTimeout(this.debounce);
    this.debounce=setTimeout(()=>this.dispatchEvent(new CustomEvent("config-changed",{
      detail:{config:nonDefaults(this.config)},bubbles:true,composed:true,
    })),150);
  }
  render(){
    const language=this.hass?.locale.language??"en",nl=language.startsWith("nl");
    return html`${this.catalogError?html`<p role="alert">${this.catalogError}</p>`:nothing}
    <div class="row">${Object.keys(PRESETS).map(name=>html`<button @click=${()=>{
      this.undo=structuredClone(this.config);this.setConfig({type:this.config.type,...PRESETS[name]});this.change("view",this.config.view);
    }}>${choiceName(language,name)}</button>`)}<button aria-label=${t(language,"undo")} ?disabled=${!this.undo} @click=${()=>{if(this.undo){this.config=this.undo;this.undo=undefined;this.change("view",this.config.view);}}}><ha-icon icon="mdi:undo"></ha-icon></button></div>
    ${unknownKeys(this.config).map(key=>html`<span class="unused">${nl?"Ongebruikte sleutel":"Unused key"}: ${key}</span>`)}
    ${[...new Set(CARD_SCHEMA.map(field=>field.section))].map(section=>html`<details><summary>${sectionName(language,section)}</summary>
      ${CARD_SCHEMA.filter(field=>field.section===section&&isFieldVisible(this.config,field)).map(field=>{
        const label=field.label[nl?"nl":"en"];
        return field.control==="action"?html`<fieldset><legend>${label}</legend>${this.control(field)}</fieldset>`
          :html`<label>${label}${this.control(field)}</label>`;
      })}
    </details>`)}`;
  }
  private control(field:Field) {
    const value=getPath(this.config,field.path);
    const language=this.hass?.locale.language??"en";
    if(field.control==="toggle")return html`<input type="checkbox" .checked=${Boolean(value)} @change=${(event:Event)=>this.change(field.path,(event.target as HTMLInputElement).checked)}>`;
    if(field.control==="textarea")return html`<textarea rows="3" .value=${String(value??"")}
      @change=${(event:Event)=>this.change(field.path,(event.target as HTMLTextAreaElement).value)}></textarea>`;
    if(field.control==="colour")return this.colourPicker(value,next=>this.change(field.path,next));
    if(field.control==="select")return html`<select .value=${String(value)} @change=${(event:Event)=>this.change(field.path,(event.target as HTMLSelectElement).value)}>
      ${field.options?.map(option=>html`<option value=${option}>${choiceName(language,option)}</option>`)}</select>`;
    if(field.control==="target")return html`<ha-target-picker .hass=${this.hass} .value=${value} @value-changed=${(event:CustomEvent)=>this.change(field.path,event.detail.value)}></ha-target-picker>
      <label>Zone<input .value=${String((value as CardConfig)?.zone_id??"")} @change=${(event:Event)=>this.change(field.path,{zone_id:(event.target as HTMLInputElement).value})}></label>`;
    if(field.control==="action")return this.action(field.path,(value??{}) as CardConfig);
    if(field.control==="scene") {
      const values=Array.isArray(value)?value:[value];
      return html`<input type="search" aria-label=${t(language,"search")} .value=${this.query} @input=${(event:Event)=>{this.query=(event.target as HTMLInputElement).value;}}>
        <select multiple .value=${String(value)} @change=${(event:Event)=>{
          const ids=Array.from((event.target as HTMLSelectElement).selectedOptions).map(option=>option.value);
          this.change(field.path,Array.isArray(field.default)?ids:ids[0]??"");
        }}>${this.catalog.filter(scene=>Object.values(scene.name).some(name=>name.toLowerCase().includes(this.query.toLowerCase()))).map(scene=>html`
          <option value=${scene.id} ?selected=${values.includes(scene.id)}>${sceneName(scene,this.hass?.locale.language??"en")}</option>`)}</select>`;
    }
    if(field.control==="list") {
      const items=Array.isArray(value)?value:[];
      const replace=(index:number,offset:number)=>{
        const result=[...items];[result[index],result[index+offset]]=[result[index+offset],result[index]];this.change(field.path,result);
      };
      return html`${items.map((item,index)=>html`<div class="list-item"><span>${field.options?choiceName(language,String(item)):String(item)}</span>
        <button aria-label=${t(language,"up")} ?disabled=${index===0} @click=${()=>replace(index,-1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button aria-label=${t(language,"down")} ?disabled=${index===items.length-1} @click=${()=>replace(index,1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <button aria-label=${t(language,"delete")} @click=${()=>this.change(field.path,items.filter((_,i)=>i!==index))}><ha-icon icon="mdi:close"></ha-icon></button>
      </div>`)}${field.options?html`<select aria-label=${t(language,"add")} @change=${(event:Event)=>{
        const input=event.target as HTMLSelectElement;if(input.value)this.change(field.path,[...items,input.value]);input.value="";
      }}><option value="">+</option>${field.options.filter(option=>!items.includes(option)).map(option=>html`<option value=${option}>${choiceName(language,option)}</option>`)}</select>`:
      html`<input placeholder="+" @change=${(event:Event)=>{const input=event.target as HTMLInputElement;if(input.value)this.change(field.path,[...items,field.path==="timer.presets"?Number(input.value):input.value]);input.value="";}}>`}`;
    }
    return html`<input type=${field.control==="number"?"number":"text"} .value=${String(value??"")} min=${field.min??nothing} max=${field.max??nothing}
      @input=${(event:Event)=>this.change(field.path,field.control==="number"?Number((event.target as HTMLInputElement).value):(event.target as HTMLInputElement).value)}>`;
  }
  private colourPicker(value:unknown,update:(value:string)=>void) {
    return html`<input type="color" .value=${String(value??DEFAULT_TIMER_COLOUR)}
      @change=${(event:Event)=>update((event.target as HTMLInputElement).value)}>`;
  }
  private action(path:string,value:CardConfig) {
    const update=(key:string,next:unknown)=>this.change(path,{...value,[key]:next});
    const language=this.hass?.locale.language??"en";
    const timer=value.action==="scene-library"&&value.sl_action==="timer";
    return html`<select aria-label=${choiceName(language,"action")} .value=${String(value.action??"none")} @change=${(event:Event)=>{
      const action=(event.target as HTMLSelectElement).value;
      this.change(path,{...value,action,...(action==="scene-library"&&!value.sl_action?{sl_action:"activate"}:{})});
    }}>
      ${["none","scene-library","more-info","toggle","navigate","url","perform-action","assist"].map(action=>html`<option value=${action}>${choiceName(language,action)}</option>`)}</select>
      ${value.action==="scene-library"?html`<select .value=${String(value.sl_action??"activate")} @change=${(event:Event)=>update("sl_action",(event.target as HTMLSelectElement).value)}>
        ${SL_ACTIONS.map(action=>html`<option value=${action}>${choiceName(language,action)}</option>`)}</select>`:nothing}
      ${["entity","scene","navigation_path","url_path","perform_action","path","sheet","minutes","end_action","confirmation"].map(key=>html`<label>${actionFieldName(language,key)}${timer&&key==="end_action"
        ?html`<select .value=${String(value.end_action??"off")} @change=${(event:Event)=>update(key,(event.target as HTMLSelectElement).value)}>
          ${TIMER_END_ACTIONS.map(option=>html`<option value=${option}>${choiceName(language,option)}</option>`)}</select>`
        :html`<input .value=${String(value[key]??"")}
          @change=${(event:Event)=>update(key,key==="minutes"?Number((event.target as HTMLInputElement).value):(event.target as HTMLInputElement).value)}>`}</label>`)}
      ${timer&&value.end_action==="colour"?html`<label>${actionFieldName(language,"colour")}${this.colourPicker(value.colour,next=>update("colour",next))}</label>`:nothing}`;
  }
}
customElements.define("scene-library-card-editor",CardEditor);
