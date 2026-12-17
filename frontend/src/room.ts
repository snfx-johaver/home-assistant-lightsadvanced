import { LitElement, html, css, nothing } from "lit";
import type { Hass } from "./types";
import { client, type Snapshot, type Target } from "./ws-client";
import { t } from "./i18n";
import { theme } from "./theme";

export class RoomView extends LitElement {
  static properties = { hass:{attribute:false}, snapshot:{state:true}, selected:{state:true}, error:{state:true}, tab:{state:true} };
  static styles = [theme, css`
    main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    .lights { display:flex; gap:12px; overflow-x:auto; padding:16px 0 }
    .light { min-width:90px; max-width:140px; min-height:100px; border-radius:20px; display:grid; place-items:center }
  `];
  hass?:Hass;
  snapshot?:Snapshot;
  selected = "";
  error = "";
  tab = "lights";
  private unsubscribe?:()=>void;
  private subscription?:Hass["connection"];
  get target():Target|undefined { return this.snapshot?.targets.find(value=>value.id === this.selected) ?? this.snapshot?.targets[0]; }
  protected updated(changed:Map<PropertyKey,unknown>) {
    if (changed.has("hass") && this.hass) {
      this.toggleAttribute("dark", this.hass.themes.darkMode);
      if (this.subscription !== this.hass.connection) {
        this.unsubscribe?.();
        this.subscription = this.hass.connection;
        void client(this.hass).subscribe(state => { this.snapshot = state; }).then(unsubscribe => {
          if (this.isConnected) this.unsubscribe = unsubscribe; else unsubscribe();
        }).catch(error => { this.error = String(error); this.subscription = undefined; });
      }
    }
  }
  connectedCallback() { super.connectedCallback(); if (this.hass) this.requestUpdate("hass"); }
  disconnectedCallback() { super.disconnectedCallback(); this.unsubscribe?.(); this.subscription = undefined; }
  async run(work:()=>Promise<unknown>) {
    try { await work(); this.error = ""; } catch (error) { this.error = String(error); }
  }
  private async openGallery() {
    await import("./gallery");
    this.tab = "gallery";
  }
  private async openDaylight() {
    await import("./daylight-view");
    this.tab="daylight";
  }
  render() {
    const hass = this.hass, target = this.target;
    if (!hass) return nothing;
    const label = (key:Parameters<typeof t>[1]) => t(hass.locale.language,key);
    return html`<main>
      <nav aria-label=${label("target")}>${this.snapshot?.targets.map(room => html`
        <button aria-pressed=${room.id === target?.id} @click=${()=>{ this.selected = room.id; }}>${room.name}</button>`)}</nav>
      ${this.error ? html`<div class="error" role="alert">${this.error}</div>` : nothing}
      ${target ? html`<header><div class="row"><h2>${target.name}</h2></div></header>
        <div class="row">${Object.entries(this.snapshot?.runningState??{}).map(([id,running])=>html`
          <button aria-label=${`${label("stop")} ${running.scene}`} @click=${()=>void this.run(()=>hass.callService("scene_library","stop",{target:running.target}))}>
            <ha-icon icon="mdi:stop-circle"></ha-icon>${running.scene}</button>`)}</div>
        <nav><button aria-label=${label("lights")} @click=${()=>{this.tab="lights";}}><ha-icon icon="mdi:lightbulb-group"></ha-icon></button>
          <button aria-label=${label("gallery")} @click=${()=>void this.run(()=>this.openGallery())}><ha-icon icon="mdi:image-multiple"></ha-icon></button>
          <button aria-label=${label("daylight")} @click=${()=>void this.run(()=>this.openDaylight())}><ha-icon icon="mdi:white-balance-sunny"></ha-icon></button></nav>
        ${this.tab==="gallery"?html`<scene-library-gallery .hass=${hass} .target=${target} .favourites=${this.snapshot?.favourites}></scene-library-gallery>`:nothing}
        ${this.tab==="daylight"?html`<scene-library-daylight-view .hass=${hass} .target=${target}></scene-library-daylight-view>`:nothing}
        ${this.tab==="lights"?html`
        <h3>${label("lights")}</h3><div class="lights">${target.lights.map(id => {
          const light = hass.states[id]; if (!light) return nothing;
          const rgb = light.attributes.rgb_color;
          const colour = rgb ? `rgb(${rgb.join(",")})` : "var(--sl-accent)";
          return html`<div class="light" style=${`border:2px solid ${colour}`}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${light.attributes.friendly_name ?? id}</span><span class="muted">${light.state}</span></div>`;
        })}</div>`:nothing}` : html`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
    </main>`;
  }
}
customElements.define("scene-library-room-view", RoomView);
