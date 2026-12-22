import { html, css, nothing, type TemplateResult } from "lit";
import { defineSceneLibraryElement, SceneLibraryElement } from "./scene-library-element";
import { keyed } from "lit/directives/keyed.js";
import { repeat } from "lit/directives/repeat.js";
import type { Hass } from "./types";
import type { Target,SavedScene } from "./ws-client";
import { client, targetDaylight, targetIcon, type Snapshot } from "./ws-client";
import { DAYLIGHT_SCENE,DEFAULT_SCENE_IDS,canPlayScene,isDefaultScene,sceneCategories,sceneStyles,sceneName,sceneImageUrl,sceneArtworkStyle,sceneIcon,inSeason,type CatalogScene,type ImageQuality } from "./catalog-types";
import { areaButtonStyles, daylightAutoBadge, sceneArtworkIcon, sceneArtworkIconStyles, theme } from "./theme";
import { t,tagName,localizedRequestError } from "./i18n";
import { writeAction } from "./copy-action";
import { galleryRows as configuredGalleryRows,getPath,type CardConfig } from "./card-schema";
import { playbackForm,tilePlaybackStyles,type Playback } from "./tile-playback";

export class Gallery extends SceneLibraryElement {
  static properties = {
    hass:{attribute:false}, target:{attribute:false}, favourites:{attribute:false},
    scenes:{state:true}, catalogue:{attribute:false}, images:{attribute:false}, requestedScene:{type:String},
    createRequested:{type:Boolean}, editing:{state:true}, query:{state:true}, category:{state:true}, detail:{state:true},
    error:{state:true}, recommended:{state:true},readOnly:{type:Boolean},
    targets:{attribute:false},savedScenes:{attribute:false},selected:{state:true},selecting:{state:true},
    roomBrowser:{type:Boolean},sharedGallery:{type:Boolean},
    detailsOnly:{type:Boolean},sceneLink:{attribute:false},playbackOverride:{attribute:false},snapshot:{attribute:false},
    roomSheet:{state:true},selectedRooms:{state:true},mood:{state:true},occasion:{state:true},styleFilter:{state:true},
    busy:{state:true},config:{attribute:false},
    startRow:{state:true},visibleRows:{state:true},columns:{state:true},
  };
  static styles = [theme,tilePlaybackStyles,sceneArtworkIconStyles, css`
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(110px,1fr)); gap:14px; padding:16px 0 }
    .tile { display:grid; gap:6px; justify-items:center; background:none; border:none; position:relative }
    .picture { inline-size:min(100%,80px); aspect-ratio:1; border-radius:50%; display:grid; place-items:center; color:#17212b }
    .picture img { width:100%; height:100%; border-radius:inherit; object-fit:cover }
    .tile > span:last-child { max-width:110px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical }
    .tile-shell { position:relative; inline-size:min(100%,130px); justify-self:center }
    .tile-shell .tile { inline-size:100%; align-content:start }
    .tile-shell > .tile-playback { inset-inline-end:max(4px,calc(50% - 48px)) }
    .play { position:absolute; left:calc(50% + 26px); top:76px; translate:-50% -50%; border-radius:50%; background:var(--sl-scrim); color:white; padding:3px }
    .gallery-scroll { height:min(70vh,640px); min-height:300px; overflow:auto; overscroll-behavior:contain; overflow-anchor:none; scrollbar-gutter:stable }
    .virtual-spacer { pointer-events:none }
    .virtual-grid { display:grid; gap:14px }
    .virtual-grid>div { height:140px }
    .virtual-grid .tile { width:100%; height:100%; align-content:start }
    .detail { inline-size:min(420px,calc(100% - 24px)); max-block-size:calc(100dvh - 24px); padding:0 16px 16px; overflow:auto; color:var(--sl-text); background:var(--sl-surface); border:1px solid var(--sl-divider); border-radius:20px }
    .detail::backdrop { background:var(--sl-scrim) }
    .detail-heading { position:sticky; top:0; z-index:1; display:flex; align-items:center; justify-content:space-between; gap:8px; padding-block:8px; background:var(--sl-surface) }
    .detail-heading h2 { margin:0 }
    .detail .row { flex-wrap:wrap }
    .dialog-close { display:grid; place-items:center; flex:none }
    .hero { inline-size:min(100%,240px); aspect-ratio:8/5; margin:4px auto 12px; border-radius:16px; object-fit:cover; display:grid; place-items:center }
    .dot { width:24px; height:24px; border-radius:50%; display:inline-block; margin:4px }
    a { color:var(--sl-accent) } input { width:100% }
    .gallery-toolbar { margin-block:8px }
    .filter-section { display:contents }
    .filter-heading { display:inline-flex;align-items:center;gap:8px;font-weight:600 }
    .filter-divider { inline-size:1px;block-size:28px;background:var(--sl-divider) }
    .filter-section button { display:inline-flex;align-items:center;min-block-size:40px }
    .gallery-row > summary { display:flex;align-items:center;justify-content:space-between;gap:8px;list-style:none;cursor:pointer;padding-block:12px }
    .gallery-row > summary::-webkit-details-marker { display:none }
    .gallery-row > summary h3 { margin:0 }
    .gallery-row[open] > summary ha-icon { transform:rotate(180deg) }
    .horizontal{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,100px),1fr));gap:14px;padding:12px 0}
    .selected{outline:2px solid var(--sl-accent);border-radius:16px}.added{position:absolute;left:2px;top:0;background:var(--sl-surface);border-radius:10px;padding:2px}
    .sticky{position:sticky;bottom:0;z-index:5;padding:12px;background:var(--sl-surface);border-radius:16px}
    input[type=checkbox]{width:auto}label{display:flex;gap:12px;align-items:center;margin:12px 0}
  `,areaButtonStyles];
  hass?:Hass;
  target?:Target;
  favourites:string[] = [];
  scenes:CatalogScene[] = [];
  catalogue?:Map<string,CatalogScene>;
  images?:Record<string,{url:string}>;
  requestedScene="";
  createRequested=false;
  editing=false;
  recommended:CatalogScene[] = [];
  query = "";
  category = "";
  detail?:CatalogScene;
  error = "";
  readOnly=false;
  config:CardConfig={};
  targets:Target[]=[];savedScenes:Record<string,SavedScene>={};
  roomBrowser=false;
  sharedGallery=false;
  detailsOnly=false;
  sceneLink?:SavedScene;
  playbackOverride?:Playback&{brightness_mode?:string};
  snapshot?:Snapshot;
  selected=new Set<string>();selectedRooms=new Set<string>();selecting=false;roomSheet=false;
  mood="";occasion="";styleFilter="";busy=false;
  startRow=0;visibleRows=7;columns=3;
  private loaded = false;
  private recommendationTarget="";
  private returnFocus?:HTMLElement;
  private previewActive=false;
  private galleryResizeObserver?:ResizeObserver;
  private readonly tileRowHeight=154;
  connectedCallback(){
    super.connectedCallback();
    this.observeGallery();
  }
  disconnectedCallback(){
    super.disconnectedCallback();
    this.galleryResizeObserver?.disconnect();
    this.galleryResizeObserver=undefined;
    if(this.detail&&this.hass)void this.run(()=>this.close());
  }
  protected willUpdate(changed:Map<PropertyKey,unknown>) {
    if(changed.has("catalogue")&&this.catalogue) {
      this.scenes=[...this.catalogue.values()];
      this.recommended=this.recommended.map(scene=>this.catalogue?.get(scene.id)??scene);
      if(this.detail&&!this.editing) this.detail=this.catalogue.get(this.detail.id)??this.detail;
    }
    if(changed.has("config")){
      if(!this.option("gallery.show_search",true)&&this.query){
        this.query="";
        this.startRow=0;
      }
      if(!this.chooseMultipleRooms)this.roomSheet=false;
    }
  }
  protected updated(changed:Map<PropertyKey,unknown>) {
    const scroll=this.shadowRoot?.querySelector<HTMLElement>(".gallery-scroll");
    this.observeGallery();
    if(["query","category","mood","occasion","styleFilter"].some(key=>changed.has(key))){
      if(scroll)scroll.scrollTop=0;
      this.startRow=0;
    }
    this.measureGallery();
    if (this.hass && !this.loaded && !this.catalogue&&!this.detailsOnly) {
      this.loaded = true;
      void this.run(async()=>{ const scenes=await client(this.hass!).call<CatalogScene[]>("catalog/search");if(!this.catalogue)this.scenes=scenes; });
    }
    if(changed.has("requestedScene")||changed.has("catalogue")) {
      const requested=this.catalogue?.get(this.requestedScene);
      if(requested&&!this.editing) {
        this.detail=requested;
        this.dispatchEvent(new CustomEvent("catalogue-request-consumed",{bubbles:true,composed:true}));
      }
    }
    if(changed.has("createRequested")&&this.createRequested) void this.run(async()=>{
      await this.openEditor();
      this.dispatchEvent(new CustomEvent("catalogue-request-consumed",{bubbles:true,composed:true}));
    });
    if (this.hass && this.target && !this.detailsOnly&&this.recommendationTarget!==this.target.id) {
      this.recommendationTarget=this.target.id;
      void this.run(async()=>{ this.recommended = await client(this.hass!).call("catalog/recommend",{target_id:this.target!.id}); });
    }
    if (this.hass) this.toggleAttribute("dark",this.hass.themes.darkMode);
    if((changed.has("detail")&&this.detail)||(changed.has("roomSheet")&&this.roomSheet)||(changed.has("editing")&&this.editing)){
      if(this.detail?.id===DAYLIGHT_SCENE&&this.target) void import("./daylight-view");
      const dialog=this.shadowRoot?.querySelector<HTMLDialogElement>(".detail");
      if(dialog&&!dialog.open) dialog.showModal();
      dialog?.querySelector<HTMLButtonElement>(".dialog-close")?.focus();
    }
  }
  private observeGallery(){
    const scroll=this.shadowRoot?.querySelector<HTMLElement>(".gallery-scroll");
    if(scroll&&!this.galleryResizeObserver&&typeof ResizeObserver!=="undefined"){
      this.galleryResizeObserver=new ResizeObserver(()=>this.measureGallery());
      this.galleryResizeObserver.observe(scroll);
    }
  }
  private measureGallery(){
    const scroll=this.shadowRoot?.querySelector<HTMLElement>(".gallery-scroll");
    if(!scroll||!scroll.closest("details")?.open)return;
    const measuredColumns=Math.max(1,Math.floor(((scroll.clientWidth||420)+14)/124));
    const visibleRows=Math.max(1,Math.ceil((scroll.clientHeight||420)/this.tileRowHeight)+4);
    const startRow=Math.max(0,Math.floor(scroll.scrollTop/this.tileRowHeight)-2);
    if(this.columns!==measuredColumns)this.columns=measuredColumns;
    if(this.visibleRows!==visibleRows)this.visibleRows=visibleRows;
    if(this.startRow!==startRow)this.startRow=startRow;
  }
  private async run(work:()=>Promise<unknown>) {
    try { await work(); this.error = ""; } catch (error) { this.error = await localizedRequestError(this.hass,error); }
  }
  private activate(scene:CatalogScene, dynamic=false) {
    if (!this.hass || !this.target || this.readOnly) return;
    void this.run(()=>this.hass!.callService("scene_library","activate",{
      target:this.target!.target,scene:this.sceneLink?.id??scene.id,dynamic,
    }));
  }
  private async close() {
    try {
      if (this.hass && this.previewActive) {
        await client(this.hass).call("scene/preview_end");
        this.previewActive=false;
      }
    } finally {
      this.detail = undefined;
      this.editing = false;
      await this.updateComplete;
      this.returnFocus?.focus();
      if(this.detailsOnly&&this.isConnected) this.dispatchEvent(new Event("scene-options-close"));
    }
  }
  private get canCreate() {
    return this.canEdit&&this.option("sections.create",true)&&(this.option("create.allow_custom",true)||this.option("create.allow_photo",true));
  }
  private get canEdit() {return !this.readOnly&&!this.roomBrowser;}
  private async openEditor(scene?:CatalogScene) {
    if(!this.canEdit||scene?.id===DAYLIGHT_SCENE||(!scene&&!this.canCreate)) return;
    if(this.previewActive) {
      await client(this.hass!).call("scene/preview_end");
      this.previewActive=false;
    }
    await import("./create-view");
    if(!this.isConnected||!this.canEdit) return;
    this.detail=scene;
    this.editing=true;
  }
  private async preview(scene:CatalogScene) {
    if (!this.hass||this.readOnly||!this.option("gallery.allow_preview",true)) return;
    await client(this.hass!).call("scene/preview",{scene:this.sceneLink?.id??scene.id,target:this.target?.target});
    this.previewActive=true;
  }
  private dismissDialog(event?:Event){
    event?.preventDefault();
    if(this.roomSheet){if(!this.busy)this.roomSheet=false;}
    else void this.run(()=>this.close());
  }
  private async addSelected(){
    if(this.readOnly||!this.option("gallery.allow_add",true)||this.busy||!this.selected.size||!this.selectedRooms.size)return;
    this.busy=true;
    try{
      const rooms=this.chooseMultipleRooms
        ?this.addTargets.filter(room=>this.selectedRooms.has(room.id))
        :this.target&&this.selectedRooms.has(this.target.id)?[this.target]:[];
      if(!rooms.length)throw new Error(t(this.hass!.locale.language,"target_unavailable"));
      for(const room of rooms){
        for(const scene of this.selected)await client(this.hass!).call("scene/save",{target:room.target,scene});
      }
      this.selected=new Set();this.roomSheet=false;this.selecting=false;
    }finally{this.busy=false;}
  }
  private get addTargets(){
    if(this.roomBrowser) return this.target?[this.target]:[];
    return this.target&&!this.targets.some(room=>room.id===this.target?.id)?[this.target,...this.targets]:this.targets;
  }
  private get chooseMultipleRooms(){
    return this.sharedGallery||(!this.roomBrowser&&this.option("gallery.allow_multi_room_add",true));
  }
  private get canAdd(){
    return !this.readOnly&&this.option("gallery.allow_add",true)
      &&(this.sharedGallery?this.addTargets.length>0:Boolean(this.target));
  }
  private option<T>(path:string,fallback:T):T {
    return (getPath(this.config,path)??fallback) as T;
  }
  private async chooseRooms(){
    if(!this.canAdd)return;
    this.selectedRooms=new Set(this.target?[this.target.id]:[]);
    if(this.chooseMultipleRooms)this.roomSheet=true;
    else await this.addSelected();
  }
  private tiles(scenes:CatalogScene[],horizontal=false,virtualized=false,startIndex=0,navigationScenes=scenes) {
    const language = this.hass!.locale.language;
    const target=this.target;
    const quality=this.option<ImageQuality>("appearance.image_quality","thumb");
    return html`<div class=${horizontal?"horizontal":virtualized?"virtual-grid":"grid"}
      style=${virtualized?`grid-template-columns:repeat(${this.columns},minmax(0,1fr))`:nothing}
      @keydown=${(event:KeyboardEvent)=>void this.tileKeys(event,virtualized,navigationScenes)}>${repeat(scenes,scene=>scene.id,(scene,index)=>{
      const image=sceneImageUrl(scene,quality,this.images);
      return html`
      <div class=${this.selected.has(scene.id)?"tile-shell selected":"tile-shell"}><button class="tile" data-scene-index=${startIndex+index}
        aria-label=${sceneName(scene,language)} aria-disabled=${!this.selecting&&(!target||this.readOnly)}
        aria-pressed=${this.selecting?String(this.selected.has(scene.id)):nothing} @click=${()=>{
        if(this.selecting){if(!this.canAdd)return;const selected=new Set(this.selected);if(!selected.delete(scene.id))selected.add(scene.id);this.selected=selected;}
        else this.activate(scene);
      }}>
        <span class=${`picture${scene.id===DAYLIGHT_SCENE?" daylight-artwork":""}`}
          ?data-active=${scene.id===DAYLIGHT_SCENE&&this.daylightActive}
          style=${image?nothing:sceneArtworkStyle(scene)}>
          ${image
            ?html`<img loading="lazy" src=${image} alt="">`
            :sceneArtworkIcon(sceneIcon(scene))}
          ${scene.id===DAYLIGHT_SCENE?daylightAutoBadge:nothing}
        </span><span>${sceneName(scene,language)}</span>
      </button>${Object.values(this.savedScenes).some(saved=>saved.scene===scene.id)?html`<span class="added">✓ ${Object.values(this.savedScenes).filter(saved=>saved.scene===scene.id).length}</span>`:nothing}
      <button class="tile-playback" aria-haspopup="dialog" aria-label=${`${t(language,"scene_options")}: ${sceneName(scene,language)}`}
        @click=${(event:Event)=>{this.returnFocus=event.currentTarget as HTMLElement;this.detail=scene;}}><ha-icon icon="mdi:dots-horizontal"></ha-icon></button>
      ${target&&!this.readOnly&&!this.selecting&&canPlayScene(scene)?html`<button class="play" aria-label=${`${t(language,"play")} ${sceneName(scene,language)}`} @click=${()=>this.activate(scene,true)}><ha-icon icon="mdi:play"></ha-icon></button>`:nothing}</div>
    `;})}</div>`;
  }
  private async tileKeys(event:KeyboardEvent,virtualized:boolean,scenes:CatalogScene[]){
    if(!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(event.key))return;
    const grid=event.currentTarget as HTMLElement;
    const current=(event.target as HTMLElement).closest<HTMLButtonElement>(".tile");
    if(!current)return;
    const index=Number(current.dataset.sceneIndex);
    const columns=virtualized?this.columns:Math.max(1,
      (getComputedStyle(grid).gridTemplateColumns.match(/\S+/g)||[]).length||4);
    const offset=event.key==="ArrowRight"?1:event.key==="ArrowLeft"?-1:
      event.key==="ArrowDown"?columns:-columns;
    const next=(index+offset+scenes.length)%scenes.length;
    event.preventDefault();
    if(virtualized&&!grid.querySelector(`.tile[data-scene-index="${next}"]`)){
      const scroll=this.shadowRoot?.querySelector<HTMLElement>(".gallery-scroll");
      if(scroll)scroll.scrollTop=Math.max(0,Math.floor(next/columns)*this.tileRowHeight-2*this.tileRowHeight);
      this.startRow=Math.max(0,Math.floor(next/columns)-2);
      await this.updateComplete;
      this.shadowRoot?.querySelector<HTMLButtonElement>(`.virtual-grid .tile[data-scene-index="${next}"]`)?.focus();
      return;
    }
    const buttons=Array.from(grid.querySelectorAll<HTMLButtonElement>(".tile"));
    buttons.find(button=>Number(button.dataset.sceneIndex)===next)?.focus();
  }
  render() {
    if (!this.hass) return nothing;
    if(this.detailsOnly) return this.detail?this.renderDetail(this.detail):nothing;
    const language = this.hass.locale.language, label=(key:Parameters<typeof t>[1])=>t(language,key);
    const rows=configuredGalleryRows(getPath(this.config,"gallery.rows"));
    const configuredCategories=this.option<unknown>("gallery.categories",[]);
    const allowedCategories=Array.isArray(configuredCategories)
      ?configuredCategories.filter((category):category is string=>typeof category==="string")
      :[];
    const otherScenes=this.scenes.filter(scene=>!isDefaultScene(scene));
    const categories=[...new Set([...otherScenes,...this.scenes.filter(isDefaultScene)].flatMap(sceneCategories))]
      .filter(category=>!allowedCategories.length||allowedCategories.includes(category));
    const matchesStyle=(scene:CatalogScene)=>this.category&&this.category===this.styleFilter
      ?sceneStyles(scene).includes(this.styleFilter)||sceneCategories(scene).includes(this.category)
      :(!this.category||sceneCategories(scene).includes(this.category))&&(!this.styleFilter||sceneStyles(scene).includes(this.styleFilter));
    const matches=(scene:CatalogScene)=>matchesStyle(scene)
      &&(!this.mood||scene.moods.includes(this.mood))&&(!this.occasion||scene.occasions.includes(this.occasion))
      && Object.values(scene.name).some(name=>name.toLowerCase().includes(this.query.toLowerCase()));
    const found=new Map(this.scenes.filter(scene=>isDefaultScene(scene)&&matches(scene)).map(scene=>[scene.id,scene]));
    const defaults=[...DEFAULT_SCENE_IDS,...[...found.keys()].filter(id=>!DEFAULT_SCENE_IDS.includes(id))]
      .flatMap(id=>{const scene=found.get(id);return scene?[scene]:[];});
    const filtered = otherScenes.filter(matches)
      .sort((a,b)=>Number(Boolean(b.lightSlots||b.base_id))-Number(Boolean(a.lightSlots||a.base_id)));
    const totalRows=Math.ceil(filtered.length/this.columns);
    const startRow=Math.min(this.startRow,Math.max(0,totalRows-1));
    const endRow=Math.min(totalRows,startRow+this.visibleRows);
    const startIndex=startRow*this.columns;
    const visibleScenes=filtered.slice(startIndex,endRow*this.columns);
    const totalHeight=totalRows?totalRows*140+(totalRows-1)*14:0;
    const renderedRows=Math.ceil(visibleScenes.length/this.columns);
    const renderedHeight=renderedRows?renderedRows*140+(renderedRows-1)*14:0;
    const topHeight=startRow*this.tileRowHeight;
    const bottomHeight=Math.max(0,totalHeight-topHeight-renderedHeight);
    const home=!this.query&&!this.category&&!this.mood&&!this.occasion&&!this.styleFilter;
    const seasonal=otherScenes.filter(scene=>inSeason(scene)).slice(0,12);
    const recommended=this.recommended.filter(scene=>!isDefaultScene(scene));
    const moodIcons:Record<string,string>={cozy:"sofa",party:"party-popper",calm:"leaf",energize:"lightning-bolt",
      focus:"target",romantic:"heart",playful:"balloon",dreamy:"weather-night"};
    const moods=rows.includes("moods")?[...new Set(this.scenes.flatMap(scene=>scene.moods))]:[];
    const occasions=rows.includes("occasions")?[...new Set(this.scenes.flatMap(scene=>scene.occasions))]:[];
    const styles=rows.includes("styles")?[...new Set(this.scenes.flatMap(sceneStyles))]:[];
    const categoryOptions=rows.includes("categories")?categories:[];
    const styleOptions=[...new Set([...styles,...categoryOptions])];
    const section=(name:Parameters<typeof t>[1],buttons:TemplateResult[])=>html`<div class="filter-section" role="group" aria-label=${label(name)}>
      <span class="filter-heading" aria-hidden="true"><span class="filter-divider"></span>${label(name)}</span>${buttons}</div>`;
    const collapsible=(row:string,title:string,count:number,content:TemplateResult)=>html`
      <details class="gallery-row" data-gallery-row=${row} open @toggle=${()=>{if(row==="all_scenes")this.measureGallery();}}>
        <summary><h3>${title} (${count})</h3><ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon></summary>
        ${content}
      </details>`;
    const galleryRows=home?rows.map(row=>{
      switch(row){
        case "for_this_room": return this.sharedGallery?nothing:html`<section class="gallery-row" data-gallery-row=${row}><h3>${label("recommended")}</h3>${this.tiles(recommended,true)}</section>`;
        case "in_season": return seasonal.length?collapsible(row,label("seasons"),seasonal.length,this.tiles(seasonal,true)):nothing;
        case "favourites": {
          const scenes=otherScenes.filter(scene=>this.favourites.includes(scene.id));
          return scenes.length?html`<section class="gallery-row" data-gallery-row=${row}><h3>${label("favourites")}</h3>${this.tiles(scenes,true)}</section>`:nothing;
        }
        default: return nothing;
      }
    }):nothing;
    return html`${this.option("gallery.show_search",true)?html`<input type="search" aria-label=${label("search")} placeholder=${label("search")} .value=${this.query}
      @input=${(event:Event)=>{if(!this.option("gallery.show_search",true))return;this.query=(event.target as HTMLInputElement).value;this.startRow=0;}}>`:nothing}
      <nav class="gallery-toolbar"><button @click=${()=>{this.query="";this.category="";this.mood="";this.occasion="";this.styleFilter="";}}>${label("all")}</button>
        ${this.canCreate?html`<button aria-label=${label("create")} @click=${(event:Event)=>{this.returnFocus=event.currentTarget as HTMLElement;void this.run(()=>this.openEditor());}}><ha-icon icon="mdi:plus-circle"></ha-icon></button>`:nothing}
        ${this.canAdd?html`<button aria-label=${label("selected")} aria-pressed=${this.selecting} @click=${()=>{this.selecting=!this.selecting;}}><ha-icon icon="mdi:checkbox-multiple-marked-outline"></ha-icon></button>`:nothing}
        ${moods.length?section("moods",moods.map(value=>html`<button aria-pressed=${this.mood===value}
          aria-label=${tagName(language,value)} title=${tagName(language,value)}
          @click=${()=>{this.mood=this.mood===value?"":value;}}><ha-icon icon=${`mdi:${moodIcons[value]??"emoticon-outline"}`}></ha-icon></button>`)):nothing}
        ${occasions.length?section("occasions",occasions.map(value=>html`<button aria-pressed=${this.occasion===value}
          @click=${()=>{this.occasion=this.occasion===value?"":value;}}>${tagName(language,value)}</button>`)):nothing}
        ${styleOptions.length?section("styles",styleOptions.map(value=>{
          const category=categoryOptions.includes(value);
          const active=this.category===value||this.styleFilter===value;
          return html`<button aria-pressed=${active} @click=${()=>{
            this.category=category&&!active?value:"";
            this.styleFilter=styles.includes(value)&&!active?value:"";
          }}>${value==="custom"?label("custom_scenes"):tagName(language,value)}</button>`;
        })):nothing}
      </nav>
      ${this.error&&!this.detail&&!this.roomSheet?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      ${defaults.length?collapsible("default_scenes",label("default_scenes"),defaults.length,this.tiles(defaults,true)):nothing}
      ${galleryRows}
      ${collapsible("all_scenes",label("all_scenes"),filtered.length,html`<div class="gallery-scroll" role="region" aria-label=${label("all_scenes")} tabindex="0" @scroll=${()=>this.measureGallery()}>
        <div class="virtual-spacer" aria-hidden="true" style=${`height:${topHeight}px`}></div>
        ${this.tiles(visibleScenes,false,true,startIndex,filtered)}
        <div class="virtual-spacer" aria-hidden="true" style=${`height:${bottomHeight}px`}></div>
      </div>`)}
      ${this.canAdd&&this.selected.size&&!this.roomSheet?html`<div class="sticky"><button ?disabled=${this.busy} @click=${()=>void this.run(()=>this.chooseRooms())}>${label("add")} ${this.selected.size} → <ha-icon aria-hidden="true" icon=${targetIcon(this.target)}></ha-icon> ${this.target?.name??label("rooms")}</button></div>`:nothing}
      ${this.editing&&this.canEdit?this.renderEditor():this.detail?this.renderDetail(this.detail):nothing}
      ${this.roomSheet&&this.canAdd&&this.chooseMultipleRooms?html`<dialog class="detail" aria-label=${label("rooms")} @cancel=${this.dismissDialog}>
        <div class="detail-heading"><h2>${label("rooms")}</h2><button class="dialog-close" aria-label=${label("close")} ?disabled=${this.busy} @click=${()=>this.dismissDialog()}><ha-icon icon="mdi:close"></ha-icon></button></div>
        ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
        ${this.addTargets.map(room=>html`<label class="area-button" title=${room.name}><input type="checkbox" ?disabled=${this.busy} .checked=${this.selectedRooms.has(room.id)} @change=${()=>{
          const rooms=new Set(this.selectedRooms);if(!rooms.delete(room.id))rooms.add(room.id);this.selectedRooms=rooms;
        }}><ha-icon aria-hidden="true" icon=${targetIcon(room)}></ha-icon><span class="area-name">${room.name}</span></label>`)}
        <button ?disabled=${this.busy||!this.selectedRooms.size} @click=${()=>void this.run(()=>this.addSelected())}>${label("add")} ${this.selected.size}</button>
      </dialog>`:nothing}`;
  }
  private get daylightActive(){
    const daylight=targetDaylight(this.snapshot,this.target);
    return !!this.target?.lights.some(id=>daylight.owns(id)&&this.hass?.states?.[id]?.state==="on");
  }
  private renderEditor() {
    const language=this.hass!.locale.language,label=(key:Parameters<typeof t>[1])=>t(language,key);
    const scene=this.detail, title=scene?label("edit_scene"):label("create");
    const brightnessSupported=scene?.type!=="daylight"&&scene?.type!=="routine";
    return html`<dialog class="detail" aria-label=${title} @cancel=${this.dismissDialog}>
      <div class="detail-heading"><h2>${title}</h2><button class="dialog-close" aria-label=${label("close")} @click=${()=>this.dismissDialog()}><ha-icon icon="mdi:close"></ha-icon></button></div>
      <scene-library-create-view .hass=${this.hass} .definition=${scene}
        .categoryOptions=${[...new Set(this.scenes.map(entry=>entry.category))].filter(category=>category!=="custom")}
        .moodOptions=${[...new Set(this.scenes.flatMap(entry=>entry.moods))]}
        .occasionOptions=${[...new Set(this.scenes.flatMap(entry=>entry.occasions))]}
        .styleOptions=${[...new Set(this.scenes.map(entry=>entry.style))].filter(style=>style!=="custom")}
        .allowCustom=${this.option("create.allow_custom",true)} .allowPhoto=${this.option("create.allow_photo",true)}
        .allowEffectsPerLight=${this.option("create.allow_effects_per_light",true)}
        .dynamicSupported=${!!scene&&canPlayScene(scene)}
        .brightnessSupported=${brightnessSupported} .brightnessModeSupported=${brightnessSupported&&scene?.type!=="effect"}
        @scene-saved=${()=>this.dismissDialog()}></scene-library-create-view>
    </dialog>`;
  }
  private renderDetail(scene:CatalogScene) {
    const language=this.hass!.locale.language, label=(key:Parameters<typeof t>[1])=>t(language,key);
    const image=sceneImageUrl(scene,"card",this.images);
    const target=this.target;
    const name=this.sceneLink?.name??sceneName(scene,language);
    const id=this.sceneLink?.id??scene.id;
    const daylight=scene.id===DAYLIGHT_SCENE;
    const playback={...scene.playback,...this.sceneLink,...this.playbackOverride};
    const playData=(settings:Playback)=>({scene:id,...settings,
      ...(this.detailsOnly?{brightness_mode:playback.brightness_mode==="only_on"?"only_on":"scene"}:{})});
    return html`<dialog class="detail" aria-label=${name} @cancel=${this.dismissDialog}>
      <div class="detail-heading"><h2>${name}</h2><button class="dialog-close" aria-label=${label("close")} @click=${()=>this.dismissDialog()}><ha-icon icon="mdi:close"></ha-icon></button></div>
      ${image?html`<img class="hero" loading="lazy" src=${image} alt=${sceneName(scene,language)}>`:
        html`<div class=${`hero${daylight?" daylight-artwork":""}`} ?data-active=${daylight&&this.daylightActive} style=${sceneArtworkStyle(scene)}>${sceneArtworkIcon(sceneIcon(scene))}</div>`}
      ${daylight&&this.daylightActive?html`<span role="status">${label("daylight_active")}</span>`:nothing}
      ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      <div>${scene.palette?.map(colour=>html`<span class="dot" style=${`background:${colour}`}></span>`)}</div>
      ${!this.readOnly?html`<div class="row">${target?html`<button aria-label=${label("activate_scene")} @click=${()=>this.activate(scene)}><ha-icon icon="mdi:power"></ha-icon></button>`:nothing}
      ${this.canEdit&&!daylight?html`<button aria-label=${label("edit_scene")} @click=${()=>void this.run(()=>this.openEditor(scene))}><ha-icon icon="mdi:pencil"></ha-icon></button>`:nothing}
      ${this.target&&["white","palette","custom","photo"].includes(scene.type)&&this.option("gallery.allow_preview",true)?html`<button aria-label=${label("preview")} @click=${()=>void this.run(()=>this.preview(scene))}><ha-icon icon="mdi:eye"></ha-icon></button>`:nothing}
      ${this.canAdd&&!this.sceneLink?html`<button aria-label=${label("add")} ?disabled=${this.busy} @click=${()=>void this.run(async()=>{
        if(!this.detailsOnly) await this.close();
        this.selected=new Set([scene.id]);await this.chooseRooms();
        if(this.detailsOnly) await this.close();
      })}><ha-icon icon="mdi:plus"></ha-icon></button>`:nothing}
      <button aria-label=${label("favourites")} aria-pressed=${this.favourites.includes(scene.id)}
        @click=${()=>void this.run(()=>client(this.hass!).call("favourite/toggle",{scene:scene.id}))}><ha-icon icon="mdi:heart"></ha-icon></button>
      ${!this.sharedGallery?html`<button aria-label=${label("copy")} @click=${()=>void this.run(()=>writeAction("scene_library.activate",this.target?.target??{},{scene:id,dynamic:false}))}>
        <ha-icon icon="mdi:robot"></ha-icon></button>`:nothing}
      </div>
      ${target&&canPlayScene(scene)?keyed(JSON.stringify([target.target,id]),playbackForm(language,{
        speed:playback.speed??3,brightness:playback.brightness??scene.brightness,
      },playback=>{
        if(!this.readOnly&&this.target?.id===target.id) void this.run(async()=>{
          await this.hass!.callService("scene_library","play",{target:target.target,...playData(playback)});
          await this.close();
        });
      },playback=>{
        if(!this.readOnly&&this.target?.id===target.id)
          void this.run(()=>writeAction("scene_library.play",target.target,playData(playback)));
      })):nothing}`:nothing}
      ${daylight&&target?html`<scene-library-daylight-view .hass=${this.hass} .target=${target} .config=${this.config}
        .readOnly=${this.readOnly} .sceneControls=${true} .liveProfile=${targetDaylight(this.snapshot,target).profile}></scene-library-daylight-view>`:nothing}
    </dialog>`;
  }
}
defineSceneLibraryElement("scene-library-gallery", Gallery);
