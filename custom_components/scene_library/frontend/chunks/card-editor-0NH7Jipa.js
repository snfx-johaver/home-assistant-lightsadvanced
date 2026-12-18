import { i as S, t as f, a as x, r as _, c as k, s as w, n as A, P as b, d as u, b as s, e as g, u as C, C as d, f as N, g as T, h as O, j as E, A as p, D as P, S as q, k as v, T as D } from "./room-Bd5XBm7V.js";
const $ = class $ extends S {
  constructor() {
    super(...arguments), this.config = {}, this.catalog = [], this.query = "", this.loaded = !1;
  }
  setConfig(t) {
    this.config = _(t);
  }
  updated() {
    this.hass && !this.loaded && (this.loaded = !0, k(this.hass).call("catalog/search").then((t) => {
      this.catalog = t;
    }));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(this.debounce);
  }
  change(t, e) {
    this.config = w(this.config, t, e), clearTimeout(this.debounce), this.debounce = setTimeout(() => this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: A(this.config) },
      bubbles: !0,
      composed: !0
    })), 150);
  }
  render() {
    var c;
    const t = ((c = this.hass) == null ? void 0 : c.locale.language) ?? "en", e = t.startsWith("nl");
    return s`<div class="row">${Object.keys(b).map((o) => s`<button @click=${() => {
      this.undo = structuredClone(this.config), this.setConfig({ type: this.config.type, ...b[o] }), this.change("view", this.config.view);
    }}>${u(t, o)}</button>`)}<button aria-label=${g(t, "undo")} ?disabled=${!this.undo} @click=${() => {
      this.undo && (this.config = this.undo, this.undo = void 0, this.change("view", this.config.view));
    }}><ha-icon icon="mdi:undo"></ha-icon></button></div>
    ${C(this.config).map((o) => s`<span class="unused">${e ? "Ongebruikte sleutel" : "Unused key"}: ${o}</span>`)}
    ${[...new Set(d.map((o) => o.section))].map((o) => s`<details><summary>${N(t, o)}</summary>
      ${d.filter((l) => l.section === o && T(this.config, l)).map((l) => {
      const n = l.label[e ? "nl" : "en"];
      return l.control === "action" ? s`<fieldset><legend>${n}</legend>${this.control(l)}</fieldset>` : s`<label>${n}${this.control(l)}</label>`;
    })}
    </details>`)}`;
  }
  control(t) {
    var o, l;
    const e = O(this.config, t.path), c = ((o = this.hass) == null ? void 0 : o.locale.language) ?? "en";
    if (t.control === "toggle") return s`<input type="checkbox" .checked=${!!e} @change=${(n) => this.change(t.path, n.target.checked)}>`;
    if (t.control === "textarea") return s`<textarea rows="3" .value=${String(e ?? "")}
      @change=${(n) => this.change(t.path, n.target.value)}></textarea>`;
    if (t.control === "colour") return this.colourPicker(e, (n) => this.change(t.path, n));
    if (t.control === "select") return s`<select .value=${String(e)} @change=${(n) => this.change(t.path, n.target.value)}>
      ${(l = t.options) == null ? void 0 : l.map((n) => s`<option value=${n}>${u(c, n)}</option>`)}</select>`;
    if (t.control === "target") return s`<ha-target-picker .hass=${this.hass} .value=${e} @value-changed=${(n) => this.change(t.path, n.detail.value)}></ha-target-picker>
      <label>Zone<input .value=${String((e == null ? void 0 : e.zone_id) ?? "")} @change=${(n) => this.change(t.path, { zone_id: n.target.value })}></label>`;
    if (t.control === "action") return this.action(t.path, e ?? {});
    if (t.control === "scene") {
      const n = Array.isArray(e) ? e : [e];
      return s`<input type="search" aria-label=${g(c, "search")} .value=${this.query} @input=${(i) => {
        this.query = i.target.value;
      }}>
        <select multiple .value=${String(e)} @change=${(i) => {
        const a = Array.from(i.target.selectedOptions).map((r) => r.value);
        this.change(t.path, Array.isArray(t.default) ? a : a[0] ?? "");
      }}>${this.catalog.filter((i) => Object.values(i.name).some((a) => a.toLowerCase().includes(this.query.toLowerCase()))).map((i) => {
        var a;
        return s`
          <option value=${i.id} ?selected=${n.includes(i.id)}>${E(i, ((a = this.hass) == null ? void 0 : a.locale.language) ?? "en")}</option>`;
      })}</select>`;
    }
    if (t.control === "list") {
      const n = Array.isArray(e) ? e : [], i = (a, r) => {
        const h = [...n];
        [h[a], h[a + r]] = [h[a + r], h[a]], this.change(t.path, h);
      };
      return s`${n.map((a, r) => s`<div class="list-item"><span>${t.options ? u(c, String(a)) : String(a)}</span>
        <button aria-label=${g(c, "up")} ?disabled=${r === 0} @click=${() => i(r, -1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button aria-label=${g(c, "down")} ?disabled=${r === n.length - 1} @click=${() => i(r, 1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <button aria-label=${g(c, "delete")} @click=${() => this.change(t.path, n.filter((h, y) => y !== r))}><ha-icon icon="mdi:close"></ha-icon></button>
      </div>`)}${t.options ? s`<select aria-label=${g(c, "add")} @change=${(a) => {
        const r = a.target;
        r.value && this.change(t.path, [...n, r.value]), r.value = "";
      }}><option value="">+</option>${t.options.filter((a) => !n.includes(a)).map((a) => s`<option value=${a}>${u(c, a)}</option>`)}</select>` : s`<input placeholder="+" @change=${(a) => {
        const r = a.target;
        r.value && this.change(t.path, [...n, t.path === "timer.presets" ? Number(r.value) : r.value]), r.value = "";
      }}>`}`;
    }
    return s`<input type=${t.control === "number" ? "number" : "text"} .value=${String(e ?? "")} min=${t.min ?? p} max=${t.max ?? p}
      @input=${(n) => this.change(t.path, t.control === "number" ? Number(n.target.value) : n.target.value)}>`;
  }
  colourPicker(t, e) {
    return s`<input type="color" .value=${String(t ?? P)}
      @change=${(c) => e(c.target.value)}>`;
  }
  action(t, e) {
    var n;
    const c = (i, a) => this.change(t, { ...e, [i]: a }), o = ((n = this.hass) == null ? void 0 : n.locale.language) ?? "en", l = e.action === "scene-library" && e.sl_action === "timer";
    return s`<select aria-label=${u(o, "action")} .value=${String(e.action ?? "none")} @change=${(i) => {
      const a = i.target.value;
      this.change(t, { ...e, action: a, ...a === "scene-library" && !e.sl_action ? { sl_action: "activate" } : {} });
    }}>
      ${["none", "scene-library", "more-info", "toggle", "navigate", "url", "perform-action", "assist"].map((i) => s`<option value=${i}>${u(o, i)}</option>`)}</select>
      ${e.action === "scene-library" ? s`<select .value=${String(e.sl_action ?? "activate")} @change=${(i) => c("sl_action", i.target.value)}>
        ${q.map((i) => s`<option value=${i}>${u(o, i)}</option>`)}</select>` : p}
      ${["entity", "scene", "navigation_path", "url_path", "perform_action", "path", "sheet", "minutes", "end_action", "confirmation"].map((i) => s`<label>${v(o, i)}${l && i === "end_action" ? s`<select .value=${String(e.end_action ?? "off")} @change=${(a) => c(i, a.target.value)}>
          ${D.map((a) => s`<option value=${a}>${u(o, a)}</option>`)}</select>` : s`<input .value=${String(e[i] ?? "")}
          @change=${(a) => c(i, i === "minutes" ? Number(a.target.value) : a.target.value)}>`}</label>`)}
      ${l && e.end_action === "colour" ? s`<label>${v(o, "colour")}${this.colourPicker(e.colour, (i) => c("colour", i))}</label>` : p}`;
  }
};
$.properties = { hass: { attribute: !1 }, config: { state: !0 }, catalog: { state: !0 }, query: { state: !0 } }, $.styles = [f, x`
    details{border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:10px 0;padding:12px}
    summary{cursor:pointer;text-transform:capitalize}label{display:grid;gap:6px;margin:12px 0}
    .unused{background:#e8bc52;color:#241e0f;border-radius:20px;padding:4px 8px;display:inline-block;margin:4px}
    .list-item{display:flex;align-items:center;gap:6px;margin:6px 0}.list-item span{flex:1}
    textarea{color:inherit;background:var(--sl-surface);border:1px solid var(--sl-divider);border-radius:var(--sl-control-r);padding:10px;resize:vertical}
  `];
let m = $;
customElements.define("scene-library-card-editor", m);
export {
  m as CardEditor
};
