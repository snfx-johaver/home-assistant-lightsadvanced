import { i as O, t as A, a as R, c as u, e as y, g as z, A as n, h as d, k as x, b as a, l as q, m } from "./room-DXzom9Z8.js";
function F($, t, e) {
  if (!/^[a-z_]+\.[a-z_]+$/.test($)) throw new Error("Invalid service");
  return `action: ${$}
target: ${JSON.stringify(t)}
data:
${Object.entries(e).map(([o, i]) => `  ${JSON.stringify(o)}: ${JSON.stringify(i)}`).join(`
`)}
`;
}
const f = class f extends O {
  constructor() {
    super(...arguments), this.favourites = [], this.scenes = [], this.recommended = [], this.query = "", this.category = "", this.error = "", this.readOnly = !1, this.config = {}, this.targets = [], this.savedScenes = {}, this.selected = /* @__PURE__ */ new Set(), this.selectedRooms = /* @__PURE__ */ new Set(), this.selecting = !1, this.roomSheet = !1, this.mood = "", this.styleFilter = "", this.favouritesOnly = !1, this.busy = !1, this.page = 0, this.loaded = !1, this.recommendationTarget = "", this.previewActive = !1;
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.detail && this.hass && this.run(() => this.close());
  }
  willUpdate(t) {
    t.has("config") && (!this.option("gallery.show_search", !0) && this.query && (this.query = "", this.page = 0), this.option("gallery.allow_multi_room_add", !0) || (this.roomSheet = !1));
  }
  updated(t) {
    var e, o;
    this.hass && !this.loaded && (this.loaded = !0, this.run(async () => {
      this.scenes = await u(this.hass).call("catalog/search");
    })), this.hass && this.target && this.recommendationTarget !== this.target.id && (this.recommendationTarget = this.target.id, this.run(async () => {
      this.recommended = await u(this.hass).call("catalog/recommend", { target_id: this.target.id });
    })), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode), (t.has("detail") && this.detail || t.has("roomSheet") && this.roomSheet) && ((o = (e = this.shadowRoot) == null ? void 0 : e.querySelector(".detail button")) == null || o.focus());
  }
  async run(t) {
    try {
      await t(), this.error = "";
    } catch (e) {
      this.error = String(e);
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
    this.hass && (this.option("gallery.allow_preview", !0) || this.previewActive) && (await u(this.hass).call("scene/preview_end"), this.previewActive = !1), this.detail = void 0, await this.updateComplete, (t = this.returnFocus) == null || t.focus();
  }
  async preview(t) {
    var e;
    !this.hass || this.readOnly || !this.option("gallery.allow_preview", !0) || (await u(this.hass).call("scene/preview", { scene: t.id, target: (e = this.target) == null ? void 0 : e.target }), this.previewActive = !0);
  }
  dialogKeys(t) {
    var l, c;
    if (t.key === "Escape") {
      this.roomSheet ? this.roomSheet = !1 : this.run(() => this.close());
      return;
    }
    if (t.key !== "Tab") return;
    const e = t.currentTarget, o = Array.from(e.querySelectorAll("button:not([disabled]),input,a[href]")), i = o.indexOf(this.shadowRoot.activeElement);
    t.shiftKey && i <= 0 ? ((l = o.at(-1)) == null || l.focus(), t.preventDefault()) : !t.shiftKey && i === o.length - 1 && ((c = o[0]) == null || c.focus(), t.preventDefault());
  }
  async addSelected() {
    if (!(this.readOnly || !this.option("gallery.allow_add", !0) || this.busy || !this.selected.size || !this.selectedRooms.size)) {
      this.busy = !0;
      try {
        const t = this.option("gallery.allow_multi_room_add", !0) ? this.targets.filter((e) => this.selectedRooms.has(e.id)) : this.target && this.selectedRooms.has(this.target.id) ? [this.target] : [];
        if (!t.length) throw new Error(y(this.hass.locale.language, "target_unavailable"));
        for (const e of t)
          for (const o of this.selected) await u(this.hass).call("scene/save", { target: e.target, scene: o });
        this.selected = /* @__PURE__ */ new Set(), this.roomSheet = !1, this.selecting = !1;
      } finally {
        this.busy = !1;
      }
    }
  }
  option(t, e) {
    return z(this.config, t) ?? e;
  }
  async chooseRooms() {
    !this.target || this.readOnly || !this.option("gallery.allow_add", !0) || (this.selectedRooms = /* @__PURE__ */ new Set([this.target.id]), this.option("gallery.allow_multi_room_add", !0) ? this.roomSheet = !0 : await this.addSelected());
  }
  tiles(t, e = !1) {
    const o = this.hass.locale.language;
    return a`<div class=${e ? "horizontal" : "grid"} @keydown=${(i) => {
      var p;
      if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(i.key)) return;
      const l = Array.from(i.currentTarget instanceof HTMLElement ? i.currentTarget.querySelectorAll(".tile") : []), c = l.indexOf(i.target), g = i.key === "ArrowRight" ? 1 : i.key === "ArrowLeft" ? -1 : i.key === "ArrowDown" ? 4 : -4;
      (p = l[(c + g + l.length) % l.length]) == null || p.focus(), i.preventDefault();
    }}>${t.map((i) => a`
      <div class=${this.selected.has(i.id) ? "selected" : ""} style="position:relative"><button class="tile" aria-label=${d(i, o)} @click=${(l) => {
      if (this.selecting && !this.readOnly && this.option("gallery.allow_add", !0)) {
        const c = new Set(this.selected);
        c.delete(i.id) || c.add(i.id), this.selected = c;
      } else
        this.returnFocus = l.currentTarget, this.detail = i;
    }}>
        <span class="picture" style=${`background:${x(i)}`}>
          ${i.image.files.thumb ? n : a`<ha-icon icon=${i.type === "effect" ? "mdi:creation" : i.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon>`}
        </span><span>${d(i, o)}</span>
      </button>${Object.values(this.savedScenes).some((l) => l.scene === i.id) ? a`<span class="added">✓ ${Object.values(this.savedScenes).filter((l) => l.scene === i.id).length}</span>` : n}
      ${i.palette && !this.readOnly ? a`<button class="play" aria-label=${`${y(o, "play")} ${d(i, o)}`} @click=${() => this.activate(i, !0)}><ha-icon icon="mdi:play"></ha-icon></button>` : n}</div>
    `)}</div>`;
  }
  render() {
    var k;
    if (!this.hass) return n;
    const t = this.hass.locale.language, e = (s) => y(t, s), o = ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], i = this.option("gallery.rows", o), l = Array.isArray(i) ? i.filter((s) => typeof s == "string") : o, c = this.option("gallery.categories", []), g = Array.isArray(c) ? c.filter((s) => typeof s == "string") : [], p = [...new Set(this.scenes.map((s) => s.category))].filter((s) => !g.length || g.includes(s)), v = this.scenes.filter((s) => (!this.category || s.category === this.category) && (!this.mood || s.moods.includes(this.mood)) && (!this.styleFilter || s.style === this.styleFilter) && (!this.favouritesOnly || this.favourites.includes(s.id)) && Object.values(s.name).some((r) => r.toLowerCase().includes(this.query.toLowerCase()))), _ = !this.query && !this.category && !this.mood && !this.styleFilter && !this.favouritesOnly, w = this.scenes.filter((s) => q(s)).slice(0, 12), S = _ ? l.map((s) => {
      switch (s) {
        case "for_this_room":
          return a`<section class="gallery-row" data-gallery-row=${s}><h3>${e("recommended")}</h3>${this.tiles(this.recommended, !0)}</section>`;
        case "in_season":
          return w.length ? a`<section class="gallery-row" data-gallery-row=${s}><h3>${e("seasons")}</h3>${this.tiles(w, !0)}</section>` : n;
        case "fan_favourites": {
          const r = this.scenes.filter((h) => h.fanFavourite);
          return r.length ? a`<section class="gallery-row" data-gallery-row=${s}><h3>${e("fan_favourites")}</h3>${this.tiles(r, !0)}</section>` : n;
        }
        case "recipes": {
          const r = this.scenes.filter((h) => h.category === "everyday");
          return r.length ? a`<section class="gallery-row" data-gallery-row=${s}><h3>${e("recipes")}</h3>${this.tiles(r, !0)}</section>` : n;
        }
        case "moods":
          return a`<section class="gallery-row" data-gallery-row=${s}><h3>${e("moods")}</h3><nav>${Object.entries({ cozy: "sofa", party: "party-popper", calm: "leaf", energize: "lightning-bolt", focus: "target", romantic: "heart", playful: "balloon", dreamy: "weather-night" }).map(([r, h]) => a`
          <button aria-label=${m(t, r)} @click=${() => {
            this.mood = r, this.page = 0;
          }}><ha-icon icon=${`mdi:${h}`}></ha-icon></button>`)}</nav></section>`;
        case "occasions": {
          const r = this.scenes.filter((h) => h.category === "holidays");
          return r.length ? a`<section class="gallery-row" data-gallery-row=${s}><h3>${e("occasions")}</h3><nav>${r.map((h) => a`<button @click=${() => {
            this.query = h.name[t.startsWith("nl") ? "nl" : "en"], this.page = 0;
          }}>${d(h, t)}</button>`)}</nav></section>` : n;
        }
        case "styles": {
          const r = [...new Set(this.scenes.map((h) => h.style))];
          return r.length ? a`<section class="gallery-row" data-gallery-row=${s}><h3>${e("styles")}</h3><nav>${r.map((h) => a`<button @click=${() => {
            this.styleFilter = h, this.page = 0;
          }}>${m(t, h)}</button>`)}</nav></section>` : n;
        }
        case "categories":
          return a`<section class="gallery-row" data-gallery-row=${s}><nav>${p.map((r) => a`<button aria-pressed=${this.category === r}
          @click=${() => {
            this.category = r, this.page = 0;
          }}>${m(t, r)}</button>`)}</nav></section>`;
        default:
          return n;
      }
    }) : n;
    return a`${this.option("gallery.show_search", !0) ? a`<input type="search" aria-label=${e("search")} placeholder=${e("search")} .value=${this.query}
      @input=${(s) => {
      this.option("gallery.show_search", !0) && (this.query = s.target.value, this.page = 0);
    }}>` : n}
      <nav><button @click=${() => {
      this.category = "", this.mood = "", this.styleFilter = "", this.favouritesOnly = !1, this.page = 0;
    }}>${e("all")}</button>
        <button aria-label=${e("favourites")} aria-pressed=${this.favouritesOnly} @click=${() => {
      this.favouritesOnly = !this.favouritesOnly, this.page = 0;
    }}><ha-icon icon="mdi:heart"></ha-icon></button>
        ${!this.readOnly && this.option("gallery.allow_add", !0) ? a`<button aria-label=${e("selected")} aria-pressed=${this.selecting} @click=${() => {
      this.selecting = !this.selecting;
    }}><ha-icon icon="mdi:checkbox-multiple-marked-outline"></ha-icon></button>` : n}</nav>
      ${this.error ? a`<div class="error" role="alert">${this.error}</div>` : n}
      ${S}
      ${this.tiles(v.slice(this.page * 48, (this.page + 1) * 48))}
      <nav>${Array.from({ length: Math.ceil(v.length / 48) }, (s, r) => a`<button aria-label=${String(r + 1)}
        aria-pressed=${r === this.page} @click=${() => {
      this.page = r;
    }}>${r + 1}</button>`)}</nav>
      ${!this.readOnly && this.option("gallery.allow_add", !0) && this.selected.size && !this.roomSheet ? a`<div class="sticky"><button ?disabled=${this.busy || !this.target} @click=${() => void this.run(() => this.chooseRooms())}>${e("add")} ${this.selected.size} → ${((k = this.target) == null ? void 0 : k.name) ?? e("rooms")}</button></div>` : n}
      ${this.detail ? this.renderDetail(this.detail) : n}
      ${this.roomSheet && !this.readOnly && this.option("gallery.allow_add", !0) && this.option("gallery.allow_multi_room_add", !0) ? a`<section class="detail" role="dialog" aria-modal="true" aria-label=${e("rooms")} @keydown=${this.dialogKeys}>
        <button aria-label=${e("cancel")} @click=${() => {
      this.roomSheet = !1;
    }}><ha-icon icon="mdi:close"></ha-icon></button>
        ${this.targets.map((s) => a`<label><input type="checkbox" .checked=${this.selectedRooms.has(s.id)} @change=${() => {
      const r = new Set(this.selectedRooms);
      r.delete(s.id) || r.add(s.id), this.selectedRooms = r;
    }}><ha-icon icon="mdi:lightbulb-group"></ha-icon>${s.name}</label>`)}
        <button ?disabled=${this.busy || !this.selectedRooms.size} @click=${() => void this.run(() => this.addSelected())}>${e("add")} ${this.selected.size}</button>
      </section>` : n}`;
  }
  renderDetail(t) {
    var i;
    const e = this.hass.locale.language, o = (l) => y(e, l);
    return a`<section class="detail" role="dialog" aria-modal="true" aria-label=${d(t, e)} @keydown=${this.dialogKeys}>
      <button aria-label=${o("cancel")} @click=${() => void this.run(() => this.close())}><ha-icon icon="mdi:close"></ha-icon></button>
      ${t.image.files.card ? a`<img class="hero" loading="lazy" src=${`/scene_library/catalog/${t.image.files.card}`} alt=${d(t, e)}>` : a`<div class="hero" style=${`background:${x(t)}`}></div>`}
      <h2>${d(t, e)}</h2><div>${(i = t.palette) == null ? void 0 : i.map((l) => a`<span class="dot" style=${`background:${l}`}></span>`)}</div>
      ${this.readOnly ? n : a`<div class="row"><button aria-label=${o("play")} @click=${() => this.activate(t)}><ha-icon icon="mdi:power"></ha-icon></button>
      ${this.option("gallery.allow_preview", !0) ? a`<button aria-label=${o("preview")} @click=${() => void this.run(() => this.preview(t))}><ha-icon icon="mdi:eye"></ha-icon></button>` : n}
      ${this.option("gallery.allow_add", !0) ? a`<button aria-label=${o("add")} ?disabled=${!this.target} @click=${() => void this.run(async () => {
      await this.close(), this.selected = /* @__PURE__ */ new Set([t.id]), await this.chooseRooms();
    })}><ha-icon icon="mdi:plus"></ha-icon></button>` : n}
      <button aria-label=${o("favourites")} aria-pressed=${this.favourites.includes(t.id)}
        @click=${() => void this.run(() => u(this.hass).call("favourite/toggle", { scene: t.id }))}><ha-icon icon="mdi:heart"></ha-icon></button>
      <button aria-label=${o("copy")} @click=${() => void this.run(() => {
      var l;
      return navigator.clipboard.writeText(F("scene_library.activate", ((l = this.target) == null ? void 0 : l.target) ?? {}, { scene: t.id }));
    })}>
        <ha-icon icon="mdi:robot"></ha-icon></button></div>`}
      ${t.image.credit ? a`<p><a href=${t.image.credit.page} target="_blank" rel="noopener noreferrer">${t.image.credit.author}</a> · ${t.image.credit.license}</p>` : n}
    </section>`;
  }
};
f.properties = {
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
  config: { attribute: !1 }
}, f.styles = [A, R`
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(110px,1fr)); gap:14px; padding:16px 0 }
    .tile { display:grid; gap:6px; justify-items:center; background:none; border:none; position:relative }
    .picture { width:80px; height:80px; border-radius:50%; display:grid; place-items:center; color:#17212b }
    .tile span:last-child { max-width:110px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical }
    .play { position:absolute; right:6px; top:54px; border-radius:50%; background:var(--sl-surface); padding:3px }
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
let b = f;
customElements.define("scene-library-gallery", b);
export {
  b as Gallery
};
