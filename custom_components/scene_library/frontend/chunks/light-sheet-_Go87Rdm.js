import { i as $, t as x, a as v, c as k, A as o, b as a, d as M, e as _ } from "./room-DD-HBZkh.js";
function y(f, s) {
  const e = s, i = e * (1 - Math.abs(f / 60 % 2 - 1)), r = 1 - e, h = Math.floor(f / 60) % 6;
  return "#" + [[e, i, 0], [i, e, 0], [0, e, i], [0, i, e], [i, 0, e], [e, 0, i]][h].map((l) => Math.round((l + r) * 255).toString(16).padStart(2, "0")).join("");
}
const u = class u extends $ {
  constructor() {
    super(...arguments), this.entity = "", this.recent = [], this.hue = 30, this.saturation = 0.65, this.effects = [], this.showEffects = !1, this.error = "", this.dragging = !1;
  }
  updated() {
    this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  firstUpdated() {
    var s, e;
    (e = (s = this.shadowRoot) == null ? void 0 : s.querySelector("button")) == null || e.focus();
  }
  async run(s) {
    try {
      await s(), this.error = "";
    } catch (e) {
      this.error = String(e);
    }
  }
  send(s) {
    return k(this.hass).call("light/control", { target: { entity_id: [this.entity] }, ...s });
  }
  wheel(s) {
    const e = s.currentTarget.getBoundingClientRect(), i = (s.clientX - e.left) / e.width - 0.5, r = (s.clientY - e.top) / e.height - 0.5;
    this.hue = (Math.atan2(i, -r) * 180 / Math.PI + 360) % 360, this.saturation = Math.min(1, Math.hypot(i, r) * 2);
  }
  close() {
    this.dispatchEvent(new CustomEvent("sheet-close", { bubbles: !0, composed: !0 }));
  }
  render() {
    var b;
    const s = (b = this.hass) == null ? void 0 : b.states[this.entity];
    if (!this.hass || !s) return o;
    const e = (t) => _(this.hass.locale.language, t), i = s.attributes.supported_color_modes ?? [], r = i.some((t) => ["rgb", "rgbw", "rgbww", "hs", "xy"].includes(t)), h = i.includes("color_temp"), g = r || h || i.some((t) => ["white", "brightness"].includes(t)), l = this.hue * Math.PI / 180, p = this.saturation * 50;
    return a`<section role="dialog" aria-modal="true" aria-label=${s.attributes.friendly_name ?? this.entity} @keydown=${(t) => {
      var n, m;
      if (t.key === "Escape" && this.close(), t.key === "Tab") {
        const c = Array.from(this.shadowRoot.querySelectorAll("button,input,[role=slider]")), w = c.indexOf(this.shadowRoot.activeElement);
        t.shiftKey && w === 0 ? ((n = c.at(-1)) == null || n.focus(), t.preventDefault()) : !t.shiftKey && w === c.length - 1 && ((m = c[0]) == null || m.focus(), t.preventDefault());
      }
    }}>
      <button aria-label=${e("cancel")} @click=${() => this.close()}><ha-icon icon="mdi:close"></ha-icon></button>
      <h2>${s.attributes.friendly_name ?? this.entity}</h2>
      ${this.error ? a`<div class="error" role="alert">${this.error}</div>` : o}
      <button aria-label=${e("power")} @click=${() => void this.run(() => this.send({ action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>
      ${g ? a`<input type="range" min="0" max="100" aria-label=${e("brightness")} .value=${String(Math.round((s.attributes.brightness ?? 255) / 255 * 100))}
        @change=${(t) => void this.run(() => this.send({ brightness: Number(t.target.value) }))}>` : o}
      ${r ? a`<div class="wheel" role="slider" tabindex="0" aria-label=${e("colour")} aria-valuemin="0" aria-valuemax="359" aria-valuenow=${Math.round(this.hue)}
        @pointerdown=${(t) => {
      this.dragging = !0, t.currentTarget.setPointerCapture(t.pointerId), this.wheel(t);
    }}
        @pointermove=${(t) => {
      this.dragging && this.wheel(t);
    }}
        @pointerup=${() => {
      this.dragging && (this.dragging = !1, this.run(() => this.send({ colour: y(this.hue, this.saturation) })));
    }}
        @pointercancel=${() => {
      this.dragging = !1;
    }}
        @keydown=${(t) => {
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(t.key) && (t.preventDefault(), this.hue = (this.hue + (t.key === "ArrowLeft" ? -5 : t.key === "ArrowRight" ? 5 : 0) + 360) % 360, this.saturation = Math.max(0, Math.min(1, this.saturation + (t.key === "ArrowUp" ? 0.05 : t.key === "ArrowDown" ? -0.05 : 0))), this.run(() => this.send({ colour: y(this.hue, this.saturation) })));
    }}>
        <span class="marker" style=${`left:${50 + Math.sin(l) * p}%;top:${50 - Math.cos(l) * p}%`}></span></div>
        <div class="row"><button aria-label=${e("effects")} @click=${() => void this.run(async () => {
      if (!this.effects.length) {
        const t = await fetch("/scene_library/catalog/effects.json");
        if (!t.ok) throw new Error(`HTTP ${t.status}`);
        this.effects = await t.json();
      }
      this.showEffects = !this.showEffects;
    })}><ha-icon icon="mdi:creation"></ha-icon></button></div>` : o}
      ${h ? a`<input type="range" aria-label="Kelvin" min=${Number(s.attributes.min_color_temp_kelvin ?? 2e3)} max=${Number(s.attributes.max_color_temp_kelvin ?? 6500)}
        .value=${String(s.attributes.color_temp_kelvin ?? 3e3)} @change=${(t) => void this.run(() => this.send({ kelvin: Number(t.target.value) }))}>` : o}
      <div class="row recent">${this.recent.map((t) => a`<button style=${`background:${t}`} aria-label=${t} @click=${() => void this.run(() => this.send({ colour: t }))}></button>`)}</div>
      <slot name="recent-scenes"></slot>
      ${this.showEffects ? a`<div>${this.effects.map((t) => a`<details><summary>${t.name[this.hass.locale.language.startsWith("nl") ? "nl" : "en"]}</summary>
        ${t.variants.map((n) => a`<button class="effect" @click=${() => void this.run(() => this.hass.callService("scene_library", "effect", { target: { entity_id: [this.entity] }, effect: t.id, variant: n }))}>${M(this.hass.locale.language, n)}</button>`)}
      </details>`)}</div>` : o}
    </section>`;
  }
};
u.properties = { hass: { attribute: !1 }, entity: { type: String }, recent: { attribute: !1 }, hue: { state: !0 }, saturation: { state: !0 }, effects: { state: !0 }, showEffects: { state: !0 }, error: { state: !0 } }, u.styles = [x, v`
    section{position:fixed;inset:auto 0 0;max-height:85dvh;overflow:auto;z-index:30;background:var(--sl-surface);padding:24px;border-radius:24px 24px 0 0;box-shadow:0 0 0 100vmax var(--sl-scrim)}
    .wheel{width:220px;height:220px;border-radius:50%;margin:16px auto;position:relative;touch-action:none;background:radial-gradient(circle,#fff 0%,transparent 70%),conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}
    .marker{position:absolute;width:18px;height:18px;border:3px solid white;box-shadow:0 0 2px black;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none}
    .recent button{width:32px;height:32px;border-radius:50%}input[type=range]{width:100%}.effect{margin:4px}label{display:block;margin:10px 0}
    @media(min-width:700px){section{inset:10% auto auto 50%;transform:translateX(-50%);width:420px;border-radius:24px}}
  `];
let d = u;
customElements.define("scene-library-light-sheet", d);
export {
  d as LightSheet
};
