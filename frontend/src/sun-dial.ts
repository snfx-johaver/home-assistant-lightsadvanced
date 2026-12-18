import { LitElement, html, svg, css } from "lit";
import { theme } from "./theme";

export interface CurveSample { hour:number; brightness_pct:number; color_temp_kelvin:number; rgb_color:number[] }
export class SunDial extends LitElement {
  static properties = { samples:{attribute:false}, hour:{type:Number} };
  static styles = [theme,css`:host{display:block;max-width:380px;margin:auto}svg{width:100%;overflow:visible}text{fill:var(--sl-text);font:10px system-ui}`];
  samples:CurveSample[] = [];
  hour = new Date().getHours()+new Date().getMinutes()/60;
  render() {
    const point=(hour:number,radius:number)=>{
      const angle=(hour/24*360-90)*Math.PI/180;
      return [100+radius*Math.cos(angle),100+radius*Math.sin(angle)];
    };
    const needle=point(this.hour,72);
    return html`<svg viewBox="0 0 200 200" role="img" aria-label="Daylight 24h">
      ${this.samples.map(sample=>{
        const start=point(sample.hour,82),end=point(sample.hour+.25,82);
        return svg`<path d=${`M${start.join(" ")} A82 82 0 0 1 ${end.join(" ")}`} fill="none"
          stroke=${`rgb(${sample.rgb_color.join(",")})`} stroke-width=${4+sample.brightness_pct/10}></path>`;
      })}
      ${[0,6,12,18].map(hour=>{const p=point(hour,62);return svg`<text x=${p[0]} y=${p[1]} text-anchor="middle" dominant-baseline="middle">${hour}</text>`;})}
      <line x1="100" y1="100" x2=${needle[0]} y2=${needle[1]} stroke="var(--sl-accent)" stroke-width="2"></line>
      <circle cx="100" cy="100" r="5" fill="var(--sl-accent)"></circle>
    </svg>`;
  }
}
customElements.define("scene-library-sun-dial",SunDial);
