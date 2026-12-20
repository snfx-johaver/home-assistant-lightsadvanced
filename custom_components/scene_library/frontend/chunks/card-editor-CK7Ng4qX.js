import { i as S, t as f, a as x, r as _, c as k, d as w, s as A, n as E, A as p, b as i, P as b, e as u, f as g, u as C, C as d, g as N, h as T, j as O, k as P, D as q, S as D, l as v, T as L } from "./room-RcmlAQrf.js";
const $ = class $ extends S {
  constructor() {
    super(...arguments), this.config = {}, this.catalog = [], this.query = "", this.catalogError = "", this.loaded = !1;
  }
  setConfig(t) {
    this.config = _(t);
  }
  updated() {
    this.hass && !this.loaded && (this.loaded = !0, k(this.hass).call("catalog/search").then((t) => {
      this.catalog = t;
    }).catch((t) => {
      var a;
      this.catalogError = w((a = this.hass) == null ? void 0 : a.locale.language, t);
    }));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(this.debounce);
  }
  change(t, a) {
    this.config = A(this.config, t, a), clearTimeout(this.debounce), this.debounce = setTimeout(() => this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: E(this.config) },
      bubbles: !0,
      composed: !0
    })), 150);
  }
  render() {
    var c;
    const t = ((c = this.hass) == null ? void 0 : c.locale.language) ?? "en", a = t.startsWith("nl");
    return i`${this.catalogError ? i`<p role="alert">${this.catalogError}</p>` : p}
    <div class="row">${Object.keys(b).map((o) => i`<button @click=${() => {
      this.undo = structuredClone(this.config), this.setConfig({ type: this.config.type, ...b[o] }), this.change("view", this.config.view);
    }}>${u(t, o)}</button>`)}<button aria-label=${g(t, "undo")} ?disabled=${!this.undo} @click=${() => {
      this.undo && (this.config = this.undo, this.undo = void 0, this.change("view", this.config.view));
    }}><ha-icon icon="mdi:undo"></ha-icon></button></div>
    ${C(this.config).map((o) => i`<span class="unused">${a ? "Ongebruikte sleutel" : "Unused key"}: ${o}</span>`)}
    ${[...new Set(d.map((o) => o.section))].map((o) => i`<details><summary>${N(t, o)}</summary>
      ${d.filter((l) => l.section === o && T(this.config, l)).map((l) => {
      const n = l.label[a ? "nl" : "en"];
      return l.control === "action" ? i`<fieldset><legend>${n}</legend>${this.control(l)}</fieldset>` : i`<label>${n}${this.control(l)}</label>`;
    })}
    </details>`)}`;
  }
  control(t) {
    var o, l;
    const a = O(this.config, t.path), c = ((o = this.hass) == null ? void 0 : o.locale.language) ?? "en";
    if (t.control === "toggle") return i`<input type="checkbox" .checked=${!!a} @change=${(n) => this.change(t.path, n.target.checked)}>`;
    if (t.control === "textarea") return i`<textarea rows="3" .value=${String(a ?? "")}
      @change=${(n) => this.change(t.path, n.target.value)}></textarea>`;
    if (t.control === "colour") return this.colourPicker(a, (n) => this.change(t.path, n));
    if (t.control === "select") return i`<select .value=${String(a)} @change=${(n) => this.change(t.path, n.target.value)}>
      ${(l = t.options) == null ? void 0 : l.map((n) => i`<option value=${n}>${u(c, n)}</option>`)}</select>`;
    if (t.control === "target") return i`<ha-target-picker .hass=${this.hass} .value=${a} @value-changed=${(n) => this.change(t.path, n.detail.value)}></ha-target-picker>
      <label>Zone<input .value=${String((a == null ? void 0 : a.zone_id) ?? "")} @change=${(n) => this.change(t.path, { zone_id: n.target.value })}></label>`;
    if (t.control === "action") return this.action(t.path, a ?? {});
    if (t.control === "scene") {
      const n = Array.isArray(a) ? a : [a];
      return i`<input type="search" aria-label=${g(c, "search")} .value=${this.query} @input=${(s) => {
        this.query = s.target.value;
      }}>
        <select multiple .value=${String(a)} @change=${(s) => {
        const e = Array.from(s.target.selectedOptions).map((r) => r.value);
        this.change(t.path, Array.isArray(t.default) ? e : e[0] ?? "");
      }}>${this.catalog.filter((s) => Object.values(s.name).some((e) => e.toLowerCase().includes(this.query.toLowerCase()))).map((s) => {
        var e;
        return i`
          <option value=${s.id} ?selected=${n.includes(s.id)}>${P(s, ((e = this.hass) == null ? void 0 : e.locale.language) ?? "en")}</option>`;
      })}</select>`;
    }
    if (t.control === "list") {
      const n = Array.isArray(a) ? a : [], s = (e, r) => {
        const h = [...n];
        [h[e], h[e + r]] = [h[e + r], h[e]], this.change(t.path, h);
      };
      return i`${n.map((e, r) => i`<div class="list-item"><span>${t.options ? u(c, String(e)) : String(e)}</span>
        <button aria-label=${g(c, "up")} ?disabled=${r === 0} @click=${() => s(r, -1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button aria-label=${g(c, "down")} ?disabled=${r === n.length - 1} @click=${() => s(r, 1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <button aria-label=${g(c, "delete")} @click=${() => this.change(t.path, n.filter((h, y) => y !== r))}><ha-icon icon="mdi:close"></ha-icon></button>
      </div>`)}${t.options ? i`<select aria-label=${g(c, "add")} @change=${(e) => {
        const r = e.target;
        r.value && this.change(t.path, [...n, r.value]), r.value = "";
      }}><option value="">+</option>${t.options.filter((e) => !n.includes(e)).map((e) => i`<option value=${e}>${u(c, e)}</option>`)}</select>` : i`<input placeholder="+" @change=${(e) => {
        const r = e.target;
        r.value && this.change(t.path, [...n, t.path === "timer.presets" ? Number(r.value) : r.value]), r.value = "";
      }}>`}`;
    }
    return i`<input type=${t.control === "number" ? "number" : "text"} .value=${String(a ?? "")} min=${t.min ?? p} max=${t.max ?? p}
      @input=${(n) => this.change(t.path, t.control === "number" ? Number(n.target.value) : n.target.value)}>`;
  }
  colourPicker(t, a) {
    return i`<input type="color" .value=${String(t ?? q)}
      @change=${(c) => a(c.target.value)}>`;
  }
  action(t, a) {
    var n;
    const c = (s, e) => this.change(t, { ...a, [s]: e }), o = ((n = this.hass) == null ? void 0 : n.locale.language) ?? "en", l = a.action === "scene-library" && a.sl_action === "timer";
    return i`<select aria-label=${u(o, "action")} .value=${String(a.action ?? "none")} @change=${(s) => {
      const e = s.target.value;
      this.change(t, { ...a, action: e, ...e === "scene-library" && !a.sl_action ? { sl_action: "activate" } : {} });
    }}>
      ${["none", "scene-library", "more-info", "toggle", "navigate", "url", "perform-action", "assist"].map((s) => i`<option value=${s}>${u(o, s)}</option>`)}</select>
      ${a.action === "scene-library" ? i`<select .value=${String(a.sl_action ?? "activate")} @change=${(s) => c("sl_action", s.target.value)}>
        ${D.map((s) => i`<option value=${s}>${u(o, s)}</option>`)}</select>` : p}
      ${["entity", "scene", "navigation_path", "url_path", "perform_action", "path", "sheet", "minutes", "end_action", "confirmation"].map((s) => i`<label>${v(o, s)}${l && s === "end_action" ? i`<select .value=${String(a.end_action ?? "off")} @change=${(e) => c(s, e.target.value)}>
          ${L.map((e) => i`<option value=${e}>${u(o, e)}</option>`)}</select>` : i`<input .value=${String(a[s] ?? "")}
          @change=${(e) => c(s, s === "minutes" ? Number(e.target.value) : e.target.value)}>`}</label>`)}
      ${l && a.end_action === "colour" ? i`<label>${v(o, "colour")}${this.colourPicker(a.colour, (s) => c("colour", s))}</label>` : p}`;
  }
};
$.properties = { hass: { attribute: !1 }, config: { state: !0 }, catalog: { state: !0 }, query: { state: !0 }, catalogError: { state: !0 } }, $.styles = [f, x`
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
