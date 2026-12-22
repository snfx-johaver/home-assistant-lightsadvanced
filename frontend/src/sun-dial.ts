import { html, svg, css, nothing } from "lit";
import { defineSceneLibraryElement, SceneLibraryElement } from "./scene-library-element";
import { theme } from "./theme";

export interface CurveSample { hour:number; brightness_pct:number; color_temp_kelvin:number; rgb_color:number[] }
export interface DialHandle {index:number;hour:number;label:string;slot:object}
interface DialDrag {handle:DialHandle;pointerId:number;x:number;y:number;angle:number;moved:boolean;minute?:number}
const DAY_MINUTES=24*60;
const clockTime=(minute:number)=>`${String(Math.floor(minute/60)).padStart(2,"0")}:${String(minute%60).padStart(2,"0")}`;
export class SunDial extends SceneLibraryElement {
  static properties = { samples:{attribute:false},hour:{type:Number},handles:{attribute:false},
    selectedHandle:{attribute:false},editing:{type:Boolean},drag:{state:true} };
  static styles = [theme,css`
    :host { display:block;max-width:380px;margin:auto }
    .face { position:relative }
    svg { display:block;width:100%;overflow:visible }
    text { fill:var(--sl-text);font:10px system-ui }
    .handle { position:absolute;translate:-50% -50%;width:28px;height:28px;padding:0;
      border:0;border-radius:50%;background:transparent;display:grid;place-items:center;touch-action:none;cursor:grab }
    .handle::before { content:"";width:13px;height:13px;box-sizing:border-box;border:2px solid var(--sl-text);
      border-radius:50%;background:var(--sl-surface,white) }
    .handle:focus,.handle[aria-pressed=true],.handle.dragging { z-index:1 }
    .handle.dragging { cursor:grabbing }
    .handle[aria-pressed=true]::before { background:var(--sl-accent) }
    .drag-time { position:absolute;right:4%;bottom:4%;padding:2px 6px;border-radius:6px;background:var(--sl-surface) }
  `];
  samples:CurveSample[] = [];
  hour = new Date().getHours()+new Date().getMinutes()/60;
  handles:DialHandle[]=[];
  selectedHandle?:number;
  editing=false;
  private drag?:DialDrag;
  private suppressPointerClick=false;
  protected willUpdate() {
    const drag=this.drag;
    if(drag&&(this.editing||!this.handles.some(handle=>handle.index===drag.handle.index&&handle.slot===drag.handle.slot))) this.cancelDrag();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.cancelDrag();
  }
  private pointerAngle(event:PointerEvent) {
    const bounds=this.renderRoot.querySelector<SVGElement>("svg")!.getBoundingClientRect();
    if(bounds.width<=0||bounds.height<=0) return undefined;
    const x=event.clientX-(bounds.left+bounds.width/2),y=event.clientY-(bounds.top+bounds.height/2);
    return Math.hypot(x,y)>=8?Math.atan2(y,x):undefined;
  }
  private startDrag(event:PointerEvent,handle:DialHandle) {
    if(this.editing||this.drag||!event.isPrimary||event.button!==0) return;
    this.suppressPointerClick=false;
    const button=event.currentTarget as HTMLButtonElement,angle=this.pointerAngle(event);
    if(angle===undefined||!button.setPointerCapture) return;
    button.setPointerCapture(event.pointerId);
    this.drag={handle,pointerId:event.pointerId,x:event.clientX,y:event.clientY,angle,moved:false};
  }
  private moveDrag(event:PointerEvent) {
    const drag=this.drag;
    if(!drag||drag.pointerId!==event.pointerId) return;
    if(!drag.moved&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<5) return;
    const angle=this.pointerAngle(event);
    // Keep the grab offset so pressing near the edge of a handle does not shift its time.
    const raw=angle===undefined?undefined:Math.round(drag.handle.hour*60+(angle-drag.angle)*DAY_MINUTES/(2*Math.PI));
    const minute=raw===undefined?undefined:(raw%DAY_MINUTES+DAY_MINUTES)%DAY_MINUTES;
    if(!drag.moved||drag.minute!==minute) this.drag={...drag,moved:true,minute};
  }
  private cancelDrag(event?:PointerEvent) {
    if(!this.drag||(event&&event.pointerId!==this.drag.pointerId)) return;
    this.suppressPointerClick=this.drag.moved;
    this.drag=undefined;
  }
  private finishDrag(event:PointerEvent) {
    if(this.drag?.pointerId!==event.pointerId) return;
    this.moveDrag(event);
    const drag=this.drag;
    this.cancelDrag(event);
    if(drag?.minute!==undefined&&drag.minute!==Math.round(drag.handle.hour*60)) {
      this.dispatchEvent(new CustomEvent("dial-slot-move",{detail:{handle:drag.handle,time:clockTime(drag.minute)}}));
    }
  }
  async focusHandle(index:number) {
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLButtonElement>(`[data-slot-index="${index}"]`)?.focus();
  }
  render() {
    const point=(hour:number,radius:number)=>{
      const angle=(hour/24*360-90)*Math.PI/180;
      return [100+radius*Math.cos(angle),100+radius*Math.sin(angle)];
    };
    const needle=point(this.hour,72);
    return html`<div class="face"><svg viewBox="0 0 200 200" role="img" aria-label="Daylight 24h">
      ${this.samples.map(sample=>{
        const start=point(sample.hour,82),end=point(sample.hour+.25,82);
        return svg`<path d=${`M${start.join(" ")} A82 82 0 0 1 ${end.join(" ")}`} fill="none"
          stroke=${`rgb(${sample.rgb_color.join(",")})`} stroke-width=${4+sample.brightness_pct/10}></path>`;
      })}
      ${[0,6,12,18].map(hour=>{const p=point(hour,62);return svg`<text x=${p[0]} y=${p[1]} text-anchor="middle" dominant-baseline="middle">${hour}</text>`;})}
      <line x1="100" y1="100" x2=${needle[0]} y2=${needle[1]} stroke="var(--sl-accent)" stroke-width="2"></line>
      <circle cx="100" cy="100" r="5" fill="var(--sl-accent)"></circle>
    </svg>${this.handles.map(handle=>{
      const drag=this.drag?.handle.index===handle.index?this.drag:undefined;
      const [x,y]=point(drag?.minute===undefined?handle.hour:drag.minute/60,82);
      return html`<button class=${drag?.moved?"handle dragging":"handle"} type="button" data-slot-index=${handle.index} aria-label=${handle.label}
        title=${handle.label} aria-pressed=${this.selectedHandle===handle.index} ?disabled=${this.editing}
        style=${`left:${x/2}%;top:${y/2}%`}
        @pointerdown=${(event:PointerEvent)=>this.startDrag(event,handle)} @pointermove=${this.moveDrag}
        @pointerup=${this.finishDrag} @pointercancel=${this.cancelDrag} @lostpointercapture=${this.cancelDrag}
        @click=${(event:MouseEvent)=>{
          if(event.detail>0&&this.suppressPointerClick) return;
          this.dispatchEvent(new CustomEvent("dial-slot-select",{detail:handle.index}));
        }}></button>`;
    })}${this.drag?.minute===undefined?nothing:html`<span class="drag-time" aria-hidden="true">${clockTime(this.drag.minute)}</span>`}</div>`;
  }
}
defineSceneLibraryElement("scene-library-sun-dial",SunDial);
