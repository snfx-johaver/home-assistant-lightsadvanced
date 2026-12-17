import { i as f, t as S, a as k, r as w, c as x, s as A, n as C, P as b, b as s, d as h, u as _, C as d, g as v, e as N, A as $, S as q } from "./room-CcyESlte.js";
import { c as g, s as O, a as T } from "./editor-i18n-Dcr6ORp7.js";
const p = class p extends f {
  constructor() {
    super(...arguments), this.config = {}, this.catalog = [], this.query = "", this.loaded = !1;
  }
  setConfig(t) {
    this.config = w(t);
  }
  updated() {
    this.hass && !this.loaded && (this.loaded = !0, x(this.hass).call("catalog/search").then((t) => {
      this.catalog = t;
    }));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(this.debounce);
  }
  change(t, e) {
    this.config = A(this.config, t, e), clearTimeout(this.debounce), this.debounce = setTimeout(() => this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: C(this.config) },
      bubbles: !0,
      composed: !0
    })), 150);
  }
  render() {
    var r;
    const t = ((r = this.hass) == null ? void 0 : r.locale.language) ?? "en", e = t.startsWith("nl");
    return s`<div class="row">${Object.keys(b).map((c) => s`<button @click=${() => {
      this.undo = structuredClone(this.config), this.setConfig({ type: this.config.type, ...b[c] }), this.change("view", this.config.view);
    }}>${g(t, c)}</button>`)}<button aria-label=${h(t, "undo")} ?disabled=${!this.undo} @click=${() => {
      this.undo && (this.config = this.undo, this.undo = void 0, this.change("view", this.config.view));
    }}><ha-icon icon="mdi:undo"></ha-icon></button></div>
    ${_(this.config).map((c) => s`<span class="unused">${e ? "Ongebruikte sleutel" : "Unused key"}: ${c}</span>`)}
    ${[...new Set(d.map((c) => c.section))].map((c) => s`<details><summary>${O(t, c)}</summary>
      ${d.filter((l) => l.section === c && (!l.visible || v(this.config, l.visible.path) === l.visible.equals)).map((l) => s`<label>${l.label[e ? "nl" : "en"]}${this.control(l)}</label>`)}
    </details>`)}`;
  }
  control(t) {
    var c, l;
    const e = v(this.config, t.path), r = ((c = this.hass) == null ? void 0 : c.locale.language) ?? "en";
    if (t.control === "toggle") return s`<input type="checkbox" .checked=${!!e} @change=${(a) => this.change(t.path, a.target.checked)}>`;
    if (t.control === "select") return s`<select .value=${String(e)} @change=${(a) => this.change(t.path, a.target.value)}>
      ${(l = t.options) == null ? void 0 : l.map((a) => s`<option value=${a}>${g(r, a)}</option>`)}</select>`;
    if (t.control === "target") return s`<ha-target-picker .hass=${this.hass} .value=${e} @value-changed=${(a) => this.change(t.path, a.detail.value)}></ha-target-picker>
      <label>Zone<input .value=${String((e == null ? void 0 : e.zone_id) ?? "")} @change=${(a) => this.change(t.path, { zone_id: a.target.value })}></label>`;
    if (t.control === "action") return this.action(t.path, e ?? {});
    if (t.control === "scene") {
      const a = Array.isArray(e) ? e : [e];
      return s`<input type="search" aria-label=${h(r, "search")} .value=${this.query} @input=${(o) => {
        this.query = o.target.value;
      }}>
        <select multiple .value=${String(e)} @change=${(o) => {
        const n = Array.from(o.target.selectedOptions).map((i) => i.value);
        this.change(t.path, Array.isArray(t.default) ? n : n[0] ?? "");
      }}>${this.catalog.filter((o) => Object.values(o.name).some((n) => n.toLowerCase().includes(this.query.toLowerCase()))).map((o) => {
        var n;
        return s`
          <option value=${o.id} ?selected=${a.includes(o.id)}>${N(o, ((n = this.hass) == null ? void 0 : n.locale.language) ?? "en")}</option>`;
      })}</select>`;
    }
    if (t.control === "list") {
      const a = Array.isArray(e) ? e : [], o = (n, i) => {
        const u = [...a];
        [u[n], u[n + i]] = [u[n + i], u[n]], this.change(t.path, u);
      };
      return s`${a.map((n, i) => s`<div class="list-item"><span>${t.options ? g(r, String(n)) : String(n)}</span>
        <button aria-label=${h(r, "up")} ?disabled=${i === 0} @click=${() => o(i, -1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button aria-label=${h(r, "down")} ?disabled=${i === a.length - 1} @click=${() => o(i, 1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <button aria-label=${h(r, "delete")} @click=${() => this.change(t.path, a.filter((u, y) => y !== i))}><ha-icon icon="mdi:close"></ha-icon></button>
      </div>`)}${t.options ? s`<select aria-label=${h(r, "add")} @change=${(n) => {
        const i = n.target;
        i.value && this.change(t.path, [...a, i.value]), i.value = "";
      }}><option value="">+</option>${t.options.filter((n) => !a.includes(n)).map((n) => s`<option value=${n}>${g(r, n)}</option>`)}</select>` : s`<input placeholder="+" @change=${(n) => {
        const i = n.target;
        i.value && this.change(t.path, [...a, t.path === "timer.presets" ? Number(i.value) : i.value]), i.value = "";
      }}>`}`;
    }
    return s`<input type=${t.control === "number" ? "number" : "text"} .value=${String(e ?? "")} min=${t.min ?? $} max=${t.max ?? $}
      @input=${(a) => this.change(t.path, t.control === "number" ? Number(a.target.value) : a.target.value)}>`;
  }
  action(t, e) {
    var l;
    const r = (a, o) => this.change(t, { ...e, [a]: o }), c = ((l = this.hass) == null ? void 0 : l.locale.language) ?? "en";
    return s`<select .value=${String(e.action ?? "none")} @change=${(a) => r("action", a.target.value)}>
      ${["none", "scene-library", "more-info", "toggle", "navigate", "url", "perform-action", "assist"].map((a) => s`<option value=${a}>${g(c, a)}</option>`)}</select>
      ${e.action === "scene-library" ? s`<select .value=${String(e.sl_action ?? "activate")} @change=${(a) => r("sl_action", a.target.value)}>
        ${q.map((a) => s`<option value=${a}>${g(c, a)}</option>`)}</select>` : $}
      ${["entity", "scene", "navigation_path", "url_path", "perform_action", "path", "sheet", "minutes", "end_action", "confirmation"].map((a) => s`<label>${T(c, a)}<input .value=${String(e[a] ?? "")}
        @change=${(o) => r(a, a === "minutes" ? Number(o.target.value) : o.target.value)}></label>`)}`;
  }
};
p.properties = { hass: { attribute: !1 }, config: { state: !0 }, catalog: { state: !0 }, query: { state: !0 } }, p.styles = [S, k`
    details{border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:10px 0;padding:12px}
    summary{cursor:pointer;text-transform:capitalize}label{display:grid;gap:6px;margin:12px 0}
    .unused{background:#e8bc52;color:#241e0f;border-radius:20px;padding:4px 8px;display:inline-block;margin:4px}
    .list-item{display:flex;align-items:center;gap:6px;margin:6px 0}.list-item span{flex:1}
  `];
let m = p;
customElements.define("scene-library-card-editor", m);
export {
  m as CardEditor
};
