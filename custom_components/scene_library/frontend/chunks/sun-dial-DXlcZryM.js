import { i as d, t as c, a as h, E as o, b as l } from "./room-Cq6gcZHZ.js";
const r = class r extends d {
  constructor() {
    super(...arguments), this.samples = [], this.hour = (/* @__PURE__ */ new Date()).getHours() + (/* @__PURE__ */ new Date()).getMinutes() / 60, this.handles = [], this.editing = !1;
  }
  async focusHandle(s) {
    var a;
    await this.updateComplete, (a = this.renderRoot.querySelector(`[data-slot-index="${s}"]`)) == null || a.focus();
  }
  render() {
    const s = (e, t) => {
      const i = (e / 24 * 360 - 90) * Math.PI / 180;
      return [100 + t * Math.cos(i), 100 + t * Math.sin(i)];
    }, a = s(this.hour, 72);
    return l`<div class="face"><svg viewBox="0 0 200 200" role="img" aria-label="Daylight 24h">
      ${this.samples.map((e) => {
      const t = s(e.hour, 82), i = s(e.hour + 0.25, 82);
      return o`<path d=${`M${t.join(" ")} A82 82 0 0 1 ${i.join(" ")}`} fill="none"
          stroke=${`rgb(${e.rgb_color.join(",")})`} stroke-width=${4 + e.brightness_pct / 10}></path>`;
    })}
      ${[0, 6, 12, 18].map((e) => {
      const t = s(e, 62);
      return o`<text x=${t[0]} y=${t[1]} text-anchor="middle" dominant-baseline="middle">${e}</text>`;
    })}
      <line x1="100" y1="100" x2=${a[0]} y2=${a[1]} stroke="var(--sl-accent)" stroke-width="2"></line>
      <circle cx="100" cy="100" r="5" fill="var(--sl-accent)"></circle>
    </svg>${this.handles.map((e) => {
      const [t, i] = s(e.hour, 82);
      return l`<button class="handle" type="button" data-slot-index=${e.index} aria-label=${e.label}
        title=${e.label} aria-pressed=${this.selectedHandle === e.index} ?disabled=${this.editing}
        style=${`left:${t / 2}%;top:${i / 2}%`}
        @click=${() => this.dispatchEvent(new CustomEvent("dial-slot-select", { detail: e.index }))}></button>`;
    })}</div>`;
  }
};
r.properties = {
  samples: { attribute: !1 },
  hour: { type: Number },
  handles: { attribute: !1 },
  selectedHandle: { attribute: !1 },
  editing: { type: Boolean }
}, r.styles = [c, h`
    :host { display:block;max-width:380px;margin:auto }
    .face { position:relative }
    svg { display:block;width:100%;overflow:visible }
    text { fill:var(--sl-text);font:10px system-ui }
    .handle { position:absolute;translate:-50% -50%;width:28px;height:28px;padding:0;
      border:0;border-radius:50%;background:transparent;display:grid;place-items:center }
    .handle::before { content:"";width:13px;height:13px;box-sizing:border-box;border:2px solid var(--sl-text);
      border-radius:50%;background:var(--sl-surface,white) }
    .handle:focus,.handle[aria-pressed=true] { z-index:1 }
    .handle[aria-pressed=true]::before { background:var(--sl-accent) }
  `];
let n = r;
customElements.define("scene-library-sun-dial", n);
