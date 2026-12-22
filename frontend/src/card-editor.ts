import { html,css,nothing } from "lit";
import { defineSceneLibraryElement, SceneLibraryElement } from "./scene-library-element";
import { CARD_SCHEMA,TIMER_END_ACTIONS,DEFAULT_TIMER_COLOUR,getPath,isFieldVisible,setPath,resolveConfig,nonDefaults,unknownKeys,type CardConfig,type Field } from "./card-schema";
import { RANDOM_SCENE_SOURCES,SL_ACTIONS } from "./actions";
import type { Hass } from "./types";
import type { CatalogScene } from "./catalog-types";
import { client } from "./ws-client";
import { sceneCategories,sceneName } from "./catalog-types";
import { theme } from "./theme";
import { choiceName,sectionName,actionFieldName } from "./editor-i18n";
import { t,tagName,localizedRequestError } from "./i18n";

const GROUPS=[
  ["layout","Layout","Indeling","mdi:view-dashboard-outline"],
  ["controls","Controls","Bediening","mdi:tune-variant"],
  ["interactions","Interactions","Interacties","mdi:gesture-tap"],
  ["advanced","Advanced","Geavanceerd","mdi:cog-outline"],
] as const;
const HEADER_CONTENT=["header.show","header.name","header.icon","header.primary_info","header.secondary_info","header.icon_type","header.icon_color"];
const THEME_COLOURS=["auto","red","pink","purple","deep-purple","indigo","blue","light-blue","cyan","teal","green",
  "light-green","lime","yellow","amber","orange","deep-orange","brown","grey","blue-grey"];
function editorGroup({path,section,control}:Field) {
  if(control==="action"||path.endsWith("_action")&&["scenes","lights"].includes(section)) return "interactions";
  if(HEADER_CONTENT.includes(path)||section==="sections"||["tabs.show","chips.show","controls.show","timer.show_button"].includes(path)) return "content";
  if(["appearance","tabs"].includes(section)||["header.background","layout","fill_container","density","side_by_side","allow_target_switching","show_target_switcher","target_switcher_style"].includes(path)) return "layout";
  if(section==="header") return "controls";
  if(["scenes","daylight","effects","gallery","create","lights","controls","chips","timer","now_playing"].includes(section)||path==="scene"||["show_play","dynamic","speed","brightness","brightness_mode","tile_style"].includes(path)) return "controls";
  return "advanced";
}

export class CardEditor extends SceneLibraryElement {
  static properties={hass:{attribute:false},config:{state:true},catalog:{state:true},catalogError:{state:true},editingCustomName:{state:true}};
  static styles=[theme,css`
    :host{display:block;color:var(--primary-text-color)}
    details.group{border:1px solid var(--divider-color,var(--sl-divider));border-radius:12px;margin:0 0 12px}
    summary{cursor:pointer;font-weight:600}
    summary:focus-visible{outline:2px solid var(--sl-accent);outline-offset:-2px}
    .group>summary{list-style:none;display:flex;align-items:center;gap:12px;padding:14px 12px;border-radius:11px;min-height:20px}
    .group>summary::-webkit-details-marker{display:none}
    .group>summary:hover,.group[open]>summary{background:var(--sl-tile)}
    .group[open]>summary{border-end-start-radius:0;border-end-end-radius:0}
    .group>summary ha-icon{--mdc-icon-size:20px;color:var(--secondary-text-color);flex:none}
    .group>summary .chevron{margin-inline-start:auto;color:inherit}
    .group[open]>summary .chevron{transform:rotate(180deg)}
    .group-body{padding:8px clamp(12px,5%,24px) 16px}
    .group-body>details{border-top:1px solid var(--sl-divider);margin-top:12px;padding:12px 0 2px}
    label{display:grid;gap:8px;margin:12px 0;min-width:0}
    label.toggle,.name-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
    .help{display:block;color:var(--secondary-text-color);font-size:.875em;line-height:1.35}
    .field-help{padding-inline:12px;margin-top:-5px}
    label.toggle .help{margin-top:6px}
    select,ha-selector,ha-icon-picker,ha-target-picker{width:100%;min-width:0}
    input,select,textarea{box-sizing:border-box;min-width:0}
    input[type=text],input[type=number],input[type=url],select{
      min-height:46px;background:var(--input-fill-color,var(--sl-tile));border:0;
      border-bottom:1px solid var(--input-idle-line-color,var(--secondary-text-color));border-radius:4px 4px 0 0
    }
    select option{background:var(--card-background-color,var(--sl-surface))}
    fieldset{min-width:0;border:1px solid var(--sl-divider);border-radius:var(--sl-control-r);margin:12px 0}
    .paired{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr));gap:0 8px}
    .name-row{margin-top:20px;font-weight:600}
    .name-options{display:inline-flex;flex-wrap:wrap;border-radius:18px;background:var(--sl-tile)}
    .name-options button{padding:7px 12px;border:0;border-radius:0;font-weight:600;background:transparent}
    .name-options button:first-child{border-start-start-radius:18px;border-end-start-radius:18px}
    .name-options button:last-child{border-start-end-radius:18px;border-end-end-radius:18px}
    .name-options button[aria-pressed=true]{background:var(--primary-color);color:var(--text-primary-color,#fff)}
    input[role=switch]{appearance:none;flex:none;width:46px;height:24px;padding:2px;
      border:1px solid var(--secondary-text-color);border-radius:20px;background:var(--sl-tile);cursor:pointer}
    input[role=switch]::before{content:"";display:block;width:18px;height:18px;border-radius:50%;background:var(--secondary-text-color)}
    input[role=switch]:checked{border-color:var(--sl-accent);background:var(--sl-active)}
    input[role=switch]:checked::before{margin-inline-start:auto;background:var(--sl-accent)}
    .unused{background:#e8bc52;color:#241e0f;border-radius:20px;padding:4px 8px;display:inline-block;margin:4px}
    .list-item{display:flex;align-items:center;gap:6px;margin:6px 0}.list-item span{flex:1}
    textarea{color:inherit;background:var(--sl-surface);border:1px solid var(--sl-divider);border-radius:var(--sl-control-r);padding:10px;resize:vertical}
  `];
  hass?:Hass;
  config:CardConfig={};
  catalog:CatalogScene[]=[];
  private catalogError="";
  private editingCustomName=false;
  private debounce?:ReturnType<typeof setTimeout>;
  private loaded=false;
  setConfig(config:CardConfig){this.config=resolveConfig(config);}
  protected updated() {
    if(this.hass&&!this.loaded) {
      this.loaded=true;
      void client(this.hass).call<CatalogScene[]>("catalog/search").then(catalog=>{this.catalog=catalog;})
        .catch(async error=>{this.catalogError=await localizedRequestError(this.hass,error);});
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
    const target=getPath(this.config,"target") as CardConfig | undefined;
    const area=target?.area_id;
    const selectedArea=typeof area==="string"?area:Array.isArray(area)&&area.length===1&&typeof area[0]==="string"?area[0]:undefined;
    const lightStyle=getPath(this.config,"lights.style");
    const fields=CARD_SCHEMA.filter(field=>isFieldVisible(this.config,field)&&
      !["target","view","show_header","show_lights","tabs.items"].includes(field.path)&&
      !(field.path==="lights.show")&&
      (!["lights.show_owner_badge","lights.show_capability_badge"].includes(field.path)||lightStyle==="cards"||lightStyle==="avatars")&&
      (!["show_play","dynamic","speed","brightness","brightness_mode","tile_style"].includes(field.path)
        ||Boolean(this.config.scene)||this.config.view==="scene"));
    const headerHelp:Record<string,string>={
      "header.show":nl?"Naam, pictogram en kaartinformatie.":"Name, icon and card information.",
      "header.name":nl?"Vervangt de automatisch gekozen kamernaam.":"Overrides the automatically chosen room name.",
      "header.icon":nl?"Laat leeg om het kamerpictogram te gebruiken.":"Leave blank to use the room icon.",
      "header.primary_info":nl?"De hoofdtekst in de kaartkop.":"The main text in the card header.",
      "header.secondary_info":nl?"De tekst onder de hoofdtekst.":"The text below the main heading.",
      "header.icon_type":nl?"Kies een pictogram, foto of geen pictogram.":"Choose an icon, a photo, or no icon.",
    };
    const fieldTemplate=(field:Field)=>{
      const label=field.path==="header.show"?(nl?"Kaartkop tonen":"Show card header"):field.label[nl?"nl":"en"];
      const help=headerHelp[field.path];
      if(field.control==="toggle")return html`<label class="toggle"><span>${label}
        ${help?html`<span class="help">${help}</span>`:nothing}</span>${this.control(field,label,help)}</label>`;
      return field.control==="action"?html`<fieldset><legend>${label}</legend>${this.control(field,label)}</fieldset>`
        :html`<label>${label}${this.control(field,label)}${help?html`<span class="help">${help}</span>`:nothing}</label>`;
    };
    const renderField=(path:string)=>fields.filter(field=>field.path===path).map(fieldTemplate);
    const group=(id:string,label:string,icon:string,content:unknown,open=false)=>html`
      <details class="group" data-group=${id} ?open=${open}>
        <summary><ha-icon aria-hidden="true" icon=${icon}></ha-icon>${label}<ha-icon class="chevron" aria-hidden="true" icon="mdi:chevron-down"></ha-icon></summary>
        <div class="group-body">${content}</div>
      </details>`;
    const customName=this.editingCustomName||Boolean(getPath(this.config,"header.name"));
    return html`${this.catalogError?html`<p role="alert">${this.catalogError}</p>`:nothing}
      ${group("context","Context","mdi:shape-outline",html`
        <label>${t(language,"target")}
          <ha-selector class="area-picker" .hass=${this.hass} .selector=${{area:{}}}
            .label=${t(language,"target")} .value=${selectedArea}
            @value-changed=${(event:CustomEvent<{value?:string}>)=>{
              const areaId=event.detail.value;
              if(typeof areaId==="string"&&areaId) this.change("target",{area_id:areaId});
              else if(selectedArea) this.change("target",{});
            }}></ha-selector>
        </label>
        <p class="help field-help">${nl?"De Home Assistant-kamer die deze kaart toont en bedient.":"The Home Assistant room shown and controlled by this card."}</p>
      `,true)}
      ${group("content",nl?"Inhoud":"Content","mdi:text-align-left",html`
        ${renderField("header.show")}
        ${getPath(this.config,"header.show")!==false?html`
          <div class="name-row"><span id="name-heading">${nl?"Naam":"Name"}</span>
            <div class="name-options" role="group" aria-labelledby="name-heading">
              <button type="button" aria-pressed=${!customName} @click=${()=>{
                this.editingCustomName=false;
                if(getPath(this.config,"header.name"))this.change("header.name","");
              }}>${nl?"Automatisch":"Composed"}</button>
              <button type="button" aria-pressed=${customName} @click=${()=>{this.editingCustomName=true;}}>${nl?"Aangepast":"Custom"}</button>
            </div>
          </div>
          ${customName?renderField("header.name"):nothing}
          ${renderField("header.icon")}
          <div class="paired">${renderField("header.primary_info")}${renderField("header.secondary_info")}</div>
          <div class="paired">${renderField("header.icon_type")}${renderField("header.icon_color")}</div>
        `:nothing}
        <details><summary>${nl?"Zichtbare onderdelen":"Visible sections"}</summary>
          ${fields.filter(field=>editorGroup(field)==="content"&&!HEADER_CONTENT.includes(field.path)).map(fieldTemplate)}
        </details>
      `,true)}
      ${GROUPS.map(([id,en,du,icon])=>{
        const items=fields.filter(field=>editorGroup(field)===id);
        return group(id,nl?du:en,icon,html`
          ${id==="advanced"?unknownKeys(this.config).map(key=>html`<span class="unused">${nl?"Ongebruikte sleutel":"Unused key"}: ${key}</span>`):nothing}
          ${[...new Set(items.map(field=>field.section))].map(section=>{
            const contents=items.filter(field=>field.section===section).map(fieldTemplate);
            return section==="layout"||section===id?contents:
              html`<details><summary>${sectionName(language,section)}</summary>${contents}</details>`;
          })}
        `);
      })}`;
  }
  private control(field:Field,label:string,help?:string) {
    const value=getPath(this.config,field.path);
    const language=this.hass?.locale.language??"en";
    if(field.control==="icon")return html`<ha-icon-picker .hass=${this.hass} .value=${value}
      @value-changed=${(event:CustomEvent<{value?:string}>)=>this.change(field.path,event.detail.value??"")}></ha-icon-picker>`;
    if(field.control==="theme-colour"){
      const colours=[...new Set([...THEME_COLOURS,...(typeof value==="string"&&value?[value]:[])])];
      return html`<select @change=${(event:Event)=>this.change(field.path,(event.target as HTMLSelectElement).value)}>
        ${colours.map(colour=>html`<option value=${colour} .selected=${value===colour}>${choiceName(language,colour)}</option>`)}</select>`;
    }
    if(field.control==="entity")return this.entityPicker(value,next=>this.change(field.path,next),true,"light");
    if(field.control==="toggle")return html`<input type="checkbox" role="switch" aria-label=${label} aria-description=${help??nothing}
      .checked=${Boolean(value)} @change=${(event:Event)=>this.change(field.path,(event.target as HTMLInputElement).checked)}>`;
    if(field.control==="textarea")return html`<textarea rows="3" .value=${String(value??"")}
      @change=${(event:Event)=>this.change(field.path,(event.target as HTMLTextAreaElement).value)}></textarea>`;
    if(field.control==="colour")return this.colourPicker(value,next=>this.change(field.path,next));
    if(field.control==="select"&&HEADER_CONTENT.includes(field.path))return html`
      <ha-selector .hass=${this.hass} .label=${label} .value=${value}
        .selector=${{select:{mode:"dropdown",options:field.options?.map(option=>({value:option,label:choiceName(language,option)}))}}}
        @value-changed=${(event:CustomEvent<{value?:string}>)=>{
          const next=event.detail.value??field.default;
          if(next!==value)this.change(field.path,next);
        }}></ha-selector>`;
    if(field.control==="select")return html`<select @change=${(event:Event)=>this.change(field.path,(event.target as HTMLSelectElement).value)}>
      ${field.options?.map(option=>html`<option value=${option} .selected=${value===option}>${choiceName(language,option)}</option>`)}</select>`;
    if(field.control==="action")return this.action(field.path,(value??{}) as CardConfig);
    if(field.control==="scene")return this.scenePicker(value,next=>this.change(field.path,next),Array.isArray(field.default));
    if(field.control==="list") {
      const items=Array.isArray(value)?value:[];
      const replace=(index:number,offset:number)=>{
        const result=[...items];[result[index],result[index+offset]]=[result[index+offset],result[index]];this.change(field.path,result);
      };
      const options=field.options??(field.path==="gallery.categories"?[...new Set(this.catalog.flatMap(sceneCategories))]:undefined);
      return html`${items.map((item,index)=>html`<div class="list-item"><span>${field.options?choiceName(language,String(item)):options?tagName(language,String(item)):String(item)}</span>
        <button aria-label=${t(language,"up")} ?disabled=${index===0} @click=${()=>replace(index,-1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button aria-label=${t(language,"down")} ?disabled=${index===items.length-1} @click=${()=>replace(index,1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <button aria-label=${t(language,"delete")} @click=${()=>this.change(field.path,items.filter((_,i)=>i!==index))}><ha-icon icon="mdi:close"></ha-icon></button>
      </div>`)}${options?html`<select aria-label=${t(language,"add")} @change=${(event:Event)=>{
        const input=event.target as HTMLSelectElement;if(input.value)this.change(field.path,[...items,input.value]);input.value="";
      }}><option value="">+</option>${options.filter(option=>!items.includes(option)).map(option=>html`<option value=${option}>${field.options?choiceName(language,option):tagName(language,option)}</option>`)}</select>`:
      html`<input type="number" min="1" placeholder="+" @change=${(event:Event)=>{const input=event.target as HTMLInputElement;if(input.validity.valid&&input.value)this.change(field.path,[...items,input.valueAsNumber]);input.value="";}}>`}`;
    }
    return html`<input type=${field.control==="number"?"number":"text"} .value=${String(value??"")} min=${field.min??nothing} max=${field.max??nothing}
      @input=${(event:Event)=>{
        const input=event.target as HTMLInputElement;
        if(field.path==="header.name")this.editingCustomName=true;
        this.change(field.path,field.control==="number"?Number(input.value):input.value);
      }}>`;
  }
  private entityPicker(value:unknown,update:(value:unknown)=>void,multiple=false,domain?:string) {
    return html`<ha-selector .hass=${this.hass} .selector=${{entity:{multiple,...(domain?{filter:[{domain}]}:{})}}} .value=${value}
      @value-changed=${(event:CustomEvent)=>update(event.detail.value??(multiple?[]:""))}></ha-selector>`;
  }
  private scenePicker(value:unknown,update:(value:unknown)=>void,multiple=false) {
    const language=this.hass?.locale.language??"en";
    const options=this.catalog.map(scene=>({value:scene.id,label:sceneName(scene,language)})).sort((a,b)=>a.label.localeCompare(b.label));
    if(!multiple)options.unshift({value:"",label:choiceName(language,"none")});
    for(const id of Array.isArray(value)?value:[value])if(typeof id==="string"&&id&&!options.some(option=>option.value===id))options.push({value:id,label:id});
    return html`<ha-selector .hass=${this.hass} .selector=${{select:{options,multiple,mode:"dropdown",sort:false}}} .value=${value}
      @value-changed=${(event:CustomEvent)=>update(event.detail.value??(multiple?[]:""))}></ha-selector>`;
  }
  private colourPicker(value:unknown,update:(value:string)=>void) {
    return html`<input type="color" .value=${String(value??DEFAULT_TIMER_COLOUR)}
      @change=${(event:Event)=>update((event.target as HTMLInputElement).value)}>`;
  }
  private action(path:string,value:CardConfig) {
    const update=(key:string,next:unknown)=>this.change(path,{...value,[key]:next});
    const language=this.hass?.locale.language??"en";
    const timer=value.action==="scene-library"&&value.sl_action==="timer";
    const random=value.action==="scene-library"&&value.sl_action==="random-scene";
    const sl=value.action==="scene-library"?value.sl_action??"activate":undefined;
    const languages=(key:string)=>actionFieldName(language,key);
    const text=(key:string,type="text")=>html`<label>${languages(key)}<input type=${type} .value=${String(value[key]??"")}
      @change=${(event:Event)=>{
        const input=event.target as HTMLInputElement;
        if(type!=="number"||input.value&&input.validity.valid)update(key,type==="number"?input.valueAsNumber:input.value);
      }}></label>`;
    const select=(key:string,options:readonly string[],initial="",format=(item:string)=>choiceName(language,item))=>html`<label>${languages(key)}
      <select @change=${(event:Event)=>update(key,(event.target as HTMLSelectElement).value)}>
        ${options.map(option=>html`<option value=${option} .selected=${(value[key]??initial)===option}>${format(option)}</option>`)}
      </select></label>`;
    const categories=[...new Set(this.catalog.flatMap(sceneCategories))].sort();
    const services=Object.entries(this.hass?.services??{}).flatMap(([domain,services])=>Object.keys(services).map(service=>`${domain}.${service}`)).sort();
    if(typeof value.perform_action==="string"&&value.perform_action&&!services.includes(value.perform_action))services.unshift(value.perform_action);
    return html`<select aria-label=${choiceName(language,"action")} .value=${String(value.action??"none")} @change=${(event:Event)=>{
      const action=(event.target as HTMLSelectElement).value;
      this.change(path,{...value,action,...(action==="scene-library"&&!value.sl_action?{sl_action:"activate"}:{})});
    }}>
      ${["none","scene-library","more-info","toggle","navigate","url","perform-action","assist"].map(action=>html`<option value=${action}>${choiceName(language,action)}</option>`)}</select>
      ${value.action==="scene-library"?html`<select .value=${String(value.sl_action??"activate")} @change=${(event:Event)=>update("sl_action",(event.target as HTMLSelectElement).value)}>
        ${SL_ACTIONS.map(action=>html`<option value=${action}>${choiceName(language,action)}</option>`)}</select>`:nothing}
      ${random?html`<label>${actionFieldName(language,"from")}
        <select @change=${(event:Event)=>update("from",(event.target as HTMLSelectElement).value)}>
          ${RANDOM_SCENE_SOURCES.map(source=>html`<option value=${source} .selected=${(value.from??"my_scenes")===source}>${choiceName(language,source)}</option>`)}
        </select></label>${value.from==="category"?select("category",["",...new Set([...categories,...(typeof value.category==="string"&&value.category?[value.category]:[])])],"",item=>tagName(language,item)):nothing}`:nothing}
      ${["more-info","toggle"].includes(String(value.action))||sl==="light-sheet"||sl==="open-sheet"&&value.sheet==="light"
        ?html`<label>${languages("entity")}${this.entityPicker(value.entity,next=>update("entity",next),false,sl?"light":undefined)}</label>`:nothing}
      ${["activate","play","edit"].includes(String(sl))||timer&&value.end_action==="scene"||sl==="open-sheet"&&value.sheet==="scene"
        ?html`<label>${languages("scene")}${this.scenePicker(value.scene,next=>update("scene",next))}</label>`:nothing}
      ${value.action==="navigate"?text("navigation_path"):nothing}
      ${value.action==="url"?text("url_path","url"):nothing}
      ${value.action==="perform-action"?html`${select("perform_action",["",...services],"",item=>item)}
        <label>${t(language,"target")}<ha-target-picker .hass=${this.hass} .value=${value.target}
          @value-changed=${(event:CustomEvent)=>update("target",event.detail.value??{})}></ha-target-picker></label>`:nothing}
      ${sl==="open-panel"?text("path"):nothing}
      ${sl==="open-sheet"?select("sheet",["","scene","light","timer","create","gallery"]):nothing}
      ${timer?html`${text("minutes","number")}${select("end_action",TIMER_END_ACTIONS,"off")}
        ${value.end_action==="colour"?html`<label>${languages("colour")}${this.colourPicker(value.colour,next=>update("colour",next))}</label>`:nothing}`:nothing}
      ${value.action&&value.action!=="none"?text("confirmation"):nothing}`;
  }
}
defineSceneLibraryElement("scene-library-card-editor",CardEditor);
