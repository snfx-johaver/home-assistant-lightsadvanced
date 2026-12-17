import { i as f, t as $, a as v, c, e as u, g as w, A as l, h as d, k as m, b as a, l as k, m as p } from "./room-CmPBLcrX.js";
function x(b, t, i) {
  if (!/^[a-z_]+\.[a-z_]+$/.test(b)) throw new Error("Invalid service");
  return `action: ${b}
target: ${JSON.stringify(t)}
data:
${Object.entries(i).map(([r, s]) => `  ${JSON.stringify(r)}: ${JSON.stringify(s)}`).join(`
`)}
`;
}
const g = class g extends f {
  constructor() {
    super(...arguments), this.favourites = [], this.scenes = [], this.recommended = [], this.query = "", this.category = "", this.error = "", this.readOnly = !1, this.config = {}, this.targets = [], this.savedScenes = {}, this.selected = /* @__PURE__ */ new Set(), this.selectedRooms = /* @__PURE__ */ new Set(), this.selecting = !1, this.roomSheet = !1, this.mood = "", this.styleFilter = "", this.favouritesOnly = !1, this.busy = !1, this.page = 0, this.loaded = !1, this.recommendationTarget = "";
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.detail && this.hass && this.run(() => this.close());
  }
  updated(t) {
    var i, r;
    this.hass && !this.loaded && (this.loaded = !0, this.run(async () => {
      this.scenes = await c(this.hass).call("catalog/search");
    })), this.hass && this.target && this.recommendationTarget !== this.target.id && (this.recommendationTarget = this.target.id, this.run(async () => {
      this.recommended = await c(this.hass).call("catalog/recommend", { target_id: this.target.id });
    })), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode), (t.has("detail") && this.detail || t.has("roomSheet") && this.roomSheet) && ((r = (i = this.shadowRoot) == null ? void 0 : i.querySelector(".detail button")) == null || r.focus());
  }
  async run(t) {
    try {
      await t(), this.error = "";
    } catch (i) {
      this.error = String(i);
    }
  }
  activate(t, i = !1) {
    !this.hass || !this.target || this.readOnly || this.run(() => this.hass.callService("scene_library", "activate", {
      target: this.target.target,
      scene: t.id,
      dynamic: i
    }));
  }
  async close() {
    var t;
    this.hass && await c(this.hass).call("scene/preview_end"), this.detail = void 0, await this.updateComplete, (t = this.returnFocus) == null || t.focus();
  }
  dialogKeys(t) {
    var o, n;
    if (t.key === "Escape") {
      this.roomSheet ? this.roomSheet = !1 : this.run(() => this.close());
      return;
    }
    if (t.key !== "Tab") return;
    const i = t.currentTarget, r = Array.from(i.querySelectorAll("button:not([disabled]),input,a[href]")), s = r.indexOf(this.shadowRoot.activeElement);
    t.shiftKey && s <= 0 ? ((o = r.at(-1)) == null || o.focus(), t.preventDefault()) : !t.shiftKey && s === r.length - 1 && ((n = r[0]) == null || n.focus(), t.preventDefault());
  }
  async addSelected() {
    if (!(this.readOnly || !this.option("gallery.allow_add", !0) || this.busy || !this.selected.size || !this.selectedRooms.size)) {
      this.busy = !0;
      try {
        const t = this.option("gallery.allow_multi_room_add", !0) ? this.targets.filter((i) => this.selectedRooms.has(i.id)) : this.target && this.selectedRooms.has(this.target.id) ? [this.target] : [];
        if (!t.length) throw new Error(u(this.hass.locale.language, "target_unavailable"));
        for (const i of t)
          for (const r of this.selected) await c(this.hass).call("scene/save", { target: i.target, scene: r });
        this.selected = /* @__PURE__ */ new Set(), this.roomSheet = !1, this.selecting = !1;
      } finally {
        this.busy = !1;
      }
    }
  }
  option(t, i) {
    return w(this.config, t) ?? i;
  }
  async chooseRooms() {
    !this.target || this.readOnly || !this.option("gallery.allow_add", !0) || (this.selectedRooms = /* @__PURE__ */ new Set([this.target.id]), this.option("gallery.allow_multi_room_add", !0) ? this.roomSheet = !0 : await this.addSelected());
  }
  tiles(t, i = !1) {
    const r = this.hass.locale.language;
    return a`<div class=${i ? "horizontal" : "grid"} @keydown=${(s) => {
      var h;
      if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(s.key)) return;
      const o = Array.from(s.currentTarget instanceof HTMLElement ? s.currentTarget.querySelectorAll(".tile") : []), n = o.indexOf(s.target), e = s.key === "ArrowRight" ? 1 : s.key === "ArrowLeft" ? -1 : s.key === "ArrowDown" ? 4 : -4;
      (h = o[(n + e + o.length) % o.length]) == null || h.focus(), s.preventDefault();
    }}>${t.map((s) => a`
      <div class=${this.selected.has(s.id) ? "selected" : ""} style="position:relative"><button class="tile" aria-label=${d(s, r)} @click=${(o) => {
      if (this.selecting && !this.readOnly && this.option("gallery.allow_add", !0)) {
        const n = new Set(this.selected);
        n.delete(s.id) || n.add(s.id), this.selected = n;
      } else
        this.returnFocus = o.currentTarget, this.detail = s;
    }}>
        <span class="picture" style=${`background:${m(s)}`}>
          ${s.image.files.thumb ? l : a`<ha-icon icon=${s.type === "effect" ? "mdi:creation" : s.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon>`}
        </span><span>${d(s, r)}</span>
      </button>${Object.values(this.savedScenes).some((o) => o.scene === s.id) ? a`<span class="added">✓ ${Object.values(this.savedScenes).filter((o) => o.scene === s.id).length}</span>` : l}
      ${s.palette && !this.readOnly ? a`<button class="play" aria-label=${`${u(r, "play")} ${d(s, r)}`} @click=${() => this.activate(s, !0)}><ha-icon icon="mdi:play"></ha-icon></button>` : l}</div>
    `)}</div>`;
  }
  render() {
    var n;
    if (!this.hass) return l;
    const t = this.hass.locale.language, i = (e) => u(t, e), r = this.scenes.filter((e) => (!this.category || e.category === this.category) && (!this.mood || e.moods.includes(this.mood)) && (!this.styleFilter || e.style === this.styleFilter) && (!this.favouritesOnly || this.favourites.includes(e.id)) && Object.values(e.name).some((h) => h.toLowerCase().includes(this.query.toLowerCase()))), s = !this.query && !this.category && !this.mood && !this.styleFilter && !this.favouritesOnly, o = this.scenes.filter((e) => k(e)).slice(0, 12);
    return a`${this.option("gallery.show_search", !0) ? a`<input type="search" aria-label=${i("search")} placeholder=${i("search")} .value=${this.query}
      @input=${(e) => {
      this.query = e.target.value, this.page = 0;
    }}>` : l}
      <nav><button @click=${() => {
      this.category = "", this.mood = "", this.styleFilter = "", this.favouritesOnly = !1, this.page = 0;
    }}>${i("all")}</button>
        <button aria-label=${i("favourites")} aria-pressed=${this.favouritesOnly} @click=${() => {
      this.favouritesOnly = !this.favouritesOnly, this.page = 0;
    }}><ha-icon icon="mdi:heart"></ha-icon></button>
        ${!this.readOnly && this.option("gallery.allow_add", !0) ? a`<button aria-label=${i("selected")} aria-pressed=${this.selecting} @click=${() => {
      this.selecting = !this.selecting;
    }}><ha-icon icon="mdi:checkbox-multiple-marked-outline"></ha-icon></button>` : l}
        ${[...new Set(this.scenes.map((e) => e.category))].map((e) => a`<button aria-pressed=${this.category === e}
          @click=${() => {
      this.category = e, this.page = 0;
    }}>${p(t, e)}</button>`)}</nav>
      ${this.error ? a`<div class="error" role="alert">${this.error}</div>` : l}
      ${s ? a`<h3>${i("recommended")}</h3>${this.tiles(this.recommended, !0)}
        ${o.length ? a`<h3>${i("seasons")}</h3>${this.tiles(o, !0)}` : l}
        <h3>${i("fan_favourites")}</h3>${this.tiles(this.scenes.filter((e) => e.fanFavourite), !0)}
        <h3>${i("recipes")}</h3>${this.tiles(this.scenes.filter((e) => e.category === "everyday"), !0)}
        <h3>${i("moods")}</h3><nav>${Object.entries({ cozy: "sofa", party: "party-popper", calm: "leaf", energize: "lightning-bolt", focus: "target", romantic: "heart", playful: "balloon", dreamy: "weather-night" }).map(([e, h]) => a`
          <button aria-label=${p(t, e)} @click=${() => {
      this.mood = e, this.page = 0;
    }}><ha-icon icon=${`mdi:${h}`}></ha-icon></button>`)}</nav>
        <h3>${i("occasions")}</h3><nav>${this.scenes.filter((e) => e.category === "holidays").map((e) => a`<button @click=${() => {
      this.query = e.name[t.startsWith("nl") ? "nl" : "en"], this.page = 0;
    }}>${d(e, t)}</button>`)}</nav>
        <h3>${i("styles")}</h3><nav>${[...new Set(this.scenes.map((e) => e.style))].map((e) => a`<button @click=${() => {
      this.styleFilter = e, this.page = 0;
    }}>${p(t, e)}</button>`)}</nav>` : l}
      ${this.tiles(r.slice(this.page * 48, (this.page + 1) * 48))}
      <nav>${Array.from({ length: Math.ceil(r.length / 48) }, (e, h) => a`<button aria-label=${String(h + 1)}
        aria-pressed=${h === this.page} @click=${() => {
      this.page = h;
    }}>${h + 1}</button>`)}</nav>
      ${!this.readOnly && this.option("gallery.allow_add", !0) && this.selected.size && !this.roomSheet ? a`<div class="sticky"><button ?disabled=${this.busy || !this.target} @click=${() => void this.run(() => this.chooseRooms())}>${i("add")} ${this.selected.size} → ${((n = this.target) == null ? void 0 : n.name) ?? i("rooms")}</button></div>` : l}
      ${this.detail ? this.renderDetail(this.detail) : l}
      ${this.roomSheet && !this.readOnly && this.option("gallery.allow_add", !0) && this.option("gallery.allow_multi_room_add", !0) ? a`<section class="detail" role="dialog" aria-modal="true" aria-label=${i("rooms")} @keydown=${this.dialogKeys}>
        <button aria-label=${i("cancel")} @click=${() => {
      this.roomSheet = !1;
    }}><ha-icon icon="mdi:close"></ha-icon></button>
        ${this.targets.map((e) => a`<label><input type="checkbox" .checked=${this.selectedRooms.has(e.id)} @change=${() => {
      const h = new Set(this.selectedRooms);
      h.delete(e.id) || h.add(e.id), this.selectedRooms = h;
    }}><ha-icon icon="mdi:lightbulb-group"></ha-icon>${e.name}</label>`)}
        <button ?disabled=${this.busy || !this.selectedRooms.size} @click=${() => void this.run(() => this.addSelected())}>${i("add")} ${this.selected.size}</button>
      </section>` : l}`;
  }
  renderDetail(t) {
    var s;
    const i = this.hass.locale.language, r = (o) => u(i, o);
    return a`<section class="detail" role="dialog" aria-modal="true" aria-label=${d(t, i)} @keydown=${this.dialogKeys}>
      <button aria-label=${r("cancel")} @click=${() => void this.run(() => this.close())}><ha-icon icon="mdi:close"></ha-icon></button>
      ${t.image.files.card ? a`<img class="hero" loading="lazy" src=${`/scene_library/catalog/${t.image.files.card}`} alt=${d(t, i)}>` : a`<div class="hero" style=${`background:${m(t)}`}></div>`}
      <h2>${d(t, i)}</h2><div>${(s = t.palette) == null ? void 0 : s.map((o) => a`<span class="dot" style=${`background:${o}`}></span>`)}</div>
      ${this.readOnly ? l : a`<div class="row"><button aria-label=${r("play")} @click=${() => this.activate(t)}><ha-icon icon="mdi:power"></ha-icon></button>
      ${this.option("gallery.allow_preview", !0) ? a`<button aria-label=${r("preview")} @click=${() => void this.run(() => {
      var o;
      return c(this.hass).call("scene/preview", { scene: t.id, target: (o = this.target) == null ? void 0 : o.target });
    })}><ha-icon icon="mdi:eye"></ha-icon></button>` : l}
      ${this.option("gallery.allow_add", !0) ? a`<button aria-label=${r("add")} ?disabled=${!this.target} @click=${() => void this.run(async () => {
      await this.close(), this.selected = /* @__PURE__ */ new Set([t.id]), await this.chooseRooms();
    })}><ha-icon icon="mdi:plus"></ha-icon></button>` : l}
      <button aria-label=${r("favourites")} aria-pressed=${this.favourites.includes(t.id)}
        @click=${() => void this.run(() => c(this.hass).call("favourite/toggle", { scene: t.id }))}><ha-icon icon="mdi:heart"></ha-icon></button>
      <button aria-label=${r("copy")} @click=${() => void this.run(() => {
      var o;
      return navigator.clipboard.writeText(x("scene_library.activate", ((o = this.target) == null ? void 0 : o.target) ?? {}, { scene: t.id }));
    })}>
        <ha-icon icon="mdi:robot"></ha-icon></button></div>`}
      ${t.image.credit ? a`<p><a href=${t.image.credit.page} target="_blank" rel="noopener noreferrer">${t.image.credit.author}</a> · ${t.image.credit.license}</p>` : l}
    </section>`;
  }
};
g.properties = {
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
}, g.styles = [$, v`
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
let y = g;
customElements.define("scene-library-gallery", y);
export {
  y as Gallery
};
