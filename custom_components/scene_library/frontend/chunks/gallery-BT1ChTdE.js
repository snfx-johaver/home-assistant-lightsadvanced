import { i as m, t as $, a as f, c as n, A as l, b as s, d } from "./room-BHK07Qv3.js";
function c(o, t) {
  return t.startsWith("nl") ? o.name.nl : o.name.en;
}
function p(o) {
  return o.image.files.thumb ? `url("/scene_library/catalog/${o.image.files.thumb}") center/cover` : `linear-gradient(140deg,${(o.palette ?? (o.kelvin && o.kelvin > 4500 ? ["#dceaff", "#b8d5ff"] : ["#ffe4b2", "#e9ac62"])).join(",")})`;
}
const h = class h extends m {
  constructor() {
    super(...arguments), this.favourites = [], this.scenes = [], this.recommended = [], this.query = "", this.category = "", this.error = "", this.page = 0, this.loaded = !1;
  }
  updated(t) {
    this.hass && !this.loaded && (this.loaded = !0, this.run(async () => {
      this.scenes = await n(this.hass).call("catalog/search");
    })), this.hass && this.target && t.has("target") && this.run(async () => {
      this.recommended = await n(this.hass).call("catalog/recommend", { target_id: this.target.id });
    }), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  async run(t) {
    try {
      await t(), this.error = "";
    } catch (e) {
      this.error = String(e);
    }
  }
  activate(t, e = !1) {
    !this.hass || !this.target || this.run(() => this.hass.callService("scene_library", "activate", {
      target: this.target.target,
      scene: t.id,
      dynamic: e
    }));
  }
  async close() {
    this.hass && await n(this.hass).call("scene/preview_end"), this.detail = void 0;
  }
  tiles(t) {
    const e = this.hass.locale.language;
    return s`<div class="grid" @keydown=${(a) => {
      var g;
      if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(a.key)) return;
      const i = Array.from(a.currentTarget instanceof HTMLElement ? a.currentTarget.querySelectorAll(".tile") : []), r = i.indexOf(a.target), b = a.key === "ArrowRight" ? 1 : a.key === "ArrowLeft" ? -1 : a.key === "ArrowDown" ? 4 : -4;
      (g = i[(r + b + i.length) % i.length]) == null || g.focus(), a.preventDefault();
    }}>${t.map((a) => s`
      <div style="position:relative"><button class="tile" aria-label=${c(a, e)} @click=${() => {
      this.detail = a;
    }}>
        <span class="picture" style=${`background:${p(a)}`}>
          ${a.image.files.thumb ? l : s`<ha-icon icon=${a.type === "effect" ? "mdi:creation" : a.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon>`}
        </span><span>${c(a, e)}</span>
      </button>${a.palette ? s`<button class="play" aria-label=${`${d(e, "play")} ${c(a, e)}`} @click=${() => this.activate(a, !0)}><ha-icon icon="mdi:play"></ha-icon></button>` : l}</div>
    `)}</div>`;
  }
  render() {
    if (!this.hass) return l;
    const t = this.hass.locale.language, e = (i) => d(t, i), a = this.scenes.filter((i) => (!this.category || i.category === this.category) && Object.values(i.name).some((r) => r.toLowerCase().includes(this.query.toLowerCase())));
    return s`<input type="search" aria-label=${e("search")} placeholder=${e("search")} .value=${this.query}
      @input=${(i) => {
      this.query = i.target.value, this.page = 0;
    }}>
      <nav><button @click=${() => {
      this.category = "", this.page = 0;
    }}>${e("all")}</button>
        ${[...new Set(this.scenes.map((i) => i.category))].map((i) => s`<button aria-pressed=${this.category === i}
          @click=${() => {
      this.category = i, this.page = 0;
    }}>${i}</button>`)}</nav>
      ${this.error ? s`<div class="error" role="alert">${this.error}</div>` : l}
      ${!this.query && !this.category ? s`<h3>${e("recommended")}</h3>${this.tiles(this.recommended)}` : l}
      ${this.tiles(a.slice(this.page * 48, (this.page + 1) * 48))}
      <nav>${Array.from({ length: Math.ceil(a.length / 48) }, (i, r) => s`<button aria-label=${String(r + 1)}
        aria-pressed=${r === this.page} @click=${() => {
      this.page = r;
    }}>${r + 1}</button>`)}</nav>
      ${this.detail ? this.renderDetail(this.detail) : l}`;
  }
  renderDetail(t) {
    var i;
    const e = this.hass.locale.language, a = (r) => d(e, r);
    return s`<section class="detail" role="dialog" aria-modal="true" aria-label=${c(t, e)}>
      <button aria-label=${a("cancel")} @click=${() => void this.run(() => this.close())}><ha-icon icon="mdi:close"></ha-icon></button>
      ${t.image.files.card ? s`<img class="hero" loading="lazy" src=${`/scene_library/catalog/${t.image.files.card}`} alt=${c(t, e)}>` : s`<div class="hero" style=${`background:${p(t)}`}></div>`}
      <h2>${c(t, e)}</h2><div>${(i = t.palette) == null ? void 0 : i.map((r) => s`<span class="dot" style=${`background:${r}`}></span>`)}</div>
      <div class="row"><button aria-label=${a("play")} @click=${() => this.activate(t)}><ha-icon icon="mdi:power"></ha-icon></button>
      <button aria-label=${a("preview")} @click=${() => void this.run(() => {
      var r;
      return n(this.hass).call("scene/preview", { scene: t.id, target: (r = this.target) == null ? void 0 : r.target });
    })}><ha-icon icon="mdi:eye"></ha-icon></button>
      <button aria-label=${a("add")} @click=${() => void this.run(() => {
      var r;
      return n(this.hass).call("scene/save", { scene: t.id, target: (r = this.target) == null ? void 0 : r.target });
    })}><ha-icon icon="mdi:plus"></ha-icon></button>
      <button aria-label=${a("favourites")} aria-pressed=${this.favourites.includes(t.id)}
        @click=${() => void this.run(() => n(this.hass).call("favourite/toggle", { scene: t.id }))}><ha-icon icon="mdi:heart"></ha-icon></button></div>
      ${t.image.credit ? s`<p><a href=${t.image.credit.page} target="_blank" rel="noopener noreferrer">${t.image.credit.author}</a> · ${t.image.credit.license}</p>` : l}
    </section>`;
  }
};
h.properties = {
  hass: { attribute: !1 },
  target: { attribute: !1 },
  favourites: { attribute: !1 },
  scenes: { state: !0 },
  query: { state: !0 },
  category: { state: !0 },
  detail: { state: !0 },
  error: { state: !0 },
  page: { state: !0 },
  recommended: { state: !0 }
}, h.styles = [$, f`
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(110px,1fr)); gap:14px; padding:16px 0 }
    .tile { display:grid; gap:6px; justify-items:center; background:none; border:none; position:relative }
    .picture { width:80px; height:80px; border-radius:50%; display:grid; place-items:center; color:#17212b }
    .tile span:last-child { max-width:110px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical }
    .play { position:absolute; right:6px; top:54px; border-radius:50%; background:var(--sl-surface); padding:3px }
    .detail { position:fixed; inset:10% 10%; z-index:20; padding:20px; overflow:auto; background:var(--sl-surface); border:1px solid var(--sl-divider); border-radius:20px; box-shadow:0 0 0 100vmax var(--sl-scrim); backdrop-filter:blur(8px) }
    .hero { width:100%; aspect-ratio:8/5; border-radius:16px; object-fit:cover }
    .dot { width:24px; height:24px; border-radius:50%; display:inline-block; margin:4px }
    a { color:var(--sl-accent) } input { width:100% }
    @media(max-width:499px) { .detail { inset:0; border-radius:0 } }
  `];
let u = h;
customElements.define("scene-library-gallery", u);
export {
  u as Gallery
};
