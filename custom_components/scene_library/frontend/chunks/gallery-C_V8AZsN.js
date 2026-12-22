import { x as ut, y as gt, z as pt, M as yt, B as v, E as A, F, G as mt, H as ft, S as bt, t as $t, I as wt, J as vt, K as xt, a as kt, c as x, L as S, l as St, h as R, g as W, A as d, b as h, N as Rt, O as M, m as B, P as Y, Q as _t, U as T, o as q, V as Q, W as V, X as H, Y as X, p as _, Z, _ as tt, $ as et, a0 as st, a1 as Ot, a2 as At, a3 as Mt, d as qt } from "./room-BxH-OaQd.js";
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const it = (b, t, s) => {
  const i = /* @__PURE__ */ new Map();
  for (let o = t; o <= s; o++) i.set(b[o], o);
  return i;
}, Et = ut(class extends gt {
  constructor(b) {
    if (super(b), b.type !== pt.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(b, t, s) {
    let i;
    s === void 0 ? s = t : t !== void 0 && (i = t);
    const o = [], l = [];
    let a = 0;
    for (const y of b) o[a] = i ? i(y, a) : a, l[a] = s(y, a), a++;
    return { values: l, keys: o };
  }
  render(b, t, s) {
    return this.dt(b, t, s).values;
  }
  update(b, [t, s, i]) {
    const o = yt(b), { values: l, keys: a } = this.dt(t, s, i);
    if (!Array.isArray(o)) return this.ut = a, l;
    const y = this.ut ?? (this.ut = []), n = [];
    let r, $, u = 0, c = o.length - 1, p = 0, g = l.length - 1;
    for (; u <= c && p <= g; ) if (o[u] === null) u++;
    else if (o[c] === null) c--;
    else if (y[u] === a[p]) n[p] = v(o[u], l[p]), u++, p++;
    else if (y[c] === a[g]) n[g] = v(o[c], l[g]), c--, g--;
    else if (y[u] === a[g]) n[g] = v(o[u], l[g]), A(b, n[g + 1], o[u]), u++, g--;
    else if (y[c] === a[p]) n[p] = v(o[c], l[p]), A(b, o[u], o[c]), c--, p++;
    else if (r === void 0 && (r = it(a, p, g), $ = it(y, u, c)), r.has(y[u])) if (r.has(y[c])) {
      const m = $.get(a[p]), k = m !== void 0 ? o[m] : null;
      if (k === null) {
        const O = A(b, o[u]);
        v(O, l[p]), n[p] = O;
      } else n[p] = v(k, l[p]), A(b, o[u], k), o[m] = null;
      p++;
    } else F(o[c]), c--;
    else F(o[u]), u++;
    for (; p <= g; ) {
      const m = A(b, n[g + 1]);
      v(m, l[p]), n[p++] = m;
    }
    for (; u <= c; ) {
      const m = o[u++];
      m !== null && F(m);
    }
    return this.ut = a, ft(b, n), mt;
  }
}), E = class E extends bt {
  constructor() {
    super(...arguments), this.favourites = [], this.scenes = [], this.requestedScene = "", this.createRequested = !1, this.editing = !1, this.recommended = [], this.query = "", this.category = "", this.error = "", this.readOnly = !1, this.config = {}, this.targets = [], this.savedScenes = {}, this.roomBrowser = !1, this.sharedGallery = !1, this.detailsOnly = !1, this.selected = /* @__PURE__ */ new Set(), this.selectedRooms = /* @__PURE__ */ new Set(), this.selecting = !1, this.roomSheet = !1, this.mood = "", this.occasion = "", this.styleFilter = "", this.busy = !1, this.startRow = 0, this.visibleRows = 7, this.columns = 3, this.loaded = !1, this.recommendationTarget = "", this.previewActive = !1, this.tileRowHeight = 154;
  }
  connectedCallback() {
    super.connectedCallback(), this.observeGallery();
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this.galleryResizeObserver) == null || t.disconnect(), this.galleryResizeObserver = void 0, this.detail && this.hass && this.run(() => this.close());
  }
  willUpdate(t) {
    t.has("catalogue") && this.catalogue && (this.scenes = [...this.catalogue.values()], this.recommended = this.recommended.map((s) => {
      var i;
      return ((i = this.catalogue) == null ? void 0 : i.get(s.id)) ?? s;
    }), this.detail && !this.editing && (this.detail = this.catalogue.get(this.detail.id) ?? this.detail)), t.has("config") && (!this.option("gallery.show_search", !0) && this.query && (this.query = "", this.startRow = 0), this.chooseMultipleRooms || (this.roomSheet = !1));
  }
  updated(t) {
    var i, o, l, a, y;
    const s = (i = this.shadowRoot) == null ? void 0 : i.querySelector(".gallery-scroll");
    if (this.observeGallery(), ["query", "category", "mood", "occasion", "styleFilter"].some((n) => t.has(n)) && (s && (s.scrollTop = 0), this.startRow = 0), this.measureGallery(), this.hass && !this.loaded && !this.catalogue && !this.detailsOnly && (this.loaded = !0, this.run(async () => {
      const n = await x(this.hass).call("catalog/search");
      this.catalogue || (this.scenes = n);
    })), t.has("requestedScene") || t.has("catalogue")) {
      const n = (o = this.catalogue) == null ? void 0 : o.get(this.requestedScene);
      n && !this.editing && (this.detail = n, this.dispatchEvent(new CustomEvent("catalogue-request-consumed", { bubbles: !0, composed: !0 })));
    }
    if (t.has("createRequested") && this.createRequested && this.run(async () => {
      await this.openEditor(), this.dispatchEvent(new CustomEvent("catalogue-request-consumed", { bubbles: !0, composed: !0 }));
    }), this.hass && this.target && !this.detailsOnly && this.recommendationTarget !== this.target.id && (this.recommendationTarget = this.target.id, this.run(async () => {
      this.recommended = await x(this.hass).call("catalog/recommend", { target_id: this.target.id });
    })), this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode), t.has("detail") && this.detail || t.has("roomSheet") && this.roomSheet || t.has("editing") && this.editing) {
      ((l = this.detail) == null ? void 0 : l.id) === S && this.target && import("./daylight-view-C7AN0xlG.js");
      const n = (a = this.shadowRoot) == null ? void 0 : a.querySelector(".detail");
      n && !n.open && n.showModal(), (y = n == null ? void 0 : n.querySelector(".dialog-close")) == null || y.focus();
    }
  }
  observeGallery() {
    var s;
    const t = (s = this.shadowRoot) == null ? void 0 : s.querySelector(".gallery-scroll");
    t && !this.galleryResizeObserver && typeof ResizeObserver < "u" && (this.galleryResizeObserver = new ResizeObserver(() => this.measureGallery()), this.galleryResizeObserver.observe(t));
  }
  measureGallery() {
    var l, a;
    const t = (l = this.shadowRoot) == null ? void 0 : l.querySelector(".gallery-scroll");
    if (!t || !((a = t.closest("details")) != null && a.open)) return;
    const s = Math.max(1, Math.floor(((t.clientWidth || 420) + 14) / 124)), i = Math.max(1, Math.ceil((t.clientHeight || 420) / this.tileRowHeight) + 4), o = Math.max(0, Math.floor(t.scrollTop / this.tileRowHeight) - 2);
    this.columns !== s && (this.columns = s), this.visibleRows !== i && (this.visibleRows = i), this.startRow !== o && (this.startRow = o);
  }
  async run(t) {
    try {
      await t(), this.error = "";
    } catch (s) {
      this.error = await St(this.hass, s);
    }
  }
  activate(t, s = !1) {
    !this.hass || !this.target || this.readOnly || this.run(() => {
      var i;
      return this.hass.callService("scene_library", "activate", {
        target: this.target.target,
        scene: ((i = this.sceneLink) == null ? void 0 : i.id) ?? t.id,
        dynamic: s
      });
    });
  }
  async close() {
    var t;
    try {
      this.hass && this.previewActive && (await x(this.hass).call("scene/preview_end"), this.previewActive = !1);
    } finally {
      this.detail = void 0, this.editing = !1, await this.updateComplete, (t = this.returnFocus) == null || t.focus(), this.detailsOnly && this.isConnected && this.dispatchEvent(new Event("scene-options-close"));
    }
  }
  get canCreate() {
    return this.canEdit && this.option("sections.create", !0) && (this.option("create.allow_custom", !0) || this.option("create.allow_photo", !0));
  }
  get canEdit() {
    return !this.readOnly && !this.roomBrowser;
  }
  async openEditor(t) {
    !this.canEdit || (t == null ? void 0 : t.id) === S || !t && !this.canCreate || (this.previewActive && (await x(this.hass).call("scene/preview_end"), this.previewActive = !1), await import("./create-view-Cah1xu8O.js"), !(!this.isConnected || !this.canEdit) && (this.detail = t, this.editing = !0));
  }
  async preview(t) {
    var s, i;
    !this.hass || this.readOnly || !this.option("gallery.allow_preview", !0) || (await x(this.hass).call("scene/preview", { scene: ((s = this.sceneLink) == null ? void 0 : s.id) ?? t.id, target: (i = this.target) == null ? void 0 : i.target }), this.previewActive = !0);
  }
  dismissDialog(t) {
    t == null || t.preventDefault(), this.roomSheet ? this.busy || (this.roomSheet = !1) : this.run(() => this.close());
  }
  async addSelected() {
    if (!(this.readOnly || !this.option("gallery.allow_add", !0) || this.busy || !this.selected.size || !this.selectedRooms.size)) {
      this.busy = !0;
      try {
        const t = this.chooseMultipleRooms ? this.addTargets.filter((s) => this.selectedRooms.has(s.id)) : this.target && this.selectedRooms.has(this.target.id) ? [this.target] : [];
        if (!t.length) throw new Error(R(this.hass.locale.language, "target_unavailable"));
        for (const s of t)
          for (const i of this.selected) await x(this.hass).call("scene/save", { target: s.target, scene: i });
        this.selected = /* @__PURE__ */ new Set(), this.roomSheet = !1, this.selecting = !1;
      } finally {
        this.busy = !1;
      }
    }
  }
  get addTargets() {
    return this.roomBrowser ? this.target ? [this.target] : [] : this.target && !this.targets.some((t) => {
      var s;
      return t.id === ((s = this.target) == null ? void 0 : s.id);
    }) ? [this.target, ...this.targets] : this.targets;
  }
  get chooseMultipleRooms() {
    return this.sharedGallery || !this.roomBrowser && this.option("gallery.allow_multi_room_add", !0);
  }
  get canAdd() {
    return !this.readOnly && this.option("gallery.allow_add", !0) && (this.sharedGallery ? this.addTargets.length > 0 : !!this.target);
  }
  option(t, s) {
    return W(this.config, t) ?? s;
  }
  async chooseRooms() {
    this.canAdd && (this.selectedRooms = new Set(this.target ? [this.target.id] : []), this.chooseMultipleRooms ? this.roomSheet = !0 : await this.addSelected());
  }
  tiles(t, s = !1, i = !1, o = 0, l = t) {
    const a = this.hass.locale.language, y = this.target, n = this.option("appearance.image_quality", "thumb");
    return h`<div class=${s ? "horizontal" : i ? "virtual-grid" : "grid"}
      style=${i ? `grid-template-columns:repeat(${this.columns},minmax(0,1fr))` : d}
      @keydown=${(r) => void this.tileKeys(r, i, l)}>${Et(t, (r) => r.id, (r, $) => {
      const u = X(r, n, this.images);
      return h`
      <div class=${this.selected.has(r.id) ? "tile-shell selected" : "tile-shell"}><button class="tile" data-scene-index=${o + $}
        aria-label=${_(r, a)} aria-disabled=${!this.selecting && (!y || this.readOnly)}
        aria-pressed=${this.selecting ? String(this.selected.has(r.id)) : d} @click=${() => {
        if (this.selecting) {
          if (!this.canAdd) return;
          const c = new Set(this.selected);
          c.delete(r.id) || c.add(r.id), this.selected = c;
        } else this.activate(r);
      }}>
        <span class=${`picture${r.id === S ? " daylight-artwork" : ""}`}
          ?data-active=${r.id === S && this.daylightActive}
          style=${u ? d : Z(r)}>
          ${u ? h`<img loading="lazy" src=${u} alt="">` : tt(et(r))}
          ${r.id === S ? Mt : d}
        </span><span>${_(r, a)}</span>
      </button>${Object.values(this.savedScenes).some((c) => c.scene === r.id) ? h`<span class="added">✓ ${Object.values(this.savedScenes).filter((c) => c.scene === r.id).length}</span>` : d}
      <button class="tile-playback" aria-haspopup="dialog" aria-label=${`${R(a, "scene_options")}: ${_(r, a)}`}
        @click=${(c) => {
        this.returnFocus = c.currentTarget, this.detail = r;
      }}><ha-icon icon="mdi:dots-horizontal"></ha-icon></button>
      ${y && !this.readOnly && !this.selecting && H(r) ? h`<button class="play" aria-label=${`${R(a, "play")} ${_(r, a)}`} @click=${() => this.activate(r, !0)}><ha-icon icon="mdi:play"></ha-icon></button>` : d}</div>
    `;
    })}</div>`;
  }
  async tileKeys(t, s, i) {
    var u, c, p, g;
    if (!["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"].includes(t.key)) return;
    const o = t.currentTarget, l = t.target.closest(".tile");
    if (!l) return;
    const a = Number(l.dataset.sceneIndex), y = s ? this.columns : Math.max(
      1,
      (getComputedStyle(o).gridTemplateColumns.match(/\S+/g) || []).length || 4
    ), n = t.key === "ArrowRight" ? 1 : t.key === "ArrowLeft" ? -1 : t.key === "ArrowDown" ? y : -y, r = (a + n + i.length) % i.length;
    if (t.preventDefault(), s && !o.querySelector(`.tile[data-scene-index="${r}"]`)) {
      const m = (u = this.shadowRoot) == null ? void 0 : u.querySelector(".gallery-scroll");
      m && (m.scrollTop = Math.max(0, Math.floor(r / y) * this.tileRowHeight - 2 * this.tileRowHeight)), this.startRow = Math.max(0, Math.floor(r / y) - 2), await this.updateComplete, (p = (c = this.shadowRoot) == null ? void 0 : c.querySelector(`.virtual-grid .tile[data-scene-index="${r}"]`)) == null || p.focus();
      return;
    }
    (g = Array.from(o.querySelectorAll(".tile")).find((m) => Number(m.dataset.sceneIndex) === r)) == null || g.focus();
  }
  render() {
    var J;
    if (!this.hass) return d;
    if (this.detailsOnly) return this.detail ? this.renderDetail(this.detail) : d;
    const t = this.hass.locale.language, s = (e) => R(t, e), i = Rt(W(this.config, "gallery.rows")), o = this.option("gallery.categories", []), l = Array.isArray(o) ? o.filter((e) => typeof e == "string") : [], a = this.scenes.filter((e) => !M(e)), y = [...new Set([...a, ...this.scenes.filter(M)].flatMap(B))].filter((e) => !l.length || l.includes(e)), n = (e) => this.category && this.category === this.styleFilter ? T(e).includes(this.styleFilter) || B(e).includes(this.category) : (!this.category || B(e).includes(this.category)) && (!this.styleFilter || T(e).includes(this.styleFilter)), r = (e) => n(e) && (!this.mood || e.moods.includes(this.mood)) && (!this.occasion || e.occasions.includes(this.occasion)) && Object.values(e.name).some((f) => f.toLowerCase().includes(this.query.toLowerCase())), $ = new Map(this.scenes.filter((e) => M(e) && r(e)).map((e) => [e.id, e])), u = [...Y, ...[...$.keys()].filter((e) => !Y.includes(e))].flatMap((e) => {
      const f = $.get(e);
      return f ? [f] : [];
    }), c = a.filter(r).sort((e, f) => +!!(f.lightSlots || f.base_id) - +!!(e.lightSlots || e.base_id)), p = Math.ceil(c.length / this.columns), g = Math.min(this.startRow, Math.max(0, p - 1)), m = Math.min(p, g + this.visibleRows), k = g * this.columns, O = c.slice(k, m * this.columns), at = p ? p * 140 + (p - 1) * 14 : 0, z = Math.ceil(O.length / this.columns), ot = z ? z * 140 + (z - 1) * 14 : 0, I = g * this.tileRowHeight, lt = Math.max(0, at - I - ot), rt = !this.query && !this.category && !this.mood && !this.occasion && !this.styleFilter, C = a.filter((e) => _t(e)).slice(0, 12), nt = this.recommended.filter((e) => !M(e)), ct = {
      cozy: "sofa",
      party: "party-popper",
      calm: "leaf",
      energize: "lightning-bolt",
      focus: "target",
      romantic: "heart",
      playful: "balloon",
      dreamy: "weather-night"
    }, j = i.includes("moods") ? [...new Set(this.scenes.flatMap((e) => e.moods))] : [], N = i.includes("occasions") ? [...new Set(this.scenes.flatMap((e) => e.occasions))] : [], P = i.includes("styles") ? [...new Set(this.scenes.flatMap(T))] : [], U = i.includes("categories") ? y : [], K = [.../* @__PURE__ */ new Set([...P, ...U])], D = (e, f) => h`<div class="filter-section" role="group" aria-label=${s(e)}>
      <span class="filter-heading" aria-hidden="true"><span class="filter-divider"></span>${s(e)}</span>${f}</div>`, L = (e, f, w, dt) => h`
      <details class="gallery-row" data-gallery-row=${e} open @toggle=${() => {
      e === "all_scenes" && this.measureGallery();
    }}>
        <summary><h3>${f} (${w})</h3><ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon></summary>
        ${dt}
      </details>`, ht = rt ? i.map((e) => {
      switch (e) {
        case "for_this_room":
          return this.sharedGallery ? d : h`<section class="gallery-row" data-gallery-row=${e}><h3>${s("recommended")}</h3>${this.tiles(nt, !0)}</section>`;
        case "in_season":
          return C.length ? L(e, s("seasons"), C.length, this.tiles(C, !0)) : d;
        case "favourites": {
          const f = a.filter((w) => this.favourites.includes(w.id));
          return f.length ? h`<section class="gallery-row" data-gallery-row=${e}><h3>${s("favourites")}</h3>${this.tiles(f, !0)}</section>` : d;
        }
        default:
          return d;
      }
    }) : d;
    return h`${this.option("gallery.show_search", !0) ? h`<input type="search" aria-label=${s("search")} placeholder=${s("search")} .value=${this.query}
      @input=${(e) => {
      this.option("gallery.show_search", !0) && (this.query = e.target.value, this.startRow = 0);
    }}>` : d}
      <nav class="gallery-toolbar"><button @click=${() => {
      this.query = "", this.category = "", this.mood = "", this.occasion = "", this.styleFilter = "";
    }}>${s("all")}</button>
        ${this.canCreate ? h`<button aria-label=${s("create")} @click=${(e) => {
      this.returnFocus = e.currentTarget, this.run(() => this.openEditor());
    }}><ha-icon icon="mdi:plus-circle"></ha-icon></button>` : d}
        ${this.canAdd ? h`<button aria-label=${s("selected")} aria-pressed=${this.selecting} @click=${() => {
      this.selecting = !this.selecting;
    }}><ha-icon icon="mdi:checkbox-multiple-marked-outline"></ha-icon></button>` : d}
        ${j.length ? D("moods", j.map((e) => h`<button aria-pressed=${this.mood === e}
          aria-label=${q(t, e)} title=${q(t, e)}
          @click=${() => {
      this.mood = this.mood === e ? "" : e;
    }}><ha-icon icon=${`mdi:${ct[e] ?? "emoticon-outline"}`}></ha-icon></button>`)) : d}
        ${N.length ? D("occasions", N.map((e) => h`<button aria-pressed=${this.occasion === e}
          @click=${() => {
      this.occasion = this.occasion === e ? "" : e;
    }}>${q(t, e)}</button>`)) : d}
        ${K.length ? D("styles", K.map((e) => {
      const f = U.includes(e), w = this.category === e || this.styleFilter === e;
      return h`<button aria-pressed=${w} @click=${() => {
        this.category = f && !w ? e : "", this.styleFilter = P.includes(e) && !w ? e : "";
      }}>${e === "custom" ? s("custom_scenes") : q(t, e)}</button>`;
    })) : d}
      </nav>
      ${this.error && !this.detail && !this.roomSheet ? h`<div class="error" role="alert">${this.error}</div>` : d}
      ${u.length ? L("default_scenes", s("default_scenes"), u.length, this.tiles(u, !0)) : d}
      ${ht}
      ${L("all_scenes", s("all_scenes"), c.length, h`<div class="gallery-scroll" role="region" aria-label=${s("all_scenes")} tabindex="0" @scroll=${() => this.measureGallery()}>
        <div class="virtual-spacer" aria-hidden="true" style=${`height:${I}px`}></div>
        ${this.tiles(O, !1, !0, k, c)}
        <div class="virtual-spacer" aria-hidden="true" style=${`height:${lt}px`}></div>
      </div>`)}
      ${this.canAdd && this.selected.size && !this.roomSheet ? h`<div class="sticky"><button ?disabled=${this.busy} @click=${() => void this.run(() => this.chooseRooms())}>${s("add")} ${this.selected.size} → <ha-icon aria-hidden="true" icon=${Q(this.target)}></ha-icon> ${((J = this.target) == null ? void 0 : J.name) ?? s("rooms")}</button></div>` : d}
      ${this.editing && this.canEdit ? this.renderEditor() : this.detail ? this.renderDetail(this.detail) : d}
      ${this.roomSheet && this.canAdd && this.chooseMultipleRooms ? h`<dialog class="detail" aria-label=${s("rooms")} @cancel=${this.dismissDialog}>
        <div class="detail-heading"><h2>${s("rooms")}</h2><button class="dialog-close" aria-label=${s("close")} ?disabled=${this.busy} @click=${() => this.dismissDialog()}><ha-icon icon="mdi:close"></ha-icon></button></div>
        ${this.error ? h`<div class="error" role="alert">${this.error}</div>` : d}
        ${this.addTargets.map((e) => h`<label class="area-button" title=${e.name}><input type="checkbox" ?disabled=${this.busy} .checked=${this.selectedRooms.has(e.id)} @change=${() => {
      const f = new Set(this.selectedRooms);
      f.delete(e.id) || f.add(e.id), this.selectedRooms = f;
    }}><ha-icon aria-hidden="true" icon=${Q(e)}></ha-icon><span class="area-name">${e.name}</span></label>`)}
        <button ?disabled=${this.busy || !this.selectedRooms.size} @click=${() => void this.run(() => this.addSelected())}>${s("add")} ${this.selected.size}</button>
      </dialog>` : d}`;
  }
  get daylightActive() {
    var s;
    const t = V(this.snapshot, this.target);
    return !!((s = this.target) != null && s.lights.some((i) => {
      var o, l, a;
      return t.owns(i) && ((a = (l = (o = this.hass) == null ? void 0 : o.states) == null ? void 0 : l[i]) == null ? void 0 : a.state) === "on";
    }));
  }
  renderEditor() {
    const t = this.hass.locale.language, s = (a) => R(t, a), i = this.detail, o = s(i ? "edit_scene" : "create"), l = (i == null ? void 0 : i.type) !== "daylight" && (i == null ? void 0 : i.type) !== "routine";
    return h`<dialog class="detail" aria-label=${o} @cancel=${this.dismissDialog}>
      <div class="detail-heading"><h2>${o}</h2><button class="dialog-close" aria-label=${s("close")} @click=${() => this.dismissDialog()}><ha-icon icon="mdi:close"></ha-icon></button></div>
      <scene-library-create-view .hass=${this.hass} .definition=${i}
        .categoryOptions=${[...new Set(this.scenes.map((a) => a.category))].filter((a) => a !== "custom")}
        .moodOptions=${[...new Set(this.scenes.flatMap((a) => a.moods))]}
        .occasionOptions=${[...new Set(this.scenes.flatMap((a) => a.occasions))]}
        .styleOptions=${[...new Set(this.scenes.map((a) => a.style))].filter((a) => a !== "custom")}
        .allowCustom=${this.option("create.allow_custom", !0)} .allowPhoto=${this.option("create.allow_photo", !0)}
        .allowEffectsPerLight=${this.option("create.allow_effects_per_light", !0)}
        .dynamicSupported=${!!i && H(i)}
        .brightnessSupported=${l} .brightnessModeSupported=${l && (i == null ? void 0 : i.type) !== "effect"}
        @scene-saved=${() => this.dismissDialog()}></scene-library-create-view>
    </dialog>`;
  }
  renderDetail(t) {
    var u, c, p;
    const s = this.hass.locale.language, i = (g) => R(s, g), o = X(t, "card", this.images), l = this.target, a = ((u = this.sceneLink) == null ? void 0 : u.name) ?? _(t, s), y = ((c = this.sceneLink) == null ? void 0 : c.id) ?? t.id, n = t.id === S, r = { ...t.playback, ...this.sceneLink, ...this.playbackOverride }, $ = (g) => ({
      scene: y,
      ...g,
      ...this.detailsOnly ? { brightness_mode: r.brightness_mode === "only_on" ? "only_on" : "scene" } : {}
    });
    return h`<dialog class="detail" aria-label=${a} @cancel=${this.dismissDialog}>
      <div class="detail-heading"><h2>${a}</h2><button class="dialog-close" aria-label=${i("close")} @click=${() => this.dismissDialog()}><ha-icon icon="mdi:close"></ha-icon></button></div>
      ${o ? h`<img class="hero" loading="lazy" src=${o} alt=${_(t, s)}>` : h`<div class=${`hero${n ? " daylight-artwork" : ""}`} ?data-active=${n && this.daylightActive} style=${Z(t)}>${tt(et(t))}</div>`}
      ${n && this.daylightActive ? h`<span role="status">${i("daylight_active")}</span>` : d}
      ${this.error ? h`<div class="error" role="alert">${this.error}</div>` : d}
      <div>${(p = t.palette) == null ? void 0 : p.map((g) => h`<span class="dot" style=${`background:${g}`}></span>`)}</div>
      ${this.readOnly ? d : h`<div class="row">${l ? h`<button aria-label=${i("activate_scene")} @click=${() => this.activate(t)}><ha-icon icon="mdi:power"></ha-icon></button>` : d}
      ${this.canEdit && !n ? h`<button aria-label=${i("edit_scene")} @click=${() => void this.run(() => this.openEditor(t))}><ha-icon icon="mdi:pencil"></ha-icon></button>` : d}
      ${this.target && ["white", "palette", "custom", "photo"].includes(t.type) && this.option("gallery.allow_preview", !0) ? h`<button aria-label=${i("preview")} @click=${() => void this.run(() => this.preview(t))}><ha-icon icon="mdi:eye"></ha-icon></button>` : d}
      ${this.canAdd && !this.sceneLink ? h`<button aria-label=${i("add")} ?disabled=${this.busy} @click=${() => void this.run(async () => {
      this.detailsOnly || await this.close(), this.selected = /* @__PURE__ */ new Set([t.id]), await this.chooseRooms(), this.detailsOnly && await this.close();
    })}><ha-icon icon="mdi:plus"></ha-icon></button>` : d}
      <button aria-label=${i("favourites")} aria-pressed=${this.favourites.includes(t.id)}
        @click=${() => void this.run(() => x(this.hass).call("favourite/toggle", { scene: t.id }))}><ha-icon icon="mdi:heart"></ha-icon></button>
      ${this.sharedGallery ? d : h`<button aria-label=${i("copy")} @click=${() => void this.run(() => {
      var g;
      return st("scene_library.activate", ((g = this.target) == null ? void 0 : g.target) ?? {}, { scene: y, dynamic: !1 });
    })}>
        <ha-icon icon="mdi:robot"></ha-icon></button>`}
      </div>
      ${l && H(t) ? Ot(JSON.stringify([l.target, y]), At(s, {
      speed: r.speed ?? 3,
      brightness: r.brightness ?? t.brightness
    }, (g) => {
      var m;
      !this.readOnly && ((m = this.target) == null ? void 0 : m.id) === l.id && this.run(async () => {
        await this.hass.callService("scene_library", "play", { target: l.target, ...$(g) }), await this.close();
      });
    }, (g) => {
      var m;
      !this.readOnly && ((m = this.target) == null ? void 0 : m.id) === l.id && this.run(() => st("scene_library.play", l.target, $(g)));
    })) : d}`}
      ${n && l ? h`<scene-library-daylight-view .hass=${this.hass} .target=${l} .config=${this.config}
        .readOnly=${this.readOnly} .sceneControls=${!0} .liveProfile=${V(this.snapshot, l).profile}></scene-library-daylight-view>` : d}
    </dialog>`;
  }
};
E.properties = {
  hass: { attribute: !1 },
  target: { attribute: !1 },
  favourites: { attribute: !1 },
  scenes: { state: !0 },
  catalogue: { attribute: !1 },
  images: { attribute: !1 },
  requestedScene: { type: String },
  createRequested: { type: Boolean },
  editing: { state: !0 },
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
  roomBrowser: { type: Boolean },
  sharedGallery: { type: Boolean },
  detailsOnly: { type: Boolean },
  sceneLink: { attribute: !1 },
  playbackOverride: { attribute: !1 },
  snapshot: { attribute: !1 },
  roomSheet: { state: !0 },
  selectedRooms: { state: !0 },
  mood: { state: !0 },
  occasion: { state: !0 },
  styleFilter: { state: !0 },
  busy: { state: !0 },
  config: { attribute: !1 },
  startRow: { state: !0 },
  visibleRows: { state: !0 },
  columns: { state: !0 }
}, E.styles = [$t, wt, vt, kt`
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(110px,1fr)); gap:14px; padding:16px 0 }
    .tile { display:grid; gap:6px; justify-items:center; background:none; border:none; position:relative }
    .picture { inline-size:min(100%,80px); aspect-ratio:1; border-radius:50%; display:grid; place-items:center; color:#17212b }
    .picture img { width:100%; height:100%; border-radius:inherit; object-fit:cover }
    .tile > span:last-child { max-width:110px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical }
    .tile-shell { position:relative; inline-size:min(100%,130px); justify-self:center }
    .tile-shell .tile { inline-size:100%; align-content:start }
    .tile-shell > .tile-playback { inset-inline-end:max(4px,calc(50% - 48px)) }
    .play { position:absolute; left:calc(50% + 26px); top:76px; translate:-50% -50%; border-radius:50%; background:var(--sl-scrim); color:white; padding:3px }
    .gallery-scroll { height:min(70vh,640px); min-height:300px; overflow:auto; overscroll-behavior:contain; overflow-anchor:none; scrollbar-gutter:stable }
    .virtual-spacer { pointer-events:none }
    .virtual-grid { display:grid; gap:14px }
    .virtual-grid>div { height:140px }
    .virtual-grid .tile { width:100%; height:100%; align-content:start }
    .detail { inline-size:min(420px,calc(100% - 24px)); max-block-size:calc(100dvh - 24px); padding:0 16px 16px; overflow:auto; color:var(--sl-text); background:var(--sl-surface); border:1px solid var(--sl-divider); border-radius:20px }
    .detail::backdrop { background:var(--sl-scrim) }
    .detail-heading { position:sticky; top:0; z-index:1; display:flex; align-items:center; justify-content:space-between; gap:8px; padding-block:8px; background:var(--sl-surface) }
    .detail-heading h2 { margin:0 }
    .detail .row { flex-wrap:wrap }
    .dialog-close { display:grid; place-items:center; flex:none }
    .hero { inline-size:min(100%,240px); aspect-ratio:8/5; margin:4px auto 12px; border-radius:16px; object-fit:cover; display:grid; place-items:center }
    .dot { width:24px; height:24px; border-radius:50%; display:inline-block; margin:4px }
    a { color:var(--sl-accent) } input { width:100% }
    .gallery-toolbar { margin-block:8px }
    .filter-section { display:contents }
    .filter-heading { display:inline-flex;align-items:center;gap:8px;font-weight:600 }
    .filter-divider { inline-size:1px;block-size:28px;background:var(--sl-divider) }
    .filter-section button { display:inline-flex;align-items:center;min-block-size:40px }
    .gallery-row > summary { display:flex;align-items:center;justify-content:space-between;gap:8px;list-style:none;cursor:pointer;padding-block:12px }
    .gallery-row > summary::-webkit-details-marker { display:none }
    .gallery-row > summary h3 { margin:0 }
    .gallery-row[open] > summary ha-icon { transform:rotate(180deg) }
    .horizontal{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,100px),1fr));gap:14px;padding:12px 0}
    .selected{outline:2px solid var(--sl-accent);border-radius:16px}.added{position:absolute;left:2px;top:0;background:var(--sl-surface);border-radius:10px;padding:2px}
    .sticky{position:sticky;bottom:0;z-index:5;padding:12px;background:var(--sl-surface);border-radius:16px}
    input[type=checkbox]{width:auto}label{display:flex;gap:12px;align-items:center;margin:12px 0}
  `, xt];
let G = E;
qt("scene-library-gallery", G);
export {
  G as Gallery
};
