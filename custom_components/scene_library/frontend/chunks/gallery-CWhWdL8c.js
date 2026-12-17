import { i as $, t as m, a as y, c as l, A as o, d as n, e as p, b as s, f as h } from "./room-CMPDMUZf.js";
function f(u, a, r) {
  if (!/^[a-z_]+\.[a-z_]+$/.test(u)) throw new Error("Invalid service");
  return `action: ${u}
data:
  target: ${JSON.stringify(a)}
${Object.entries(r).map(([t, i]) => `  ${JSON.stringify(t)}: ${JSON.stringify(i)}`).join(`
`)}
`;
}
const c = class c extends $ {
  constructor() {
    super(...arguments), this.favourites = [], this.scenes = [], this.recommended = [], this.query = "", this.category = "", this.error = "", this.readOnly = !1, this.page = 0, this.loaded = !1;
  }
  updated(a) {
    this.hass && !this.loaded && (this.loaded = !0, this.run(async () => {
      this.scenes = await l(this.hass).call("catalog/search");
    })), this.hass && this.target && a.has("target") && this.run(async () => {
      this.recommended = await l(this.hass).call("catalog/recommend", { target_id: this.target.id });
    }), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode);
  }
  async run(a) {
    try {
      await a(), this.error = "";
    } catch (r) {
      this.error = String(r);
    }
  }
  activate(a, r = !1) {
    !this.hass || !this.target || this.readOnly || this.run(() => this.hass.callService("scene_library", "activate", {
      target: this.target.target,
      scene: a.id,
      dynamic: r
    }));
  }
  async close() {
    this.hass && await l(this.hass).call("scene/preview_end"), this.detail = void 0;
  }
  tiles(a) {
    const r = this.hass.locale.language;
    return s`<div class="grid" @keydown=${(t) => {
      var g;
      if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(t.key)) return;
      const i = Array.from(t.currentTarget instanceof HTMLElement ? t.currentTarget.querySelectorAll(".tile") : []), e = i.indexOf(t.target), b = t.key === "ArrowRight" ? 1 : t.key === "ArrowLeft" ? -1 : t.key === "ArrowDown" ? 4 : -4;
      (g = i[(e + b + i.length) % i.length]) == null || g.focus(), t.preventDefault();
    }}>${a.map((t) => s`
      <div style="position:relative"><button class="tile" aria-label=${n(t, r)} @click=${() => {
      this.detail = t;
    }}>
        <span class="picture" style=${`background:${p(t)}`}>
          ${t.image.files.thumb ? o : s`<ha-icon icon=${t.type === "effect" ? "mdi:creation" : t.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon>`}
        </span><span>${n(t, r)}</span>
      </button>${t.palette && !this.readOnly ? s`<button class="play" aria-label=${`${h(r, "play")} ${n(t, r)}`} @click=${() => this.activate(t, !0)}><ha-icon icon="mdi:play"></ha-icon></button>` : o}</div>
    `)}</div>`;
  }
  render() {
    if (!this.hass) return o;
    const a = this.hass.locale.language, r = (i) => h(a, i), t = this.scenes.filter((i) => (!this.category || i.category === this.category) && Object.values(i.name).some((e) => e.toLowerCase().includes(this.query.toLowerCase())));
    return s`<input type="search" aria-label=${r("search")} placeholder=${r("search")} .value=${this.query}
      @input=${(i) => {
      this.query = i.target.value, this.page = 0;
    }}>
      <nav><button @click=${() => {
      this.category = "", this.page = 0;
    }}>${r("all")}</button>
        ${[...new Set(this.scenes.map((i) => i.category))].map((i) => s`<button aria-pressed=${this.category === i}
          @click=${() => {
      this.category = i, this.page = 0;
    }}>${i}</button>`)}</nav>
      ${this.error ? s`<div class="error" role="alert">${this.error}</div>` : o}
      ${!this.query && !this.category ? s`<h3>${r("recommended")}</h3>${this.tiles(this.recommended)}` : o}
      ${this.tiles(t.slice(this.page * 48, (this.page + 1) * 48))}
      <nav>${Array.from({ length: Math.ceil(t.length / 48) }, (i, e) => s`<button aria-label=${String(e + 1)}
        aria-pressed=${e === this.page} @click=${() => {
      this.page = e;
    }}>${e + 1}</button>`)}</nav>
      ${this.detail ? this.renderDetail(this.detail) : o}`;
  }
  renderDetail(a) {
    var i;
    const r = this.hass.locale.language, t = (e) => h(r, e);
    return s`<section class="detail" role="dialog" aria-modal="true" aria-label=${n(a, r)}>
      <button aria-label=${t("cancel")} @click=${() => void this.run(() => this.close())}><ha-icon icon="mdi:close"></ha-icon></button>
      ${a.image.files.card ? s`<img class="hero" loading="lazy" src=${`/scene_library/catalog/${a.image.files.card}`} alt=${n(a, r)}>` : s`<div class="hero" style=${`background:${p(a)}`}></div>`}
      <h2>${n(a, r)}</h2><div>${(i = a.palette) == null ? void 0 : i.map((e) => s`<span class="dot" style=${`background:${e}`}></span>`)}</div>
      ${this.readOnly ? o : s`<div class="row"><button aria-label=${t("play")} @click=${() => this.activate(a)}><ha-icon icon="mdi:power"></ha-icon></button>
      <button aria-label=${t("preview")} @click=${() => void this.run(() => {
      var e;
      return l(this.hass).call("scene/preview", { scene: a.id, target: (e = this.target) == null ? void 0 : e.target });
    })}><ha-icon icon="mdi:eye"></ha-icon></button>
      <button aria-label=${t("add")} @click=${() => void this.run(() => {
      var e;
      return l(this.hass).call("scene/save", { scene: a.id, target: (e = this.target) == null ? void 0 : e.target });
    })}><ha-icon icon="mdi:plus"></ha-icon></button>
      <button aria-label=${t("favourites")} aria-pressed=${this.favourites.includes(a.id)}
        @click=${() => void this.run(() => l(this.hass).call("favourite/toggle", { scene: a.id }))}><ha-icon icon="mdi:heart"></ha-icon></button>
      <button aria-label=${t("copy")} @click=${() => void this.run(() => {
      var e;
      return navigator.clipboard.writeText(f("scene_library.activate", ((e = this.target) == null ? void 0 : e.target) ?? {}, { scene: a.id }));
    })}>
        <ha-icon icon="mdi:robot"></ha-icon></button></div>`}
      ${a.image.credit ? s`<p><a href=${a.image.credit.page} target="_blank" rel="noopener noreferrer">${a.image.credit.author}</a> · ${a.image.credit.license}</p>` : o}
    </section>`;
  }
};
c.properties = {
  hass: { attribute: !1 },
  target: { attribute: !1 },
  favourites: { attribute: !1 },
  scenes: { state: !0 },
  query: { state: !0 },
  category: { state: !0 },
  detail: { state: !0 },
  error: { state: !0 },
  page: { state: !0 },
  recommended: { state: !0 },
  readOnly: { type: Boolean }
}, c.styles = [m, y`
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
let d = c;
customElements.define("scene-library-gallery", d);
export {
  d as Gallery
};
