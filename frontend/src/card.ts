import { LitElement, html, css } from "lit";
import { theme } from "./theme";
import type { Hass } from "./types";
import "./room";
import { resolveConfig,validateConfig,type CardConfig } from "./card-schema";

export class SceneLibraryCard extends LitElement {
  static properties = { hass:{attribute:false},config:{state:true} };
  static defaultView="full";
  static styles = [theme,css`:host([fill-container]), :host([fill-container]) ha-card { height:100% }`];
  hass?:Hass;
  config:CardConfig={};
  setConfig(config: CardConfig) {
    const value=resolveConfig({view:(this.constructor as typeof SceneLibraryCard).defaultView,...config});
    const errors=validateConfig(value);
    if(errors.length) throw new Error(`Scene Library: ${errors.join(", ")}`);
    this.config=value;
    this.toggleAttribute("fill-container",value.fill_container===true);
  }
  getCardSize() { return this.getGridOptions().rows; }
  getGridOptions() {
    const view=String(this.config.view??(this.constructor as typeof SceneLibraryCard).defaultView);
    const [columns,rows,min_columns,min_rows]=view==="room"?[6,4,3,2]:view==="scene"?[3,2,2,1]:
      view==="daylight"?[6,5,3,3]:view==="effects"?[6,3,3,2]:view==="chips"?[12,1,2,1]:[12,8,6,4];
    return {columns,rows,min_columns,min_rows};
  }
  static async getConfigElement() { await import("./card-editor");return document.createElement("scene-library-card-editor"); }
  static getStubConfig() { return { type:"custom:scene-library-card" }; }
  render() { return html`<ha-card><scene-library-room-view .hass=${this.hass} .config=${this.config}></scene-library-room-view></ha-card>`; }
}
customElements.define("scene-library-card", SceneLibraryCard);
const registry = window as Window & { customCards?: Record<string, unknown>[] };
(registry.customCards ??= []).push({ type:"scene-library-card", name:"Scene Library", preview:true, description:"Local scene gallery" });
for(const [suffix,view] of [["room","room"],["scene","scene"],["daylight","daylight"],["effect","effects"],["chips","chips"],["gallery","gallery"]]) {
  class VariantCard extends SceneLibraryCard {
    static defaultView=view;
    static getStubConfig() { return {type:`custom:scene-library-${suffix}-card`,view}; }
  }
  customElements.define(`scene-library-${suffix}-card`,VariantCard);
  registry.customCards.push({type:`scene-library-${suffix}-card`,name:`Scene Library ${suffix}`,preview:true,description:`${suffix} controls`});
}
