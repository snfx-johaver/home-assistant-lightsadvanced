import { LitElement, html, css, nothing } from "lit";
import { keyed } from "lit/directives/keyed.js";
import type { Hass } from "./types";
import type { Target,SavedScene } from "./ws-client";
import { client } from "./ws-client";
import { sceneName,sceneImageUrl,sceneBackground,inSeason,type CatalogScene,type ImageQuality } from "./catalog-types";
import { theme } from "./theme";
import { t,tagName,requestError } from "./i18n";
import { writeAction } from "./copy-action";
import { getPath,type CardConfig } from "./card-schema";
import { tilePlayback,tilePlaybackStyles } from "./tile-playback";

export class Gallery extends LitElement {
  static properties = {
    hass:{attribute:false}, target:{attribute:false}, favourites:{attribute:false},
    scenes:{state:true}, query:{state:true}, category:{state:true}, detail:{state:true},
    error:{state:true}, recommended:{state:true},readOnly:{type:Boolean},
    targets:{attribute:false},savedScenes:{attribute:false},selected:{state:true},selecting:{state:true},
    roomSheet:{state:true},selectedRooms:{state:true},mood:{state:true},styleFilter:{state:true},
    favouritesOnly:{state:true},busy:{state:true},config:{attribute:false},
    startRow:{state:true},visibleRows:{state:true},columns:{state:true},
  };
  static styles = [theme,tilePlaybackStyles, css`
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(110px,1fr)); gap:14px; padding:16px 0 }
    .tile { display:grid; gap:6px; justify-items:center; background:none; border:none; position:relative }
    .picture { width:80px; height:80px; border-radius:50%; display:grid; place-items:center; color:#17212b }
    .picture img { width:100%; height:100%; border-radius:inherit; object-fit:cover }
    .tile span:last-child { max-width:110px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical }
    .play { position:absolute; right:6px; top:54px; border-radius:50%; background:var(--sl-surface); padding:3px }
    .gallery-scroll { height:min(70vh,640px); min-height:300px; overflow:auto; overscroll-behavior:contain }
    .virtual-spacer { pointer-events:none }
    .virtual-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(110px,1fr)); gap:14px }
    .virtual-grid>div { height:140px }
    .virtual-grid .tile { width:100%; height:100%; align-content:start }
    .detail { position:fixed; inset:10% 10%; z-index:20; padding:20px; overflow:auto; background:var(--sl-surface); border:1px solid var(--sl-divider); border-radius:20px; box-shadow:0 0 0 100vmax var(--sl-scrim); backdrop-filter:blur(8px) }
    .hero { width:100%; aspect-ratio:8/5; border-radius:16px; object-fit:cover }
    .dot { width:24px; height:24px; border-radius:50%; display:inline-block; margin:4px }
    a { color:var(--sl-accent) } input { width:100% }
    .horizontal{display:flex;overflow-x:auto;gap:14px;padding:12px 0}.horizontal>div{flex:0 0 110px}
    .selected{outline:2px solid var(--sl-accent);border-radius:16px}.added{position:absolute;left:2px;top:0;background:var(--sl-surface);border-radius:10px;padding:2px}
    .sticky{position:sticky;bottom:0;z-index:5;padding:12px;background:var(--sl-surface);border-radius:16px}
    input[type=checkbox]{width:auto}label{display:flex;gap:12px;align-items:center;margin:12px 0}
    @media(max-width:499px) { .detail { inset:0; border-radius:0 } }
  `];
  hass?:Hass;
  target?:Target;
  favourites:string[] = [];
  scenes:CatalogScene[] = [];
  recommended:CatalogScene[] = [];
  query = "";
  category = "";
  detail?:CatalogScene;
  error = "";
  readOnly=false;
  config:CardConfig={};
  targets:Target[]=[];savedScenes:Record<string,SavedScene>={};
  selected=new Set<string>();selectedRooms=new Set<string>();selecting=false;roomSheet=false;
  mood="";styleFilter="";favouritesOnly=false;busy=false;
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
    if(changed.has("config")){
      if(!this.option("gallery.show_search",true)&&this.query){
        this.query="";
        this.startRow=0;
      }
      if(!this.option("gallery.allow_multi_room_add",true))this.roomSheet=false;
    }
  }
  protected updated(changed:Map<PropertyKey,unknown>) {
    const scroll=this.shadowRoot?.querySelector<HTMLElement>(".gallery-scroll");
    this.observeGallery();
    if(["scenes","query","category","mood","styleFilter","favouritesOnly","favourites"].some(key=>changed.has(key))){
      if(scroll)scroll.scrollTop=0;
      this.startRow=0;
    }
    this.measureGallery();
    if (this.hass && !this.loaded) {
      this.loaded = true;
      void this.run(async()=>{ this.scenes = await client(this.hass!).call("catalog/search"); });
    }
    if (this.hass && this.target && this.recommendationTarget!==this.target.id) {
      this.recommendationTarget=this.target.id;
      void this.run(async()=>{ this.recommended = await client(this.hass!).call("catalog/recommend",{target_id:this.target!.id}); });
    }
    if (this.hass) this.toggleAttribute("dark",this.hass.themes.darkMode);
    if((changed.has("detail")&&this.detail)||(changed.has("roomSheet")&&this.roomSheet)){
      this.shadowRoot?.querySelector<HTMLButtonElement>(".detail button")?.focus();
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
    const grid=this.shadowRoot?.querySelector<HTMLElement>(".virtual-grid");
    if(!scroll)return;
    const template=grid?getComputedStyle(grid).gridTemplateColumns:"";
    const measuredColumns=template&&template!=="none"
      ?template.split(/\s+/).length
      :Math.max(1,Math.floor(((grid?.clientWidth||scroll.clientWidth||420)+14)/124));
    const visibleRows=Math.max(1,Math.ceil((scroll.clientHeight||420)/this.tileRowHeight)+4);
    const startRow=Math.max(0,Math.floor(scroll.scrollTop/this.tileRowHeight)-2);
    if(this.columns!==measuredColumns)this.columns=measuredColumns;
    if(this.visibleRows!==visibleRows)this.visibleRows=visibleRows;
    if(this.startRow!==startRow)this.startRow=startRow;
  }
  private async run(work:()=>Promise<unknown>) {
    try { await work(); this.error = ""; } catch (error) { this.error = requestError(this.hass?.locale.language,error); }
  }
  private activate(scene:CatalogScene, dynamic=false) {
    if (!this.hass || !this.target || this.readOnly) return;
    void this.run(()=>this.hass!.callService("scene_library","activate",{
      target:this.target!.target,scene:scene.id,dynamic,
    }));
  }
  private async close() {
    if (this.hass && (this.option("gallery.allow_preview",true)||this.previewActive)) {
      await client(this.hass).call("scene/preview_end");
      this.previewActive=false;
    }
    this.detail = undefined;
    await this.updateComplete;
    this.returnFocus?.focus();
  }
  private async preview(scene:CatalogScene) {
    if (!this.hass||this.readOnly||!this.option("gallery.allow_preview",true)) return;
    await client(this.hass!).call("scene/preview",{scene:scene.id,target:this.target?.target});
    this.previewActive=true;
  }
  private dialogKeys(event:KeyboardEvent){
    if(event.key==="Escape"){if(this.roomSheet)this.roomSheet=false;else void this.run(()=>this.close());return;}
    if(event.key!=="Tab")return;
    const root=event.currentTarget as HTMLElement;
    const controls=Array.from(root.querySelectorAll<HTMLElement>("button:not([disabled]),input,a[href]"));
    const index=controls.indexOf(this.shadowRoot!.activeElement as HTMLElement);
    if(event.shiftKey&&index<=0){controls.at(-1)?.focus();event.preventDefault();}
    else if(!event.shiftKey&&index===controls.length-1){controls[0]?.focus();event.preventDefault();}
  }
  private async addSelected(){
    if(this.readOnly||!this.option("gallery.allow_add",true)||this.busy||!this.selected.size||!this.selectedRooms.size)return;
    this.busy=true;
    try{
      const rooms=this.option("gallery.allow_multi_room_add",true)
        ?this.targets.filter(room=>this.selectedRooms.has(room.id))
        :this.target&&this.selectedRooms.has(this.target.id)?[this.target]:[];
      if(!rooms.length)throw new Error(t(this.hass!.locale.language,"target_unavailable"));
      for(const room of rooms){
        for(const scene of this.selected)await client(this.hass!).call("scene/save",{target:room.target,scene});
      }
      this.selected=new Set();this.roomSheet=false;this.selecting=false;
    }finally{this.busy=false;}
  }
  private option<T>(path:string,fallback:T):T {
    return (getPath(this.config,path)??fallback) as T;
  }
  private async chooseRooms(){
    if(!this.target||this.readOnly||!this.option("gallery.allow_add",true))return;
    this.selectedRooms=new Set([this.target.id]);
    if(this.option("gallery.allow_multi_room_add",true))this.roomSheet=true;
    else await this.addSelected();
  }
  private tiles(scenes:CatalogScene[],horizontal=false,virtualized=false,startIndex=0,navigationScenes=scenes) {
    const language = this.hass!.locale.language;
    const target=this.target;
    const quality=this.option<ImageQuality>("appearance.image_quality","thumb");
    return html`<div class=${horizontal?"horizontal":virtualized?"virtual-grid":"grid"}
      @keydown=${(event:KeyboardEvent)=>void this.tileKeys(event,horizontal,virtualized,navigationScenes,startIndex)}>${scenes.map((scene,index)=>{
      const image=sceneImageUrl(scene,quality);
      return html`
      <div class=${this.selected.has(scene.id)?"selected":""} style="position:relative"><button class="tile" data-scene-index=${startIndex+index}
        aria-label=${sceneName(scene,language)} aria-pressed=${this.selecting?String(this.selected.has(scene.id)):nothing} @click=${(event:Event)=>{
        if(this.selecting&&!this.readOnly&&this.option("gallery.allow_add",true)){const selected=new Set(this.selected);if(!selected.delete(scene.id))selected.add(scene.id);this.selected=selected;}else {this.returnFocus=event.currentTarget as HTMLElement;this.detail=scene;}
      }}>
        <span class="picture" style=${image?nothing:`background:${sceneBackground(scene)}`}>
          ${image
            ?html`<img loading="lazy" src=${image} alt="">`
            :html`<ha-icon icon=${scene.type==="effect"?"mdi:creation":scene.type==="daylight"?"mdi:white-balance-sunny":"mdi:palette"}></ha-icon>`}
        </span><span>${sceneName(scene,language)}</span>
      </button>${Object.values(this.savedScenes).some(saved=>saved.scene===scene.id)?html`<span class="added">✓ ${Object.values(this.savedScenes).filter(saved=>saved.scene===scene.id).length}</span>`:nothing}
      ${scene.palette&&!this.readOnly ? html`<button class="play" aria-label=${`${t(language,"play")} ${sceneName(scene,language)}`} @click=${()=>this.activate(scene,true)}><ha-icon icon="mdi:play"></ha-icon></button>`:nothing}
      ${target&&!this.readOnly&&(scene.palette?.length??0)>1?keyed(JSON.stringify([target.target,scene.id]),
        tilePlayback(language,sceneName(scene,language),{speed:3,brightness:scene.brightness},
          playback=>{
            if(this.hass&&!this.readOnly&&this.target?.id===target.id)
              void this.run(()=>this.hass!.callService("scene_library","play",{target:target.target,scene:scene.id,...playback}));
          },
          playback=>{
            if(!this.readOnly&&this.target?.id===target.id)
              void this.run(()=>writeAction("scene_library.play",target.target,{scene:scene.id,...playback}));
          })):nothing}</div>
    `;})}</div>`;
  }
  private async tileKeys(event:KeyboardEvent,horizontal:boolean,virtualized:boolean,scenes:CatalogScene[],startIndex:number){
    if(!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(event.key))return;
    const grid=event.currentTarget as HTMLElement;
    const current=(event.target as HTMLElement).closest<HTMLButtonElement>(".tile");
    if(!current)return;
    if(horizontal&&(event.key==="ArrowUp"||event.key==="ArrowDown"))return;
    const index=Number(current.dataset.sceneIndex);
    const columns=virtualized?this.columns:Math.max(1,
      (getComputedStyle(grid).gridTemplateColumns.match(/\S+/g)||[]).length||4);
    const offset=event.key==="ArrowRight"?1:event.key==="ArrowLeft"?-1:
      event.key==="ArrowDown"?columns:-columns;
    const next=(index+offset+scenes.length)%scenes.length;
    event.preventDefault();
    if(virtualized){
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
    const language = this.hass.locale.language, label=(key:Parameters<typeof t>[1])=>t(language,key);
    const defaultRows=["for_this_room","in_season","fan_favourites","recipes","moods","occasions","styles","categories"];
    const configuredRows=this.option<unknown>("gallery.rows",defaultRows);
    const rows=Array.isArray(configuredRows)?configuredRows.filter((row):row is string=>typeof row==="string"):defaultRows;
    const configuredCategories=this.option<unknown>("gallery.categories",[]);
    const allowedCategories=Array.isArray(configuredCategories)
      ?configuredCategories.filter((category):category is string=>typeof category==="string")
      :[];
    const categories=[...new Set(this.scenes.map(scene=>scene.category))]
      .filter(category=>!allowedCategories.length||allowedCategories.includes(category));
    const filtered = this.scenes.filter(scene=>(!this.category || scene.category===this.category)
      &&(!this.mood||scene.moods.includes(this.mood))&&(!this.styleFilter||scene.style===this.styleFilter)
      &&(!this.favouritesOnly||this.favourites.includes(scene.id))
      && Object.values(scene.name).some(name=>name.toLowerCase().includes(this.query.toLowerCase())));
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
    const home=!this.query&&!this.category&&!this.mood&&!this.styleFilter&&!this.favouritesOnly;
    const seasonal=this.scenes.filter(scene=>inSeason(scene)).slice(0,12);
    const galleryRows=home?rows.map(row=>{
      switch(row){
        case "for_this_room": return html`<section class="gallery-row" data-gallery-row=${row}><h3>${label("recommended")}</h3>${this.tiles(this.recommended,true)}</section>`;
        case "in_season": return seasonal.length?html`<section class="gallery-row" data-gallery-row=${row}><h3>${label("seasons")}</h3>${this.tiles(seasonal,true)}</section>`:nothing;
        case "fan_favourites": {
          const scenes=this.scenes.filter(scene=>scene.fanFavourite);
          return scenes.length?html`<section class="gallery-row" data-gallery-row=${row}><h3>${label("fan_favourites")}</h3>${this.tiles(scenes,true)}</section>`:nothing;
        }
        case "recipes": {
          const scenes=this.scenes.filter(scene=>scene.category==="everyday");
          return scenes.length?html`<section class="gallery-row" data-gallery-row=${row}><h3>${label("recipes")}</h3>${this.tiles(scenes,true)}</section>`:nothing;
        }
        case "moods": return html`<section class="gallery-row" data-gallery-row=${row}><h3>${label("moods")}</h3><nav>${Object.entries({cozy:"sofa",party:"party-popper",calm:"leaf",energize:"lightning-bolt",focus:"target",romantic:"heart",playful:"balloon",dreamy:"weather-night"}).map(([mood,icon])=>html`
          <button aria-label=${tagName(language,mood)} @click=${()=>{this.mood=mood;this.startRow=0;}}><ha-icon icon=${`mdi:${icon}`}></ha-icon></button>`)}</nav></section>`;
        case "occasions": {
          const scenes=this.scenes.filter(scene=>scene.category==="holidays");
          return scenes.length?html`<section class="gallery-row" data-gallery-row=${row}><h3>${label("occasions")}</h3><nav>${scenes.map(scene=>html`<button @click=${()=>{this.query=scene.name[language.startsWith("nl")?"nl":"en"];this.startRow=0;}}>${sceneName(scene,language)}</button>`)}</nav></section>`:nothing;
        }
        case "styles": {
          const styles=[...new Set(this.scenes.map(scene=>scene.style))];
          return styles.length?html`<section class="gallery-row" data-gallery-row=${row}><h3>${label("styles")}</h3><nav>${styles.map(style=>html`<button @click=${()=>{this.styleFilter=style;this.startRow=0;}}>${tagName(language,style)}</button>`)}</nav></section>`:nothing;
        }
        case "categories": return html`<section class="gallery-row" data-gallery-row=${row}><nav>${categories.map(category=>html`<button aria-pressed=${this.category===category}
          @click=${()=>{this.category=category;this.startRow=0;}}>${tagName(language,category)}</button>`)}</nav></section>`;
        default: return nothing;
      }
    }):nothing;
    return html`${this.option("gallery.show_search",true)?html`<input type="search" aria-label=${label("search")} placeholder=${label("search")} .value=${this.query}
      @input=${(event:Event)=>{if(!this.option("gallery.show_search",true))return;this.query=(event.target as HTMLInputElement).value;this.startRow=0;}}>`:nothing}
      <nav><button @click=${()=>{this.category="";this.mood="";this.styleFilter="";this.favouritesOnly=false;this.startRow=0;}}>${label("all")}</button>
        <button aria-label=${label("favourites")} aria-pressed=${this.favouritesOnly} @click=${()=>{this.favouritesOnly=!this.favouritesOnly;this.startRow=0;}}><ha-icon icon="mdi:heart"></ha-icon></button>
        ${!this.readOnly&&this.option("gallery.allow_add",true)?html`<button aria-label=${label("selected")} aria-pressed=${this.selecting} @click=${()=>{this.selecting=!this.selecting;}}><ha-icon icon="mdi:checkbox-multiple-marked-outline"></ha-icon></button>`:nothing}</nav>
      ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      ${galleryRows}
      <div class="gallery-scroll" role="region" aria-label=${label("gallery")} tabindex="0" @scroll=${()=>this.measureGallery()}>
        <div class="virtual-spacer" aria-hidden="true" style=${`height:${topHeight}px`}></div>
        ${this.tiles(visibleScenes,false,true,startIndex,filtered)}
        <div class="virtual-spacer" aria-hidden="true" style=${`height:${bottomHeight}px`}></div>
      </div>
      ${!this.readOnly&&this.option("gallery.allow_add",true)&&this.selected.size&&!this.roomSheet?html`<div class="sticky"><button ?disabled=${this.busy||!this.target} @click=${()=>void this.run(()=>this.chooseRooms())}>${label("add")} ${this.selected.size} → ${this.target?.name??label("rooms")}</button></div>`:nothing}
      ${this.detail?this.renderDetail(this.detail):nothing}
      ${this.roomSheet&&!this.readOnly&&this.option("gallery.allow_add",true)&&this.option("gallery.allow_multi_room_add",true)?html`<section class="detail" role="dialog" aria-modal="true" aria-label=${label("rooms")} @keydown=${this.dialogKeys}>
        <button aria-label=${label("cancel")} @click=${()=>{this.roomSheet=false;}}><ha-icon icon="mdi:close"></ha-icon></button>
        ${this.targets.map(room=>html`<label><input type="checkbox" .checked=${this.selectedRooms.has(room.id)} @change=${()=>{
          const rooms=new Set(this.selectedRooms);if(!rooms.delete(room.id))rooms.add(room.id);this.selectedRooms=rooms;
        }}><ha-icon icon="mdi:lightbulb-group"></ha-icon>${room.name}</label>`)}
        <button ?disabled=${this.busy||!this.selectedRooms.size} @click=${()=>void this.run(()=>this.addSelected())}>${label("add")} ${this.selected.size}</button>
      </section>`:nothing}`;
  }
  private renderDetail(scene:CatalogScene) {
    const language=this.hass!.locale.language, label=(key:Parameters<typeof t>[1])=>t(language,key);
    return html`<section class="detail" role="dialog" aria-modal="true" aria-label=${sceneName(scene,language)} @keydown=${this.dialogKeys}>
      <button aria-label=${label("cancel")} @click=${()=>void this.run(()=>this.close())}><ha-icon icon="mdi:close"></ha-icon></button>
      ${scene.image.files.card?html`<img class="hero" loading="lazy" src=${`/scene_library/catalog/${scene.image.files.card}`} alt=${sceneName(scene,language)}>`:
        html`<div class="hero" style=${`background:${sceneBackground(scene)}`}></div>`}
      <h2>${sceneName(scene,language)}</h2><div>${scene.palette?.map(colour=>html`<span class="dot" style=${`background:${colour}`}></span>`)}</div>
      ${!this.readOnly?html`<div class="row"><button aria-label=${label("play")} @click=${()=>this.activate(scene)}><ha-icon icon="mdi:power"></ha-icon></button>
      ${this.option("gallery.allow_preview",true)?html`<button aria-label=${label("preview")} @click=${()=>void this.run(()=>this.preview(scene))}><ha-icon icon="mdi:eye"></ha-icon></button>`:nothing}
      ${this.option("gallery.allow_add",true)?html`<button aria-label=${label("add")} ?disabled=${!this.target} @click=${()=>void this.run(async()=>{await this.close();this.selected=new Set([scene.id]);await this.chooseRooms();})}><ha-icon icon="mdi:plus"></ha-icon></button>`:nothing}
      <button aria-label=${label("favourites")} aria-pressed=${this.favourites.includes(scene.id)}
        @click=${()=>void this.run(()=>client(this.hass!).call("favourite/toggle",{scene:scene.id}))}><ha-icon icon="mdi:heart"></ha-icon></button>
      <button aria-label=${label("copy")} @click=${()=>void this.run(()=>writeAction("scene_library.activate",this.target?.target??{},{scene:scene.id}))}>
        <ha-icon icon="mdi:robot"></ha-icon></button>
      ${this.target&&scene.palette?.length?html`<button aria-label=${label("copy_play")} @click=${()=>{
        if(this.target&&!this.readOnly) void this.run(()=>writeAction("scene_library.activate",this.target!.target,{scene:scene.id,dynamic:true}));
      }}><ha-icon icon="mdi:content-copy"></ha-icon></button>`:nothing}</div>`:nothing}
      ${scene.image.credit?html`<p><a href=${scene.image.credit.page} target="_blank" rel="noopener noreferrer">${scene.image.credit.author}</a> · ${scene.image.credit.license}</p>`:nothing}
    </section>`;
  }
}
customElements.define("scene-library-gallery", Gallery);
