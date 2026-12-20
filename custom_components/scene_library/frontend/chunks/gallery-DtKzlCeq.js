import { i as j, t as D, m as K, a as E, c as $, d as N, f as k, j as G, o as I, A as n, k as b, p as C, b as i, q as L, w as U, x as P, y as _, z as O } from "./room-RcmlAQrf.js";
const S = class S extends j {
  constructor() {
    super(...arguments), this.favourites = [], this.scenes = [], this.recommended = [], this.query = "", this.category = "", this.error = "", this.readOnly = !1, this.config = {}, this.targets = [], this.savedScenes = {}, this.selected = /* @__PURE__ */ new Set(), this.selectedRooms = /* @__PURE__ */ new Set(), this.selecting = !1, this.roomSheet = !1, this.mood = "", this.styleFilter = "", this.favouritesOnly = !1, this.busy = !1, this.startRow = 0, this.visibleRows = 7, this.columns = 3, this.loaded = !1, this.recommendationTarget = "", this.previewActive = !1, this.tileRowHeight = 154;
  }
  connectedCallback() {
    super.connectedCallback(), this.observeGallery();
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.galleryResizeObserver) == null || t.disconnect(), this.galleryResizeObserver = void 0, this.detail && this.hass && this.run(() => this.close());
  }
  willUpdate(t) {
    t.has("config") && (!this.option("gallery.show_search", !0) && this.query && (this.query = "", this.startRow = 0), this.option("gallery.allow_multi_room_add", !0) || (this.roomSheet = !1));
  }
  updated(t) {
    var r, h, c;
    const e = (r = this.shadowRoot) == null ? void 0 : r.querySelector(".gallery-scroll");
    this.observeGallery(), ["scenes", "query", "category", "mood", "styleFilter", "favouritesOnly", "favourites"].some((o) => t.has(o)) && (e && (e.scrollTop = 0), this.startRow = 0), this.measureGallery(), this.hass && !this.loaded && (this.loaded = !0, this.run(async () => {
      this.scenes = await $(this.hass).call("catalog/search");
    })), this.hass && this.target && this.recommendationTarget !== this.target.id && (this.recommendationTarget = this.target.id, this.run(async () => {
      this.recommended = await $(this.hass).call("catalog/recommend", { target_id: this.target.id });
    })), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode), (t.has("detail") && this.detail || t.has("roomSheet") && this.roomSheet) && ((c = (h = this.shadowRoot) == null ? void 0 : h.querySelector(".detail button")) == null || c.focus());
  }
  observeGallery() {
    var e;
    const t = (e = this.shadowRoot) == null ? void 0 : e.querySelector(".gallery-scroll");
    t && !this.galleryResizeObserver && typeof ResizeObserver < "u" && (this.galleryResizeObserver = new ResizeObserver(() => this.measureGallery()), this.galleryResizeObserver.observe(t));
  }
  measureGallery() {
    var d, f;
    const t = (d = this.shadowRoot) == null ? void 0 : d.querySelector(".gallery-scroll"), e = (f = this.shadowRoot) == null ? void 0 : f.querySelector(".virtual-grid");
    if (!t) return;
    const r = e ? getComputedStyle(e).gridTemplateColumns : "", h = r && r !== "none" ? r.split(/\s+/).length : Math.max(1, Math.floor((((e == null ? void 0 : e.clientWidth) || t.clientWidth || 420) + 14) / 124)), c = Math.max(1, Math.ceil((t.clientHeight || 420) / this.tileRowHeight) + 4), o = Math.max(0, Math.floor(t.scrollTop / this.tileRowHeight) - 2);
    this.columns !== h && (this.columns = h), this.visibleRows !== c && (this.visibleRows = c), this.startRow !== o && (this.startRow = o);
  }
  async run(t) {
    var e;
    try {
      await t(), this.error = "";
    } catch (r) {
      this.error = N((e = this.hass) == null ? void 0 : e.locale.language, r);
    }
  }
  activate(t, e = !1) {
    !this.hass || !this.target || this.readOnly || this.run(() => this.hass.callService("scene_library", "activate", {
      target: this.target.target,
      scene: t.id,
      dynamic: e
    }));
  }
  async close() {
    var t;
    this.hass && (this.option("gallery.allow_preview", !0) || this.previewActive) && (await $(this.hass).call("scene/preview_end"), this.previewActive = !1), this.detail = void 0, await this.updateComplete, (t = this.returnFocus) == null || t.focus();
  }
  async preview(t) {
    var e;
    !this.hass || this.readOnly || !this.option("gallery.allow_preview", !0) || (await $(this.hass).call("scene/preview", { scene: t.id, target: (e = this.target) == null ? void 0 : e.target }), this.previewActive = !0);
  }
  dialogKeys(t) {
    var c, o;
    if (t.key === "Escape") {
      this.roomSheet ? this.roomSheet = !1 : this.run(() => this.close());
      return;
    }
    if (t.key !== "Tab") return;
    const e = t.currentTarget, r = Array.from(e.querySelectorAll("button:not([disabled]),input,a[href]")), h = r.indexOf(this.shadowRoot.activeElement);
    t.shiftKey && h <= 0 ? ((c = r.at(-1)) == null || c.focus(), t.preventDefault()) : !t.shiftKey && h === r.length - 1 && ((o = r[0]) == null || o.focus(), t.preventDefault());
  }
  async addSelected() {
    if (!(this.readOnly || !this.option("gallery.allow_add", !0) || this.busy || !this.selected.size || !this.selectedRooms.size)) {
      this.busy = !0;
      try {
        const t = this.option("gallery.allow_multi_room_add", !0) ? this.targets.filter((e) => this.selectedRooms.has(e.id)) : this.target && this.selectedRooms.has(this.target.id) ? [this.target] : [];
        if (!t.length) throw new Error(k(this.hass.locale.language, "target_unavailable"));
        for (const e of t)
          for (const r of this.selected) await $(this.hass).call("scene/save", { target: e.target, scene: r });
        this.selected = /* @__PURE__ */ new Set(), this.roomSheet = !1, this.selecting = !1;
      } finally {
        this.busy = !1;
      }
    }
  }
  option(t, e) {
    return G(this.config, t) ?? e;
  }
  async chooseRooms() {
    !this.target || this.readOnly || !this.option("gallery.allow_add", !0) || (this.selectedRooms = /* @__PURE__ */ new Set([this.target.id]), this.option("gallery.allow_multi_room_add", !0) ? this.roomSheet = !0 : await this.addSelected());
  }
  tiles(t, e = !1, r = !1, h = 0, c = t) {
    const o = this.hass.locale.language, d = this.target, f = this.option("appearance.image_quality", "thumb");
    return i`<div class=${e ? "horizontal" : r ? "virtual-grid" : "grid"}
      @keydown=${(a) => void this.tileKeys(a, e, r, c, h)}>${t.map((a, m) => {
      var x;
      const p = I(a, f);
      return i`
      <div class=${this.selected.has(a.id) ? "selected" : ""} style="position:relative"><button class="tile" data-scene-index=${h + m}
        aria-label=${b(a, o)} aria-pressed=${this.selecting ? String(this.selected.has(a.id)) : n} @click=${(u) => {
        if (this.selecting && !this.readOnly && this.option("gallery.allow_add", !0)) {
          const g = new Set(this.selected);
          g.delete(a.id) || g.add(a.id), this.selected = g;
        } else
          this.returnFocus = u.currentTarget, this.detail = a;
      }}>
        <span class="picture" style=${p ? n : `background:${C(a)}`}>
          ${p ? i`<img loading="lazy" src=${p} alt="">` : i`<ha-icon icon=${a.type === "effect" ? "mdi:creation" : a.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon>`}
        </span><span>${b(a, o)}</span>
      </button>${Object.values(this.savedScenes).some((u) => u.scene === a.id) ? i`<span class="added">✓ ${Object.values(this.savedScenes).filter((u) => u.scene === a.id).length}</span>` : n}
      ${a.palette && !this.readOnly ? i`<button class="play" aria-label=${`${k(o, "play")} ${b(a, o)}`} @click=${() => this.activate(a, !0)}><ha-icon icon="mdi:play"></ha-icon></button>` : n}
      ${d && !this.readOnly && (((x = a.palette) == null ? void 0 : x.length) ?? 0) > 1 ? L(
        JSON.stringify([d.target, a.id]),
        U(
          o,
          b(a, o),
          { speed: 3, brightness: a.brightness },
          (u) => {
            var g;
            this.hass && !this.readOnly && ((g = this.target) == null ? void 0 : g.id) === d.id && this.run(() => this.hass.callService("scene_library", "play", { target: d.target, scene: a.id, ...u }));
          },
          (u) => {
            var g;
            !this.readOnly && ((g = this.target) == null ? void 0 : g.id) === d.id && this.run(() => O("scene_library.play", d.target, { scene: a.id, ...u }));
          }
        )
      ) : n}</div>
    `;
    })}</div>`;
  }
  async tileKeys(t, e, r, h, c) {
    var u, g, R, w;
    if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(t.key)) return;
    const o = t.currentTarget, d = t.target.closest(".tile");
    if (!d || e && (t.key === "ArrowUp" || t.key === "ArrowDown")) return;
    const f = Number(d.dataset.sceneIndex), a = r ? this.columns : Math.max(
      1,
      (getComputedStyle(o).gridTemplateColumns.match(/\S+/g) || []).length || 4
    ), m = t.key === "ArrowRight" ? 1 : t.key === "ArrowLeft" ? -1 : t.key === "ArrowDown" ? a : -a, p = (f + m + h.length) % h.length;
    if (t.preventDefault(), r) {
      const v = (u = this.shadowRoot) == null ? void 0 : u.querySelector(".gallery-scroll");
      v && (v.scrollTop = Math.max(0, Math.floor(p / a) * this.tileRowHeight - 2 * this.tileRowHeight)), this.startRow = Math.max(0, Math.floor(p / a) - 2), await this.updateComplete, (R = (g = this.shadowRoot) == null ? void 0 : g.querySelector(`.virtual-grid .tile[data-scene-index="${p}"]`)) == null || R.focus();
      return;
    }
    (w = Array.from(o.querySelectorAll(".tile")).find((v) => Number(v.dataset.sceneIndex) === p)) == null || w.focus();
  }
  render() {
    var M;
    if (!this.hass) return n;
    const t = this.hass.locale.language, e = (s) => k(t, s), r = ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], h = this.option("gallery.rows", r), c = Array.isArray(h) ? h.filter((s) => typeof s == "string") : r, o = this.option("gallery.categories", []), d = Array.isArray(o) ? o.filter((s) => typeof s == "string") : [], f = [...new Set(this.scenes.map((s) => s.category))].filter((s) => !d.length || d.includes(s)), a = this.scenes.filter((s) => (!this.category || s.category === this.category) && (!this.mood || s.moods.includes(this.mood)) && (!this.styleFilter || s.style === this.styleFilter) && (!this.favouritesOnly || this.favourites.includes(s.id)) && Object.values(s.name).some((l) => l.toLowerCase().includes(this.query.toLowerCase()))), m = Math.ceil(a.length / this.columns), p = Math.min(this.startRow, Math.max(0, m - 1)), x = Math.min(m, p + this.visibleRows), u = p * this.columns, g = a.slice(u, x * this.columns), R = m ? m * 140 + (m - 1) * 14 : 0, w = Math.ceil(g.length / this.columns), v = w ? w * 140 + (w - 1) * 14 : 0, q = p * this.tileRowHeight, T = Math.max(0, R - q - v), F = !this.query && !this.category && !this.mood && !this.styleFilter && !this.favouritesOnly, z = this.scenes.filter((s) => P(s)).slice(0, 12), H = F ? c.map((s) => {
      switch (s) {
        case "for_this_room":
          return i`<section class="gallery-row" data-gallery-row=${s}><h3>${e("recommended")}</h3>${this.tiles(this.recommended, !0)}</section>`;
        case "in_season":
          return z.length ? i`<section class="gallery-row" data-gallery-row=${s}><h3>${e("seasons")}</h3>${this.tiles(z, !0)}</section>` : n;
        case "fan_favourites": {
          const l = this.scenes.filter((y) => y.fanFavourite);
          return l.length ? i`<section class="gallery-row" data-gallery-row=${s}><h3>${e("fan_favourites")}</h3>${this.tiles(l, !0)}</section>` : n;
        }
        case "recipes": {
          const l = this.scenes.filter((y) => y.category === "everyday");
          return l.length ? i`<section class="gallery-row" data-gallery-row=${s}><h3>${e("recipes")}</h3>${this.tiles(l, !0)}</section>` : n;
        }
        case "moods":
          return i`<section class="gallery-row" data-gallery-row=${s}><h3>${e("moods")}</h3><nav>${Object.entries({ cozy: "sofa", party: "party-popper", calm: "leaf", energize: "lightning-bolt", focus: "target", romantic: "heart", playful: "balloon", dreamy: "weather-night" }).map(([l, y]) => i`
          <button aria-label=${_(t, l)} @click=${() => {
            this.mood = l, this.startRow = 0;
          }}><ha-icon icon=${`mdi:${y}`}></ha-icon></button>`)}</nav></section>`;
        case "occasions": {
          const l = this.scenes.filter((y) => y.category === "holidays");
          return l.length ? i`<section class="gallery-row" data-gallery-row=${s}><h3>${e("occasions")}</h3><nav>${l.map((y) => i`<button @click=${() => {
            this.query = y.name[t.startsWith("nl") ? "nl" : "en"], this.startRow = 0;
          }}>${b(y, t)}</button>`)}</nav></section>` : n;
        }
        case "styles": {
          const l = [...new Set(this.scenes.map((y) => y.style))];
          return l.length ? i`<section class="gallery-row" data-gallery-row=${s}><h3>${e("styles")}</h3><nav>${l.map((y) => i`<button @click=${() => {
            this.styleFilter = y, this.startRow = 0;
          }}>${_(t, y)}</button>`)}</nav></section>` : n;
        }
        case "categories":
          return i`<section class="gallery-row" data-gallery-row=${s}><nav>${f.map((l) => i`<button aria-pressed=${this.category === l}
          @click=${() => {
            this.category = l, this.startRow = 0;
          }}>${_(t, l)}</button>`)}</nav></section>`;
        default:
          return n;
      }
    }) : n;
    return i`${this.option("gallery.show_search", !0) ? i`<input type="search" aria-label=${e("search")} placeholder=${e("search")} .value=${this.query}
      @input=${(s) => {
      this.option("gallery.show_search", !0) && (this.query = s.target.value, this.startRow = 0);
    }}>` : n}
      <nav><button @click=${() => {
      this.category = "", this.mood = "", this.styleFilter = "", this.favouritesOnly = !1, this.startRow = 0;
    }}>${e("all")}</button>
        <button aria-label=${e("favourites")} aria-pressed=${this.favouritesOnly} @click=${() => {
      this.favouritesOnly = !this.favouritesOnly, this.startRow = 0;
    }}><ha-icon icon="mdi:heart"></ha-icon></button>
        ${!this.readOnly && this.option("gallery.allow_add", !0) ? i`<button aria-label=${e("selected")} aria-pressed=${this.selecting} @click=${() => {
      this.selecting = !this.selecting;
    }}><ha-icon icon="mdi:checkbox-multiple-marked-outline"></ha-icon></button>` : n}</nav>
      ${this.error ? i`<div class="error" role="alert">${this.error}</div>` : n}
      ${H}
      <div class="gallery-scroll" role="region" aria-label=${e("gallery")} tabindex="0" @scroll=${() => this.measureGallery()}>
        <div class="virtual-spacer" aria-hidden="true" style=${`height:${q}px`}></div>
        ${this.tiles(g, !1, !0, u, a)}
        <div class="virtual-spacer" aria-hidden="true" style=${`height:${T}px`}></div>
      </div>
      ${!this.readOnly && this.option("gallery.allow_add", !0) && this.selected.size && !this.roomSheet ? i`<div class="sticky"><button ?disabled=${this.busy || !this.target} @click=${() => void this.run(() => this.chooseRooms())}>${e("add")} ${this.selected.size} → ${((M = this.target) == null ? void 0 : M.name) ?? e("rooms")}</button></div>` : n}
      ${this.detail ? this.renderDetail(this.detail) : n}
      ${this.roomSheet && !this.readOnly && this.option("gallery.allow_add", !0) && this.option("gallery.allow_multi_room_add", !0) ? i`<section class="detail" role="dialog" aria-modal="true" aria-label=${e("rooms")} @keydown=${this.dialogKeys}>
        <button aria-label=${e("cancel")} @click=${() => {
      this.roomSheet = !1;
    }}><ha-icon icon="mdi:close"></ha-icon></button>
        ${this.targets.map((s) => i`<label><input type="checkbox" .checked=${this.selectedRooms.has(s.id)} @change=${() => {
      const l = new Set(this.selectedRooms);
      l.delete(s.id) || l.add(s.id), this.selectedRooms = l;
    }}><ha-icon icon="mdi:lightbulb-group"></ha-icon>${s.name}</label>`)}
        <button ?disabled=${this.busy || !this.selectedRooms.size} @click=${() => void this.run(() => this.addSelected())}>${e("add")} ${this.selected.size}</button>
      </section>` : n}`;
  }
  renderDetail(t) {
    var h, c;
    const e = this.hass.locale.language, r = (o) => k(e, o);
    return i`<section class="detail" role="dialog" aria-modal="true" aria-label=${b(t, e)} @keydown=${this.dialogKeys}>
      <button aria-label=${r("cancel")} @click=${() => void this.run(() => this.close())}><ha-icon icon="mdi:close"></ha-icon></button>
      ${t.image.files.card ? i`<img class="hero" loading="lazy" src=${`/scene_library/catalog/${t.image.files.card}`} alt=${b(t, e)}>` : i`<div class="hero" style=${`background:${C(t)}`}></div>`}
      <h2>${b(t, e)}</h2><div>${(h = t.palette) == null ? void 0 : h.map((o) => i`<span class="dot" style=${`background:${o}`}></span>`)}</div>
      ${this.readOnly ? n : i`<div class="row"><button aria-label=${r("play")} @click=${() => this.activate(t)}><ha-icon icon="mdi:power"></ha-icon></button>
      ${this.option("gallery.allow_preview", !0) ? i`<button aria-label=${r("preview")} @click=${() => void this.run(() => this.preview(t))}><ha-icon icon="mdi:eye"></ha-icon></button>` : n}
      ${this.option("gallery.allow_add", !0) ? i`<button aria-label=${r("add")} ?disabled=${!this.target} @click=${() => void this.run(async () => {
      await this.close(), this.selected = /* @__PURE__ */ new Set([t.id]), await this.chooseRooms();
    })}><ha-icon icon="mdi:plus"></ha-icon></button>` : n}
      <button aria-label=${r("favourites")} aria-pressed=${this.favourites.includes(t.id)}
        @click=${() => void this.run(() => $(this.hass).call("favourite/toggle", { scene: t.id }))}><ha-icon icon="mdi:heart"></ha-icon></button>
      <button aria-label=${r("copy")} @click=${() => void this.run(() => {
      var o;
      return O("scene_library.activate", ((o = this.target) == null ? void 0 : o.target) ?? {}, { scene: t.id });
    })}>
        <ha-icon icon="mdi:robot"></ha-icon></button>
      ${this.target && ((c = t.palette) != null && c.length) ? i`<button aria-label=${r("copy_play")} @click=${() => {
      this.target && !this.readOnly && this.run(() => O("scene_library.activate", this.target.target, { scene: t.id, dynamic: !0 }));
    }}><ha-icon icon="mdi:content-copy"></ha-icon></button>` : n}</div>`}
      ${t.image.credit ? i`<p><a href=${t.image.credit.page} target="_blank" rel="noopener noreferrer">${t.image.credit.author}</a> · ${t.image.credit.license}</p>` : n}
    </section>`;
  }
};
S.properties = {
  hass: { attribute: !1 },
  target: { attribute: !1 },
  favourites: { attribute: !1 },
  scenes: { state: !0 },
  query: { state: !0 },
  category: { state: !0 },
  detail: { state: !0 },
  error: { state: !0 },
  recommended: { state: !0 },
  readOnly: { type: Boolean },
  targets: { attribute: !1 },
  savedScenes: { attribute: !1 },
  selected: { state: !0 },
  selecting: { state: !0 },
  roomSheet: { state: !0 },
  selectedRooms: { state: !0 },
  mood: { state: !0 },
  styleFilter: { state: !0 },
  favouritesOnly: { state: !0 },
  busy: { state: !0 },
  config: { attribute: !1 },
  startRow: { state: !0 },
  visibleRows: { state: !0 },
  columns: { state: !0 }
}, S.styles = [D, K, E`
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(110px,1fr)); gap:14px; padding:16px 0 }
    .tile { display:grid; gap:6px; justify-items:center; background:none; border:none; position:relative }
    .picture { width:80px; height:80px; border-radius:50%; display:grid; place-items:center; color:#17212b }
    .picture img { width:100%; height:100%; border-radius:inherit; object-fit:cover }
    .tile span:last-child { max-width:110px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical }
    .play { position:absolute; right:6px; top:54px; border-radius:50%; background:var(--sl-surface); padding:3px }
    .gallery-scroll { height:min(70vh,640px); min-height:300px; overflow:auto; overscroll-behavior:contain }
    .virtual-spacer { pointer-events:none }
    .virtual-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(110px,1fr)); gap:14px }
    .virtual-grid>div { height:140px }
    .virtual-grid .tile { width:100%; height:100%; align-content:start }
    .detail { position:fixed; inset:10% 10%; z-index:20; padding:20px; overflow:auto; background:var(--sl-surface); border:1px solid var(--sl-divider); border-radius:20px; box-shadow:0 0 0 100vmax var(--sl-scrim); backdrop-filter:blur(8px) }
    .hero { width:100%; aspect-ratio:8/5; border-radius:16px; object-fit:cover }
    .dot { width:24px; height:24px; border-radius:50%; display:inline-block; margin:4px }
    a { color:var(--sl-accent) } input { width:100% }
    .horizontal{display:flex;overflow-x:auto;gap:14px;padding:12px 0}.horizontal>div{flex:0 0 110px}
    .selected{outline:2px solid var(--sl-accent);border-radius:16px}.added{position:absolute;left:2px;top:0;background:var(--sl-surface);border-radius:10px;padding:2px}
    .sticky{position:sticky;bottom:0;z-index:5;padding:12px;background:var(--sl-surface);border-radius:16px}
    input[type=checkbox]{width:auto}label{display:flex;gap:12px;align-items:center;margin:12px 0}
    @media(max-width:499px) { .detail { inset:0; border-radius:0 } }
  `];
let A = S;
customElements.define("scene-library-gallery", A);
export {
  A as Gallery
};
