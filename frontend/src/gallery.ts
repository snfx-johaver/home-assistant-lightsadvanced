import { LitElement, html, css, nothing } from "lit";
import type { Hass } from "./types";
import type { Target } from "./ws-client";
import { client } from "./ws-client";
import { sceneName, sceneBackground, type CatalogScene } from "./catalog-types";
import { theme } from "./theme";
import { t } from "./i18n";
import { copyAction } from "./copy-action";

export class Gallery extends LitElement {
  static properties = {
    hass:{attribute:false}, target:{attribute:false}, favourites:{attribute:false},
    scenes:{state:true}, query:{state:true}, category:{state:true}, detail:{state:true},
    error:{state:true}, page:{state:true}, recommended:{state:true},readOnly:{type:Boolean},
  };
  static styles = [theme, css`
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(110px,1fr)); gap:14px; padding:16px 0 }
    .tile { display:grid; gap:6px; justify-items:center; background:none; border:none; position:relative }
    .picture { width:80px; height:80px; border-radius:50%; display:grid; place-items:center; color:#17212b }
    .tile span:last-child { max-width:110px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical }
    .play { position:absolute; right:6px; top:54px; border-radius:50%; background:var(--sl-surface); padding:3px }
    .detail { position:fixed; inset:10% 10%; z-index:20; padding:20px; overflow:auto; background:var(--sl-surface); border:1px solid var(--sl-divider); border-radius:20px; box-shadow:0 0 0 100vmax var(--sl-scrim); backdrop-filter:blur(8px) }
    .hero { width:100%; aspect-ratio:8/5; border-radius:16px; object-fit:cover }
    .dot { width:24px; height:24px; border-radius:50%; display:inline-block; margin:4px }
    a { color:var(--sl-accent) } input { width:100% }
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
  page = 0;
  private loaded = false;
  protected updated(changed:Map<PropertyKey,unknown>) {
    if (this.hass && !this.loaded) {
      this.loaded = true;
      void this.run(async()=>{ this.scenes = await client(this.hass!).call("catalog/search"); });
    }
    if (this.hass && this.target && changed.has("target")) {
      void this.run(async()=>{ this.recommended = await client(this.hass!).call("catalog/recommend",{target_id:this.target!.id}); });
    }
    if (this.hass) this.toggleAttribute("dark",this.hass.themes.darkMode);
  }
  private async run(work:()=>Promise<unknown>) {
    try { await work(); this.error = ""; } catch (error) { this.error = String(error); }
  }
  private activate(scene:CatalogScene, dynamic=false) {
    if (!this.hass || !this.target || this.readOnly) return;
    void this.run(()=>this.hass!.callService("scene_library","activate",{
      target:this.target!.target,scene:scene.id,dynamic,
    }));
  }
  private async close() {
    if (this.hass) await client(this.hass).call("scene/preview_end");
    this.detail = undefined;
  }
  private tiles(scenes:CatalogScene[]) {
    const language = this.hass!.locale.language;
    return html`<div class="grid" @keydown=${(event:KeyboardEvent)=>{
      if (!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(event.key)) return;
      const buttons = Array.from(event.currentTarget instanceof HTMLElement ? event.currentTarget.querySelectorAll<HTMLButtonElement>(".tile") : []);
      const current = buttons.indexOf(event.target as HTMLButtonElement);
      const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : event.key === "ArrowDown" ? 4 : -4;
      buttons[(current + offset + buttons.length) % buttons.length]?.focus(); event.preventDefault();
    }}>${scenes.map(scene=>html`
      <div style="position:relative"><button class="tile" aria-label=${sceneName(scene,language)} @click=${()=>{ this.detail=scene; }}>
        <span class="picture" style=${`background:${sceneBackground(scene)}`}>
          ${scene.image.files.thumb ? nothing : html`<ha-icon icon=${scene.type==="effect"?"mdi:creation":scene.type==="daylight"?"mdi:white-balance-sunny":"mdi:palette"}></ha-icon>`}
        </span><span>${sceneName(scene,language)}</span>
      </button>${scene.palette&&!this.readOnly ? html`<button class="play" aria-label=${`${t(language,"play")} ${sceneName(scene,language)}`} @click=${()=>this.activate(scene,true)}><ha-icon icon="mdi:play"></ha-icon></button>`:nothing}</div>
    `)}</div>`;
  }
  render() {
    if (!this.hass) return nothing;
    const language = this.hass.locale.language, label=(key:Parameters<typeof t>[1])=>t(language,key);
    const filtered = this.scenes.filter(scene=>(!this.category || scene.category===this.category)
      && Object.values(scene.name).some(name=>name.toLowerCase().includes(this.query.toLowerCase())));
    return html`<input type="search" aria-label=${label("search")} placeholder=${label("search")} .value=${this.query}
      @input=${(event:Event)=>{this.query=(event.target as HTMLInputElement).value;this.page=0;}}>
      <nav><button @click=${()=>{this.category="";this.page=0;}}>${label("all")}</button>
        ${[...new Set(this.scenes.map(scene=>scene.category))].map(category=>html`<button aria-pressed=${this.category===category}
          @click=${()=>{this.category=category;this.page=0;}}>${category}</button>`)}</nav>
      ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      ${!this.query&&!this.category?html`<h3>${label("recommended")}</h3>${this.tiles(this.recommended)}`:nothing}
      ${this.tiles(filtered.slice(this.page*48,(this.page+1)*48))}
      <nav>${Array.from({length:Math.ceil(filtered.length/48)},(_,page)=>html`<button aria-label=${String(page+1)}
        aria-pressed=${page===this.page} @click=${()=>{this.page=page;}}>${page+1}</button>`)}</nav>
      ${this.detail?this.renderDetail(this.detail):nothing}`;
  }
  private renderDetail(scene:CatalogScene) {
    const language=this.hass!.locale.language, label=(key:Parameters<typeof t>[1])=>t(language,key);
    return html`<section class="detail" role="dialog" aria-modal="true" aria-label=${sceneName(scene,language)}>
      <button aria-label=${label("cancel")} @click=${()=>void this.run(()=>this.close())}><ha-icon icon="mdi:close"></ha-icon></button>
      ${scene.image.files.card?html`<img class="hero" loading="lazy" src=${`/scene_library/catalog/${scene.image.files.card}`} alt=${sceneName(scene,language)}>`:
        html`<div class="hero" style=${`background:${sceneBackground(scene)}`}></div>`}
      <h2>${sceneName(scene,language)}</h2><div>${scene.palette?.map(colour=>html`<span class="dot" style=${`background:${colour}`}></span>`)}</div>
      ${!this.readOnly?html`<div class="row"><button aria-label=${label("play")} @click=${()=>this.activate(scene)}><ha-icon icon="mdi:power"></ha-icon></button>
      <button aria-label=${label("preview")} @click=${()=>void this.run(()=>client(this.hass!).call("scene/preview",{scene:scene.id,target:this.target?.target}))}><ha-icon icon="mdi:eye"></ha-icon></button>
      <button aria-label=${label("add")} @click=${()=>void this.run(()=>client(this.hass!).call("scene/save",{scene:scene.id,target:this.target?.target}))}><ha-icon icon="mdi:plus"></ha-icon></button>
      <button aria-label=${label("favourites")} aria-pressed=${this.favourites.includes(scene.id)}
        @click=${()=>void this.run(()=>client(this.hass!).call("favourite/toggle",{scene:scene.id}))}><ha-icon icon="mdi:heart"></ha-icon></button>
      <button aria-label=${label("copy")} @click=${()=>void this.run(()=>navigator.clipboard.writeText(copyAction("scene_library.activate",this.target?.target??{},{scene:scene.id})))}>
        <ha-icon icon="mdi:robot"></ha-icon></button></div>`:nothing}
      ${scene.image.credit?html`<p><a href=${scene.image.credit.page} target="_blank" rel="noopener noreferrer">${scene.image.credit.author}</a> · ${scene.image.credit.license}</p>`:nothing}
    </section>`;
  }
}
customElements.define("scene-library-gallery", Gallery);
