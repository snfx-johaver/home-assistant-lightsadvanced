import { S as R, t as S, a as N, l as D, c as K, A as o, b as a, a5 as M, a6 as A, k as T, a0 as P, d as j, h as q } from "./room-BxH-OaQd.js";
function E(p, i) {
  const e = i, s = e * (1 - Math.abs(p / 60 % 2 - 1)), r = 1 - e, u = Math.floor(p / 60) % 6;
  return "#" + [[e, s, 0], [s, e, 0], [0, e, s], [0, s, e], [s, 0, e], [e, 0, s]][u].map((d) => Math.round((d + r) * 255).toString(16).padStart(2, "0")).join("");
}
const f = class f extends R {
  constructor() {
    super(...arguments), this.entity = "", this.recent = [], this.hue = 30, this.saturation = 0.65, this.effects = [], this.showEffects = !1, this.error = "", this.dragging = !1;
  }
  updated() {
    this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  firstUpdated() {
    var i, e;
    (e = (i = this.shadowRoot) == null ? void 0 : i.querySelector("button")) == null || e.focus();
  }
  async run(i) {
    try {
      await i(), this.error = "";
    } catch (e) {
      this.error = await D(this.hass, e);
    }
  }
  send(i) {
    return K(this.hass).call("light/control", { target: { entity_id: [this.entity] }, ...i });
  }
  wheel(i) {
    const e = i.currentTarget.getBoundingClientRect(), s = (i.clientX - e.left) / e.width - 0.5, r = (i.clientY - e.top) / e.height - 0.5;
    this.hue = (Math.atan2(s, -r) * 180 / Math.PI + 360) % 360, this.saturation = Math.min(1, Math.hypot(s, r) * 2);
  }
  close() {
    this.dispatchEvent(new CustomEvent("sheet-close", { bubbles: !0, composed: !0 }));
  }
  render() {
    var v;
    const i = (v = this.hass) == null ? void 0 : v.states[this.entity];
    if (!this.hass || !i) return o;
    const e = (t) => q(this.hass.locale.language, t), s = i.attributes.supported_color_modes ?? [], r = s.some((t) => ["rgb", "rgbw", "rgbww", "hs", "xy"].includes(t)), u = s.includes("color_temp"), g = r || u || s.some((t) => ["white", "brightness"].includes(t)), d = Math.round((i.attributes.brightness ?? 255) / 255 * 100), m = Number(i.attributes.min_color_temp_kelvin ?? 2e3), w = Number(i.attributes.max_color_temp_kelvin ?? 6500), y = Number(i.attributes.color_temp_kelvin ?? 3e3), $ = this.hue * Math.PI / 180, x = this.saturation * 50;
    return a`<section role="dialog" aria-modal="true" aria-label=${i.attributes.friendly_name ?? this.entity} @keydown=${(t) => {
      var h, l;
      if (t.key === "Escape" && this.close(), t.key === "Tab") {
        const n = Array.from(this.shadowRoot.querySelectorAll("button,input,[role=slider]")), c = n.indexOf(this.shadowRoot.activeElement);
        t.shiftKey && c === 0 ? ((h = n.at(-1)) == null || h.focus(), t.preventDefault()) : !t.shiftKey && c === n.length - 1 && ((l = n[0]) == null || l.focus(), t.preventDefault());
      }
    }}>
      <button aria-label=${e("cancel")} @click=${() => this.close()}><ha-icon icon="mdi:close"></ha-icon></button>
      <h2>${i.attributes.friendly_name ?? this.entity}</h2>
      ${this.error ? a`<div class="error" role="alert">${this.error}</div>` : o}
      <button aria-label=${e("power")} @click=${() => void this.run(() => this.send({ action: "toggle" }))}><ha-icon icon="mdi:power"></ha-icon></button>
      ${g ? a`<input type="range" min="0" max="100" aria-label=${e("brightness")} .value=${String(d)} style=${A(d, 0, 100)} @input=${M}
        @change=${(t) => void this.run(() => this.send({ brightness: Number(t.target.value) }))}>` : o}
      ${r ? a`<div class="wheel" role="slider" tabindex="0" aria-label=${e("colour")} aria-valuemin="0" aria-valuemax="359" aria-valuenow=${Math.round(this.hue)}
        @pointerdown=${(t) => {
      this.dragging = !0, t.currentTarget.setPointerCapture(t.pointerId), this.wheel(t);
    }}
        @pointermove=${(t) => {
      this.dragging && this.wheel(t);
    }}
        @pointerup=${() => {
      this.dragging && (this.dragging = !1, this.run(() => this.send({ colour: E(this.hue, this.saturation) })));
    }}
        @pointercancel=${() => {
      this.dragging = !1;
    }}
        @keydown=${(t) => {
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(t.key) && (t.preventDefault(), this.hue = (this.hue + (t.key === "ArrowLeft" ? -5 : t.key === "ArrowRight" ? 5 : 0) + 360) % 360, this.saturation = Math.max(0, Math.min(1, this.saturation + (t.key === "ArrowUp" ? 0.05 : t.key === "ArrowDown" ? -0.05 : 0))), this.run(() => this.send({ colour: E(this.hue, this.saturation) })));
    }}>
        <span class="marker" style=${`left:${50 + Math.sin($) * x}%;top:${50 - Math.cos($) * x}%`}></span></div>
        <div class="row"><button aria-label=${e("effects")} @click=${() => void this.run(async () => {
      if (!this.effects.length) {
        const t = await fetch("/scene_library/catalog/effects.json");
        if (!t.ok) throw new Error(`HTTP ${t.status}`);
        this.effects = await t.json();
      }
      this.showEffects = !this.showEffects;
    })}><ha-icon icon="mdi:creation"></ha-icon></button></div>` : o}
      ${u ? a`<input type="range" aria-label="Kelvin" min=${m} max=${w}
        .value=${String(y)} style=${A(y, m, w)} @input=${M} @change=${(t) => void this.run(() => this.send({ kelvin: Number(t.target.value) }))}>` : o}
      <div class="row recent">${this.recent.map((t) => a`<button style=${`background:${t}`} aria-label=${t} @click=${() => void this.run(() => this.send({ colour: t }))}></button>`)}</div>
      <slot name="recent-scenes"></slot>
      ${this.showEffects ? a`<div>${this.effects.map((t) => {
      const h = this.hass.locale.language, l = t.name[h.startsWith("nl") ? "nl" : "en"];
      return a`<details><summary>${l}</summary>${t.variants.map((n) => {
        const c = T(h, n), k = `${e("copy_effect")}: ${l} - ${c}`, _ = { effect: t.id, variant: n };
        return a`<button class="effect" @click=${() => void this.run(() => this.hass.callService("scene_library", "effect", { target: { entity_id: [this.entity] }, ..._ }))}>${c}</button>
            <button type="button" aria-label=${k} title=${k}
              @click=${() => void this.run(() => P("scene_library.effect", { entity_id: [this.entity] }, _))}><ha-icon icon="mdi:content-copy"></ha-icon></button>`;
      })}</details>`;
    })}</div>` : o}
    </section>`;
  }
};
f.properties = { hass: { attribute: !1 }, entity: { type: String }, recent: { attribute: !1 }, hue: { state: !0 }, saturation: { state: !0 }, effects: { state: !0 }, showEffects: { state: !0 }, error: { state: !0 } }, f.styles = [S, N`
    section{position:fixed;inset:auto 0 0;max-height:85dvh;overflow:auto;z-index:30;background:var(--sl-surface);padding:24px;border-radius:24px 24px 0 0;box-shadow:0 0 0 100vmax var(--sl-scrim)}
    .wheel{width:220px;height:220px;border-radius:50%;margin:16px auto;position:relative;touch-action:none;background:radial-gradient(circle,#fff 0%,transparent 70%),conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}
    .marker{position:absolute;width:18px;height:18px;border:3px solid white;box-shadow:0 0 2px black;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none}
    .recent button{width:32px;height:32px;border-radius:50%}input[type=range]{width:100%}.effect{margin:4px}label{display:block;margin:10px 0}
    @media(min-width:700px){section{inset:10% auto auto 50%;transform:translateX(-50%);width:420px;border-radius:24px}}
  `];
let b = f;
j("scene-library-light-sheet", b);
export {
  b as LightSheet
};
