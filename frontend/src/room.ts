import { html, css, nothing } from "lit";
import { defineSceneLibraryElement, SceneLibraryElement } from "./scene-library-element";
import { keyed } from "lit/directives/keyed.js";
import type { Hass } from "./types";
import { client, isAllRooms, targetDaylight, targetIcon, type Snapshot, type Target } from "./ws-client";
import { t,localizedRequestError } from "./i18n";
import { areaButtonStyles, daylightAutoBadge, rangeFill, roomSection, sceneArtworkIcon, sceneArtworkIconStyles, theme, updateRangeFill } from "./theme";
import { DAYLIGHT_SCENE,canPlayScene,imageVariant,sceneCategories,sceneName,sceneArtworkStyle,sceneIcon,sceneImageUrl,type CatalogScene,type ImageQuality } from "./catalog-types";
import type { SavedScene } from "./ws-client";
import { DEFAULT_TIMER_COLOUR,TIMER_END_ACTIONS,getPath,isHexColour,sectionEnabled,type CardConfig } from "./card-schema";
import { performAction } from "./actions";
import { writeAction } from "./copy-action";
import { tilePlaybackStyles,type Playback } from "./tile-playback";
import { choiceName } from "./editor-i18n";
import "./template-chip";
type OptionValue<T> = T extends string ? string : T extends number ? number : T extends boolean ? boolean : T;
const MIN_TIMER_MINUTES=.01,MAX_TIMER_MINUTES=1440;
const isTimerDuration=(minutes:unknown):minutes is number=>typeof minutes==="number"
  &&minutes>=MIN_TIMER_MINUTES&&minutes<=MAX_TIMER_MINUTES;
const configuredTargetMatches=(target:Target["target"],configured:object)=>{
  const entries=Object.entries(configured).filter(([,value])=>!Array.isArray(value)||value.length);
  return entries.length===Object.keys(target).length && entries.every(([key,value])=>
    Object.hasOwn(target,key) && (Array.isArray(value)
      ? value.length>0&&value.every(item=>item===target[key])
      : value===target[key]));
};

export class RoomView extends SceneLibraryElement {
  static properties = { hass:{attribute:false}, config:{attribute:false}, snapshot:{state:true}, selected:{state:true}, error:{state:true}, tab:{state:true},effects:{state:true},speed:{state:true},brightness:{state:true},baseColour:{state:true},images:{state:true},editScene:{state:true},sceneOptions:{state:true},lightSheet:{state:true},lightModes:{state:true},recommended:{state:true},menuCollapsed:{state:true} };
  static styles = [theme,areaButtonStyles,tilePlaybackStyles,sceneArtworkIconStyles, css`
    :host { container-type:inline-size } main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    :host(:not([dashboard-card])) main { padding-inline:max(16px,var(--sl-spacing)) }
    .panel-layout { display:grid; grid-template-columns:auto minmax(0,1fr); align-items:start }
    .panel-menu {
      display:grid; gap:8px; align-content:start; position:sticky; inset-block-start:0;
      box-sizing:border-box; inline-size:clamp(7rem,30cqi,14rem);
      max-block-size:calc(100dvh - var(--header-height,56px)); overflow:auto;
      border-inline-end:1px solid var(--sl-divider); padding:8px;
    }
    .panel-menu.collapsed { inline-size:61px }
    .panel-menu section { display:grid; gap:4px; min-inline-size:0 }
    .panel-menu section + section { border-block-start:1px solid var(--sl-divider); padding-block-start:8px }
    .panel-menu h3 { font:inherit; font-size:.8rem; color:var(--secondary-text-color); margin:0 10px 4px }
    .panel-menu .area-button { inline-size:100%; min-inline-size:0 }
    .panel-menu .area-button[aria-current=page] { border-color:var(--sl-accent); background:var(--sl-active) }
    .panel-menu.collapsed .area-button { justify-content:center; padding:0 }
    .panel-menu.collapsed :is(h3,.area-name) { display:none }
    @container(max-width:399px) {
      :host([sidebar-panel]) main { padding-inline:8px }
    }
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
    .room-header { margin-block:8px }
    .room-header input.header-brightness { display:block; margin-block-start:12px }
    .room-header.gradient input.header-brightness {
      background:var(--sl-brightness-paint,linear-gradient(var(--sl-accent),var(--sl-accent))) 0 0/var(--sl-fill,0%) 100% no-repeat,
        var(--addition-track-background,var(--sl-active));
    }
    .header-content { display:flex; align-items:center; gap:12px }
    .header-content.vertical { flex-direction:column; align-items:center; text-align:center }
    .header-info { flex:1; min-width:0 }
    .header-identity { display:flex; align-items:center; gap:12px; flex:1; min-width:0; cursor:pointer }
    .header-identity:focus-visible { outline:2px solid var(--sl-accent); outline-offset:3px }
    .header-content.vertical .header-identity { flex-direction:column }
    .header-info { overflow-wrap:anywhere }
    .header-info h2 { margin:0 }
    .header-actions { flex:none; flex-wrap:wrap; max-width:100%; overflow:visible }
    @container(max-width:399px) {
      .header-content:not(.vertical) { flex-wrap:wrap }
      .header-content:not(.vertical) .header-identity { flex-basis:100% }
    }
    .header-shape { flex:none; width:var(--sl-icon-size); height:var(--sl-icon-size); border-radius:var(--sl-shape-radius); display:grid; place-items:center; color:var(--header-icon-color,var(--sl-accent)); background:rgba(var(--header-icon-rgb,var(--rgb-primary-color, 3, 169, 244)),.2); background-position:center; background-size:cover }
    .header-shape.has-photo { border:2px solid var(--sl-accent) }
    .header-shape.has-photo ha-icon { background:var(--sl-scrim); color:white; border-radius:50%; padding:2px }
    main.rounded-square .header-shape { border-radius:var(--sl-radius) }
    main.compact { padding:calc(var(--sl-spacing) * .67) }
    main.spacious { padding:calc(var(--sl-spacing) * 1.5) }
    .timer { margin-block:8px }
    .timer form { display:grid; gap:8px; justify-items:start }
    .timer p { margin:0 }
    .timer select { max-inline-size:100% }
    .timer-copy { color:var(--sl-text-2); cursor:pointer }
    .timer input[name="duration"] { width:7em }
    :host([fill-container]) { height:100% }
    :host([fill-container]) main { min-height:100% }
    .header-secondary { color:var(--sl-text-2); font-size:var(--sl-sub-size) }
    .lights { display:flex; flex-wrap:wrap; gap:12px; padding:8px 0 }
    .light-groups { display:grid; gap:8px }
    .light-group { display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:8px; align-items:center;
      padding:8px 12px; background:var(--sl-tile); border-radius:var(--sl-radius) }
    .light-group input { grid-column:2 / -1; width:100%; min-width:0 }
    .light-group .is-on { color:var(--sl-accent); background:var(--sl-active) }
    .effects-strip > div { flex:none }
    .effects-strip { align-items:start }
    .effects-strip > div { min-width:0; max-width:100% }
    .effects-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr)); align-items:start; gap:8px }
    .effects-grid > div { min-width:0 }
    .effects-grid button { max-width:100%; overflow-wrap:anywhere }
    .light { position:relative; min-width:90px; max-width:140px; min-height:100px; border-radius:20px; display:grid; place-items:center }
    .lights.avatars .light { min-width:72px; min-height:72px; border-radius:50% }
    .lights.mushroom { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr)) }
    .light-control { min-width:0; align-self:start; padding:10px; border:1px solid var(--sl-divider);
      border-radius:var(--sl-radius); background:var(--sl-tile); display:grid; gap:8px }
    .lights.mushroom .light { border:0; background:none; padding:0; min-width:0; min-height:44px;
      max-width:none; width:100%; display:flex; gap:8px; text-align:start; border-radius:var(--sl-radius) }
    .light-control .light-name { min-width:0; display:grid; gap:3px; overflow-wrap:anywhere }
    .light-control .lamp-icon { flex:none; width:38px; height:38px; border-radius:50%; display:grid; place-items:center;
      background:var(--sl-surface); color:var(--secondary-text-color) }
    .light-control.is-on .lamp-icon { color:var(--lamp-accent); background:color-mix(in srgb,var(--lamp-accent) 20%,var(--sl-tile)) }
    .light-control .mode-actions { display:flex; gap:6px; flex-wrap:wrap }
    .light-control .mode-actions button[aria-pressed=true] { color:var(--sl-accent); background:var(--sl-active) }
    .light-control details > summary { cursor:pointer; padding:4px 0 }
    .light-control details[open] > summary { margin-bottom:8px }
    .light-control input[type=range] { width:100%; min-width:0; --sl-brightness-paint:var(--lamp-accent) }
    .light-control:not(.is-on) input[type=range] { --sl-brightness-paint:var(--sl-muted,var(--secondary-text-color)) }
    .light-badge { position:absolute; display:grid; place-items:center; background:var(--sl-surface); border-radius:50%; width:24px; height:24px }
    .light-badge.owner { top:2px; right:2px } .light-badge.capability { bottom:2px; left:2px }
    .light-badge ha-icon { --mdc-icon-size:16px }
    .controls { display:flex; gap:12px; align-items:end; padding:12px 0 }
    .controls label { flex:1; min-width:120px; display:grid; gap:6px; color:var(--sl-text-2); font-size:var(--sl-sub-size) }
    .controls input[type=range] { height:var(--sl-control-h); border-radius:var(--sl-control-r) }
    .controls input.control-colour { width:100%; height:var(--sl-control-h); padding:4px; border-radius:var(--sl-control-r) }
    .controls-mushroom input.control-range { border-radius:999px }
    .controls-hue input.control-kelvin { --sl-range-color:#ffb35c }
    @container(max-width:499px) { .controls { flex-wrap:wrap } .controls label { flex-basis:140px } }
    .scenes { display:grid;align-items:start;grid-template-columns:repeat(auto-fill,minmax(min(100%,max(var(--sl-scene-min),var(--sl-scene-column))),1fr));gap:var(--sl-scene-gap);padding:8px 0 }
    .scene { min-width:0; max-width:100%; overflow-wrap:anywhere; text-align:center; align-content:start }
    .header-actions button.is-on { background:var(--sl-active); color:var(--sl-accent); border-color:var(--sl-accent) }
    .scene { border:none;background:none;display:grid;justify-items:center;gap:6px;position:relative }
    .scene-picture { width:var(--scene-tile-size,56px);height:var(--scene-tile-size,56px);border-radius:50%;display:grid;place-items:center;outline:2px solid transparent;outline-offset:3px }
    .scenes.square .scene-picture { border-radius:var(--sl-radius) }
    .scenes.mushroom .scene-tile { justify-items:stretch }
    .scenes.mushroom .scene { display:flex; justify-items:initial; align-items:center; text-align:start; width:100%; padding:8px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    .scenes.mushroom .scene-picture { flex:none }
    .scenes.mushroom .scene-tile { inline-size:100% }
    :host(:not([dashboard-card])) .scenes.mushroom .scene-tile > .play-overlay {
      inset-inline-start:calc(8px + var(--scene-tile-size) / 2); top:calc(8px + var(--scene-tile-size) / 2);
    }
    .scene[aria-pressed=true] .scene-picture { outline-color:var(--sl-accent) }
    .scene-tile { position:relative;display:grid;justify-items:center }
    .scenes:not(.mushroom) .scene-tile > .tile-playback,
    .standalone-scene:not(.mushroom,.picture) > .tile-playback {
      inset-inline-end:max(4px,calc(50% - var(--scene-tile-size,56px) / 2 - 8px));
    }
    .play-overlay { position:absolute;top:18px;left:50%;transform:translateX(-50%);border:0;border-radius:50%;background:var(--sl-scrim);color:white;padding:6px;line-height:1 }
    .scenes .scene-tile > .play-overlay {
      left:auto; inset-inline-start:50%; top:calc(10px + var(--scene-tile-size) / 2);
      translate:-50% -50%; transform:none; display:grid; place-items:center;
    }
    :host(:dir(rtl)) .scenes .scene-tile > .play-overlay { translate:50% -50% }
    .standalone-scene > .scene { width:100% }
    .standalone-scene.mushroom > .scene { display:flex; text-align:start; align-items:center; background:var(--sl-tile); border-radius:var(--sl-radius); padding:8px }
    .standalone-scene.mushroom .scene-picture { flex:none }
    .standalone-scene.mushroom.has-play > .scene { padding-inline-end:52px }
    .standalone-scene.mushroom .play-overlay,.standalone-scene.picture .play-overlay { top:14px; left:auto; inset-inline-end:14px; transform:none }
    .standalone-scene.picture .scene-picture { width:100%;height:auto;aspect-ratio:3/2;border-radius:var(--sl-radius) }
    .recent-scenes ul { margin-block:8px; padding:0; list-style:none; flex-wrap:wrap }
    .favourite-badge { position:absolute;top:0;right:0;display:grid;place-items:center;color:var(--sl-accent);background:var(--sl-surface);border-radius:50%;width:22px;height:22px }
    main { display:flex; flex-direction:column } nav.tabs { display:flex; gap:6px; align-items:center }
    .chips { display:flex; gap:6px; flex-wrap:wrap }
    .chip { display:inline-flex; align-items:center; gap:6px; min-height:var(--sl-chip-h); border-radius:var(--sl-chip-r); padding:0 10px; background:var(--sl-tile) }
    .chips.center { justify-content:center }
    .chips.end { justify-content:flex-end }
    .chips.justify { justify-content:space-between }
    .target-avatars .area-button ha-icon { padding:2px; border-radius:50%; background:var(--sl-active) }
    .target-dropdown summary { list-style:none }
    .target-dropdown summary::-webkit-details-marker { display:none }
    .target-dropdown summary:focus-visible { outline:2px solid var(--sl-accent); outline-offset:3px }
    .target-dropdown summary .area-name { flex:1 }
    .target-options { display:flex; flex-wrap:wrap; gap:8px; padding-block:8px }
    nav.tabs.bottom { order:10 }
    nav.tabs.icons_label_active button:not([aria-pressed=true]) span { display:none }
    nav.tabs.icons_labels button,nav.tabs.segmented button { display:flex; align-items:center; justify-content:center; gap:6px }
    nav.tabs.segmented { padding:4px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    nav.tabs.segmented button[aria-pressed=true] { border-radius:var(--sl-radius); background:var(--sl-surface) }
    @container(min-width:900px) { main.side-by-side { display:grid;grid-template-columns:1fr 1fr;gap:16px } }
    :host([dashboard-card]) {
      --sl-icon-size:var(--mush-icon-size,36px);
      --sl-icon-symbol-size:var(--mush-icon-symbol-size,calc(var(--sl-icon-size) * .667));
      --sl-scene-surface:var(--ha-card-background,var(--sl-surface));
      --sl-scene-shadow:0 2px 7px rgba(0,0,0,.12);
    }
    :host([dashboard-card][dark]) {
      --sl-scene-surface:color-mix(in srgb,var(--sl-text) 7%,var(--ha-card-background,var(--sl-surface)));
      --sl-scene-shadow:0 3px 8px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.09);
    }
    :host([ha-theme-tokens]) {
      --mush-icon-symbol-size:initial!important;
      --mush-card-primary-color:initial!important; --mush-card-secondary-color:initial!important;
      --mush-card-primary-font-weight:initial!important; --mush-card-secondary-font-weight:initial!important;
      --mush-card-primary-line-height:initial!important; --mush-card-secondary-line-height:initial!important;
      --mush-card-primary-letter-spacing:initial!important; --mush-card-secondary-letter-spacing:initial!important;
    }
    :host([dashboard-card]) header { padding:8px; }
    :host([dashboard-card]) header.none { background:none; padding:0; }
    :host([dashboard-card]) .header-shape ha-icon { --mdc-icon-size:var(--sl-icon-symbol-size) }
    :host([dashboard-card]) .header-info :is(h2,.header-secondary) {
      display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
    }
    :host([dashboard-card]) .header-info h2 {
      color:var(--mush-card-primary-color,var(--sl-text)); font-size:var(--sl-title-size);
      font-weight:var(--mush-card-primary-font-weight,500); line-height:var(--mush-card-primary-line-height,20px);
      letter-spacing:var(--mush-card-primary-letter-spacing,.1px);
    }
    :host([dashboard-card]) .header-secondary {
      color:var(--mush-card-secondary-color,var(--sl-text-2)); font-size:var(--sl-sub-size);
      font-weight:var(--mush-card-secondary-font-weight,400); line-height:var(--mush-card-secondary-line-height,16px);
      letter-spacing:var(--mush-card-secondary-letter-spacing,.4px);
    }
    :host([dashboard-card]) button { touch-action:manipulation }
    :host([dashboard-card]) .header-actions button {
      display:grid; place-items:center; inline-size:var(--sl-control-h); block-size:var(--sl-control-h); padding:0;
    }
    @container(min-width:320px) {
      :host([dashboard-card]) .header-content:not(.vertical) .header-identity { flex-basis:0 }
    }
    :host([dashboard-card]) nav.tabs { flex-wrap:wrap }
    :host([dashboard-card]) .scenes.mushroom {
      grid-template-columns:repeat(auto-fill,minmax(min(100%,max(var(--sl-scene-min),var(--sl-scene-column))),1fr));
      align-items:start; padding-block:12px;
    }
    :host([dashboard-card]) .scenes.mushroom .scene {
      display:grid; align-content:start; justify-items:center; min-inline-size:0; min-block-size:92px;
      border-radius:25px; padding:9px 5px; background:var(--sl-scene-surface); box-shadow:var(--sl-scene-shadow);
    }
    :host([dashboard-card]) .scenes.mushroom .scene-tile > .play-overlay { top:calc(9px + var(--scene-tile-size) / 2) }
    :host([dashboard-card]) .scenes.mushroom .scene > span:not(.scene-picture) {
      display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2;
      overflow:hidden; overflow-wrap:anywhere; text-align:center; font-size:var(--sl-sub-size); line-height:16px;
    }
    :host([dashboard-card]) .standalone-scene.mushroom .scene-picture { --scene-tile-size:var(--sl-icon-size) }
    :host([dashboard-card]) .standalone-scene.mushroom .scene { min-width:0; overflow-wrap:anywhere; }
    :host([dashboard-card]) .lights.mushroom { padding-block:12px; flex-wrap:wrap }
    :host([dashboard-card]) .lights.mushroom .light { min-width:0; max-width:100%; min-height:48px; overflow-wrap:anywhere }
    :host([dashboard-card]) .controls { flex-wrap:wrap }
    :host([dashboard-card]) .controls label { min-width:min(100%,120px) }
    :host([dashboard-card]) .controls-mushroom :is(.control-range,.control-colour) {
      margin:0; min-width:0; border:0; border-radius:var(--sl-control-r);
    }
  `];
  hass?:Hass;
  config:CardConfig={};
  snapshot?:Snapshot;
  selected = "";
  error = "";
  tab = "scenes";
  menuCollapsed = false;
  effects:{id:string;name:{en:string;nl:string};variants:string[]}[]=[];
  speed=3;
  brightness=70;
  baseColour="#ffaa66";
  images:Record<string,{url:string;expires:number}>={};editScene="";
  private sceneOptions?:{scene:string;targetId:string;link?:SavedScene;playback?:Playback&{brightness_mode?:string};trigger:HTMLElement};
  recommended:CatalogScene[]=[];
  private recommendationTarget="";
  private recommendationVersion=0;
  private gestureHold?:ReturnType<typeof setTimeout>;
  private gestureClicks=new Map<string,ReturnType<typeof setTimeout>>();
  private gestureStart?:{x:number;y:number};
  private suppressedGesture="";
  lightSheet="";private sheetFocus?:HTMLElement;
  private lightModes:Record<string,"brightness"|"temperature">={};
  private holdTimer?:ReturnType<typeof setTimeout>;
  private heldLight="";
  private pointerStart?:{x:number;y:number};
  private signingImages=new Set<string>();
  private catalog?:Map<string,CatalogScene>;
  private usedTarget="";
  private unsubscribe?:()=>void;
  private subscription?:Hass["connection"];
  private subscriptionVersion=0;
  private get sidebarPanel() {return this.hasAttribute("sidebar-panel");}
  private get canSwitchTarget() {
    return this.option("show_target_switcher","auto")!=="never"
      &&(!Object.keys(this.option("target",{})).length || this.option("allow_target_switching",false));
  }
  get target():Target|undefined {
    const configured=this.option("target",{});
    const targets=this.snapshot?.targets;
    const selected=this.canSwitchTarget&&targets?.find(value=>value.id===this.selected);
    if(selected) return selected;
    if(this.sidebarPanel) return undefined;
    if(configured&&typeof configured==="object"&&Object.keys(configured).length) {
      return targets?.find(value=>configuredTargetMatches(value.target,configured));
    }
    return targets?.find(value=>!isAllRooms(value.target))??targets?.[0];
  }
  private option<T>(path:string,fallback:T):OptionValue<T> { return (getPath(this.config,path)??fallback) as OptionValue<T>; }
  private get readOnly(){return this.option("access.read_only",false);}
  private get imageQuality():ImageQuality {return this.option("appearance.image_quality","thumb")==="card"?"card":"thumb";}
  private artwork(scene:CatalogScene) {
    const url=sceneImageUrl(scene,this.imageQuality,this.images);
    return url?`background:url(${JSON.stringify(url)}) center/cover`:sceneArtworkStyle(scene,this.imageQuality);
  }
  private hasSection(section:string){return this.sidebarPanel||sectionEnabled(this.config,section);}
  private get canCreate(){return this.hasSection("create")&&!this.readOnly&&(this.option("create.allow_custom",true)||this.option("create.allow_photo",true));}
  private get showTimer(){
    return !this.readOnly&&this.option("timer.show_button",true)&&["full","room","chips"].includes(this.option("view","full"));
  }
  protected willUpdate(changed:Map<PropertyKey,unknown>) {
    if(this.sidebarPanel&&changed.has("snapshot")&&this.snapshot&&this.selected&&!this.target)
      this.selectPanelTarget();
    if(changed.has("config")) {
      const previous=changed.get("config") as CardConfig|undefined;
      if(!this.canSwitchTarget||JSON.stringify(previous?.target??{})!==JSON.stringify(this.config.target??{}))
        this.selected="";
    }
  }
  protected updated(changed:Map<PropertyKey,unknown>) {
    if(changed.has("snapshot")&&JSON.stringify(this.snapshot?.catalogScenes)!==JSON.stringify((changed.get("snapshot") as Snapshot|undefined)?.catalogScenes)) {
      if(this.catalog) this.catalog=new Map([...this.catalog,...Object.entries(this.snapshot?.catalogScenes??{})]);
      this.recommendationTarget="";
      this.requestUpdate();
    }
    if(this.hass&&(changed.has("snapshot")||changed.has("config")||changed.has("tab")||changed.has("sceneOptions")||(changed.has("hass")&&!changed.get("hass")))){
      const qualities:ImageQuality[]=this.tab==="gallery"||this.tab==="create"||this.sceneOptions?[this.imageQuality,"card"]:[this.imageQuality];
      const uploads=new Set(Object.values(this.snapshot?.catalogScenes??{}).flatMap(scene=>
        qualities.map(quality=>imageVariant(scene.uploads,quality))));
      for(const identifier of uploads){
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
      if(!this.sidebarPanel) {
        const enabled=(id:string)=>this.hasSection(id)&&(id!=="create"||this.canCreate);
        const available=this.option("tabs.items",["scenes","daylight","effects","gallery","create","lights"]);
        this.tab=enabled(tab)?tab:["full","room"].includes(view)?available.find(enabled)??"":"";
      }
      this.toggleAttribute("fill-container",this.option("fill_container",false));
      this.toggleAttribute("no-motion",!this.option("appearance.animate",true));
      this.toggleAttribute("ha-theme-tokens",this.option("appearance.theme_tokens","auto")==="ha");
      const radius=this.option("appearance.corner_radius","theme");
      if(typeof radius==="string"&&/^\d+(?:\.\d+)?px$/.test(radius)) this.style.setProperty("--sl-corner-radius",radius);
      else this.style.removeProperty("--sl-corner-radius");
    }
    if(changed.has("tab")) {
      if(this.tab==="gallery"||this.tab==="create") void import("./gallery");
      if(this.tab==="daylight") void import("./daylight-view");
      if(this.tab==="settings") void import("./settings-view");
      if(this.tab==="effects"&&!this.effects.length) {
        void this.run(async()=>{const response=await fetch("/scene_library/catalog/effects.json");if(!response.ok)throw new Error(`HTTP ${response.status}`);this.effects=await response.json();});
      }
    }
    if (changed.has("hass") && this.hass) {
      this.toggleAttribute("dark", this.hass.themes.darkMode);
      if (this.subscription !== this.hass.connection) {
        const version=++this.subscriptionVersion;
        const current=()=>this.isConnected&&version===this.subscriptionVersion;
        const ws=client(this.hass);
        this.recommendationTarget="";
        this.recommendationVersion++;
        this.unsubscribe?.();
        this.unsubscribe=undefined;
        if(this.subscription) {
          this.snapshot=undefined;
          this.catalog=undefined;
          this.usedTarget="";
        }
        this.subscription = this.hass.connection;
        void ws.subscribe(state => { if(current()) this.snapshot = state; }).then(unsubscribe => {
          if (current()) this.unsubscribe = unsubscribe; else unsubscribe();
        }).catch(async error => {
          if(!current()) return;
          const message=await localizedRequestError(this.hass,error);
          if(current()) { this.subscription=undefined; this.error=message; }
        });
        void this.run(async()=>{
          const scenes=await ws.call<CatalogScene[]>("catalog/search");
          if(current()) {
            this.catalog=new Map([...scenes.map(scene=>[scene.id,scene] as const),...Object.entries(this.snapshot?.catalogScenes??{})]);
            this.requestUpdate();
          }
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
    if(this.hass&&this.target&&!isAllRooms(this.target.target)&&this.usedTarget!==this.target.id&&!this.readOnly) {
      this.usedTarget=this.target.id;
      void this.run(()=>client(this.hass!).call("target/use",{target:this.target!.target}));
    }
  }
  connectedCallback() {
    super.connectedCallback();
    if(this.sidebarPanel&&!this.hasUpdated) {
      this.tab="gallery";
      this.menuCollapsed=typeof matchMedia==="function"&&matchMedia("(max-width: 600px)").matches;
    }
    this.addEventListener("scene-library-sheet",this.onSheet);
    if (this.hass) this.requestUpdate("hass");
  }
  disconnectedCallback() {
    super.disconnectedCallback(); this.removeEventListener("scene-library-sheet",this.onSheet);
    this.subscriptionVersion++; this.unsubscribe?.(); this.unsubscribe=undefined; this.subscription=undefined;
    this.cancelHold(); this.cancelGestureHold();
    for(const timer of this.gestureClicks.values()) clearTimeout(timer);
    this.gestureClicks.clear(); this.recommendationTarget=""; this.recommendationVersion++;
  }
  async run(work:()=>Promise<unknown>) {
    try { await work(); this.error = ""; } catch (error) { this.error = await localizedRequestError(this.hass,error); }
  }
  private async control(work:()=>Promise<unknown>) { if(!this.readOnly) await this.run(work); }
  private copyButton(label:string,service:string,target:Target,data:()=>Record<string,unknown>) {
    if(this.readOnly) return nothing;
    return html`<button type="button" aria-label=${label} title=${label} @click=${()=>{
      if(this.target?.id===target.id) void this.control(()=>writeAction(service,target.target,data()));
    }}><ha-icon icon="mdi:content-copy"></ha-icon></button>`;
  }
  private onSheet=(event:Event)=>{
    if(event.composedPath()[0]!==this) return;
    const detail=(event as CustomEvent<{sheet?:string;scene?:string;entity?:string}>).detail;
    if(detail?.sheet==="scene") void this.run(()=>this.openSceneEditor(detail.scene??""));
    if(detail?.sheet==="create"&&this.canCreate) void this.run(()=>this.openCreate());
    if(detail?.sheet==="gallery")void this.run(()=>this.openGallery());
    if(detail?.sheet==="light"&&this.hasSection("lights")&&detail.entity&&this.target?.lights.includes(detail.entity)){
      const active=this.shadowRoot?.activeElement;
      this.lightAction(detail.entity,active instanceof HTMLElement?active:this,"light-sheet");
    }
    if(detail?.sheet==="timer"&&this.showTimer) {
      const timer=this.renderRoot.querySelector<HTMLDetailsElement>(".timer > details");
      if(timer){timer.open=true;timer.querySelector("summary")?.focus();}
    }
  };
  private async openSceneEditor(id:string) {
    const scene=Object.values(this.snapshot?.savedScenes??{}).find(link=>link.id===id)?.scene??id;
    if(this.readOnly||!this.hasSection("gallery")||!this.catalog?.has(scene)) throw new Error(t(this.hass?.locale.language,"scene_edit_unavailable"));
    if(this.sidebarPanel) this.selectPanelTarget();
    else await this.openGallery();
    this.editScene=scene;
  }
  private selectPanelTarget(room?:Target) {
    if(room?.id===this.selected) return;
    this.cancelGestureHold();
    for(const timer of this.gestureClicks.values()) clearTimeout(timer);
    this.gestureClicks.clear();
    this.lightSheet="";
    this.editScene="";
    this.sceneOptions=undefined;
    this.selected=room?.id??"";
    this.tab=room?"scenes":"gallery";
  }
  private action(action:CardConfig,scene?:string) {
    const {hass,target}=this;
    if(!hass||!target||this.readOnly) return;
    void this.control(()=>performAction(action,{hass,target:target.target,scene,host:this,
      scenes:action.sl_action==="random-scene"?this.randomScenes(action,target):undefined}));
  }
  private randomScenes(action:CardConfig,target:Target) {
    const saved=Object.values(this.snapshot?.savedScenes??{})
      .filter(scene=>configuredTargetMatches(target.target,scene.target));
    switch(action.from??"my_scenes") {
      case "my_scenes": return saved.map(scene=>scene.id);
      case "favourites": {
        const favourites=new Set(this.snapshot?.favourites??[]);
        const local=saved.filter(scene=>favourites.has(scene.id)||favourites.has(scene.scene));
        const covered=new Set(local.map(scene=>scene.scene));
        return [...local.map(scene=>scene.id),
          ...[...favourites].filter(id=>!covered.has(id)&&this.catalog?.has(id))];
      }
      case "category": {
        const category=action.category;
        return typeof category==="string"&&category
          ? [...(this.catalog?.values()??[])].filter(scene=>sceneCategories(scene).includes(category)).map(scene=>scene.id)
          : [];
      }
      default: return [];
    }
  }
  private savedSceneAction(action:string,saved:SavedScene,scene:CatalogScene) {
    this.action({action:"scene-library",sl_action:action,
      ...(action==="activate"&&canPlayScene(scene)?{data:{dynamic:false}}:{})},saved.id);
  }
  private optionsButton(scene:string,name:string,target:Target,link?:SavedScene,playback?:Playback&{brightness_mode?:string}) {
    const label=`${t(this.hass?.locale.language,"scene_options")}: ${name}`;
    return html`<button class="tile-playback" aria-label=${label} title=${label} aria-haspopup="dialog"
      @click=${(event:Event)=>this.openSceneOptions(scene,target,event.currentTarget as HTMLElement,link,playback)}>
      <ha-icon icon="mdi:dots-horizontal"></ha-icon></button>`;
  }
  private openSceneOptions(scene:string,target:Target,trigger:HTMLElement,link?:SavedScene,playback?:Playback&{brightness_mode?:string}) {
    this.sceneOptions={scene,targetId:target.id,trigger,link,playback};
    void this.run(()=>import("./gallery"));
  }
  private daylightActive(target:Target) {
    const daylight=targetDaylight(this.snapshot,target);
    return target.lights.some(id=>daylight.owns(id)&&this.hass?.states[id]?.state==="on");
  }
  private standaloneScene(scene:CatalogScene,language:string,target:Target,link?:SavedScene) {
    const name=link?.name??sceneName(scene,language);
    const style=this.option("tile_style","round");
    const tileStyle=style==="mushroom"||style==="picture"?style:"round";
    const playable=canPlayScene(scene);
    const showPlay=!this.readOnly&&playable&&this.option("show_play",true);
    const speed=this.option("speed",3),brightness=this.option("brightness",100),mode=this.option("brightness_mode","scene");
    const playback={
      speed:speed===3?link?.speed??speed:speed,
      brightness:brightness===100?link?.brightness??brightness:brightness,
      brightness_mode:mode==="scene"?link?.brightness_mode??mode:mode,
    };
    const dynamic=playable&&this.option("dynamic",false);
    const daylight=scene.id===DAYLIGHT_SCENE;
    const activate=(sl_action:"play"|"activate")=>this.action({action:"scene-library",sl_action,
      ...(daylight?{}:{data:{...playback,...(playable&&sl_action==="activate"?{dynamic:false}:{})}})},link?.id??scene.id);
    return html`<div class=${`scene-tile standalone-scene ${tileStyle}${showPlay?" has-play":""}`}>
      <button class="scene" ?disabled=${this.readOnly} @click=${()=>activate(dynamic?"play":"activate")}>
        <span class=${`scene-picture${daylight?" daylight-artwork":""}`} ?data-active=${daylight&&this.daylightActive(target)}
          style=${this.artwork(scene)}>${sceneImageUrl(scene,this.imageQuality,this.images)?nothing:sceneArtworkIcon(sceneIcon(scene))}${daylight?daylightAutoBadge:nothing}</span><span>${name}</span>
      </button>
      ${showPlay?html`<button class="play-overlay" aria-label=${`${t(language,"play")} ${name}`}
        @click=${()=>activate("play")}><ha-icon icon="mdi:play"></ha-icon></button>`:nothing}
      ${this.optionsButton(scene.id,name,target,link,playback)}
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
        case "target": return html`<span class="chip"><ha-icon aria-hidden="true" icon=${targetIcon(target)}></ha-icon>${target.name}</span>`;
        case "daylight": return button(t(language,"daylight"),"mdi:white-balance-sunny",()=>this.action({action:"scene-library",sl_action:"toggle-daylight"}),profile?.enabled);
        case "sleep": return button(t(language,"sleep"),"mdi:weather-night",()=>this.action({action:"scene-library",sl_action:"toggle-sleep"}),profile?.sleep);
        case "effect": return this.hasSection("effects")?button(t(language,"effects"),"mdi:creation",()=>{this.tab="effects";}):nothing;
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
    if(!this.hasSection("gallery"))return;
    await import("./gallery");
    this.editScene="";
    this.tab = "gallery";
  }
  private async openCreate() {
    await import("./gallery");
    if(!this.isConnected||!this.canCreate) return;
    if(this.sidebarPanel) this.selectPanelTarget();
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
    const active=Object.values(this.snapshot?.timers??{}).find(timer=>JSON.stringify(timer.target)===JSON.stringify(target.target));
    const deadline=active?new Date(active.ends_at):undefined;
    const endLabel=(action:string)=>label(action==="off"?"timer_end_off":action==="scene"?"timer_end_scene":action==="colour"?"timer_end_colour":"timer_end_flash");
    return keyed(target.id,html`<div class="timer">${roomSection(active?`${label("timer")} · ${label("timer_active")}`:label("timer"),"mdi:timer-outline",html`
      <form @submit=${(event:SubmitEvent)=>{
        event.preventDefault();
        const form=event.currentTarget as HTMLFormElement;
        if(!this.showTimer||this.target?.id!==target.id) return;
        const input=form.elements.namedItem("duration");
        if(!(input instanceof HTMLInputElement)||!input.reportValidity()||!isTimerDuration(input.valueAsNumber)) return;
        if(scenes) {
          const select=form.elements.namedItem("scene");
          if(!(select instanceof HTMLSelectElement)||!select.reportValidity()||!scenes.has(select.value)) return;
        }
        const values=new FormData(form),scene=values.get("scene");
        const colour=values.get("colour");
        if(endAction==="colour"&&!isHexColour(colour)) { this.error=label("invalid_timer_colour");return; }
        const data={minutes:input.valueAsNumber,end_action:endAction,
          ...(endAction==="scene"&&typeof scene==="string"?{scene}:{}),
          ...(endAction==="colour"?{colour}: {})};
        if(event.submitter?.getAttribute("name")==="copy-custom") {
          void this.control(async()=>{
            await writeAction("scene_library.light_timer",target.target,data);
            const status=form.querySelector("[data-timer-copy-status]");
            if(status) status.textContent=label("timer_yaml_copied");
          });
          return;
        }
        void this.control(async()=>{
          await performAction({action:"scene-library",sl_action:"timer",...data},
            {hass,target:target.target,scene:typeof scene==="string"?scene:undefined,host:this});
        });
      }}>
        <p role="status">${deadline&&active?html`${label("timer_finishes")} <time datetime=${active.ends_at}>${deadline.toLocaleTimeString(language,{hour:"2-digit",minute:"2-digit",second:"2-digit"})}</time> · ${endLabel(active.end_action)}`:label("timer_not_running")}</p>
        <p>${label("timer_end_label")}: ${endLabel(endAction)}</p>
        ${scenes?.size?html`<label>${label("scene")} <select name="scene" required>
          <option value=""></option>${[...scenes].map(([id,name])=>html`<option value=${id}>${name}</option>`)}
        </select></label>`:nothing}
        ${endAction==="colour"?html`<label>${label("colour")}
          <input type="color" name="colour" .value=${this.option("timer.colour",DEFAULT_TIMER_COLOUR)}>
        </label>`:nothing}
        ${scenes&&!scenes.size?html`<span>${label("no_scenes")}</span>`:html`
          <label>${label("timer_custom_duration")}
            <input name="duration" type="number" min=${MIN_TIMER_MINUTES} max=${MAX_TIMER_MINUTES} step="any" required>
          </label>
          ${minutes.length?html`<div class="row" role="group" aria-label=${label("timer_presets")}>${minutes.map(value=>html`
            <button type="button" value=${value} @click=${(event:Event)=>{
              const button=event.currentTarget as HTMLButtonElement;
              const input=button.form?.elements.namedItem("duration");
              if(input instanceof HTMLInputElement) input.value=button.value;
            }}>${value} ${label("minutes")}</button>`)}</div>`:nothing}
          <button type="submit" name="start-custom">${label(active?"replace_timer":"start_timer")}</button>
          <details class="timer-copy"><summary>${label("timer_automation")}</summary>
            <button type="submit" name="copy-custom">${label("timer_copy_yaml")}</button>
            <span data-timer-copy-status role="status"></span>
          </details>`}
      </form>
    `,false)}</div>`);
  }
  private lightAction(id:string,trigger:HTMLElement,action:string) {
    if(action==="toggle") {
      void this.control(()=>client(this.hass!).call("light/control",{target:{entity_id:[id]},action:"toggle"}));
    } else if(action==="light-sheet") {
      void this.control(async()=>{await import("./light-sheet");this.sheetFocus=trigger;this.lightSheet=id;});
    }
  }
  private inlineLightControls(hass:Hass,id:string,canDim:boolean,canTemperature:boolean,canColour:boolean,disabled:boolean) {
    const showBrightness=canDim&&this.option("lights.show_brightness",true);
    const showTemperature=canTemperature&&this.option("lights.show_temperature",true);
    const showColour=canColour&&this.option("lights.show_colour",true);
    if(!showBrightness&&!showTemperature&&!showColour)return nothing;
    const light=hass.states[id];
    const label=(key:Parameters<typeof t>[1])=>t(hass.locale.language,key);
    const temperature=showTemperature&&(!showBrightness||this.lightModes[id]==="temperature");
    const min=temperature?Number(light.attributes.min_color_temp_kelvin??2000):1;
    const max=temperature?Number(light.attributes.max_color_temp_kelvin??6500):100;
    const brightness=Math.round((light.attributes.brightness??255)/255*100);
    const value=temperature?Number(light.attributes.color_temp_kelvin??(min+max)/2):light.state==="on"?Math.max(min,brightness):min;
    const name=light.attributes.friendly_name??id;
    const modes=showBrightness&&showTemperature;
    const controls=html`${modes||showColour?html`<div class="mode-actions" role="group" aria-label=${name}>
      ${modes?html`<button aria-pressed=${!temperature} aria-label=${label("brightness")} ?disabled=${disabled}
        @click=${()=>{this.lightModes={...this.lightModes,[id]:"brightness"};}}><ha-icon icon="mdi:brightness-6"></ha-icon></button>
      <button aria-pressed=${temperature} aria-label=${label("temperature")} ?disabled=${disabled}
        @click=${()=>{this.lightModes={...this.lightModes,[id]:"temperature"};}}><ha-icon icon="mdi:thermometer"></ha-icon></button>`:nothing}
      ${showColour?html`<button aria-label=${label("colour")} aria-haspopup="dialog" ?disabled=${disabled}
        @click=${(event:Event)=>this.lightAction(id,event.currentTarget as HTMLElement,"light-sheet")}><ha-icon icon="mdi:palette"></ha-icon></button>`:nothing}
    </div>`:nothing}
    ${showBrightness||showTemperature?html`<input type="range" min=${min} max=${max} step=${temperature?50:1} ?disabled=${disabled||min>=max}
      aria-label=${`${name}: ${label(temperature?"temperature":"brightness")}`} .value=${String(value)}
      style=${rangeFill(value,min,max)} @input=${updateRangeFill}
      @change=${(event:Event)=>void this.control(()=>client(hass).call("light/control",{
        target:{entity_id:[id]},[temperature?"kelvin":"brightness"]:(event.target as HTMLInputElement).valueAsNumber,
      }))}>`:nothing}`;
    return this.option("lights.collapsible_controls",false)
      ?html`<details><summary>${label("controls")}</summary>${controls}</details>`:controls;
  }
  private controlsTemplate(hass:Hass,target:Target) {
    if(!this.option("controls.show",true)||this.readOnly) return nothing;
    const headerBrightness=this.hasAttribute("dashboard-card")&&this.option("header.show",true)
      &&this.option("show_header",true)&&this.option("header.show_brightness",true)&&this.option("view","full")!=="chips";
    const items=this.option("controls.items",["brightness","color_temp","color","speed"])
      .filter(item=>item!=="brightness"||!headerBrightness);
    if(!items.length)return nothing;
    const style=this.option("controls.slider_style","pill");
    const lights=target.lights.map(id=>hass.states[id]).filter(state=>state&&(!isAllRooms(target.target)||state.state==="on"));
    const disabled=isAllRooms(target.target)&&!lights.length;
    const minimum=Math.max(...lights.map(state=>Number(state.attributes.min_color_temp_kelvin??2000)).filter(value=>Number.isFinite(value)),2000);
    const maximum=Math.min(...lights.map(state=>Number(state.attributes.max_color_temp_kelvin??6500)).filter(value=>Number.isFinite(value)),6500);
    const kelvin=lights.map(state=>Number(state.attributes.color_temp_kelvin)).find(value=>Number.isFinite(value))??3000;
    const controls=html`${items.includes("brightness")?html`<label>${t(hass.locale.language,"brightness")}<input class="control-range" type="range" min="1" max="100" aria-label=${t(hass.locale.language,"brightness")} .value=${String(this.brightness)} ?disabled=${disabled} style=${rangeFill(this.brightness,1,100)} @input=${updateRangeFill}
      @change=${(event:Event)=>{this.brightness=Number((event.target as HTMLInputElement).value);void this.control(()=>client(hass).call("light/control",{target:target.target,brightness:this.brightness}));}}></label>`:nothing}
      ${items.includes("color_temp")?html`<label>Kelvin<input class="control-range control-kelvin" type="range" min=${minimum} max=${maximum} aria-label="Kelvin" .value=${String(kelvin)} ?disabled=${disabled} style=${rangeFill(kelvin,minimum,maximum)} @input=${updateRangeFill}
        @change=${(event:Event)=>{const value=Number((event.target as HTMLInputElement).value);void this.control(()=>client(hass).call("light/control",{target:target.target,kelvin:value}));}}></label>`:nothing}
      ${items.includes("color")?html`<label>${t(hass.locale.language,"colour")}<input class="control-colour" type="color" aria-label=${t(hass.locale.language,"colour")} .value=${this.baseColour} ?disabled=${disabled}
        @change=${(event:Event)=>{const value=(event.target as HTMLInputElement).value;this.baseColour=value;void this.control(()=>client(hass).call("light/control",{target:target.target,colour:value}));}}></label>`:nothing}
      ${items.includes("speed")?html`<label>${t(hass.locale.language,"speed")}<input class="control-range" type="range" min="1" max="5" aria-label=${t(hass.locale.language,"speed")} .value=${String(this.speed)} style=${rangeFill(this.speed,1,5)} @input=${updateRangeFill}
        @change=${(event:Event)=>{this.speed=Number((event.target as HTMLInputElement).value);
          void this.control(()=>client(hass).call("runner/speed",{target:target.target,speed:this.speed}));}}></label>`:nothing}`;
    const name=t(hass.locale.language,"controls");
    const row=html`<section class=${`controls controls-${style}`} aria-label=${name}>${controls}</section>`;
    return this.option("controls.collapsible_controls",true)
      ?roomSection(name,"mdi:tune-variant",row,false,"collapsible-controls")
      :row;
  }
  private roomGroups(hass:Hass,target:Target) {
    const label=(key:Parameters<typeof t>[1])=>t(hass.locale.language,key);
    return html`<div class="light-groups">${target.groups?.map(group=>{
      const on=group.lights.map(id=>hass.states[id]).filter(light=>light?.state==="on");
      const levels=on.map(light=>light.attributes.brightness).filter((level):level is number=>Number.isFinite(level));
      const brightness=levels.length?Math.max(1,Math.round(levels.reduce((sum,level)=>sum+level,0)/levels.length/255*100)):null;
      const scope={...target.target,area_id:group.id};
      const send=(data:Record<string,unknown>)=>this.control(()=>client(hass).call("light/control",{target:scope,...data}));
      return html`<div class="light-group">
        <ha-icon aria-hidden="true" icon=${group.icon??"mdi:lightbulb-group-outline"}></ha-icon>
        <span>${group.name} <span class="muted">${on.length?`${on.length}/${group.lights.length} ${label("lights_on")}`:
          label(group.lights.every(id=>hass.states[id]?.state==="off")?"lights_off":"lights_unavailable")}</span></span>
        <button aria-label=${`${label("turn_off_room")}: ${group.name}`} class=${on.length?"is-on":""}
          ?disabled=${this.readOnly||!on.length} @click=${()=>void send({action:"off"})}><ha-icon icon="mdi:power"></ha-icon></button>
        ${brightness!==null&&!this.readOnly?html`<input type="range" min="1" max="100" .value=${String(brightness)}
          aria-label=${`${label("brightness")}: ${group.name}`} style=${rangeFill(brightness,1,100)} @input=${updateRangeFill}
          @change=${(event:Event)=>void send({brightness:Number((event.target as HTMLInputElement).value)})}>`:nothing}
      </div>`;
    })}</div>`;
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
    const allRooms=isAllRooms(target?.target);
    const label = (key:Parameters<typeof t>[1]) => t(hass.locale.language,key);
    const view=this.option("view","full"),chipsOnly=view==="chips";
    const showScenes=this.hasSection("scenes")&&["scenes","full","room"].includes(view)&&["scenes","room"].includes(this.tab);
    const standalone=(view==="scene"||showScenes)?this.catalog?.get(this.option("scene","")):undefined;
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
    const onCount=headerLights.filter(light=>light.state==="on").length;
    const allOff=headerLights.length>0&&headerLights.length===target?.lights.length&&headerLights.every(light=>light.state==="off");
    const powerLabel=onCount?`${onCount}/${target?.lights.length??0} ${label("lights_on")}`:label(allOff?"lights_off":"lights_unavailable");
    const litBrightness=headerLights.filter(light=>light.state==="on").map(light=>light.attributes.brightness)
      .filter((value):value is number=>typeof value==="number"&&Number.isFinite(value));
    const headerBrightness=litBrightness.length?Math.max(1,Math.round(litBrightness.reduce((sum,value)=>sum+value,0)/litBrightness.length/255*100)):this.brightness;
    const secondaryInfo=headerInfo==="scene_state"?running?`${powerLabel} · ${label("playing")}`:powerLabel
      :headerInfo==="owner"?lightOwners.join(", ")
      :headerInfo==="brightness"&&brightnessValues.length?`${Math.round(brightnessValues.reduce((sum,value)=>sum+value,0)/brightnessValues.length/255*100)}%`
      :headerInfo==="kelvin"&&kelvinValues.length?`${Math.round(kelvinValues.reduce((sum,value)=>sum+value,0)/kelvinValues.length)} K`
      :headerInfo==="lights_on"?powerLabel
      :"";
    const headerBackground=this.option("header.background","gradient");
    const firstColour=headerLights.find(light=>Array.isArray(light.attributes.rgb_color))?.attributes.rgb_color as number[]|undefined;
    const tint=firstColour?.length===3&&firstColour.every(value=>Number.isFinite(value)&&value>=0&&value<=255)
      ?`rgba(${firstColour.join(",")},0.24)`:"var(--sl-tile)";
    const photo=target?.picture?`background-image:linear-gradient(140deg,rgba(0,0,0,.24),rgba(0,0,0,.08)),url(${JSON.stringify(target.picture)});`:"";
    const gradientColors=activeCatalog?.palette??(activeCatalog?.kelvin&&activeCatalog.kelvin>4500?["#dceaff","#b8d5ff"]:["#ffe4b2","#e9ac62"]);
    const headerStyle=headerBackground==="gradient"&&activeCatalog?`--sl-brightness-paint:${gradientColors.length===1?gradientColors[0]:`linear-gradient(90deg,${gradientColors.join(",")})`};`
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
    const columns=this.option("scenes.columns",4),rows=this.option("scenes.rows",this.hasAttribute("dashboard-card")?2:0);
    const sceneStyle=this.option("scenes.tile_style","round");
    const tileSize=({small:40,medium:56,large:72} as const)[this.option("scenes.tile_size","medium") as "small"|"medium"|"large"]??56;
    const sceneGap=this.hasAttribute("dashboard-card")&&sceneStyle==="mushroom"?6:12;
    const sceneLayout=`--sl-scene-min:${tileSize+20}px;--sl-scene-gap:${sceneGap}px;--sl-scene-column:${columns?`calc((100% - ${sceneGap*(columns-1)}px) / ${columns})`:"0px"}`;
    const capacity=columns>0&&rows>0?columns*rows:Infinity;
    const daylightLink=savedScenes.find(saved=>saved.scene===DAYLIGHT_SCENE);
    const showDaylightTile=standalone?.id!==DAYLIGHT_SCENE&&!this.readOnly&&this.option("scenes.show_daylight_tile",true);
    const showAddTile=this.hasSection("gallery")&&!this.readOnly&&this.option("scenes.show_add_tile",true)
      &&Number(showDaylightTile)<capacity;
    const visibleScenes=savedScenes.filter(saved=>saved.scene!==standalone?.id&&(!showDaylightTile||saved.scene!==DAYLIGHT_SCENE)
      &&(this.option("scenes.show_recipes",true)||this.catalog?.get(saved.scene)?.category!=="everyday"))
      .slice(0,Math.max(0,capacity-Number(showDaylightTile)-Number(showAddTile)));
    const iconType=this.option("header.icon_type","photo");
    const iconColour=this.option("header.icon_color","auto");
    const iconColourStyle=iconColour!=="auto"&&/^[a-z][a-z0-9_-]*$/i.test(iconColour)
      ?`--header-icon-rgb:var(--rgb-${iconColour}-color, var(--rgb-primary-color, 3, 169, 244));--header-icon-color:rgb(var(--header-icon-rgb));`:"";
    const iconPhoto=iconType==="photo"&&target?.picture?`background-image:url(${JSON.stringify(target.picture)});`:"";
    const gallery=()=>roomSection(label("gallery"),"mdi:image-multiple",keyed(this.sidebarPanel?target?.id:undefined,html`<scene-library-gallery
      .hass=${hass} .target=${target} .targets=${this.snapshot?.targets??[]} .savedScenes=${this.snapshot?.savedScenes??{}}
      .roomBrowser=${this.sidebarPanel&&Boolean(target)} .sharedGallery=${this.sidebarPanel&&!target}
      .snapshot=${this.snapshot}
      .catalogue=${this.catalog} .images=${this.images} .requestedScene=${this.editScene} .createRequested=${this.tab==="create"}
      .readOnly=${this.readOnly} .favourites=${this.snapshot?.favourites} .config=${this.config}
      @catalogue-request-consumed=${()=>{this.editScene="";if(this.tab==="create")this.tab="gallery";}}></scene-library-gallery>`));
    const switcher=this.option("show_target_switcher","auto");
    const switcherStyle=this.option("target_switcher_style","pills");
    const targets=this.snapshot?.targets??[];
    const showSwitcher=!this.sidebarPanel&&this.canSwitchTarget
      &&(switcher==="always"||(switcher==="auto"&&targets.length>1));
    const areaButtons=()=>targets.map(room=>html`<button class="area-button" title=${room.name}
      aria-pressed=${room.id===target?.id} @click=${(event:Event)=>{
        this.selected=room.id;
        const dropdown=(event.currentTarget as HTMLButtonElement).closest("details");
        if(dropdown) { dropdown.open=false; dropdown.querySelector("summary")?.focus(); }
      }}><ha-icon aria-hidden="true" icon=${targetIcon(room)}></ha-icon><span class="area-name">${room.name}</span></button>`);
    const headerIcon=this.option("header.icon","mdi:lightbulb-group");
    const headerTap=()=>this.action(this.option("header.tap_action",{action:"scene-library",sl_action:"open-panel"}));
    const headerHold=()=>this.action(this.option("header.hold_action",{action:"more-info"}));
    const headerDouble=()=>this.action(this.option("header.double_tap_action",{action:"scene-library",sl_action:"toggle-daylight"}));
    const headerDoubleEnabled=this.option("header.double_tap_action",{action:"scene-library",sl_action:"toggle-daylight"}).action!=="none";
    const density=this.option("density","comfortable");
    const layoutClasses=[this.option("side_by_side",false)?"side-by-side":"",
      density==="compact"||density==="spacious"?density:"",
      this.option("appearance.shape","circle")==="rounded_square"?"rounded-square":""].join(" ");
    const content=html`<main class=${layoutClasses}>
      ${showSwitcher?html`
      ${switcherStyle==="dropdown"?html`<details class="target-switcher target-dropdown">
        <summary class="area-button" aria-label=${`${label("target")}: ${target?.name??""}`}>
          <ha-icon aria-hidden="true" icon=${targetIcon(target)}></ha-icon><span class="area-name">${target?.name??label("target")}</span>
          <ha-icon aria-hidden="true" icon="mdi:chevron-down"></ha-icon>
        </summary><div class="target-options">${areaButtons()}</div>
      </details>`:html`<nav class=${`target-switcher target-${switcherStyle}`} aria-label=${label("target")}>${areaButtons()}</nav>`}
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
        ${iconType!=="none"?html`<span class=${`header-shape ${iconPhoto?"has-photo":""}`} style=${iconColourStyle+iconPhoto}><ha-icon aria-hidden="true" icon=${headerIcon&&headerIcon!=="mdi:lightbulb-group"?headerIcon:targetIcon(target)}></ha-icon></span>`:nothing}
        <div class="header-info">${this.option("header.primary_info","name")!=="none"?html`<h2>${this.option("header.primary_info","name")==="scene"?activeScene??"":this.option("header.name","")||target.name}</h2>`:nothing}
        ${headerInfo!=="none"&&secondaryInfo?html`<span class="header-secondary" data-info=${headerInfo}>${secondaryInfo}</span>`:nothing}
        </div></div><div class="row header-actions">
        ${view!=="scene"&&!this.readOnly&&this.option("header.show_play",true)?html`<button aria-label=${`${label("play")} ${activeScene??""}`} ?disabled=${!running}
          @click=${()=>running&&this.action({action:"scene-library",sl_action:"play"},activeSaved?.id??running.scene)}><ha-icon icon="mdi:play"></ha-icon></button>`:nothing}
        ${!this.readOnly&&this.option("header.show_daylight_button",true)?html`<button aria-label=${label("daylight")} @click=${()=>this.action({action:"scene-library",sl_action:"activate"},DAYLIGHT_SCENE)}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button>`:nothing}
        ${!this.readOnly&&this.option("header.show_power",true)?html`<button class=${onCount?"is-on":""} aria-label=${label(allRooms?"turn_off_room":"power")} aria-pressed=${onCount>0} ?disabled=${allRooms&&!onCount} @click=${()=>void this.control(()=>client(hass).call("light/control",{target:target.target,action:allRooms?"off":"toggle"}))}><ha-icon icon="mdi:power"></ha-icon></button>`:nothing}
        </div></div>${!this.readOnly&&this.option("header.show_brightness",true)?html`<input class="header-brightness" type="range" min="1" max="100" aria-label=${label("brightness")} .value=${String(headerBrightness)} style=${rangeFill(headerBrightness,1,100)} @input=${updateRangeFill}
          @change=${(event:Event)=>{this.brightness=Number((event.target as HTMLInputElement).value);void this.control(()=>client(hass).call("light/control",{target:target.target,brightness:this.brightness}));}}>`:nothing}
        </header>`:nothing}
        ${this.chipsTemplate(hass,target,activeScene)}
        ${this.timerTemplate(hass,target,roomScenes)}
        ${!chipsOnly&&this.option("tabs.show",true)&&["full","room"].includes(view)?html`<nav class=${`tabs ${tabsStyle} ${this.option("tabs.position","top")}`}>
          ${tabItems.filter(id=>this.hasSection(id)).map(id=>tabs.find(tab=>tab.id===id)).filter(tab=>tab&&(tab.id!=="create"||(!this.sidebarPanel&&this.canCreate)))
            .map(tab=>html`<button aria-label=${label(this.sidebarPanel&&tab!.id==="gallery"?"browse_scenes":tab!.id)} aria-pressed=${this.tab===tab!.id}
              @click=${(event:Event)=>{if(this.sidebarPanel&&tab!.id==="daylight") this.openSceneOptions(DAYLIGHT_SCENE,target,event.currentTarget as HTMLElement,daylightLink);
                else this.tab=tab!.id;}}><ha-icon icon=${tab!.icon}></ha-icon>
              ${tabsStyle==="icons"?nothing:html`<span>${label(tab!.id)}</span>`}</button>`)}
          ${this.hasSection("settings")&&!this.readOnly?html`<button aria-label=${label("settings")} aria-pressed=${this.tab==="settings"}
            @click=${()=>{this.tab="settings";}}><ha-icon icon="mdi:cog"></ha-icon>
            ${tabsStyle==="icons"?nothing:html`<span>${label("settings")}</span>`}</button>`:nothing}</nav>`:nothing}
        ${!this.sidebarPanel&&this.canCreate&&!chipsOnly&&["full","room"].includes(view)&&(!this.option("tabs.show",true)||!tabItems.includes("create"))?html`<div class="row"><button aria-label=${label("create")} @click=${()=>void this.run(()=>this.openCreate())}><ha-icon icon="mdi:plus-circle"></ha-icon></button></div>`:nothing}
        ${showScenes?roomSection(label("scenes"),"mdi:palette-swatch-variant",html`<div class=${`scenes ${sceneStyle}`} style=${`--scene-tile-size:${tileSize}px;${sceneLayout}`}>${showDaylightTile?html`<div class="scene-tile"><button class="scene" aria-label=${label("daylight")}
          aria-describedby=${this.daylightActive(target)?"daylight-status":nothing}
          @click=${()=>this.action({action:"scene-library",sl_action:"activate"},daylightLink?.id??DAYLIGHT_SCENE)}>
          <span class="scene-picture daylight-artwork" ?data-active=${this.daylightActive(target)} style="background:linear-gradient(140deg,#d9e8ff,#ffcc85)">${sceneArtworkIcon("mdi:white-balance-sunny")}${daylightAutoBadge}</span>${this.option("scenes.show_names",true)?html`<span>${label("daylight")}</span>`:nothing}</button>
          ${this.daylightActive(target)?html`<span id="daylight-status" hidden>${label("daylight_active")}</span>`:nothing}
          ${this.optionsButton(DAYLIGHT_SCENE,label("daylight"),target,daylightLink)}</div>`:nothing}
          ${visibleScenes.map(saved=>{
          const custom=(saved as SavedScene & {custom?:CatalogScene}).custom;
          const scene=custom??displayedCatalog?.get(saved.scene);
          if(!scene) return nothing;
          const image=sceneImageUrl(scene,this.imageQuality,this.images);
          const playback={...scene.playback,...saved};
          const name=saved.name??sceneName(scene,hass.locale.language);
          const canPlay=canPlayScene(scene)&&this.option("scenes.show_play_overlay",true)&&!this.readOnly;
          // Explicit brightness overrides "keep", but must not turn on excluded lights.
          const brightnessMode=playback.brightness_mode==="only_on"?"only_on":"scene";
          return html`<div class="scene-tile"><button class="scene" data-scene-id=${saved.id} ?disabled=${this.readOnly} aria-label=${saved.name??sceneName(scene,hass.locale.language)}
            aria-pressed=${Object.values(this.snapshot?.runningState??{}).some(running=>(running.scene===scene.id||running.scene===saved.id)&&JSON.stringify(running.target)===JSON.stringify(target.target))}
            @pointerdown=${(event:PointerEvent)=>this.startGesture(`scene:${saved.id}`,event,()=>this.savedSceneAction(this.option("scenes.hold_action","edit"),saved,scene))}
            @pointermove=${(event:PointerEvent)=>this.moveGesture(event)}
            @pointerup=${()=>this.cancelGestureHold()} @pointerleave=${()=>this.cancelGestureHold()}
            @pointercancel=${()=>{this.cancelGestureHold();this.suppressedGesture="";}}
            @contextmenu=${(event:Event)=>event.preventDefault()}
            @click=${(event:MouseEvent)=>this.clickGesture(`scene:${saved.id}`,event,()=>this.savedSceneAction(this.option("scenes.tap_action","activate"),saved,scene),this.option("scenes.double_tap_action","play")!=="none")}
            @dblclick=${()=>this.doubleGesture(`scene:${saved.id}`,()=>this.savedSceneAction(this.option("scenes.double_tap_action","play"),saved,scene))}>
            <span class=${`scene-picture${scene.id===DAYLIGHT_SCENE?" daylight-artwork":""}`} ?data-active=${scene.id===DAYLIGHT_SCENE&&this.daylightActive(target)}
              style=${this.artwork(scene)}>${image?nothing:sceneArtworkIcon(sceneIcon(scene))}${scene.id===DAYLIGHT_SCENE?daylightAutoBadge:nothing}</span>
            ${this.option("scenes.show_names",true)?html`<span>${saved.name??sceneName(scene,hass.locale.language)}</span>`:nothing}
          </button>${canPlay?html`
            <button class="play-overlay" aria-label=${`${label("play")} ${saved.name??sceneName(scene,hass.locale.language)}`}
              @click=${()=>this.action({action:"scene-library",sl_action:"play"},saved.id)}><ha-icon icon="mdi:play"></ha-icon></button>`:nothing}
            ${this.optionsButton(scene.id,name,target,roomScenes.includes(saved)?saved:undefined,
              {speed:playback.speed??3,brightness:playback.brightness??scene.brightness,brightness_mode:brightnessMode})}
            ${this.snapshot?.favourites.includes(scene.id)&&this.option("scenes.show_favourite_badge",true)?html`
              <span class="favourite-badge" role="img" aria-label=${label("favourites")}><ha-icon icon="mdi:heart"></ha-icon></span>`:nothing}</div>`;
        })}${showAddTile?html`<button class="scene" aria-label=${label("add")}
          @click=${()=>void this.run(()=>this.openGallery())}><span class="scene-picture" style="background:var(--sl-tile)">${sceneArtworkIcon("mdi:plus")}</span>${this.option("scenes.show_names",true)?html`<span>${label("add")}</span>`:nothing}</button>`:nothing}</div>
          ${this.recentScenesTemplate(hass,target,true)}`):nothing}
        ${standalone?this.standaloneScene(standalone,hass.locale.language,target,showScenes?roomScenes.find(scene=>scene.scene===standalone.id):undefined):nothing}
        ${this.hasSection("daylight")&&this.tab==="daylight"?roomSection(label("daylight"),"mdi:white-balance-sunny",keyed(target.id,html`<scene-library-daylight-view .hass=${hass} .target=${target} .readOnly=${this.readOnly} .config=${this.config}></scene-library-daylight-view>`)):nothing}
        ${this.hasSection("settings")&&this.tab==="settings"&&!this.readOnly?roomSection(label("settings"),"mdi:cog",html`<scene-library-settings-view .hass=${hass} .target=${target} .scenes=${this.snapshot?.savedScenes}
          .catalogue=${this.catalog}
          .hideAdminSettings=${this.option("access.hide_admin_settings_for_non_admins",true)!==false}></scene-library-settings-view>`):nothing}
        ${this.hasSection("effects")&&this.tab==="effects"?roomSection(label("effects"),"mdi:creation",html`<div class=${this.option("layout","default")==="grid"?"effects-grid":"row effects-strip"}>${this.effects.filter(effect=>!this.option("effects.items",[] as string[]).length||this.option("effects.items",[] as string[]).includes(effect.id)).map(effect=>{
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
          ${!this.readOnly&&this.option("effects.show_speed",true)?html`<label>${label("speed")}<input type="range" min="1" max="5" .value=${String(this.speed)} style=${rangeFill(this.speed,1,5)} @input=${(event:Event)=>{this.speed=Number((event.target as HTMLInputElement).value);}}></label>`:nothing}
          ${!this.readOnly&&this.option("effects.show_brightness",true)?html`<label>${label("brightness")}<input type="range" min="1" max="100" .value=${String(this.brightness)} style=${rangeFill(this.brightness,1,100)} @input=${(event:Event)=>{this.brightness=Number((event.target as HTMLInputElement).value);}}></label>`:nothing}`):nothing}
        ${this.hasSection("lights")&&(this.tab==="lights"||view==="room"||((this.sidebarPanel||allRooms)&&showScenes))&&this.option("lights.show",true)&&this.option("show_lights",true)?roomSection(label("lights"),"mdi:lightbulb-group",allRooms?this.roomGroups(hass,target):html`
        <div class=${`lights ${this.option("lights.style","mushroom")}`}>${target.lights.filter(id=>(!included.length||included.includes(id))&&!excluded.includes(id)).map(id => {
          const light = hass.states[id]; if (!light) return nothing;
          const rgb = light.attributes.rgb_color;
          const colour = this.option("lights.use_light_color",true)&&Array.isArray(rgb)&&rgb.length===3&&rgb.every(value=>Number.isFinite(value)&&value>=0&&value<=255)
            ? `rgb(${rgb.join(",")})` : "var(--sl-accent)";
          const owner=this.snapshot?.lightOwner[id]?.kind;
          const modes=light.attributes.supported_color_modes??[];
          const canColour=modes.some(mode=>["hs","xy","rgb","rgbw","rgbww"].includes(mode));
          const canTemperature=modes.includes("color_temp");
          const canDim=canColour||canTemperature||modes.some(mode=>mode==="brightness"||mode==="white");
          const capability=canColour?"colour":canTemperature?"temperature":canDim?"brightness":"power";
          const capabilityIcon={colour:"mdi:palette",temperature:"mdi:thermometer",brightness:"mdi:lightbulb-outline",power:"mdi:power"}[capability];
          const advanced=this.option("lights.style","mushroom")==="mushroom",on=light.state==="on";
          const disabled=this.readOnly||!["on","off"].includes(light.state);
          const toggle=this.option("lights.tap_action","toggle")==="toggle";
          const bulb=html`<ha-icon icon=${on?"mdi:lightbulb":"mdi:lightbulb-outline"}></ha-icon>`;
          const name=light.attributes.friendly_name??id;
          const status=on||light.state==="off"?choiceName(hass.locale.language,light.state):label("lights_unavailable");
          const button=html`<button class="light" ?disabled=${disabled} style=${advanced?"":`border:2px solid ${colour}`}
            aria-pressed=${toggle?String(on):nothing}
            @pointerdown=${(event:PointerEvent)=>this.startHold(id,event)}
            @pointermove=${(event:PointerEvent)=>{if(this.pointerStart&&Math.hypot(event.clientX-this.pointerStart.x,event.clientY-this.pointerStart.y)>10)this.cancelHold();}}
            @pointerup=${()=>this.cancelHold()} @pointercancel=${()=>{this.cancelHold();this.heldLight="";}}
            @pointerleave=${()=>this.cancelHold()} @contextmenu=${(event:Event)=>event.preventDefault()}
            @click=${(event:Event)=>{if(this.heldLight===id){this.heldLight="";return;}this.lightAction(id,event.currentTarget as HTMLElement,this.option("lights.tap_action","toggle"));}}>
            ${advanced?html`<span class="lamp-icon">${bulb}</span><span class="light-name"><strong>${name}</strong><span class="muted">${status}</span></span>`
              :html`${bulb}<span>${name}</span><span class="muted">${status}</span>
            ${owner&&this.option("lights.show_owner_badge",true)?html`<span class="light-badge owner" role="img" aria-label=${`${label("owner")}: ${choiceName(hass.locale.language,owner)}`}><ha-icon icon=${({daylight:"mdi:white-balance-sunny",scene:"mdi:palette",dynamic:"mdi:play-circle",effect:"mdi:creation",manual:"mdi:hand-back-right"} as Record<string,string>)[owner]??"mdi:information-outline"}></ha-icon></span>`:nothing}
            ${this.option("lights.show_capability_badge",true)?html`<span class="light-badge capability" role="img" aria-label=${label(capability)}><ha-icon icon=${capabilityIcon}></ha-icon></span>`:nothing}`}</button>`;
          return advanced?html`<article class=${`light-control${on?" is-on":""}`} style=${`--lamp-accent:${colour}`}>
            ${button}${!this.readOnly?this.inlineLightControls(hass,id,canDim,canTemperature,canColour,disabled):nothing}
          </article>`:button;
        })}</div>`):nothing}` : this.sidebarPanel?nothing:html`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>
          ${this.hasSection("gallery")&&this.tab!=="gallery"&&this.tab!=="create"&&["full","room","gallery"].includes(view)?html`<button aria-label=${label("gallery")} @click=${()=>void this.run(()=>this.openGallery())}><ha-icon icon="mdi:image-multiple"></ha-icon></button>`:nothing}`}
        ${this.tab==="gallery"&&this.hasSection("gallery")||this.tab==="create"&&this.canCreate?gallery():nothing}
        ${target&&this.sceneOptions?.targetId===target.id?keyed(this.sceneOptions,html`<scene-library-gallery
          .hass=${hass} .target=${target} .catalogue=${this.catalog} .images=${this.images} .snapshot=${this.snapshot}
          .detailsOnly=${true} .roomBrowser=${true} .requestedScene=${this.sceneOptions.scene} .sceneLink=${this.sceneOptions.link}
          .playbackOverride=${this.sceneOptions.playback} .readOnly=${this.readOnly}
          .favourites=${this.snapshot?.favourites??[]} .config=${this.config}
          @scene-options-close=${()=>{const trigger=this.sceneOptions?.trigger;this.sceneOptions=undefined;trigger?.focus();}}></scene-library-gallery>`):nothing}
        ${allRooms?html`<p class="muted">${label("all_lights_on_only")}</p>`:nothing}
        ${target?this.controlsTemplate(hass,target):nothing}
      ${target&&this.lightSheet&&!this.readOnly?html`<scene-library-light-sheet .hass=${hass} .entity=${this.lightSheet} .recent=${this.option("lights.show_recent_colours",true)?this.snapshot?.recentColours??[]:[]} @sheet-close=${()=>{this.lightSheet="";this.sheetFocus?.focus();}}>${this.recentScenesTemplate(hass,target,false)}</scene-library-light-sheet>`:nothing}
    </main>`;
    if(!this.sidebarPanel) return content;
    const all=targets.find(room=>isAllRooms(room.target));
    const section=(name:string,rooms:Target[])=>rooms.length?html`<section aria-label=${name}><h3>${name}</h3>
      ${rooms.map(room=>menuButton(room.name,targetIcon(room),room))}</section>`:nothing;
    const menuButton=(name:string,icon:string,room?:Target)=>html`<button class="area-button" title=${name}
      aria-label=${name} aria-current=${(room?room.id===target?.id:!target)?"page":"false"}
      @click=${()=>this.selectPanelTarget(room)}><ha-icon aria-hidden="true" icon=${icon}></ha-icon><span class="area-name">${name}</span></button>`;
    return html`<div class="panel-layout"><nav class=${`panel-menu ${this.menuCollapsed?"collapsed":""}`} aria-label=${label("scene_navigation")}>
      <button class="area-button" aria-label=${label("toggle_navigation")} title=${label("toggle_navigation")}
        aria-expanded=${!this.menuCollapsed} @click=${()=>{this.menuCollapsed=!this.menuCollapsed;}}>
        <ha-icon aria-hidden="true" icon="mdi:menu"></ha-icon></button>
      <section>${menuButton(label("gallery"),"mdi:image-multiple")}
        ${all?menuButton(all.name,targetIcon(all),all):nothing}</section>
      ${section(label("rooms"),targets.filter(room=>room.target.area_id))}
      ${section(label("other_targets"),targets.filter(room=>room!==all&&!room.target.area_id))}
    </nav>${content}</div>`;
  }
}
defineSceneLibraryElement("scene-library-room-view", RoomView);
