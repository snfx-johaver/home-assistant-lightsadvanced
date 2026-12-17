import { i as $, t as y, a as v, c as d, A as h, d as c, e as f, b as o, f as g, h as w, j as p } from "./room-C2-eLqn_.js";
function k(m, t, i) {
  if (!/^[a-z_]+\.[a-z_]+$/.test(m)) throw new Error("Invalid service");
  return `action: ${m}
target: ${JSON.stringify(t)}
data:
${Object.entries(i).map(([r, s]) => `  ${JSON.stringify(r)}: ${JSON.stringify(s)}`).join(`
`)}
`;
}
const u = class u extends $ {
  constructor() {
    super(...arguments), this.favourites = [], this.scenes = [], this.recommended = [], this.query = "", this.category = "", this.error = "", this.readOnly = !1, this.targets = [], this.savedScenes = {}, this.selected = /* @__PURE__ */ new Set(), this.selectedRooms = /* @__PURE__ */ new Set(), this.selecting = !1, this.roomSheet = !1, this.mood = "", this.styleFilter = "", this.favouritesOnly = !1, this.busy = !1, this.page = 0, this.loaded = !1, this.recommendationTarget = "";
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.detail && this.hass && this.run(() => this.close());
  }
  updated(t) {
    var i, r;
    this.hass && !this.loaded && (this.loaded = !0, this.run(async () => {
      this.scenes = await d(this.hass).call("catalog/search");
    })), this.hass && this.target && this.recommendationTarget !== this.target.id && (this.recommendationTarget = this.target.id, this.run(async () => {
      this.recommended = await d(this.hass).call("catalog/recommend", { target_id: this.target.id });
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
    this.hass && await d(this.hass).call("scene/preview_end"), this.detail = void 0, await this.updateComplete, (t = this.returnFocus) == null || t.focus();
  }
  dialogKeys(t) {
    var a, n;
    if (t.key === "Escape") {
      this.roomSheet ? this.roomSheet = !1 : this.run(() => this.close());
      return;
    }
    if (t.key !== "Tab") return;
    const i = t.currentTarget, r = Array.from(i.querySelectorAll("button:not([disabled]),input,a[href]")), s = r.indexOf(this.shadowRoot.activeElement);
    t.shiftKey && s <= 0 ? ((a = r.at(-1)) == null || a.focus(), t.preventDefault()) : !t.shiftKey && s === r.length - 1 && ((n = r[0]) == null || n.focus(), t.preventDefault());
  }
  async addSelected() {
    if (!(this.busy || !this.selected.size || !this.selectedRooms.size)) {
      this.busy = !0;
      try {
        for (const t of this.targets.filter((i) => this.selectedRooms.has(i.id)))
          for (const i of this.selected) await d(this.hass).call("scene/save", { target: t.target, scene: i });
        this.selected = /* @__PURE__ */ new Set(), this.roomSheet = !1, this.selecting = !1;
      } finally {
        this.busy = !1;
      }
    }
  }
  tiles(t, i = !1) {
    const r = this.hass.locale.language;
    return o`<div class=${i ? "horizontal" : "grid"} @keydown=${(s) => {
      var l;
      if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(s.key)) return;
      const a = Array.from(s.currentTarget instanceof HTMLElement ? s.currentTarget.querySelectorAll(".tile") : []), n = a.indexOf(s.target), e = s.key === "ArrowRight" ? 1 : s.key === "ArrowLeft" ? -1 : s.key === "ArrowDown" ? 4 : -4;
      (l = a[(n + e + a.length) % a.length]) == null || l.focus(), s.preventDefault();
    }}>${t.map((s) => o`
      <div class=${this.selected.has(s.id) ? "selected" : ""} style="position:relative"><button class="tile" aria-label=${c(s, r)} @click=${(a) => {
      if (this.selecting) {
        const n = new Set(this.selected);
        n.delete(s.id) || n.add(s.id), this.selected = n;
      } else
        this.returnFocus = a.currentTarget, this.detail = s;
    }}>
        <span class="picture" style=${`background:${f(s)}`}>
          ${s.image.files.thumb ? h : o`<ha-icon icon=${s.type === "effect" ? "mdi:creation" : s.type === "daylight" ? "mdi:white-balance-sunny" : "mdi:palette"}></ha-icon>`}
        </span><span>${c(s, r)}</span>
      </button>${Object.values(this.savedScenes).some((a) => a.scene === s.id) ? o`<span class="added">✓ ${Object.values(this.savedScenes).filter((a) => a.scene === s.id).length}</span>` : h}
      ${s.palette && !this.readOnly ? o`<button class="play" aria-label=${`${g(r, "play")} ${c(s, r)}`} @click=${() => this.activate(s, !0)}><ha-icon icon="mdi:play"></ha-icon></button>` : h}</div>
    `)}</div>`;
  }
  render() {
    var n;
    if (!this.hass) return h;
    const t = this.hass.locale.language, i = (e) => g(t, e), r = this.scenes.filter((e) => (!this.category || e.category === this.category) && (!this.mood || e.moods.includes(this.mood)) && (!this.styleFilter || e.style === this.styleFilter) && (!this.favouritesOnly || this.favourites.includes(e.id)) && Object.values(e.name).some((l) => l.toLowerCase().includes(this.query.toLowerCase()))), s = !this.query && !this.category && !this.mood && !this.styleFilter && !this.favouritesOnly, a = this.scenes.filter((e) => w(e)).slice(0, 12);
    return o`<input type="search" aria-label=${i("search")} placeholder=${i("search")} .value=${this.query}
      @input=${(e) => {
      this.query = e.target.value, this.page = 0;
    }}>
      <nav><button @click=${() => {
      this.category = "", this.mood = "", this.styleFilter = "", this.favouritesOnly = !1, this.page = 0;
    }}>${i("all")}</button>
        <button aria-label=${i("favourites")} aria-pressed=${this.favouritesOnly} @click=${() => {
      this.favouritesOnly = !this.favouritesOnly, this.page = 0;
    }}><ha-icon icon="mdi:heart"></ha-icon></button>
        ${this.readOnly ? h : o`<button aria-label=${i("selected")} aria-pressed=${this.selecting} @click=${() => {
      this.selecting = !this.selecting;
    }}><ha-icon icon="mdi:checkbox-multiple-marked-outline"></ha-icon></button>`}
        ${[...new Set(this.scenes.map((e) => e.category))].map((e) => o`<button aria-pressed=${this.category === e}
          @click=${() => {
      this.category = e, this.page = 0;
    }}>${p(t, e)}</button>`)}</nav>
      ${this.error ? o`<div class="error" role="alert">${this.error}</div>` : h}
      ${s ? o`<h3>${i("recommended")}</h3>${this.tiles(this.recommended, !0)}
        ${a.length ? o`<h3>${i("seasons")}</h3>${this.tiles(a, !0)}` : h}
        <h3>${i("fan_favourites")}</h3>${this.tiles(this.scenes.filter((e) => e.fanFavourite), !0)}
        <h3>${i("recipes")}</h3>${this.tiles(this.scenes.filter((e) => e.category === "everyday"), !0)}
        <h3>${i("moods")}</h3><nav>${Object.entries({ cozy: "sofa", party: "party-popper", calm: "leaf", energize: "lightning-bolt", focus: "target", romantic: "heart", playful: "balloon", dreamy: "weather-night" }).map(([e, l]) => o`
          <button aria-label=${p(t, e)} @click=${() => {
      this.mood = e, this.page = 0;
    }}><ha-icon icon=${`mdi:${l}`}></ha-icon></button>`)}</nav>
        <h3>${i("occasions")}</h3><nav>${this.scenes.filter((e) => e.category === "holidays").map((e) => o`<button @click=${() => {
      this.query = e.name[t.startsWith("nl") ? "nl" : "en"], this.page = 0;
    }}>${c(e, t)}</button>`)}</nav>
        <h3>${i("styles")}</h3><nav>${[...new Set(this.scenes.map((e) => e.style))].map((e) => o`<button @click=${() => {
      this.styleFilter = e, this.page = 0;
    }}>${p(t, e)}</button>`)}</nav>` : h}
      ${this.tiles(r.slice(this.page * 48, (this.page + 1) * 48))}
      <nav>${Array.from({ length: Math.ceil(r.length / 48) }, (e, l) => o`<button aria-label=${String(l + 1)}
        aria-pressed=${l === this.page} @click=${() => {
      this.page = l;
    }}>${l + 1}</button>`)}</nav>
      ${this.selected.size && !this.roomSheet ? o`<div class="sticky"><button @click=${() => {
      this.selectedRooms = new Set(this.target ? [this.target.id] : []), this.roomSheet = !0;
    }}>${i("add")} ${this.selected.size} → ${((n = this.target) == null ? void 0 : n.name) ?? i("rooms")}</button></div>` : h}
      ${this.detail ? this.renderDetail(this.detail) : h}
      ${this.roomSheet ? o`<section class="detail" role="dialog" aria-modal="true" aria-label=${i("rooms")} @keydown=${this.dialogKeys}>
        <button aria-label=${i("cancel")} @click=${() => {
      this.roomSheet = !1;
    }}><ha-icon icon="mdi:close"></ha-icon></button>
        ${this.targets.map((e) => o`<label><input type="checkbox" .checked=${this.selectedRooms.has(e.id)} @change=${() => {
      const l = new Set(this.selectedRooms);
      l.delete(e.id) || l.add(e.id), this.selectedRooms = l;
    }}><ha-icon icon="mdi:lightbulb-group"></ha-icon>${e.name}</label>`)}
        <button ?disabled=${this.busy || !this.selectedRooms.size} @click=${() => void this.run(() => this.addSelected())}>${i("add")} ${this.selected.size}</button>
      </section>` : h}`;
  }
  renderDetail(t) {
    var s;
    const i = this.hass.locale.language, r = (a) => g(i, a);
    return o`<section class="detail" role="dialog" aria-modal="true" aria-label=${c(t, i)} @keydown=${this.dialogKeys}>
      <button aria-label=${r("cancel")} @click=${() => void this.run(() => this.close())}><ha-icon icon="mdi:close"></ha-icon></button>
      ${t.image.files.card ? o`<img class="hero" loading="lazy" src=${`/scene_library/catalog/${t.image.files.card}`} alt=${c(t, i)}>` : o`<div class="hero" style=${`background:${f(t)}`}></div>`}
      <h2>${c(t, i)}</h2><div>${(s = t.palette) == null ? void 0 : s.map((a) => o`<span class="dot" style=${`background:${a}`}></span>`)}</div>
      ${this.readOnly ? h : o`<div class="row"><button aria-label=${r("play")} @click=${() => this.activate(t)}><ha-icon icon="mdi:power"></ha-icon></button>
      <button aria-label=${r("preview")} @click=${() => void this.run(() => {
      var a;
      return d(this.hass).call("scene/preview", { scene: t.id, target: (a = this.target) == null ? void 0 : a.target });
    })}><ha-icon icon="mdi:eye"></ha-icon></button>
      <button aria-label=${r("add")} @click=${() => void this.run(async () => {
      await this.close(), this.selected = /* @__PURE__ */ new Set([t.id]), this.selectedRooms = new Set(this.target ? [this.target.id] : []), this.roomSheet = !0;
    })}><ha-icon icon="mdi:plus"></ha-icon></button>
      <button aria-label=${r("favourites")} aria-pressed=${this.favourites.includes(t.id)}
        @click=${() => void this.run(() => d(this.hass).call("favourite/toggle", { scene: t.id }))}><ha-icon icon="mdi:heart"></ha-icon></button>
      <button aria-label=${r("copy")} @click=${() => void this.run(() => {
      var a;
      return navigator.clipboard.writeText(k("scene_library.activate", ((a = this.target) == null ? void 0 : a.target) ?? {}, { scene: t.id }));
    })}>
        <ha-icon icon="mdi:robot"></ha-icon></button></div>`}
      ${t.image.credit ? o`<p><a href=${t.image.credit.page} target="_blank" rel="noopener noreferrer">${t.image.credit.author}</a> · ${t.image.credit.license}</p>` : h}
    </section>`;
  }
};
u.properties = {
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
  busy: { state: !0 }
}, u.styles = [y, v`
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
let b = u;
customElements.define("scene-library-gallery", b);
export {
  b as Gallery
};
