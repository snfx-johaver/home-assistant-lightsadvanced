import {html,css,nothing} from "lit";
import {defineSceneLibraryElement,SceneLibraryElement} from "./scene-library-element";
import type {Hass} from "./types";
import {client} from "./ws-client";
import {rangeFill,theme,updateRangeFill} from "./theme";
import {t,localizedRequestError} from "./i18n";
import {choiceName} from "./editor-i18n";
import {writeAction} from "./copy-action";

function wheelHex(hue:number,saturation:number){
  const c=saturation,x=c*(1-Math.abs((hue/60)%2-1)),m=1-c;
  const sector=Math.floor(hue/60)%6;
  const channels=[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][sector];
  return "#"+channels.map(value=>Math.round((value+m)*255).toString(16).padStart(2,"0")).join("");
}
interface Effect {id:string;name:{en:string;nl:string};variants:string[]}
export class LightSheet extends SceneLibraryElement{
  static properties={hass:{attribute:false},entity:{type:String},recent:{attribute:false},hue:{state:true},saturation:{state:true},effects:{state:true},showEffects:{state:true},error:{state:true}};
  static styles=[theme,css`
    section{position:fixed;inset:auto 0 0;max-height:85dvh;overflow:auto;z-index:30;background:var(--sl-surface);padding:24px;border-radius:24px 24px 0 0;box-shadow:0 0 0 100vmax var(--sl-scrim)}
    .wheel{width:220px;height:220px;border-radius:50%;margin:16px auto;position:relative;touch-action:none;background:radial-gradient(circle,#fff 0%,transparent 70%),conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}
    .marker{position:absolute;width:18px;height:18px;border:3px solid white;box-shadow:0 0 2px black;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none}
    .recent button{width:32px;height:32px;border-radius:50%}input[type=range]{width:100%}.effect{margin:4px}label{display:block;margin:10px 0}
    @media(min-width:700px){section{inset:10% auto auto 50%;transform:translateX(-50%);width:420px;border-radius:24px}}
  `];
  hass?:Hass;entity="";recent:string[]=[];hue=30;saturation=.65;effects:Effect[]=[];showEffects=false;error="";
  private dragging=false;
  protected updated(){if(this.hass)this.toggleAttribute("dark",this.hass.themes.darkMode);}
  protected firstUpdated(){this.shadowRoot?.querySelector<HTMLButtonElement>("button")?.focus();}
  private async run(work:()=>Promise<unknown>){try{await work();this.error="";}catch(error){this.error=await localizedRequestError(this.hass,error);}}
  private send(data:Record<string,unknown>){return client(this.hass!).call("light/control",{target:{entity_id:[this.entity]},...data});}
  private wheel(event:PointerEvent){
    const bounds=(event.currentTarget as HTMLElement).getBoundingClientRect();
    const x=(event.clientX-bounds.left)/bounds.width-.5,y=(event.clientY-bounds.top)/bounds.height-.5;
    this.hue=(Math.atan2(x,-y)*180/Math.PI+360)%360;this.saturation=Math.min(1,Math.hypot(x,y)*2);
  }
  private close(){this.dispatchEvent(new CustomEvent("sheet-close",{bubbles:true,composed:true}));}
  render(){
    const state=this.hass?.states[this.entity];if(!this.hass||!state)return nothing;
    const label=(key:Parameters<typeof t>[1])=>t(this.hass!.locale.language,key);
    const modes=state.attributes.supported_color_modes??[];
    const colour=modes.some(mode=>["rgb","rgbw","rgbww","hs","xy"].includes(mode));
    const white=modes.includes("color_temp"),dimmable=colour||white||modes.some(mode=>["white","brightness"].includes(mode));
    const brightness=Math.round((state.attributes.brightness??255)/255*100);
    const minKelvin=Number(state.attributes.min_color_temp_kelvin??2000),maxKelvin=Number(state.attributes.max_color_temp_kelvin??6500);
    const kelvin=Number(state.attributes.color_temp_kelvin??3000);
    const angle=this.hue*Math.PI/180,radius=this.saturation*50;
    return html`<section role="dialog" aria-modal="true" aria-label=${state.attributes.friendly_name??this.entity} @keydown=${(event:KeyboardEvent)=>{
      if(event.key==="Escape")this.close();
      if(event.key==="Tab"){const controls=Array.from(this.shadowRoot!.querySelectorAll<HTMLElement>("button,input,[role=slider]"));const index=controls.indexOf(this.shadowRoot!.activeElement as HTMLElement);
        if(event.shiftKey&&index===0){controls.at(-1)?.focus();event.preventDefault();}else if(!event.shiftKey&&index===controls.length-1){controls[0]?.focus();event.preventDefault();}}
    }}>
      <button aria-label=${label("cancel")} @click=${()=>this.close()}><ha-icon icon="mdi:close"></ha-icon></button>
      <h2>${state.attributes.friendly_name??this.entity}</h2>
      ${this.error?html`<div class="error" role="alert">${this.error}</div>`:nothing}
      <button aria-label=${label("power")} @click=${()=>void this.run(()=>this.send({action:"toggle"}))}><ha-icon icon="mdi:power"></ha-icon></button>
      ${dimmable?html`<input type="range" min="0" max="100" aria-label=${label("brightness")} .value=${String(brightness)} style=${rangeFill(brightness,0,100)} @input=${updateRangeFill}
        @change=${(event:Event)=>void this.run(()=>this.send({brightness:Number((event.target as HTMLInputElement).value)}))}>`:nothing}
      ${colour?html`<div class="wheel" role="slider" tabindex="0" aria-label=${label("colour")} aria-valuemin="0" aria-valuemax="359" aria-valuenow=${Math.round(this.hue)}
        @pointerdown=${(event:PointerEvent)=>{this.dragging=true;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);this.wheel(event);}}
        @pointermove=${(event:PointerEvent)=>{if(this.dragging)this.wheel(event);}}
        @pointerup=${()=>{if(this.dragging){this.dragging=false;void this.run(()=>this.send({colour:wheelHex(this.hue,this.saturation)}));}}}
        @pointercancel=${()=>{this.dragging=false;}}
        @keydown=${(event:KeyboardEvent)=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(event.key))return;event.preventDefault();this.hue=(this.hue+(event.key==="ArrowLeft"?-5:event.key==="ArrowRight"?5:0)+360)%360;
          this.saturation=Math.max(0,Math.min(1,this.saturation+(event.key==="ArrowUp"?.05:event.key==="ArrowDown"?-.05:0)));void this.run(()=>this.send({colour:wheelHex(this.hue,this.saturation)}));}}>
        <span class="marker" style=${`left:${50+Math.sin(angle)*radius}%;top:${50-Math.cos(angle)*radius}%`}></span></div>
        <div class="row"><button aria-label=${label("effects")} @click=${()=>void this.run(async()=>{if(!this.effects.length){const response=await fetch("/scene_library/catalog/effects.json");if(!response.ok)throw new Error(`HTTP ${response.status}`);this.effects=await response.json();}this.showEffects=!this.showEffects;})}><ha-icon icon="mdi:creation"></ha-icon></button></div>`:nothing}
      ${white?html`<input type="range" aria-label="Kelvin" min=${minKelvin} max=${maxKelvin}
        .value=${String(kelvin)} style=${rangeFill(kelvin,minKelvin,maxKelvin)} @input=${updateRangeFill} @change=${(event:Event)=>void this.run(()=>this.send({kelvin:Number((event.target as HTMLInputElement).value)}))}>`:nothing}
      <div class="row recent">${this.recent.map(colour=>html`<button style=${`background:${colour}`} aria-label=${colour} @click=${()=>void this.run(()=>this.send({colour}))}></button>`)}</div>
      <slot name="recent-scenes"></slot>
      ${this.showEffects?html`<div>${this.effects.map(effect=>{
        const language=this.hass!.locale.language,name=effect.name[language.startsWith("nl")?"nl":"en"];
        return html`<details><summary>${name}</summary>${effect.variants.map(variant=>{
          const variantName=choiceName(language,variant);
          const copyLabel=`${label("copy_effect")}: ${name} - ${variantName}`;
          const data={effect:effect.id,variant};
          return html`<button class="effect" @click=${()=>void this.run(()=>this.hass!.callService("scene_library","effect",{target:{entity_id:[this.entity]},...data}))}>${variantName}</button>
            <button type="button" aria-label=${copyLabel} title=${copyLabel}
              @click=${()=>void this.run(()=>writeAction("scene_library.effect",{entity_id:[this.entity]},data))}><ha-icon icon="mdi:content-copy"></ha-icon></button>`;
        })}</details>`;
      })}</div>`:nothing}
    </section>`;
  }
}
defineSceneLibraryElement("scene-library-light-sheet",LightSheet);
