import { LitElement, html, css, nothing } from "lit";
import { keyed } from "lit/directives/keyed.js";
import type { Hass } from "./types";
import { client, type Snapshot, type Target } from "./ws-client";
import { t,requestError } from "./i18n";
import { theme } from "./theme";
import { imageVariant,sceneName,sceneBackground,type CatalogScene,type ImageQuality } from "./catalog-types";
import type { SavedScene } from "./ws-client";
import { DEFAULT_TIMER_COLOUR,TIMER_END_ACTIONS,getPath,isHexColour,type CardConfig } from "./card-schema";
import { performAction } from "./actions";
import { writeAction } from "./copy-action";
import { tilePlayback,tilePlaybackStyles } from "./tile-playback";
import { choiceName } from "./editor-i18n";
import "./template-chip";
type OptionValue<T> = T extends string ? string : T extends number ? number : T extends boolean ? boolean : T;
const MIN_TIMER_MINUTES=.01,MAX_TIMER_MINUTES=1440;
const isTimerDuration=(minutes:unknown):minutes is number=>typeof minutes==="number"
  &&minutes>=MIN_TIMER_MINUTES&&minutes<=MAX_TIMER_MINUTES;

export class RoomView extends LitElement {
  static properties = { hass:{attribute:false}, config:{attribute:false}, snapshot:{state:true}, selected:{state:true}, error:{state:true}, tab:{state:true},effects:{state:true},speed:{state:true},brightness:{state:true},baseColour:{state:true},images:{state:true},editScene:{state:true},lightSheet:{state:true},recommended:{state:true} };
  static styles = [theme,tilePlaybackStyles, css`
    :host { container-type:inline-size } main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    :host([no-motion]) { --sl-button-transition:none; --sl-button-press-transform:none }
    :host([ha-theme-tokens]) {
      /* Clear the Mushroom inputs at the card boundary, including for nested sheets. */
      --mush-spacing:initial!important; --mush-card-border-radius:initial!important;
      --mush-icon-size:initial!important; --mush-icon-border-radius:initial!important;
      --mush-control-height:initial!important; --mush-control-border-radius:initial!important;
      --mush-chip-height:initial!important; --mush-chip-border-radius:initial!important;
      --mush-card-primary-font-size:initial!important; --mush-card-secondary-font-size:initial!important;
    }
    header.room-header.photo { background-position:center; background-size:cover }
    .header-content { display:flex; align-items:center; gap:12px }
    .header-content.vertical { flex-direction:column; align-items:center; text-align:center }
    .header-info { flex:1; min-width:0 }
    .header-identity { display:flex; align-items:center; gap:12px; flex:1; min-width:0; cursor:pointer }
    .header-identity:focus-visible { outline:2px solid var(--sl-accent); outline-offset:3px }
    .header-content.vertical .header-identity { flex-direction:column }
    .header-info h2 { margin:0 }
    .header-shape { flex:none; width:var(--sl-icon-size); height:var(--sl-icon-size); border-radius:var(--sl-shape-radius); display:grid; place-items:center; color:var(--header-icon-color,var(--sl-accent)); background:rgba(var(--header-icon-rgb,var(--rgb-primary-color, 3, 169, 244)),.2); background-position:center; background-size:cover }
    .header-shape.has-photo { border:2px solid var(--sl-accent) }
    main.rounded-square .header-shape { border-radius:var(--sl-radius) }
    main.compact { padding:calc(var(--sl-spacing) * .67) }
    main.spacious { padding:calc(var(--sl-spacing) * 1.5) }
    .timer { margin-block:8px }
    .timer summary { cursor:pointer; padding:8px 0 }
    .timer form { flex-wrap:wrap }
    .timer-custom { flex-wrap:wrap }
    .timer input[name="duration"] { width:7em }
    :host([fill-container]) { height:100% }
    :host([fill-container]) main { min-height:100% }
    .header-secondary { color:var(--sl-text-2); font-size:var(--sl-sub-size) }
    .lights { display:flex; gap:12px; overflow-x:auto; padding:16px 0 }
    .light { position:relative; min-width:90px; max-width:140px; min-height:100px; border-radius:20px; display:grid; place-items:center }
    .lights.avatars .light { min-width:72px; min-height:72px; border-radius:50% }
    .lights.mushroom .light { min-width:160px; min-height:64px; display:flex; gap:8px; border-radius:var(--sl-radius) }
    .light-badge { position:absolute; display:grid; place-items:center; background:var(--sl-surface); border-radius:50%; width:24px; height:24px }
    .light-badge.owner { top:2px; right:2px } .light-badge.capability { bottom:2px; left:2px }
    .light-badge ha-icon { --mdc-icon-size:16px }
    .controls { display:flex; gap:12px; align-items:end; padding:12px 0 }
    .controls label { flex:1; min-width:120px; display:grid; gap:6px; color:var(--sl-text-2); font-size:var(--sl-sub-size) }
    .controls input[type=range] { height:var(--sl-control-h); border-radius:var(--sl-control-r) }
    .controls input.control-colour { width:100%; height:var(--sl-control-h); padding:4px; border-radius:var(--sl-control-r) }
    .controls-mushroom input.control-range { border-radius:999px }
    .controls-hue input.control-kelvin { accent-color:#ffb35c }
    .collapsible-controls { margin-top:8px }
    .collapsible-controls summary { height:var(--sl-control-h); display:flex; align-items:center; border-radius:var(--sl-control-r); background:var(--sl-tile); padding:0 12px; cursor:pointer }
    @container(max-width:499px) { .controls { flex-wrap:wrap } .controls label { flex-basis:140px } }
    .scenes { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:16px 0 }
    .scene { border:none;background:none;display:grid;justify-items:center;gap:6px;position:relative }
    .scene-picture { width:var(--scene-tile-size,56px);height:var(--scene-tile-size,56px);border-radius:50%;display:grid;place-items:center;outline:2px solid transparent;outline-offset:3px }
    .scenes.square .scene-picture { border-radius:var(--sl-radius) }
    .scenes.mushroom .scene-tile { justify-items:stretch }
    .scenes.mushroom .scene { display:flex; justify-items:initial; align-items:center; text-align:start; width:100%; padding:8px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    .scenes.mushroom .scene-picture { flex:none }
    .scenes.mushroom .play-overlay { top:0; left:auto; right:0; transform:none }
    .scene[aria-pressed=true] .scene-picture { outline-color:var(--sl-accent) }
    .scene-tile { position:relative;display:grid;justify-items:center }
    .play-overlay { position:absolute;top:18px;left:50%;transform:translateX(-50%);border:0;border-radius:50%;background:var(--sl-scrim);color:white;padding:6px;line-height:1 }
    .standalone-scene > .scene { width:100% }
    .standalone-scene.mushroom > .scene { display:flex; text-align:start; align-items:center; background:var(--sl-tile); border-radius:var(--sl-radius); padding:8px }
    .standalone-scene.mushroom .scene-picture { flex:none }
    .standalone-scene.mushroom.has-play > .scene { padding-inline-end:52px }
    .standalone-scene.mushroom .play-overlay,.standalone-scene.picture .play-overlay { top:14px; left:auto; inset-inline-end:14px; transform:none }
    .standalone-scene.picture .scene-picture { width:100%;height:auto;aspect-ratio:3/2;border-radius:var(--sl-radius) }
    .recent-scenes ul { margin-block:8px; padding:0; list-style:none; flex-wrap:wrap }
    .favourite-badge { position:absolute;top:0;right:0;display:grid;place-items:center;color:var(--sl-accent);background:var(--sl-surface);border-radius:50%;width:22px;height:22px }
    .scene-tile > .tile-playback { inset-inline:4px auto }
    main { display:flex; flex-direction:column } nav.tabs { display:flex; gap:6px; align-items:center }
    .chips { display:flex; gap:6px; flex-wrap:wrap }
    .chip { display:inline-flex; align-items:center; gap:6px; min-height:var(--sl-chip-h); border-radius:var(--sl-chip-r); padding:0 10px; background:var(--sl-tile) }
    .chips.center { justify-content:center }
    .chips.end { justify-content:flex-end }
    .chips.justify { justify-content:space-between }
    .target-avatars button { min-width:var(--sl-icon-size); min-height:var(--sl-icon-size); border-radius:50% }
    nav.tabs.bottom { order:10 }
    nav.tabs.icons_label_active button:not([aria-pressed=true]) span { display:none }
    nav.tabs.icons_labels button,nav.tabs.segmented button { display:flex; align-items:center; justify-content:center; gap:6px }
    nav.tabs.segmented { padding:4px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    nav.tabs.segmented button[aria-pressed=true] { border-radius:var(--sl-radius); background:var(--sl-surface) }
    @container(max-width:299px) { .scenes,.lights,nav.tabs { display:none } }
    @container(min-width:900px) { main.side-by-side { display:grid;grid-template-columns:1fr 1fr;gap:16px } }
  `];
  hass?:Hass;
  config:CardConfig={};
  snapshot?:Snapshot;
  selected = "";
  error = "";
  tab = "scenes";
  effects:{id:string;name:{en:string;nl:string};variants:string[]}[]=[];
  speed=3;
  brightness=70;
  baseColour="#ffaa66";
  images:Record<string,{url:string;expires:number}>={};editScene="";
  private editingTarget="";
  recommended:CatalogScene[]=[];
  private recommendationTarget="";
  private recommendationVersion=0;
  private gestureHold?:ReturnType<typeof setTimeout>;
  private gestureClicks=new Map<string,ReturnType<typeof setTimeout>>();
  private gestureStart?:{x:number;y:number};
  private suppressedGesture="";
  lightSheet="";private sheetFocus?:HTMLElement;
  private holdTimer?:ReturnType<typeof setTimeout>;
  private heldLight="";
  private pointerStart?:{x:number;y:number};
  private signingImages=new Set<string>();
  private catalog?:Map<string,CatalogScene>;
  private usedTarget="";
  private unsubscribe?:()=>void;
  private subscription?:Hass["connection"];
  get target():Target|undefined {
    const configured=this.option("target",{});
    if(configured&&typeof configured==="object"&&Object.keys(configured).length) {
      return this.snapshot?.targets.find(value=>JSON.stringify(value.target)===JSON.stringify(configured));
    }
    return this.snapshot?.targets.find(value=>value.id === this.selected) ?? this.snapshot?.targets[0];
  }
  private option<T>(path:string,fallback:T):OptionValue<T> { return (getPath(this.config,path)??fallback) as OptionValue<T>; }
  private get readOnly(){return this.option("access.read_only",false);}
  private get imageQuality():ImageQuality {return this.option("appearance.image_quality","thumb")==="card"?"card":"thumb";}
  private savedImage(scene:SavedScene) {return imageVariant(scene.uploads??scene.custom?.uploads,this.imageQuality);}
  private get canCreate(){return !this.readOnly&&(this.option("create.allow_custom",true)||this.option("create.allow_photo",true));}
  private get showTimer(){
    return !this.readOnly&&this.option("timer.show_button",true)&&["full","room","chips"].includes(this.option("view","full"));
  }
  protected updated(changed:Map<PropertyKey,unknown>) {
    if(this.editScene&&(!this.canEditScene(this.editScene)||this.editingTarget!==JSON.stringify(this.target?.target)
      ||this.readOnly||this.tab!=="create")) {
      if(this.tab==="create"&&!this.readOnly&&this.editingTarget===JSON.stringify(this.target?.target))
        this.closeSceneEditor();
      else {
        this.editScene="";
        this.editingTarget="";
        if(this.tab==="create") this.tab="scenes";
      }
    }
    if(this.hass&&(changed.has("snapshot")||changed.has("config")||(changed.has("hass")&&!changed.get("hass")))){
      for(const saved of Object.values(this.snapshot?.savedScenes??{})){
        const identifier=this.savedImage(saved);
        if(!identifier||this.signingImages.has(identifier)||(this.images[identifier]?.expires??0)>Date.now())continue;
        this.signingImages.add(identifier);
        void this.run(async()=>{try{const result=await client(this.hass!).call<{url:string}>("upload/sign",{image:identifier});
          this.images={...this.images,[identifier]:{url:result.url,expires:Date.now()+25*60000}};
        }finally{this.signingImages.delete(identifier);}});
      }
    }
    if(changed.has("config")) {
      const view=this.option("view","full");
      const tab=["full","room"].includes(view)?this.option("tabs.default","scenes"):view;
      this.tab=tab==="create"&&!this.canCreate&&!this.editScene?"scenes":tab;
      this.toggleAttribute("fill-container",this.option("fill_container",false));
      this.toggleAttribute("no-motion",!this.option("appearance.animate",true));
      this.toggleAttribute("ha-theme-tokens",this.option("appearance.theme_tokens","auto")==="ha");
      const radius=this.option("appearance.corner_radius","theme");
      if(typeof radius==="string"&&/^\d+(?:\.\d+)?px$/.test(radius)) this.style.setProperty("--sl-corner-radius",radius);
      else this.style.removeProperty("--sl-corner-radius");
    }
    if(changed.has("tab")) {
      if(this.tab==="gallery") void import("./gallery");
      if(this.tab==="daylight") void import("./daylight-view");
      if(this.tab==="create") void import("./create-view");
      if(this.tab==="settings") void import("./settings-view");
      if(this.tab==="effects"&&!this.effects.length) {
        void this.run(async()=>{const response=await fetch("/scene_library/catalog/effects.json");if(!response.ok)throw new Error(`HTTP ${response.status}`);this.effects=await response.json();});
      }
    }
    if (changed.has("hass") && this.hass) {
      this.toggleAttribute("dark", this.hass.themes.darkMode);
      if (this.subscription !== this.hass.connection) {
        this.recommendationTarget="";
        this.recommendationVersion++;
        this.unsubscribe?.();
        this.subscription = this.hass.connection;
        void client(this.hass).subscribe(state => { this.snapshot = state; }).then(unsubscribe => {
          if (this.isConnected) this.unsubscribe = unsubscribe; else unsubscribe();
        }).catch(error => { this.error = requestError(this.hass?.locale.language,error); this.subscription = undefined; });
        void this.run(async()=>{
          const scenes=await client(this.hass!).call<CatalogScene[]>("catalog/search");
          this.catalog=new Map(scenes.map(scene=>[scene.id,scene]));this.requestUpdate();
        });
      }
    }
    if(this.hass&&this.target&&this.option("scenes.source","my_scenes")==="recommended"
      &&this.recommendationTarget!==this.target.id) {
      const targetId=this.target.id,version=++this.recommendationVersion;
      this.recommendationTarget=targetId;
      this.recommended=[];
      void this.run(async()=>{
        const scenes=await client(this.hass!).call<CatalogScene[]>("catalog/recommend",{target_id:targetId});
        if(version===this.recommendationVersion&&this.target?.id===targetId) this.recommended=scenes;
      });
    }
    if(this.hass&&this.target&&this.usedTarget!==this.target.id&&!this.readOnly) {
      this.usedTarget=this.target.id;
      void this.run(()=>client(this.hass!).call("target/use",{target:this.target!.target}));
    }
  }
  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("scene-library-sheet",this.onSheet);
    if (this.hass) this.requestUpdate("hass");
  }
  disconnectedCallback() {
    super.disconnectedCallback(); this.removeEventListener("scene-library-sheet",this.onSheet); this.unsubscribe?.(); this.subscription = undefined; this.cancelHold(); this.cancelGestureHold();
    for(const timer of this.gestureClicks.values()) clearTimeout(timer);
    this.gestureClicks.clear(); this.recommendationTarget=""; this.recommendationVersion++;
  }
  async run(work:()=>Promise<unknown>) {
    try { await work(); this.error = ""; } catch (error) { this.error = requestError(this.hass?.locale.language,error); }
  }
  private async control(work:()=>Promise<unknown>) { if(!this.readOnly) await this.run(work); }
  private copyButton(label:string,service:string,target:Target,data:()=>Record<string,unknown>) {
    if(this.readOnly) return nothing;
    return html`<button type="button" aria-label=${label} title=${label} @click=${()=>{
      if(this.target?.id===target.id) void this.control(()=>writeAction(service,target.target,data()));
    }}><ha-icon icon="mdi:content-copy"></ha-icon></button>`;
  }
  private canEditScene(id:string) {
    return !!this.target&&Object.values(this.snapshot?.savedScenes??{}).some(saved=>saved.id===id
      &&JSON.stringify(saved.target)===JSON.stringify(this.target?.target));
  }
  private onSheet=(event:Event)=>{
    if(event.composedPath()[0]!==this) return;
    const detail=(event as CustomEvent<{sheet?:string;scene?:string}>).detail;
    if(detail?.sheet==="scene") void this.run(()=>this.openSceneEditor(detail.scene??""));
    if(detail?.sheet==="create"&&this.canCreate) void this.run(()=>this.openCreate());
    if(detail?.sheet==="timer"&&this.showTimer) {
      const timer=this.renderRoot.querySelector<HTMLDetailsElement>(".timer");
      if(timer){timer.open=true;timer.querySelector("summary")?.focus();}
    }
  };
  private async openSceneEditor(id:string) {
    if(this.readOnly||!this.hass||!this.canEditScene(id)) throw new Error(t(this.hass?.locale.language,"scene_edit_unavailable"));
    const target=JSON.stringify(this.target!.target);
    await import("./create-view");
    if(!this.isConnected||this.readOnly||target!==JSON.stringify(this.target?.target)||!this.canEditScene(id)) return;
    this.editingTarget=target;
    this.editScene=id;
    this.tab="create";
  }
  private closeSceneEditor() {
    const scene=this.editScene,target=this.editingTarget;
    this.editScene="";
    this.editingTarget="";
    this.tab="scenes";
    void this.updateComplete.then(()=>{
      if(target!==JSON.stringify(this.target?.target)) return;
      const previous=[...this.renderRoot.querySelectorAll<HTMLButtonElement>(".scene[data-scene-id]")]
        .find(button=>button.dataset.sceneId===scene);
      (previous??this.renderRoot.querySelector<HTMLElement>(".scene[data-scene-id], .header-identity, nav.tabs button"))?.focus();
    });
  }
  private action(action:CardConfig,scene?:string) {
    if(!this.hass||!this.target||this.readOnly) return;
    void this.control(()=>performAction(action,{hass:this.hass!,target:this.target!.target,scene,host:this,
      scenes:Object.values(this.snapshot?.savedScenes??{}).map(scene=>scene.id)}));
  }
  private savedSceneAction(action:string,saved:SavedScene) {
    this.action({action:"scene-library",sl_action:action,
      ...(action==="activate"&&saved.dynamic?{data:{dynamic:true}}:{})},saved.id);
  }
  private standaloneScene(scene:CatalogScene,language:string,target:Target) {
    const name=sceneName(scene,language);
    const style=this.option("tile_style","round");
    const tileStyle=style==="mushroom"||style==="picture"?style:"round";
    const playable=scene.type==="effect"||Boolean(scene.palette?.length);
    const showPlay=!this.readOnly&&playable&&this.option("show_play",true);
    const playback={
      speed:this.option("speed",3),brightness:this.option("brightness",100),
      brightness_mode:this.option("brightness_mode","scene"),
    };
    const dynamic=this.option("dynamic",false);
    const activate=(sl_action:"play"|"activate")=>this.action({action:"scene-library",sl_action,data:playback},scene.id);
    return html`<div class=${`scene-tile standalone-scene ${tileStyle}${showPlay?" has-play":""}`}>
      <button class="scene" ?disabled=${this.readOnly} @click=${()=>activate(dynamic?"play":"activate")}>
        <span class="scene-picture" style=${`background:${sceneBackground(scene,this.imageQuality)}`}></span><span>${name}</span>
      </button>
      ${showPlay?html`<button class="play-overlay" aria-label=${`${t(language,"play")} ${name}`}
        @click=${()=>activate("play")}><ha-icon icon="mdi:play"></ha-icon></button>`:nothing}
      ${playable&&(showPlay||dynamic)?this.copyButton(`${t(language,"copy_play")}: ${name}`,"scene_library.play",target,()=>({scene:scene.id,...playback})):nothing}
    </div>`;
  }
  private recentScenesTemplate(hass:Hass,target:Target,interactive:boolean) {
    const language=hass.locale.language;
    const savedScenes=Object.values(this.snapshot?.savedScenes??{});
    const targetKey=JSON.stringify(Object.entries(target.target).sort(([a],[b])=>a.localeCompare(b)));
    const recent=new Map<string,string>();
    for(const id of this.snapshot?.recentScenes??[]) {
      const catalog=this.catalog?.get(id);
      if(catalog) recent.set(id,sceneName(catalog,language));
      else {
        const matches=savedScenes.filter(saved=>saved.id===id||(saved.custom&&saved.scene===id));
        if(matches.length!==1) continue;
        const saved=matches[0];
        if(JSON.stringify(Object.entries(saved.target).sort(([a],[b])=>a.localeCompare(b)))!==targetKey) continue;
        const definition=this.catalog?.get(saved.scene);
        const customName=saved.custom?.name?.[language.startsWith("nl")?"nl":"en"];
        const name=saved.name||customName||(definition&&sceneName(definition,language));
        if(name) recent.set(saved.id,name);
      }
      if(recent.size===6) break;
    }
    if(!recent.size) return nothing;
    return html`<section class="recent-scenes" slot=${interactive?nothing:"recent-scenes"} aria-label=${t(language,"recent_home_scenes")}>
      <h3>${t(language,"recent_home_scenes")}</h3>
      <ul class="row">${[...recent].map(([id,name])=>html`<li>${interactive&&!this.readOnly?html`
        <button class="chip" @click=${()=>{
          if(this.target?.id===target.id) this.action({action:"scene-library",sl_action:"activate"},id);
        }}>${name}</button>`:html`<span class="chip">${name}</span>`}</li>`)}</ul>
    </section>`;
  }
  private chipsTemplate(hass:Hass,target:Target,activeScene:string|undefined) {
    if(!this.option("chips.show",true)) return nothing;
    const language=hass.locale.language;
    const owners=target.lights.map(id=>this.snapshot?.lightOwner[id]?.kind).filter((kind):kind is string=>Boolean(kind));
    const mode=owners.reduce((best,kind)=>owners.filter(value=>value===kind).length>owners.filter(value=>value===best).length?kind:best,"");
    const manual=owners.filter(kind=>kind==="manual").length;
    const profile=Object.values(this.snapshot?.daylightProfiles??{}).find(value=>JSON.stringify(value.target)===JSON.stringify(target.target));
    const timers=Object.values(this.snapshot?.timers??{}).filter(value=>JSON.stringify(value.target)===JSON.stringify(target.target));
    const button=(name:string,icon:string,action?:()=>void,pressed?:boolean)=>this.readOnly||!action
      ?html`<span class="chip"><ha-icon icon=${icon}></ha-icon>${name}</span>`
      :html`<button type="button" class="chip" aria-pressed=${pressed===undefined?nothing:String(pressed)} @click=${action}><ha-icon icon=${icon}></ha-icon>${name}</button>`;
    const items=this.option("chips.items",["mode","now_playing"]).map((item,index,configured)=>{
      switch(item) {
        case "mode": return html`<span class="chip"><ha-icon icon="mdi:lightbulb-group"></ha-icon>${mode?choiceName(language,mode):t(language,"idle")}</span>`;
        case "now_playing": return Object.values(this.snapshot?.runningState??{})
          .filter(running=>this.option("now_playing.scope","target")==="home"||JSON.stringify(running.target)===JSON.stringify(target.target))
          .map(running=>this.option("now_playing.show_stop",true)&&!this.readOnly?html`
            <button aria-label=${`${t(language,"stop")} ${running.scene}`} @click=${()=>void this.control(()=>hass.callService("scene_library","stop",{target:running.target}))}>
              <ha-icon icon="mdi:stop-circle"></ha-icon>${running.scene}</button>`:html`<span class="chip">${running.scene}</span>`);
        case "manual": return manual?button(`${choiceName(language,"manual")} ${manual}`,"mdi:hand-back-right",()=>this.action({action:"scene-library",sl_action:"resume"})):nothing;
        case "scene": return activeScene?html`<span class="chip"><ha-icon icon="mdi:palette"></ha-icon>${activeScene}</span>`:nothing;
        case "target": return html`<span class="chip"><ha-icon icon="mdi:home"></ha-icon>${target.name}</span>`;
        case "daylight": return button(t(language,"daylight"),"mdi:white-balance-sunny",()=>this.action({action:"scene-library",sl_action:"toggle-daylight"}),profile?.enabled);
        case "sleep": return button(t(language,"sleep"),"mdi:weather-night",()=>this.action({action:"scene-library",sl_action:"toggle-sleep"}),profile?.sleep);
        case "effect": return button(t(language,"effects"),"mdi:creation",()=>{this.tab="effects";});
        case "action": {
          const label=this.option("chips.action.label","")||choiceName(language,"action");
          const icon=this.option("chips.action.icon","")||"mdi:gesture-tap";
          const action=this.option<CardConfig>("chips.action.tap_action",{action:"none"});
          return button(label,icon,typeof action.action==="string"&&action.action!=="none"?()=>this.action(action):undefined);
        }
        case "template": {
          const source=getPath(this.config,"chips.template.content");
          return index===configured.indexOf("template")&&typeof source==="string"&&source.trim()
            ?html`<scene-library-template-chip class="chip" .hass=${hass} .source=${source} .readOnly=${this.readOnly}></scene-library-template-chip>`:nothing;
        }
        case "timer": return timers.map(timer=>html`<span class="chip"><ha-icon icon="mdi:timer-sand"></ha-icon>${choiceName(language,"timer")}: <time datetime=${timer.ends_at}>${new Date(timer.ends_at).toLocaleTimeString(language,{hour:"2-digit",minute:"2-digit"})}</time></span>`);
        case "lux": {
          const sensor=profile?.lux_sensor&&hass.states[profile.lux_sensor];
          return sensor?html`<span class="chip"><ha-icon icon="mdi:brightness-auto"></ha-icon>${sensor.state} ${String(sensor.attributes.unit_of_measurement??"lx")}</span>`:nothing;
        }
        default: return nothing;
      }
    });
    return html`<div class=${`row chips ${this.option("chips.alignment","start")}`}>${items}</div>`;
  }
  private async openGallery() {
    await import("./gallery");
    this.tab = "gallery";
  }
  private async openDaylight() {
    await import("./daylight-view");
    this.tab="daylight";
  }
  private async openCreate() {
    await import("./create-view");
    if(!this.isConnected||!this.canCreate) return;
    this.tab="create";
    this.editScene="";
  }
  private timerTemplate(hass:Hass,target:Target,roomScenes:SavedScene[]) {
    const presets=this.option("timer.presets",[5,15,30,60]);
    const minutes=Array.isArray(presets)?[...new Set(presets.filter(isTimerDuration))]:[];
    const endAction=this.option("timer.end_action","flash");
    if(!this.showTimer||!TIMER_END_ACTIONS.includes(endAction)) return nothing;
    const language=hass.locale.language;
    const label=(key:Parameters<typeof t>[1])=>t(language,key);
    const scenes=endAction==="scene"?new Map([
      ...[...(this.catalog?.values()??[])].map(scene=>[scene.id,sceneName(scene,language)] as const),
      ...roomScenes.map(scene=>{
        const definition=this.catalog?.get(scene.scene);
        return [scene.id,scene.name??(definition?sceneName(definition,language):scene.id)] as const;
      }),
    ]):undefined;
    return keyed(target.id,html`<details class="timer">
      <summary><ha-icon icon="mdi:timer-outline"></ha-icon>${label("timer")}</summary>
      <form class="row" novalidate @submit=${(event:SubmitEvent)=>{
        event.preventDefault();
        const form=event.currentTarget as HTMLFormElement;
        if(!this.showTimer||this.target?.id!==target.id||!event.submitter) return;
        const action=event.submitter.getAttribute("name");
        const custom=action==="start-custom"||action==="copy-custom";
        const input=form.elements.namedItem("duration");
        const duration=custom&&input instanceof HTMLInputElement?input.valueAsNumber:Number(event.submitter.getAttribute("value"));
        if(custom) {
          if(!(input instanceof HTMLInputElement)||!input.reportValidity()||!isTimerDuration(duration)) return;
        } else if(!minutes.includes(duration)) return;
        if(scenes) {
          const select=form.elements.namedItem("scene");
          if(!(select instanceof HTMLSelectElement)||!select.reportValidity()||!scenes.has(select.value)) return;
        }
        const values=new FormData(form),scene=values.get("scene");
        const colour=values.get("colour");
        if(endAction==="colour"&&!isHexColour(colour)) { this.error=label("invalid_timer_colour");return; }
        const data={minutes:duration,end_action:endAction,
          ...(endAction==="scene"&&typeof scene==="string"?{scene}:{}),
          ...(endAction==="colour"?{colour}: {})};
        if(action==="copy"||action==="copy-custom") {
          void this.control(()=>writeAction("scene_library.light_timer",target.target,data));
          return;
        }
        void this.control(async()=>{
          await performAction({action:"scene-library",sl_action:"timer",...data},
            {hass,target:target.target,scene:typeof scene==="string"?scene:undefined,host:this});
          const details=form.closest("details");
          if(details){details.open=false;details.querySelector("summary")?.focus();}
        });
      }}>
        ${scenes?.size?html`<label>${label("scene")} <select name="scene" required>
          <option value=""></option>${[...scenes].map(([id,name])=>html`<option value=${id}>${name}</option>`)}
        </select></label>`:nothing}
        ${endAction==="colour"?html`<label>${label("colour")}
          <input type="color" name="colour" .value=${this.option("timer.colour",DEFAULT_TIMER_COLOUR)}>
        </label>`:nothing}
        ${scenes&&!scenes.size?html`<span>${label("no_scenes")}</span>`:html`
          <div class="row timer-custom"><label>${label("timer_custom_duration")}
            <input name="duration" type="number" min=${MIN_TIMER_MINUTES} max=${MAX_TIMER_MINUTES} step="any" required>
          </label>
          <button type="submit" name="start-custom">${label("start_timer")}</button>
          <button type="submit" name="copy-custom" aria-label=${label("copy_timer")} title=${label("copy_timer")}>
            <ha-icon icon="mdi:content-copy"></ha-icon></button></div>
          ${minutes.map(value=>{
            const copyLabel=`${label("copy_timer")}: ${value} ${label("minutes")}`;
            return html`<span class="row"><button type="submit" value=${value}>${value} ${label("minutes")}</button>
              <button type="submit" name="copy" value=${value} aria-label=${copyLabel} title=${copyLabel}>
                <ha-icon icon="mdi:content-copy"></ha-icon></button></span>`;
          })}`}
      </form>
    </details>`);
  }
  private lightAction(id:string,trigger:HTMLElement,action:string) {
    if(action==="toggle") {
      void this.control(()=>client(this.hass!).call("light/control",{target:{entity_id:[id]},action:"toggle"}));
    } else if(action==="light-sheet") {
      void this.control(async()=>{await import("./light-sheet");this.sheetFocus=trigger;this.lightSheet=id;});
    }
  }
  private controlsTemplate(hass:Hass,target:Target) {
    if(!this.option("controls.show",true)||this.readOnly) return nothing;
    const items=this.option("controls.items",["brightness","color_temp","color","speed"]);
    const style=this.option("controls.slider_style","pill");
    const lights=target.lights.map(id=>hass.states[id]).filter(state=>state);
    const minimum=Math.max(...lights.map(state=>Number(state.attributes.min_color_temp_kelvin??2000)).filter(value=>Number.isFinite(value)),2000);
    const maximum=Math.min(...lights.map(state=>Number(state.attributes.max_color_temp_kelvin??6500)).filter(value=>Number.isFinite(value)),6500);
    const kelvin=lights.map(state=>Number(state.attributes.color_temp_kelvin)).find(value=>Number.isFinite(value))??3000;
    const controls=html`${items.includes("brightness")?html`<label>${t(hass.locale.language,"brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${t(hass.locale.language,"brightness")} .value=${String(this.brightness)}
      @change=${(event:Event)=>{this.brightness=Number((event.target as HTMLInputElement).value);void this.control(()=>client(hass).call("light/control",{target:target.target,brightness:this.brightness}));}}></label>`:nothing}
      ${items.includes("color_temp")?html`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${minimum} max=${maximum} aria-label="Kelvin" .value=${String(kelvin)}
        @change=${(event:Event)=>{const value=Number((event.target as HTMLInputElement).value);void this.control(()=>client(hass).call("light/control",{target:target.target,kelvin:value}));}}></label>`:nothing}
      ${items.includes("color")?html`<label>${t(hass.locale.language,"colour")}<input class="control-colour" type="color" aria-label=${t(hass.locale.language,"colour")} .value=${this.baseColour}
        @change=${(event:Event)=>{const value=(event.target as HTMLInputElement).value;this.baseColour=value;void this.control(()=>client(hass).call("light/control",{target:target.target,colour:value}));}}></label>`:nothing}
      ${items.includes("speed")?html`<label>${t(hass.locale.language,"speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${t(hass.locale.language,"speed")} .value=${String(this.speed)}
        @change=${(event:Event)=>{this.speed=Number((event.target as HTMLInputElement).value);
          void this.control(()=>client(hass).call("runner/speed",{target:target.target,speed:this.speed}));}}></label>`:nothing}`;
    const row=html`<section class=${`controls controls-${style}`} aria-label="Controls">${controls}</section>`;
    return this.option("controls.collapsible_controls",true)
      ?html`<details class="collapsible-controls"><summary>Controls</summary>${row}</details>`
      :row;
  }
  private cancelHold() {
    if(this.holdTimer!==undefined) clearTimeout(this.holdTimer);
    this.holdTimer=undefined;
    this.pointerStart=undefined;
  }
  private cancelGestureHold() {
    clearTimeout(this.gestureHold);
    this.gestureHold=undefined;
    this.gestureStart=undefined;
  }
  private startGesture(key:string,event:PointerEvent,action:()=>void) {
    if(this.readOnly||event.button!==0) return;
    this.cancelGestureHold();
    this.suppressedGesture="";
    this.gestureStart={x:event.clientX,y:event.clientY};
    const targetId=this.target?.id;
    this.gestureHold=setTimeout(()=>{
      this.suppressedGesture=key;
      this.cancelGestureClick(key);
      if(this.target?.id===targetId) action();
      this.gestureHold=undefined;
    },600);
  }
  private moveGesture(event:PointerEvent) {
    if(this.gestureStart&&Math.hypot(event.clientX-this.gestureStart.x,event.clientY-this.gestureStart.y)>10) this.cancelGestureHold();
  }
  private cancelGestureClick(key:string) {
    clearTimeout(this.gestureClicks.get(key));
    this.gestureClicks.delete(key);
  }
  private clickGesture(key:string,event:MouseEvent,action:()=>void,doubleEnabled:boolean) {
    if(this.suppressedGesture===key){this.suppressedGesture="";return;}
    if(event.detail>1) return;
    this.cancelGestureClick(key);
    if(!doubleEnabled){action();return;}
    const targetId=this.target?.id;
    this.gestureClicks.set(key,setTimeout(()=>{
      this.gestureClicks.delete(key);
      if(this.target?.id===targetId) action();
    },300));
  }
  private doubleGesture(key:string,action:()=>void) {
    if(this.suppressedGesture===key){this.suppressedGesture="";return;}
    this.cancelGestureClick(key);
    action();
  }
  private startHold(id:string,event:PointerEvent) {
    if(this.readOnly||event.button!==0) return;
    this.cancelHold();
    this.heldLight="";
    this.pointerStart={x:event.clientX,y:event.clientY};
    const trigger=event.currentTarget as HTMLElement;
    this.holdTimer=setTimeout(()=>{
      this.heldLight=id;
      this.lightAction(id,trigger,this.option("lights.hold_action","light-sheet"));
      this.holdTimer=undefined;
    },600);
  }
  render() {
    const hass = this.hass, target = this.target;
    if (!hass) return nothing;
    const label = (key:Parameters<typeof t>[1]) => t(hass.locale.language,key);
    const view=this.option("view","full"),chipsOnly=view==="chips";
    const showScenes=["scenes","full","room"].includes(view)&&["scenes","room"].includes(this.tab);
    const standalone=view==="scene"?this.catalog?.get(this.option("scene","")):undefined;
    const running=Object.values(this.snapshot?.runningState??{}).find(value=>JSON.stringify(value.target)===JSON.stringify(target?.target));
    const activeSaved=running&&Object.values(this.snapshot?.savedScenes??{}).find(saved=>
      (saved.id===running.scene||saved.scene===running.scene)&&JSON.stringify(saved.target)===JSON.stringify(target?.target));
    const activeCustom=(activeSaved as (SavedScene & {custom?:CatalogScene})|undefined)?.custom;
    const activeCatalog=running&&(activeCustom??this.catalog?.get(activeSaved?.scene??running.scene));
    const activeScene=running&&(activeSaved?.name??activeCatalog?.name[hass.locale.language.startsWith("nl")?"nl":"en"]??running.scene);
    const headerLights=(target?.lights??[]).map(id=>hass.states[id]).filter(light=>light);
    const headerInfo=this.option("header.secondary_info","scene_state");
    const lightOwners=[...new Set((target?.lights??[]).map(id=>this.snapshot?.lightOwner[id]?.kind).filter((kind):kind is string=>Boolean(kind)))];
    const brightnessValues=headerLights.map(light=>Number(light.attributes.brightness)).filter(value=>Number.isFinite(value));
    const kelvinValues=headerLights.map(light=>Number(light.attributes.color_temp_kelvin)).filter(value=>Number.isFinite(value));
    const secondaryInfo=headerInfo==="scene_state"?label(running?"playing":"idle")
      :headerInfo==="owner"?lightOwners.join(", ")
      :headerInfo==="brightness"&&brightnessValues.length?`${Math.round(brightnessValues.reduce((sum,value)=>sum+value,0)/brightnessValues.length/255*100)}%`
      :headerInfo==="kelvin"&&kelvinValues.length?`${Math.round(kelvinValues.reduce((sum,value)=>sum+value,0)/kelvinValues.length)} K`
      :headerInfo==="lights_on"?`${headerLights.filter(light=>light.state==="on").length}/${headerLights.length} ${label("lights_on")}`
      :"";
    const headerBackground=this.option("header.background","gradient");
    const firstColour=headerLights.find(light=>Array.isArray(light.attributes.rgb_color))?.attributes.rgb_color as number[]|undefined;
    const tint=firstColour?.length===3&&firstColour.every(value=>Number.isFinite(value)&&value>=0&&value<=255)
      ?`rgba(${firstColour.join(",")},0.24)`:"var(--sl-tile)";
    const photo=target?.picture?`background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(target.picture)});`:"";
    const gradientColors=activeCatalog?.palette??(activeCatalog?.kelvin&&activeCatalog.kelvin>4500?["#dceaff","#b8d5ff"]:["#ffe4b2","#e9ac62"]);
    const headerStyle=headerBackground==="gradient"&&activeCatalog?`background:linear-gradient(140deg,${gradientColors.join(",")});`
      :headerBackground==="tint"?`background:linear-gradient(140deg,${tint},var(--sl-tile));`
      :headerBackground==="photo"?photo
      :headerBackground==="none"?"background:none;":"";
    const tabs=[
      {id:"scenes",icon:"mdi:image-filter-hdr"},{id:"daylight",icon:"mdi:white-balance-sunny"},
      {id:"effects",icon:"mdi:creation"},{id:"gallery",icon:"mdi:image-multiple"},
      {id:"create",icon:"mdi:plus-circle"},{id:"lights",icon:"mdi:lightbulb-group"},
    ] as const;
    const tabItems=this.option("tabs.items",["scenes","daylight","effects","gallery","create","lights"]);
    const tabsStyle=this.option("tabs.style","icons");
    const included=this.option("lights.include",[] as string[]),excluded=this.option("lights.exclude",[] as string[]);
    const source=this.option("scenes.source","my_scenes");
    const pinned=this.option("scenes.pinned",[] as string[]);
    const roomScenes=Object.values(this.snapshot?.savedScenes??{})
      .filter(scene=>JSON.stringify(scene.target)===JSON.stringify(target?.target))
      .sort((a,b)=>(a.order??Infinity)-(b.order??Infinity));
    const savedScenes:SavedScene[]=source==="recommended"
      ?(this.recommendationTarget===target?.id?this.recommended:[]).map(scene=>({id:scene.id,scene:scene.id,target:target!.target}))
      :roomScenes
      .filter(scene=>source==="favourites"?this.snapshot?.favourites.includes(scene.scene)||this.snapshot?.favourites.includes(scene.id)
        :source==="pinned"?pinned.includes(scene.scene)||pinned.includes(scene.id):true)
      .filter(scene=>Boolean(scene.custom||this.catalog?.has(scene.scene)));
    const displayedCatalog=source==="recommended"?new Map(this.recommended.map(scene=>[scene.id,scene])):this.catalog;
    if(source==="pinned") savedScenes.sort((a,b)=>{
      const position=(scene:SavedScene)=>Math.min(...[scene.id,scene.scene].map(id=>{const index=pinned.indexOf(id);return index<0?Infinity:index;}));
      return position(a)-position(b);
    });
    const columns=this.option("scenes.columns",4),rows=this.option("scenes.rows",2);
    const capacity=columns>0&&rows>0?columns*rows:Infinity;
    const showDaylightTile=!this.readOnly&&this.option("scenes.show_daylight_tile",true);
    const showAddTile=!this.readOnly&&this.option("scenes.show_add_tile",true)
      &&Number(showDaylightTile)<capacity;
    const visibleScenes=savedScenes.filter(saved=>this.option("scenes.show_recipes",true)
      ||this.catalog?.get(saved.scene)?.category!=="everyday").slice(0,Math.max(0,capacity-Number(showDaylightTile)-Number(showAddTile)));
    const iconType=this.option("header.icon_type","photo");
    const iconColour=this.option("header.icon_color","auto");
    const iconColourStyle=iconColour!=="auto"&&/^[a-z][a-z0-9_-]*$/i.test(iconColour)
      ?`--header-icon-rgb:var(--rgb-${iconColour}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));`:"";
    const iconPhoto=iconType==="photo"&&target?.picture?`background-image:url(${JSON.stringify(target.picture)});`:"";
    const editedSaved=Object.values(this.snapshot?.savedScenes??{}).find(scene=>scene.id===this.editScene);
    const editedDefinition=(editedSaved as (SavedScene & {custom?:CatalogScene})|undefined)?.custom
      ??(editedSaved?this.catalog?.get(editedSaved.scene):undefined);
    const dynamicSupported=editedDefinition?.type==="effect"||Boolean(editedDefinition?.palette?.length);
    const brightnessSupported=editedDefinition?.type!=="daylight"&&editedDefinition?.type!=="routine";
    const brightnessModeSupported=brightnessSupported&&editedDefinition?.type!=="effect";
    const shuffleSupported=editedDefinition?.type!=="effect"&&Boolean(editedDefinition?.palette?.length);
    const spatialSupported=shuffleSupported&&Boolean(editedDefinition?.spread);
    const switcher=this.option("show_target_switcher","auto");
    const switcherStyle=this.option("target_switcher_style","pills");
    const targets=this.snapshot?.targets??[];
    const showSwitcher=!Object.keys(this.option("target",{})).length
      &&(switcher==="always"||(switcher==="auto"&&targets.length>1));
    const headerTap=()=>this.action(this.option("header.tap_action",{action:"scene-library",sl_action:"open-panel"}));
    const headerHold=()=>this.action(this.option("header.hold_action",{action:"more-info"}));
    const headerDouble=()=>this.action(this.option("header.double_tap_action",{action:"scene-library",sl_action:"toggle-daylight"}));
    const headerDoubleEnabled=this.option("header.double_tap_action",{action:"scene-library",sl_action:"toggle-daylight"}).action!=="none";
    const density=this.option("density","comfortable");
    const layoutClasses=[this.option("side_by_side",false)?"side-by-side":"",
      density==="compact"||density==="spacious"?density:"",
      this.option("appearance.shape","circle")==="rounded_square"?"rounded-square":""].join(" ");
    return html`<main class=${layoutClasses}>
      ${showSwitcher?html`
      <nav class=${`target-switcher target-${switcherStyle}`} aria-label=${label("target")}>
        ${switcherStyle==="dropdown"?html`<select aria-label=${label("target")} .value=${target?.id??""}
          @change=${(event:Event)=>{this.selected=(event.target as HTMLSelectElement).value;}}>
          ${targets.map(room=>html`<option value=${room.id}>${room.name}</option>`)}</select>`:
          targets.map(room=>html`<button aria-label=${room.name} title=${room.name} aria-pressed=${room.id === target?.id}
            @click=${()=>{ this.selected = room.id; }}>${switcherStyle==="avatars"?room.name.trim().charAt(0).toLocaleUpperCase(hass.locale.language):room.name}</button>`)}
      </nav>
      `:nothing}
      ${this.error ? html`<div class="error" role="alert">${this.error}</div>` : nothing}
      ${target ? html`${this.option("header.show",true)&&this.option("show_header",true)?html`<header class=${`room-header ${headerBackground}`} style=${headerStyle}>
        <div class=${`header-content ${this.option("layout","default")}`}>
        <div class="header-identity" role="button" tabindex="0" aria-disabled=${String(this.readOnly)}
          @pointerdown=${(event:PointerEvent)=>this.startGesture("header",event,headerHold)}
          @pointermove=${(event:PointerEvent)=>this.moveGesture(event)}
          @pointerup=${()=>this.cancelGestureHold()} @pointerleave=${()=>this.cancelGestureHold()}
          @pointercancel=${()=>{this.cancelGestureHold();this.suppressedGesture="";}}
          @contextmenu=${(event:Event)=>event.preventDefault()}
          @click=${(event:MouseEvent)=>this.clickGesture("header",event,headerTap,headerDoubleEnabled)}
          @dblclick=${()=>this.doubleGesture("header",headerDouble)}
          @keydown=${(event:KeyboardEvent)=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();headerTap();}}}>
        ${iconType!=="none"?html`<span class=${`header-shape ${iconPhoto?"has-photo":""}`} style=${iconColourStyle+iconPhoto}>${iconPhoto?nothing:html`<ha-icon icon=${this.option("header.icon","mdi:lightbulb-group")||"mdi:lightbulb-group"}></ha-icon>`}</span>`:nothing}
        <div class="header-info">${this.option("header.primary_info","name")!=="none"?html`<h2>${this.option("header.primary_info","name")==="scene"?activeScene??"":this.option("header.name","")||target.name}</h2>`:nothing}
        ${headerInfo!=="none"&&secondaryInfo?html`<span class="header-secondary" data-info=${headerInfo}>${secondaryInfo}</span>`:nothing}
        </div></div><div class="row">
        ${view!=="scene"&&!this.readOnly&&this.option("header.show_play",true)?html`<button aria-label=${`${label("play")} ${activeScene??""}`} ?disabled=${!running}
          @click=${()=>running&&this.action({action:"scene-library",sl_action:"play"},activeSaved?.id??running.scene)}><ha-icon icon="mdi:play"></ha-icon></button>`:nothing}
        ${!this.readOnly&&this.option("header.show_daylight_button",true)?html`<button aria-label=${label("daylight")} @click=${()=>this.action({action:"scene-library",sl_action:"toggle-daylight"})}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>`:nothing}
        ${!this.readOnly&&this.option("header.show_power",true)?html`<button aria-label=${label("power")} @click=${()=>void this.control(()=>client(hass).call("light/control",{target:target.target,action:"toggle"}))}><ha-icon icon="mdi:power"></ha-icon></button>`:nothing}
        </div></div>${!this.readOnly&&this.option("header.show_brightness",true)?html`<input type="range" min="1" max="100" aria-label=${label("brightness")} .value=${String(this.brightness)}
          @change=${(event:Event)=>{this.brightness=Number((event.target as HTMLInputElement).value);void this.control(()=>client(hass).call("light/control",{target:target.target,brightness:this.brightness}));}}>`:nothing}
        </header>`:nothing}
        ${this.chipsTemplate(hass,target,activeScene)}
        ${this.timerTemplate(hass,target,roomScenes)}
        ${!chipsOnly&&this.option("tabs.show",true)&&["full","room"].includes(view)?html`<nav class=${`tabs ${tabsStyle} ${this.option("tabs.position","top")}`}>
          ${tabItems.map(id=>tabs.find(tab=>tab.id===id)).filter(tab=>tab&&(this.canCreate||tab.id!=="create"))
            .map(tab=>html`<button aria-label=${label(tab!.id)} aria-pressed=${this.tab===tab!.id}
              @click=${()=>{this.tab=tab!.id;}}><ha-icon icon=${tab!.icon}></ha-icon>
              ${tabsStyle==="icons"?nothing:html`<span>${label(tab!.id)}</span>`}</button>`)}
          ${!this.readOnly?html`<button aria-label=${label("settings")} aria-pressed=${this.tab==="settings"}
            @click=${()=>{this.tab="settings";}}><ha-icon icon="mdi:cog"></ha-icon>
            ${tabsStyle==="icons"?nothing:html`<span>${label("settings")}</span>`}</button>`:nothing}</nav>`:nothing}
        ${this.canCreate&&!chipsOnly&&["full","room"].includes(view)?html`<button aria-label=${label("create")} @click=${()=>void this.run(()=>this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button>`:nothing}
        ${showScenes?html`<div class=${`scenes ${this.option("scenes.tile_style","round")}`} style=${`--scene-tile-size:${({small:40,medium:56,large:72} as const)[this.option("scenes.tile_size","medium") as "small"|"medium"|"large"]??56}px;grid-template-columns:${columns?`repeat(${columns},minmax(0,1fr))`:"repeat(auto-fit,minmax(min(100%,100px),1fr))"}`}>${showDaylightTile?html`<button class="scene" aria-label=${label("daylight")}
          @click=${()=>this.action({action:"scene-library",sl_action:"toggle-daylight"})}><span class="scene-picture" style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></span>${this.option("scenes.show_names",true)?html`<span>${label("daylight")}</span>`:nothing}</button>`:nothing}
          ${visibleScenes.map(saved=>{
          const custom=(saved as SavedScene & {custom?:CatalogScene}).custom;
          const scene=custom??displayedCatalog?.get(saved.scene);
          if(!scene) return nothing;
          const image=this.savedImage(saved);
          const background=image&&this.images[image]?`url(${JSON.stringify(this.images[image].url)}) center/cover`:sceneBackground(scene,this.imageQuality);
          const name=saved.name??sceneName(scene,hass.locale.language);
          // Explicit brightness overrides "keep", but must not turn on excluded lights.
          const brightnessMode=saved.brightness_mode==="only_on"?"only_on":"scene";
          return html`<div class="scene-tile"><button class="scene" data-scene-id=${saved.id} ?disabled=${this.readOnly} aria-label=${saved.name??sceneName(scene,hass.locale.language)}
            aria-pressed=${Object.values(this.snapshot?.runningState??{}).some(running=>(running.scene===scene.id||running.scene===saved.id)&&JSON.stringify(running.target)===JSON.stringify(target.target))}
            @pointerdown=${(event:PointerEvent)=>this.startGesture(`scene:${saved.id}`,event,()=>this.savedSceneAction(this.option("scenes.hold_action","edit"),saved))}
            @pointermove=${(event:PointerEvent)=>this.moveGesture(event)}
            @pointerup=${()=>this.cancelGestureHold()} @pointerleave=${()=>this.cancelGestureHold()}
            @pointercancel=${()=>{this.cancelGestureHold();this.suppressedGesture="";}}
            @contextmenu=${(event:Event)=>event.preventDefault()}
            @click=${(event:MouseEvent)=>this.clickGesture(`scene:${saved.id}`,event,()=>this.savedSceneAction(this.option("scenes.tap_action","activate"),saved),this.option("scenes.double_tap_action","play")!=="none")}
            @dblclick=${()=>this.doubleGesture(`scene:${saved.id}`,()=>this.savedSceneAction(this.option("scenes.double_tap_action","play"),saved))}>
            <span class="scene-picture" style=${`background:${background}`}><ha-icon icon=${scene.type==="daylight"?"mdi:white-balance-sunny":"mdi:palette"}></ha-icon></span>
            ${this.option("scenes.show_names",true)?html`<span>${saved.name??sceneName(scene,hass.locale.language)}</span>`:nothing}
          </button>${scene.palette?.length&&this.option("scenes.show_play_overlay",true)&&!this.readOnly?html`
            <button class="play-overlay" aria-label=${`${label("play")} ${saved.name??sceneName(scene,hass.locale.language)}`}
              @click=${()=>this.action({action:"scene-library",sl_action:"play"},saved.id)}><ha-icon icon="mdi:play"></ha-icon></button>
            ${this.copyButton(`${label("copy_play")}: ${name}`,"scene_library.play",target,()=>({scene:saved.id}))}
            ${scene.palette.length>1?keyed(JSON.stringify([target.target,saved.id]),
              tilePlayback(hass.locale.language,name,{speed:saved.speed??3,brightness:saved.brightness??scene.brightness},
                playback=>{
                  if(this.target?.id===target.id) this.action({action:"scene-library",sl_action:"play",
                    data:{...playback,brightness_mode:brightnessMode}},saved.id);
                },
                playback=>{
                  if(this.target?.id===target.id) void this.control(()=>writeAction("scene_library.play",target.target,
                    {scene:saved.id,...playback,brightness_mode:brightnessMode}));
                })):nothing}`:nothing}
            ${this.snapshot?.favourites.includes(scene.id)&&this.option("scenes.show_favourite_badge",true)?html`
              <span class="favourite-badge" role="img" aria-label=${label("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>`:nothing}
            ${!this.readOnly&&source!=="recommended"?html`<button aria-label=${label("photo")} @click=${()=>void this.run(()=>this.openSceneEditor(saved.id))}><ha-icon icon="mdi:image-edit-outline"></ha-icon></button>`:nothing}</div>`;
        })}${showAddTile?html`<button class="scene" aria-label=${label("add")}
          @click=${()=>void this.run(()=>this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)"><ha-icon icon="mdi:plus"></ha-icon></span>${this.option("scenes.show_names",true)?html`<span>${label("add")}</span>`:nothing}</button>`:nothing}</div>`:nothing}
        ${showScenes?this.recentScenesTemplate(hass,target,true):nothing}
        ${standalone?this.standaloneScene(standalone,hass.locale.language,target):nothing}
        ${this.tab==="gallery"?html`<scene-library-gallery .hass=${hass} .target=${target} .targets=${this.snapshot?.targets} .savedScenes=${this.snapshot?.savedScenes} .readOnly=${this.readOnly} .favourites=${this.snapshot?.favourites} .config=${this.config}></scene-library-gallery>`:nothing}
        ${this.tab==="daylight"?keyed(target.id,html`<scene-library-daylight-view .hass=${hass} .target=${target} .readOnly=${this.readOnly} .config=${this.config}></scene-library-daylight-view>`):nothing}
        ${this.tab==="create"&&!this.readOnly&&(this.editScene?this.canEditScene(this.editScene)&&this.editingTarget===JSON.stringify(target.target):this.canCreate)?html`<scene-library-create-view .hass=${hass} .target=${target} .editScene=${this.editScene}
          .allowCustom=${this.option("create.allow_custom",true)} .allowPhoto=${this.option("create.allow_photo",true)}
          .allowEffectsPerLight=${this.option("create.allow_effects_per_light",true)}
          .savedScene=${editedSaved} .sceneIds=${roomScenes.map(scene=>scene.id)} .dynamicSupported=${dynamicSupported}
          .brightnessSupported=${brightnessSupported} .brightnessModeSupported=${brightnessModeSupported}
          .shuffleSupported=${shuffleSupported} .spatialSupported=${spatialSupported}
          @scene-edit-cancelled=${()=>this.closeSceneEditor()}
          @scene-deleted=${()=>this.closeSceneEditor()}
          @scene-saved=${()=>this.closeSceneEditor()}>${this.recentScenesTemplate(hass,target,false)}</scene-library-create-view>`:nothing}
        ${this.tab==="settings"&&!this.readOnly?html`<scene-library-settings-view .hass=${hass} .target=${target} .scenes=${this.snapshot?.savedScenes}
          .hideAdminSettings=${this.option("access.hide_admin_settings_for_non_admins",true)!==false}
          .showCreditsLink=${this.option("appearance.show_credits_link",true)}></scene-library-settings-view>`:nothing}
        ${this.tab==="effects"?html`<div class="row">${this.effects.filter(effect=>!this.option("effects.items",[] as string[]).length||this.option("effects.items",[] as string[]).includes(effect.id)).map(effect=>{
          const name=effect.name[hass.locale.language.startsWith("nl")?"nl":"en"];
          const effectData=(variant?:string)=>({effect:effect.id,...(variant?{variant}:{}),
            base_colour:this.baseColour,speed:this.speed,brightness:this.brightness});
          const playEffect=(variant?:string)=>void this.control(()=>hass.callService("scene_library","effect",{
            target:target.target,...effectData(variant),
          }));
          return html`<div><button ?disabled=${this.readOnly} @click=${()=>playEffect()}><ha-icon icon="mdi:creation"></ha-icon>${name}</button>
            ${this.copyButton(`${label("copy_effect")}: ${name}`,"scene_library.effect",target,()=>effectData())}
            ${this.option("effects.show_variants",true)&&effect.variants.length?html`<details><summary>${label("variants")}</summary>${effect.variants.map(variant=>{
              const variantName=choiceName(hass.locale.language,variant);
              return html`<button ?disabled=${this.readOnly} @click=${()=>playEffect(variant)}>${variantName}</button>
                ${this.copyButton(`${label("copy_effect")}: ${name} - ${variantName}`,"scene_library.effect",target,()=>effectData(variant))}`;
            })}</details>`:nothing}</div>`;
        })}</div>
          ${!this.readOnly&&this.option("effects.show_base_colour",true)?html`<input type="color" aria-label=${label("colour")} .value=${this.baseColour} @input=${(event:Event)=>{this.baseColour=(event.target as HTMLInputElement).value;}}>`:nothing}
          ${!this.readOnly&&this.option("effects.show_speed",true)?html`<label>${label("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} @input=${(event:Event)=>{this.speed=Number((event.target as HTMLInputElement).value);}}></label>`:nothing}
          ${!this.readOnly&&this.option("effects.show_brightness",true)?html`<label>${label("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} @input=${(event:Event)=>{this.brightness=Number((event.target as HTMLInputElement).value);}}></label>`:nothing}`:nothing}
        ${(this.tab==="lights"||view==="room")&&this.option("lights.show",true)&&this.option("show_lights",true)?html`
        <h3>${label("lights")}</h3><div class=${`lights ${this.option("lights.style","cards")}`}>${target.lights.filter(id=>(!included.length||included.includes(id))&&!excluded.includes(id)).map(id => {
          const light = hass.states[id]; if (!light) return nothing;
          const rgb = light.attributes.rgb_color;
          const colour = rgb ? `rgb(${rgb.join(",")})` : "var(--sl-accent)";
          const owner=this.snapshot?.lightOwner[id]?.kind;
          const modes=light.attributes.supported_color_modes??[];
          const capability=modes.some(mode=>["hs","xy","rgb","rgbw","rgbww"].includes(mode))?"colour"
            :modes.includes("color_temp")?"temperature":modes.includes("brightness")?"brightness":"power";
          const capabilityIcon={colour:"mdi:palette",temperature:"mdi:thermometer",brightness:"mdi:lightbulb-outline",power:"mdi:power"}[capability];
          return html`<button class="light" ?disabled=${this.readOnly} style=${`border:2px solid ${colour}`}
            @pointerdown=${(event:PointerEvent)=>this.startHold(id,event)}
            @pointermove=${(event:PointerEvent)=>{if(this.pointerStart&&Math.hypot(event.clientX-this.pointerStart.x,event.clientY-this.pointerStart.y)>10)this.cancelHold();}}
            @pointerup=${()=>this.cancelHold()} @pointercancel=${()=>{this.cancelHold();this.heldLight="";}}
            @pointerleave=${()=>this.cancelHold()} @contextmenu=${(event:Event)=>event.preventDefault()}
            @click=${(event:Event)=>{if(this.heldLight===id){this.heldLight="";return;}this.lightAction(id,event.currentTarget as HTMLElement,this.option("lights.tap_action","toggle"));}}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${light.attributes.friendly_name ?? id}</span><span class="muted">${light.state}</span>
            ${owner&&this.option("lights.show_owner_badge",true)?html`<span class="light-badge owner" role="img" aria-label=${`${label("owner")}: ${choiceName(hass.locale.language,owner)}`}><ha-icon icon=${({daylight:"mdi:white-balance-sunny",scene:"mdi:palette",dynamic:"mdi:play-circle",effect:"mdi:creation",manual:"mdi:hand-back-right"} as Record<string,string>)[owner]??"mdi:information-outline"}></ha-icon></span>`:nothing}
            ${this.option("lights.show_capability_badge",true)?html`<span class="light-badge capability" role="img" aria-label=${label(capability)}><ha-icon icon=${capabilityIcon}></ha-icon></span>`:nothing}</button>`;
        })}</div>`:nothing}` : html`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
        ${target?this.controlsTemplate(hass,target):nothing}
      ${target&&this.lightSheet&&!this.readOnly?html`<scene-library-light-sheet .hass=${hass} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours",true)?this.snapshot?.recentColours??[]:[]} @sheet-close=${()=>{this.lightSheet="";this.sheetFocus?.focus();}}>${this.recentScenesTemplate(hass,target,false)}</scene-library-light-sheet>`:nothing}
    </main>`;
  }
}
customElements.define("scene-library-room-view", RoomView);
