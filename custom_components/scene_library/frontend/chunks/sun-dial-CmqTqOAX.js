import { i as b, t as f, a as x, A as $, E as u, b as l } from "./room-CHYWx9bW.js";
const n = 1440, p = (c) => `${String(Math.floor(c / 60)).padStart(2, "0")}:${String(c % 60).padStart(2, "0")}`, o = class o extends b {
  constructor() {
    super(...arguments), this.samples = [], this.hour = (/* @__PURE__ */ new Date()).getHours() + (/* @__PURE__ */ new Date()).getMinutes() / 60, this.handles = [], this.editing = !1, this.suppressPointerClick = !1;
  }
  willUpdate() {
    const e = this.drag;
    e && (this.editing || !this.handles.some((t) => t.index === e.handle.index && t.slot === e.handle.slot)) && this.cancelDrag();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.cancelDrag();
  }
  pointerAngle(e) {
    const t = this.renderRoot.querySelector("svg").getBoundingClientRect();
    if (t.width <= 0 || t.height <= 0) return;
    const s = e.clientX - (t.left + t.width / 2), i = e.clientY - (t.top + t.height / 2);
    return Math.hypot(s, i) >= 8 ? Math.atan2(i, s) : void 0;
  }
  startDrag(e, t) {
    if (this.editing || this.drag || !e.isPrimary || e.button !== 0) return;
    this.suppressPointerClick = !1;
    const s = e.currentTarget, i = this.pointerAngle(e);
    i === void 0 || !s.setPointerCapture || (s.setPointerCapture(e.pointerId), this.drag = { handle: t, pointerId: e.pointerId, x: e.clientX, y: e.clientY, angle: i, moved: !1 });
  }
  moveDrag(e) {
    const t = this.drag;
    if (!t || t.pointerId !== e.pointerId || !t.moved && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 5) return;
    const s = this.pointerAngle(e), i = s === void 0 ? void 0 : Math.round(t.handle.hour * 60 + (s - t.angle) * n / (2 * Math.PI)), r = i === void 0 ? void 0 : (i % n + n) % n;
    (!t.moved || t.minute !== r) && (this.drag = { ...t, moved: !0, minute: r });
  }
  cancelDrag(e) {
    !this.drag || e && e.pointerId !== this.drag.pointerId || (this.suppressPointerClick = this.drag.moved, this.drag = void 0);
  }
  finishDrag(e) {
    var s;
    if (((s = this.drag) == null ? void 0 : s.pointerId) !== e.pointerId) return;
    this.moveDrag(e);
    const t = this.drag;
    this.cancelDrag(e), (t == null ? void 0 : t.minute) !== void 0 && t.minute !== Math.round(t.handle.hour * 60) && this.dispatchEvent(new CustomEvent("dial-slot-move", { detail: { handle: t.handle, time: p(t.minute) } }));
  }
  async focusHandle(e) {
    var t;
    await this.updateComplete, (t = this.renderRoot.querySelector(`[data-slot-index="${e}"]`)) == null || t.focus();
  }
  render() {
    var s;
    const e = (i, r) => {
      const a = (i / 24 * 360 - 90) * Math.PI / 180;
      return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
    }, t = e(this.hour, 72);
    return l`<div class="face"><svg viewBox="0 0 200 200" role="img" aria-label="Daylight 24h">
      ${this.samples.map((i) => {
      const r = e(i.hour, 82), a = e(i.hour + 0.25, 82);
      return u`<path d=${`M${r.join(" ")} A82 82 0 0 1 ${a.join(" ")}`} fill="none"
          stroke=${`rgb(${i.rgb_color.join(",")})`} stroke-width=${4 + i.brightness_pct / 10}></path>`;
    })}
      ${[0, 6, 12, 18].map((i) => {
      const r = e(i, 62);
      return u`<text x=${r[0]} y=${r[1]} text-anchor="middle" dominant-baseline="middle">${i}</text>`;
    })}
      <line x1="100" y1="100" x2=${t[0]} y2=${t[1]} stroke="var(--sl-accent)" stroke-width="2"></line>
      <circle cx="100" cy="100" r="5" fill="var(--sl-accent)"></circle>
    </svg>${this.handles.map((i) => {
      var g;
      const r = ((g = this.drag) == null ? void 0 : g.handle.index) === i.index ? this.drag : void 0, [a, m] = e((r == null ? void 0 : r.minute) === void 0 ? i.hour : r.minute / 60, 82);
      return l`<button class=${r != null && r.moved ? "handle dragging" : "handle"} type="button" data-slot-index=${i.index} aria-label=${i.label}
        title=${i.label} aria-pressed=${this.selectedHandle === i.index} ?disabled=${this.editing}
        style=${`left:${a / 2}%;top:${m / 2}%`}
        @pointerdown=${(d) => this.startDrag(d, i)} @pointermove=${this.moveDrag}
        @pointerup=${this.finishDrag} @pointercancel=${this.cancelDrag} @lostpointercapture=${this.cancelDrag}
        @click=${(d) => {
        d.detail > 0 && this.suppressPointerClick || this.dispatchEvent(new CustomEvent("dial-slot-select", { detail: i.index }));
      }}></button>`;
    })}${((s = this.drag) == null ? void 0 : s.minute) === void 0 ? $ : l`<span class="drag-time" aria-hidden="true">${p(this.drag.minute)}</span>`}</div>`;
  }
};
o.properties = {
  samples: { attribute: !1 },
  hour: { type: Number },
  handles: { attribute: !1 },
  selectedHandle: { attribute: !1 },
  editing: { type: Boolean },
  drag: { state: !0 }
}, o.styles = [f, x`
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
let h = o;
customElements.define("scene-library-sun-dial", h);
