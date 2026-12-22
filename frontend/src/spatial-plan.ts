import {html,css} from "lit";
import {defineSceneLibraryElement,SceneLibraryElement} from "./scene-library-element";
import {theme} from "./theme";
import {t} from "./i18n";

export type Positions=Record<string,{x:number;y:number;h:number}>;
export class SpatialPlan extends SceneLibraryElement{
  static properties={lights:{attribute:false},positions:{attribute:false},names:{attribute:false},language:{type:String}};
  static styles=[theme,css`
    .plan{height:240px;position:relative;touch-action:none;border:1px solid var(--sl-divider);border-radius:16px;background:repeating-linear-gradient(90deg,transparent 0 24%,var(--sl-divider) 25% 25.3%,transparent 26% 50%)}
    .pin{position:absolute;transform:translate(-50%,-50%);border-radius:50%;touch-action:none}.height{font-size:10px}
  `];
  lights:string[]=[];positions:Positions={};names:Record<string,string>={};language="en";
  private dragging="";
  private position(light:string,index:number){return this.positions[light]??{x:(index+1)/(this.lights.length+1),y:.5,h:.5};}
  private emit(positions:Positions){this.dispatchEvent(new CustomEvent("positions-change",{detail:positions,bubbles:true,composed:true}));}
  render(){return html`<div class="plan" @pointermove=${(event:PointerEvent)=>{
    if(!this.dragging)return;
    const rect=(event.currentTarget as HTMLElement).getBoundingClientRect();
    const value=this.positions[this.dragging]??{x:.5,y:.5,h:.5};
    this.emit({...this.positions,[this.dragging]:{...value,x:Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width)),y:Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height))}});
  }} @pointerup=${()=>{this.dragging="";}} @pointercancel=${()=>{this.dragging="";}}>
    ${this.lights.map((light,index)=>{const position=this.position(light,index);return html`
      <button class="pin" aria-label=${this.names[light]??light} style=${`left:${position.x*100}%;top:${position.y*100}%`}
        @pointerdown=${(event:PointerEvent)=>{this.dragging=light;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);}}
        @keydown=${(event:KeyboardEvent)=>{
          const direction:Record<string,[number,number]>={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,-.05],ArrowDown:[0,.05]};
          const delta=direction[event.key];if(!delta)return;event.preventDefault();
          this.emit({...this.positions,[light]:{...position,x:Math.max(0,Math.min(1,position.x+delta[0])),y:Math.max(0,Math.min(1,position.y+delta[1]))}});
        }}><ha-icon icon="mdi:lightbulb"></ha-icon></button>`;})}
    </div><div class="row">${this.lights.map((light,index)=>{const position=this.position(light,index);return html`
      <button class="height" aria-label=${`${this.names[light]??light}: ${t(this.language,"height")}`} @click=${()=>this.emit({...this.positions,[light]:{...position,h:position.h>=1?0:position.h+.5}})}>
        ${this.names[light]??light} ↕ ${position.h}</button>`;})}</div>`;}
}
defineSceneLibraryElement("scene-library-spatial-plan",SpatialPlan);
