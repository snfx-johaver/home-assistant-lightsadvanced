import { i as l, t as c, a as h, w as a, b as d } from "./room-B5tlUBfF.js";
const i = class i extends l {
  constructor() {
    super(...arguments), this.samples = [], this.hour = (/* @__PURE__ */ new Date()).getHours() + (/* @__PURE__ */ new Date()).getMinutes() / 60;
  }
  render() {
    const s = (t, e) => {
      const r = (t / 24 * 360 - 90) * Math.PI / 180;
      return [100 + e * Math.cos(r), 100 + e * Math.sin(r)];
    }, o = s(this.hour, 72);
    return d`<svg viewBox="0 0 200 200" role="img" aria-label="Daylight 24h">
      ${this.samples.map((t) => {
      const e = s(t.hour, 82), r = s(t.hour + 0.25, 82);
      return a`<path d=${`M${e.join(" ")} A82 82 0 0 1 ${r.join(" ")}`} fill="none"
          stroke=${`rgb(${t.rgb_color.join(",")})`} stroke-width=${4 + t.brightness_pct / 10}></path>`;
    })}
      ${[0, 6, 12, 18].map((t) => {
      const e = s(t, 62);
      return a`<text x=${e[0]} y=${e[1]} text-anchor="middle" dominant-baseline="middle">${t}</text>`;
    })}
      <line x1="100" y1="100" x2=${o[0]} y2=${o[1]} stroke="var(--sl-accent)" stroke-width="2"></line>
      <circle cx="100" cy="100" r="5" fill="var(--sl-accent)"></circle>
    </svg>`;
  }
};
i.properties = { samples: { attribute: !1 }, hour: { type: Number } }, i.styles = [c, h`:host{display:block;max-width:380px;margin:auto}svg{width:100%;overflow:visible}text{fill:var(--sl-text);font:10px system-ui}`];
let n = i;
customElements.define("scene-library-sun-dial", n);
