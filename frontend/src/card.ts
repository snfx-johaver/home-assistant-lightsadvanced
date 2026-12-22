import { LitElement, html, css } from "lit";
import { defineSceneLibraryElement } from "./scene-library-element";
import { theme } from "./theme";
import type { Hass } from "./types";
import "./room";
import { CARD_VIEWS,getPath,resolveConfig,validateConfig,type CardConfig } from "./card-schema";

export class SceneLibraryCard extends LitElement {
  static properties = { hass:{attribute:false},config:{state:true} };
  static defaultView="full";
  static styles = [theme,css`
    :host { min-width:0 }
    ha-card {
      display:block;
      border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--sl-divider));
      border-radius:var(--mush-card-primary-border-radius,var(--ha-card-border-radius,14px));
      background:var(--ha-card-background,var(--card-background-color));
      box-shadow:none;
    }
    :host([ha-theme-tokens]) ha-card { border-radius:var(--ha-card-border-radius,14px) }
    :host([fill-container]), :host([fill-container]) ha-card { height:100% }
  `];
  hass?:Hass;
  config:CardConfig={};
  setConfig(config: CardConfig) {
    const value=resolveConfig({view:(this.constructor as typeof SceneLibraryCard).defaultView,...config});
    const errors=validateConfig(value);
    if(errors.length) throw new Error(`Scene Library: ${errors.join(", ")}`);
    this.config=value;
    this.toggleAttribute("fill-container",value.fill_container===true);
    this.toggleAttribute("ha-theme-tokens",getPath(value,"appearance.theme_tokens")==="ha");
  }
  #layoutSizes() {
    const view=String(this.config.view??(this.constructor as typeof SceneLibraryCard).defaultView);
    return view==="room"?[6,4,3]:view==="scene"?[3,2,2]:
      view==="daylight"?[6,5,3]:view==="effects"?[6,3,3]:view==="chips"?[12,1,2]:[12,8,6];
  }
  getCardSize() { return this.#layoutSizes()[1]; }
  getGridOptions() {
    const [columns,,min_columns]=this.#layoutSizes();
    return {columns,rows:"auto" as const,min_columns};
  }
  static async getConfigElement() { await import("./card-editor");return document.createElement("scene-library-card-editor"); }
  static getStubConfig() { return { type:"custom:scene-library-card" }; }
  render() { return html`<ha-card><scene-library-room-view dashboard-card .hass=${this.hass} .config=${this.config}></scene-library-room-view></ha-card>`; }
}
defineSceneLibraryElement("scene-library-card", SceneLibraryCard);
const registry = window as Window & { customCards?: Record<string, unknown>[] };
const cards = registry.customCards ??= [];
if (!cards.some(card => card.type === "scene-library-card")) cards.push({
  type:"scene-library-card",name:"Light Scene Library",preview:true,
  description:"Room lights, scenes, effects and Daylight in one card.",
});
for(const [suffix,view] of Object.entries(CARD_VIEWS)) {
  class VariantCard extends SceneLibraryCard {
    static defaultView=view;
    static getStubConfig() { return {type:`custom:scene-library-${suffix}-card`,view}; }
  }
  defineSceneLibraryElement(`scene-library-${suffix}-card`, VariantCard);
}
