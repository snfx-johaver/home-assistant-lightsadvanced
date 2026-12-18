import { i as x, t as S, a as _, c as u, e as p, g as O, A as n, h as d, k as w, b as i, l as R, m as f } from "./room-BXKwPH3r.js";
function A($, t, e) {
  if (!/^[a-z_]+\.[a-z_]+$/.test($)) throw new Error("Invalid service");
  return `action: ${$}
target: ${JSON.stringify(t)}
data:
${Object.entries(e).map(([o, s]) => `  ${JSON.stringify(o)}: ${JSON.stringify(s)}`).join(`
`)}
`;
}
const y = class y extends x {
  constructor() {
    super(...arguments), this.favourites = [], this.scenes = [], this.recommended = [], this.query = "", this.category = "", this.error = "", this.readOnly = !1, this.config = {}, this.targets = [], this.savedScenes = {}, this.selected = /* @__PURE__ */ new Set(), this.selectedRooms = /* @__PURE__ */ new Set(), this.selecting = !1, this.roomSheet = !1, this.mood = "", this.styleFilter = "", this.favouritesOnly = !1, this.busy = !1, this.page = 0, this.loaded = !1, this.recommendationTarget = "";
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.detail && this.hass && this.run(() => this.close());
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
    this.hass && await u(this.hass).call("scene/preview_end"), this.detail = void 0, await this.updateComplete, (t = this.returnFocus) == null || t.focus();
  }
  dialogKeys(t) {
    var l, h;
    if (t.key === "Escape") {
      this.roomSheet ? this.roomSheet = !1 : this.run(() => this.close());
      return;
    }
    if (t.key !== "Tab") return;
    const e = t.currentTarget, o = Array.from(e.querySelectorAll("button:not([disabled]),input,a[href]")), s = o.indexOf(this.shadowRoot.activeElement);
    t.shiftKey && s <= 0 ? ((l = o.at(-1)) == null || l.focus(), t.preventDefault()) : !t.shiftKey && s === o.length - 1 && ((h = o[0]) == null || h.focus(), t.preventDefault());
  }
  async addSelected() {
    if (!(this.readOnly || !this.option("gallery.allow_add", !0) || this.busy || !this.selected.size || !this.selectedRooms.size)) {
      this.busy = !0;
      try {
        const t = this.option("gallery.allow_multi_room_add", !0) ? this.targets.filter((e) => this.selectedRooms.has(e.id)) : this.target && this.selectedRooms.has(this.target.id) ? [this.target] : [];
        if (!t.length) throw new Error(p(this.hass.locale.language, "target_unavailable"));
        for (const e of t)
          for (const o of this.selected) await u(this.hass).call("scene/save", { target: e.target, scene: o });
        this.selected = /* @__PURE__ */ new Set(), this.roomSheet = !1, this.selecting = !1;
      } finally {
        this.busy = !1;
      }
    }
  }
  option(t, e) {
    return O(this.config, t) ?? e;
  }
  async chooseRooms() {
    !this.target || this.readOnly || !this.option("gallery.allow_add", !0) || (this.selectedRooms = /* @__PURE__ */ new Set([this.target.id]), this.option("gallery.allow_multi_room_add", !0) ? this.roomSheet = !0 : await this.addSelected());
  }
  tiles(t, e = !1) {
    const o = this.hass.locale.language;
    return i`<div class=${e ? "horizontal" : "grid"} @keydown=${(s) => {
      var g;
      if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(s.key)) return;
      const l = Array.from(s.currentTarget instanceof HTMLElement ? s.currentTarget.querySelectorAll(".tile") : []), h = l.indexOf(s.target), m = s.key === "ArrowRight" ? 1 : s.key === "ArrowLeft" ? -1 : s.key === "ArrowDown" ? 4 : -4;
      (g = l[(h + m + l.length) % l.length]) == null || g.focus(), s.preventDefault();
    }}>${t.map((s) => i`
      <div class=${this.selected.has(s.id) ? "selected" : ""} style="position:relative"><button class="tile" aria-label=${d(s, o)} @click=${(l) => {
      if (this.selecting && !this.readOnly && this.option("gallery.allow_add", !0)) {
        const h = new Set(this.selected);
        h.delete(s.id) || h.add(s.id), this.selected = h;
      } else
        this.returnFocus = l.currentTarget, this.detail = s;
    }}>
        <span class="picture" style=${`background:${w(s)}`}>
          ${s.image.files.thumb ? n : i`<ha-icon icon=${s.type === "effect" ? "mdi:creation" : s.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon>`}
        </span><span>${d(s, o)}</span>
      </button>${Object.values(this.savedScenes).some((l) => l.scene === s.id) ? i`<span class="added">✓ ${Object.values(this.savedScenes).filter((l) => l.scene === s.id).length}</span>` : n}
      ${s.palette && !this.readOnly ? i`<button class="play" aria-label=${`${p(o, "play")} ${d(s, o)}`} @click=${() => this.activate(s, !0)}><ha-icon icon="mdi:play"></ha-icon></button>` : n}</div>
    `)}</div>`;
  }
  render() {
    var v;
    if (!this.hass) return n;
    const t = this.hass.locale.language, e = (r) => p(t, r), o = ["for_this_room", "in_season", "fan_favourites", "recipes", "moods", "occasions", "styles", "categories"], s = this.option("gallery.rows", o), l = Array.isArray(s) ? s.filter((r) => typeof r == "string") : o, h = this.scenes.filter((r) => (!this.category || r.category === this.category) && (!this.mood || r.moods.includes(this.mood)) && (!this.styleFilter || r.style === this.styleFilter) && (!this.favouritesOnly || this.favourites.includes(r.id)) && Object.values(r.name).some((a) => a.toLowerCase().includes(this.query.toLowerCase()))), m = !this.query && !this.category && !this.mood && !this.styleFilter && !this.favouritesOnly, g = this.scenes.filter((r) => R(r)).slice(0, 12), k = m ? l.map((r) => {
      switch (r) {
        case "for_this_room":
          return i`<section class="gallery-row" data-gallery-row=${r}><h3>${e("recommended")}</h3>${this.tiles(this.recommended, !0)}</section>`;
        case "in_season":
          return g.length ? i`<section class="gallery-row" data-gallery-row=${r}><h3>${e("seasons")}</h3>${this.tiles(g, !0)}</section>` : n;
        case "fan_favourites": {
          const a = this.scenes.filter((c) => c.fanFavourite);
          return a.length ? i`<section class="gallery-row" data-gallery-row=${r}><h3>${e("fan_favourites")}</h3>${this.tiles(a, !0)}</section>` : n;
        }
        case "recipes": {
          const a = this.scenes.filter((c) => c.category === "everyday");
          return a.length ? i`<section class="gallery-row" data-gallery-row=${r}><h3>${e("recipes")}</h3>${this.tiles(a, !0)}</section>` : n;
        }
        case "moods":
          return i`<section class="gallery-row" data-gallery-row=${r}><h3>${e("moods")}</h3><nav>${Object.entries({ cozy: "sofa", party: "party-popper", calm: "leaf", energize: "lightning-bolt", focus: "target", romantic: "heart", playful: "balloon", dreamy: "weather-night" }).map(([a, c]) => i`
          <button aria-label=${f(t, a)} @click=${() => {
            this.mood = a, this.page = 0;
          }}><ha-icon icon=${`mdi:${c}`}></ha-icon></button>`)}</nav></section>`;
        case "occasions": {
          const a = this.scenes.filter((c) => c.category === "holidays");
          return a.length ? i`<section class="gallery-row" data-gallery-row=${r}><h3>${e("occasions")}</h3><nav>${a.map((c) => i`<button @click=${() => {
            this.query = c.name[t.startsWith("nl") ? "nl" : "en"], this.page = 0;
          }}>${d(c, t)}</button>`)}</nav></section>` : n;
        }
        case "styles": {
          const a = [...new Set(this.scenes.map((c) => c.style))];
          return a.length ? i`<section class="gallery-row" data-gallery-row=${r}><h3>${e("styles")}</h3><nav>${a.map((c) => i`<button @click=${() => {
            this.styleFilter = c, this.page = 0;
          }}>${f(t, c)}</button>`)}</nav></section>` : n;
        }
        case "categories":
          return i`<section class="gallery-row" data-gallery-row=${r}><nav>${[...new Set(this.scenes.map((a) => a.category))].map((a) => i`<button aria-pressed=${this.category === a}
          @click=${() => {
            this.category = a, this.page = 0;
          }}>${f(t, a)}</button>`)}</nav></section>`;
        default:
          return n;
      }
    }) : n;
    return i`${this.option("gallery.show_search", !0) ? i`<input type="search" aria-label=${e("search")} placeholder=${e("search")} .value=${this.query}
      @input=${(r) => {
      this.query = r.target.value, this.page = 0;
    }}>` : n}
      <nav><button @click=${() => {
      this.category = "", this.mood = "", this.styleFilter = "", this.favouritesOnly = !1, this.page = 0;
    }}>${e("all")}</button>
        <button aria-label=${e("favourites")} aria-pressed=${this.favouritesOnly} @click=${() => {
      this.favouritesOnly = !this.favouritesOnly, this.page = 0;
    }}><ha-icon icon="mdi:heart"></ha-icon></button>
        ${!this.readOnly && this.option("gallery.allow_add", !0) ? i`<button aria-label=${e("selected")} aria-pressed=${this.selecting} @click=${() => {
      this.selecting = !this.selecting;
    }}><ha-icon icon="mdi:checkbox-multiple-marked-outline"></ha-icon></button>` : n}</nav>
      ${this.error ? i`<div class="error" role="alert">${this.error}</div>` : n}
      ${k}
      ${this.tiles(h.slice(this.page * 48, (this.page + 1) * 48))}
      <nav>${Array.from({ length: Math.ceil(h.length / 48) }, (r, a) => i`<button aria-label=${String(a + 1)}
        aria-pressed=${a === this.page} @click=${() => {
      this.page = a;
    }}>${a + 1}</button>`)}</nav>
      ${!this.readOnly && this.option("gallery.allow_add", !0) && this.selected.size && !this.roomSheet ? i`<div class="sticky"><button ?disabled=${this.busy || !this.target} @click=${() => void this.run(() => this.chooseRooms())}>${e("add")} ${this.selected.size} → ${((v = this.target) == null ? void 0 : v.name) ?? e("rooms")}</button></div>` : n}
      ${this.detail ? this.renderDetail(this.detail) : n}
      ${this.roomSheet && !this.readOnly && this.option("gallery.allow_add", !0) && this.option("gallery.allow_multi_room_add", !0) ? i`<section class="detail" role="dialog" aria-modal="true" aria-label=${e("rooms")} @keydown=${this.dialogKeys}>
        <button aria-label=${e("cancel")} @click=${() => {
      this.roomSheet = !1;
    }}><ha-icon icon="mdi:close"></ha-icon></button>
        ${this.targets.map((r) => i`<label><input type="checkbox" .checked=${this.selectedRooms.has(r.id)} @change=${() => {
      const a = new Set(this.selectedRooms);
      a.delete(r.id) || a.add(r.id), this.selectedRooms = a;
    }}><ha-icon icon="mdi:lightbulb-group"></ha-icon>${r.name}</label>`)}
        <button ?disabled=${this.busy || !this.selectedRooms.size} @click=${() => void this.run(() => this.addSelected())}>${e("add")} ${this.selected.size}</button>
      </section>` : n}`;
  }
  renderDetail(t) {
    var s;
    const e = this.hass.locale.language, o = (l) => p(e, l);
    return i`<section class="detail" role="dialog" aria-modal="true" aria-label=${d(t, e)} @keydown=${this.dialogKeys}>
      <button aria-label=${o("cancel")} @click=${() => void this.run(() => this.close())}><ha-icon icon="mdi:close"></ha-icon></button>
      ${t.image.files.card ? i`<img class="hero" loading="lazy" src=${`/scene_library/catalog/${t.image.files.card}`} alt=${d(t, e)}>` : i`<div class="hero" style=${`background:${w(t)}`}></div>`}
      <h2>${d(t, e)}</h2><div>${(s = t.palette) == null ? void 0 : s.map((l) => i`<span class="dot" style=${`background:${l}`}></span>`)}</div>
      ${this.readOnly ? n : i`<div class="row"><button aria-label=${o("play")} @click=${() => this.activate(t)}><ha-icon icon="mdi:power"></ha-icon></button>
      ${this.option("gallery.allow_preview", !0) ? i`<button aria-label=${o("preview")} @click=${() => void this.run(() => {
      var l;
      return u(this.hass).call("scene/preview", { scene: t.id, target: (l = this.target) == null ? void 0 : l.target });
    })}><ha-icon icon="mdi:eye"></ha-icon></button>` : n}
      ${this.option("gallery.allow_add", !0) ? i`<button aria-label=${o("add")} ?disabled=${!this.target} @click=${() => void this.run(async () => {
      await this.close(), this.selected = /* @__PURE__ */ new Set([t.id]), await this.chooseRooms();
    })}><ha-icon icon="mdi:plus"></ha-icon></button>` : n}
      <button aria-label=${o("favourites")} aria-pressed=${this.favourites.includes(t.id)}
        @click=${() => void this.run(() => u(this.hass).call("favourite/toggle", { scene: t.id }))}><ha-icon icon="mdi:heart"></ha-icon></button>
      <button aria-label=${o("copy")} @click=${() => void this.run(() => {
      var l;
      return navigator.clipboard.writeText(A("scene_library.activate", ((l = this.target) == null ? void 0 : l.target) ?? {}, { scene: t.id }));
    })}>
        <ha-icon icon="mdi:robot"></ha-icon></button></div>`}
      ${t.image.credit ? i`<p><a href=${t.image.credit.page} target="_blank" rel="noopener noreferrer">${t.image.credit.author}</a> · ${t.image.credit.license}</p>` : n}
    </section>`;
  }
};
y.properties = {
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
}, y.styles = [S, _`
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
let b = y;
customElements.define("scene-library-gallery", b);
export {
  b as Gallery
};
