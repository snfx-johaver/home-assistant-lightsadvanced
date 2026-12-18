import { i as f, t as S, a as _, r as k, c as w, s as x, n as A, P as b, d as u, b as s, e as g, u as C, C as d, f as N, g as T, h as O, j as E, A as p, D as P, S as q, k as v, T as D } from "./room-DkcsPXvn.js";
const $ = class $ extends f {
  constructor() {
    super(...arguments), this.config = {}, this.catalog = [], this.query = "", this.loaded = !1;
  }
  setConfig(t) {
    this.config = k(t);
  }
  updated() {
    this.hass && !this.loaded && (this.loaded = !0, w(this.hass).call("catalog/search").then((t) => {
      this.catalog = t;
    }));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(this.debounce);
  }
  change(t, e) {
    this.config = x(this.config, t, e), clearTimeout(this.debounce), this.debounce = setTimeout(() => this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: A(this.config) },
      bubbles: !0,
      composed: !0
    })), 150);
  }
  render() {
    var r;
    const t = ((r = this.hass) == null ? void 0 : r.locale.language) ?? "en", e = t.startsWith("nl");
    return s`<div class="row">${Object.keys(b).map((o) => s`<button @click=${() => {
      this.undo = structuredClone(this.config), this.setConfig({ type: this.config.type, ...b[o] }), this.change("view", this.config.view);
    }}>${u(t, o)}</button>`)}<button aria-label=${g(t, "undo")} ?disabled=${!this.undo} @click=${() => {
      this.undo && (this.config = this.undo, this.undo = void 0, this.change("view", this.config.view));
    }}><ha-icon icon="mdi:undo"></ha-icon></button></div>
    ${C(this.config).map((o) => s`<span class="unused">${e ? "Ongebruikte sleutel" : "Unused key"}: ${o}</span>`)}
    ${[...new Set(d.map((o) => o.section))].map((o) => s`<details><summary>${N(t, o)}</summary>
      ${d.filter((l) => l.section === o && T(this.config, l)).map((l) => {
      const i = l.label[e ? "nl" : "en"];
      return l.control === "action" ? s`<fieldset><legend>${i}</legend>${this.control(l)}</fieldset>` : s`<label>${i}${this.control(l)}</label>`;
    })}
    </details>`)}`;
  }
  control(t) {
    var o, l;
    const e = O(this.config, t.path), r = ((o = this.hass) == null ? void 0 : o.locale.language) ?? "en";
    if (t.control === "toggle") return s`<input type="checkbox" .checked=${!!e} @change=${(i) => this.change(t.path, i.target.checked)}>`;
    if (t.control === "colour") return this.colourPicker(e, (i) => this.change(t.path, i));
    if (t.control === "select") return s`<select .value=${String(e)} @change=${(i) => this.change(t.path, i.target.value)}>
      ${(l = t.options) == null ? void 0 : l.map((i) => s`<option value=${i}>${u(r, i)}</option>`)}</select>`;
    if (t.control === "target") return s`<ha-target-picker .hass=${this.hass} .value=${e} @value-changed=${(i) => this.change(t.path, i.detail.value)}></ha-target-picker>
      <label>Zone<input .value=${String((e == null ? void 0 : e.zone_id) ?? "")} @change=${(i) => this.change(t.path, { zone_id: i.target.value })}></label>`;
    if (t.control === "action") return this.action(t.path, e ?? {});
    if (t.control === "scene") {
      const i = Array.isArray(e) ? e : [e];
      return s`<input type="search" aria-label=${g(r, "search")} .value=${this.query} @input=${(n) => {
        this.query = n.target.value;
      }}>
        <select multiple .value=${String(e)} @change=${(n) => {
        const a = Array.from(n.target.selectedOptions).map((c) => c.value);
        this.change(t.path, Array.isArray(t.default) ? a : a[0] ?? "");
      }}>${this.catalog.filter((n) => Object.values(n.name).some((a) => a.toLowerCase().includes(this.query.toLowerCase()))).map((n) => {
        var a;
        return s`
          <option value=${n.id} ?selected=${i.includes(n.id)}>${E(n, ((a = this.hass) == null ? void 0 : a.locale.language) ?? "en")}</option>`;
      })}</select>`;
    }
    if (t.control === "list") {
      const i = Array.isArray(e) ? e : [], n = (a, c) => {
        const h = [...i];
        [h[a], h[a + c]] = [h[a + c], h[a]], this.change(t.path, h);
      };
      return s`${i.map((a, c) => s`<div class="list-item"><span>${t.options ? u(r, String(a)) : String(a)}</span>
        <button aria-label=${g(r, "up")} ?disabled=${c === 0} @click=${() => n(c, -1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button aria-label=${g(r, "down")} ?disabled=${c === i.length - 1} @click=${() => n(c, 1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <button aria-label=${g(r, "delete")} @click=${() => this.change(t.path, i.filter((h, y) => y !== c))}><ha-icon icon="mdi:close"></ha-icon></button>
      </div>`)}${t.options ? s`<select aria-label=${g(r, "add")} @change=${(a) => {
        const c = a.target;
        c.value && this.change(t.path, [...i, c.value]), c.value = "";
      }}><option value="">+</option>${t.options.filter((a) => !i.includes(a)).map((a) => s`<option value=${a}>${u(r, a)}</option>`)}</select>` : s`<input placeholder="+" @change=${(a) => {
        const c = a.target;
        c.value && this.change(t.path, [...i, t.path === "timer.presets" ? Number(c.value) : c.value]), c.value = "";
      }}>`}`;
    }
    return s`<input type=${t.control === "number" ? "number" : "text"} .value=${String(e ?? "")} min=${t.min ?? p} max=${t.max ?? p}
      @input=${(i) => this.change(t.path, t.control === "number" ? Number(i.target.value) : i.target.value)}>`;
  }
  colourPicker(t, e) {
    return s`<input type="color" .value=${String(t ?? P)}
      @change=${(r) => e(r.target.value)}>`;
  }
  action(t, e) {
    var i;
    const r = (n, a) => this.change(t, { ...e, [n]: a }), o = ((i = this.hass) == null ? void 0 : i.locale.language) ?? "en", l = e.action === "scene-library" && e.sl_action === "timer";
    return s`<select aria-label=${u(o, "action")} .value=${String(e.action ?? "none")} @change=${(n) => {
      const a = n.target.value;
      this.change(t, { ...e, action: a, ...a === "scene-library" && !e.sl_action ? { sl_action: "activate" } : {} });
    }}>
      ${["none", "scene-library", "more-info", "toggle", "navigate", "url", "perform-action", "assist"].map((n) => s`<option value=${n}>${u(o, n)}</option>`)}</select>
      ${e.action === "scene-library" ? s`<select .value=${String(e.sl_action ?? "activate")} @change=${(n) => r("sl_action", n.target.value)}>
        ${q.map((n) => s`<option value=${n}>${u(o, n)}</option>`)}</select>` : p}
      ${["entity", "scene", "navigation_path", "url_path", "perform_action", "path", "sheet", "minutes", "end_action", "confirmation"].map((n) => s`<label>${v(o, n)}${l && n === "end_action" ? s`<select .value=${String(e.end_action ?? "off")} @change=${(a) => r(n, a.target.value)}>
          ${D.map((a) => s`<option value=${a}>${u(o, a)}</option>`)}</select>` : s`<input .value=${String(e[n] ?? "")}
          @change=${(a) => r(n, n === "minutes" ? Number(a.target.value) : a.target.value)}>`}</label>`)}
      ${l && e.end_action === "colour" ? s`<label>${v(o, "colour")}${this.colourPicker(e.colour, (n) => r("colour", n))}</label>` : p}`;
  }
};
$.properties = { hass: { attribute: !1 }, config: { state: !0 }, catalog: { state: !0 }, query: { state: !0 } }, $.styles = [S, _`
    details{border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:10px 0;padding:12px}
    summary{cursor:pointer;text-transform:capitalize}label{display:grid;gap:6px;margin:12px 0}
    .unused{background:#e8bc52;color:#241e0f;border-radius:20px;padding:4px 8px;display:inline-block;margin:4px}
    .list-item{display:flex;align-items:center;gap:6px;margin:6px 0}.list-item span{flex:1}
  `];
let m = $;
customElements.define("scene-library-card-editor", m);
export {
  m as CardEditor
};
