import { i as f, t as _, a as k, r as w, c as x, s as A, n as C, P as b, d as u, b as i, e as g, u as N, C as d, f as T, g as v, h as O, A as p, D as E, S as P, j as y, T as q } from "./room-C3WEMv1E.js";
const $ = class $ extends f {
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
    var o;
    const t = ((o = this.hass) == null ? void 0 : o.locale.language) ?? "en", e = t.startsWith("nl");
    return i`<div class="row">${Object.keys(b).map((r) => i`<button @click=${() => {
      this.undo = structuredClone(this.config), this.setConfig({ type: this.config.type, ...b[r] }), this.change("view", this.config.view);
    }}>${u(t, r)}</button>`)}<button aria-label=${g(t, "undo")} ?disabled=${!this.undo} @click=${() => {
      this.undo && (this.config = this.undo, this.undo = void 0, this.change("view", this.config.view));
    }}><ha-icon icon="mdi:undo"></ha-icon></button></div>
    ${N(this.config).map((r) => i`<span class="unused">${e ? "Ongebruikte sleutel" : "Unused key"}: ${r}</span>`)}
    ${[...new Set(d.map((r) => r.section))].map((r) => i`<details><summary>${T(t, r)}</summary>
      ${d.filter((l) => l.section === r && (!l.visible || v(this.config, l.visible.path) === l.visible.equals)).map((l) => i`<label>${l.label[e ? "nl" : "en"]}${this.control(l)}</label>`)}
    </details>`)}`;
  }
  control(t) {
    var r, l;
    const e = v(this.config, t.path), o = ((r = this.hass) == null ? void 0 : r.locale.language) ?? "en";
    if (t.control === "toggle") return i`<input type="checkbox" .checked=${!!e} @change=${(s) => this.change(t.path, s.target.checked)}>`;
    if (t.control === "colour") return this.colourPicker(e, (s) => this.change(t.path, s));
    if (t.control === "select") return i`<select .value=${String(e)} @change=${(s) => this.change(t.path, s.target.value)}>
      ${(l = t.options) == null ? void 0 : l.map((s) => i`<option value=${s}>${u(o, s)}</option>`)}</select>`;
    if (t.control === "target") return i`<ha-target-picker .hass=${this.hass} .value=${e} @value-changed=${(s) => this.change(t.path, s.detail.value)}></ha-target-picker>
      <label>Zone<input .value=${String((e == null ? void 0 : e.zone_id) ?? "")} @change=${(s) => this.change(t.path, { zone_id: s.target.value })}></label>`;
    if (t.control === "action") return this.action(t.path, e ?? {});
    if (t.control === "scene") {
      const s = Array.isArray(e) ? e : [e];
      return i`<input type="search" aria-label=${g(o, "search")} .value=${this.query} @input=${(n) => {
        this.query = n.target.value;
      }}>
        <select multiple .value=${String(e)} @change=${(n) => {
        const a = Array.from(n.target.selectedOptions).map((c) => c.value);
        this.change(t.path, Array.isArray(t.default) ? a : a[0] ?? "");
      }}>${this.catalog.filter((n) => Object.values(n.name).some((a) => a.toLowerCase().includes(this.query.toLowerCase()))).map((n) => {
        var a;
        return i`
          <option value=${n.id} ?selected=${s.includes(n.id)}>${O(n, ((a = this.hass) == null ? void 0 : a.locale.language) ?? "en")}</option>`;
      })}</select>`;
    }
    if (t.control === "list") {
      const s = Array.isArray(e) ? e : [], n = (a, c) => {
        const h = [...s];
        [h[a], h[a + c]] = [h[a + c], h[a]], this.change(t.path, h);
      };
      return i`${s.map((a, c) => i`<div class="list-item"><span>${t.options ? u(o, String(a)) : String(a)}</span>
        <button aria-label=${g(o, "up")} ?disabled=${c === 0} @click=${() => n(c, -1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button aria-label=${g(o, "down")} ?disabled=${c === s.length - 1} @click=${() => n(c, 1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <button aria-label=${g(o, "delete")} @click=${() => this.change(t.path, s.filter((h, S) => S !== c))}><ha-icon icon="mdi:close"></ha-icon></button>
      </div>`)}${t.options ? i`<select aria-label=${g(o, "add")} @change=${(a) => {
        const c = a.target;
        c.value && this.change(t.path, [...s, c.value]), c.value = "";
      }}><option value="">+</option>${t.options.filter((a) => !s.includes(a)).map((a) => i`<option value=${a}>${u(o, a)}</option>`)}</select>` : i`<input placeholder="+" @change=${(a) => {
        const c = a.target;
        c.value && this.change(t.path, [...s, t.path === "timer.presets" ? Number(c.value) : c.value]), c.value = "";
      }}>`}`;
    }
    return i`<input type=${t.control === "number" ? "number" : "text"} .value=${String(e ?? "")} min=${t.min ?? p} max=${t.max ?? p}
      @input=${(s) => this.change(t.path, t.control === "number" ? Number(s.target.value) : s.target.value)}>`;
  }
  colourPicker(t, e) {
    return i`<input type="color" .value=${String(t ?? E)}
      @change=${(o) => e(o.target.value)}>`;
  }
  action(t, e) {
    var s;
    const o = (n, a) => this.change(t, { ...e, [n]: a }), r = ((s = this.hass) == null ? void 0 : s.locale.language) ?? "en", l = e.action === "scene-library" && e.sl_action === "timer";
    return i`<select .value=${String(e.action ?? "none")} @change=${(n) => o("action", n.target.value)}>
      ${["none", "scene-library", "more-info", "toggle", "navigate", "url", "perform-action", "assist"].map((n) => i`<option value=${n}>${u(r, n)}</option>`)}</select>
      ${e.action === "scene-library" ? i`<select .value=${String(e.sl_action ?? "activate")} @change=${(n) => o("sl_action", n.target.value)}>
        ${P.map((n) => i`<option value=${n}>${u(r, n)}</option>`)}</select>` : p}
      ${["entity", "scene", "navigation_path", "url_path", "perform_action", "path", "sheet", "minutes", "end_action", "confirmation"].map((n) => i`<label>${y(r, n)}${l && n === "end_action" ? i`<select .value=${String(e.end_action ?? "off")} @change=${(a) => o(n, a.target.value)}>
          ${q.map((a) => i`<option value=${a}>${u(r, a)}</option>`)}</select>` : i`<input .value=${String(e[n] ?? "")}
          @change=${(a) => o(n, n === "minutes" ? Number(a.target.value) : a.target.value)}>`}</label>`)}
      ${l && e.end_action === "colour" ? i`<label>${y(r, "colour")}${this.colourPicker(e.colour, (n) => o("colour", n))}</label>` : p}`;
  }
};
$.properties = { hass: { attribute: !1 }, config: { state: !0 }, catalog: { state: !0 }, query: { state: !0 } }, $.styles = [_, k`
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
