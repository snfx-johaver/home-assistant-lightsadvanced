import { LitElement, html, css, nothing } from "lit";
import type { Hass } from "./types";
import { client, type Snapshot, type Target } from "./ws-client";
import { t } from "./i18n";
import { theme } from "./theme";

export class RoomView extends LitElement {
  static properties = { hass:{attribute:false}, snapshot:{state:true}, selected:{state:true}, error:{state:true} };
  static styles = [theme, css`
    main { padding:var(--sl-spacing) } header { padding:20px; border-radius:var(--sl-radius); background:var(--sl-tile) }
    .lights { display:flex; gap:12px; overflow-x:auto; padding:16px 0 }
    .light { min-width:90px; max-width:140px; min-height:100px; border-radius:20px; display:grid; place-items:center }
  `];
  hass?:Hass;
  snapshot?:Snapshot;
  selected = "";
  error = "";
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
  render() {
    const hass = this.hass, target = this.target;
    if (!hass) return nothing;
    const label = (key:Parameters<typeof t>[1]) => t(hass.locale.language,key);
    return html`<main>
      <nav aria-label=${label("target")}>${this.snapshot?.targets.map(room => html`
        <button aria-pressed=${room.id === target?.id} @click=${()=>{ this.selected = room.id; }}>${room.name}</button>`)}</nav>
      ${this.error ? html`<div class="error" role="alert">${this.error}</div>` : nothing}
      ${target ? html`<header><div class="row"><h2>${target.name}</h2></div></header>
        <h3>${label("lights")}</h3><div class="lights">${target.lights.map(id => {
          const light = hass.states[id]; if (!light) return nothing;
          const rgb = light.attributes.rgb_color;
          const colour = rgb ? `rgb(${rgb.join(",")})` : "var(--sl-accent)";
          return html`<div class="light" style=${`border:2px solid ${colour}`}><ha-icon icon="mdi:lightbulb-outline"></ha-icon>
            <span>${light.attributes.friendly_name ?? id}</span><span class="muted">${light.state}</span></div>`;
        })}</div>` : html`<ha-icon icon="mdi:lightbulb-group-outline"></ha-icon>`}
    </main>`;
  }
}
customElements.define("scene-library-room-view", RoomView);
