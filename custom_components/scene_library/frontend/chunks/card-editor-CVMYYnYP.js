import { i as b, t as d, a as v, r as y, c as f, s as k, n as S, P as p, b as i, u as w, C as g, g as m, d as x, A as u, S as A } from "./room-BjpLO81i.js";
const l = class l extends b {
  constructor() {
    super(...arguments), this.config = {}, this.catalog = [], this.query = "", this.loaded = !1;
  }
  setConfig(e) {
    this.config = y(e);
  }
  updated() {
    this.hass && !this.loaded && (this.loaded = !0, f(this.hass).call("catalog/search").then((e) => {
      this.catalog = e;
    }));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(this.debounce);
  }
  change(e, a) {
    this.config = k(this.config, e, a), clearTimeout(this.debounce), this.debounce = setTimeout(() => this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: S(this.config) },
      bubbles: !0,
      composed: !0
    })), 150);
  }
  render() {
    var a;
    const e = (a = this.hass) == null ? void 0 : a.locale.language.startsWith("nl");
    return i`<div class="row">${Object.keys(p).map((c) => i`<button @click=${() => {
      this.undo = structuredClone(this.config), this.setConfig({ type: this.config.type, ...p[c] }), this.change("view", this.config.view);
    }}>${c}</button>`)}<button aria-label="Undo / Ongedaan" ?disabled=${!this.undo} @click=${() => {
      this.undo && (this.config = this.undo, this.undo = void 0, this.change("view", this.config.view));
    }}><ha-icon icon="mdi:undo"></ha-icon></button></div>
    ${w(this.config).map((c) => i`<span class="unused">${e ? "Ongebruikte sleutel" : "Unused key"}: ${c}</span>`)}
    ${[...new Set(g.map((c) => c.section))].map((c) => i`<details><summary>${c}</summary>
      ${g.filter((t) => t.section === c && (!t.visible || m(this.config, t.visible.path) === t.visible.equals)).map((t) => i`<label>${t.label[e ? "nl" : "en"]}${this.control(t)}</label>`)}
    </details>`)}`;
  }
  control(e) {
    var c;
    const a = m(this.config, e.path);
    if (e.control === "toggle") return i`<input type="checkbox" .checked=${!!a} @change=${(t) => this.change(e.path, t.target.checked)}>`;
    if (e.control === "select") return i`<select .value=${String(a)} @change=${(t) => this.change(e.path, t.target.value)}>
      ${(c = e.options) == null ? void 0 : c.map((t) => i`<option value=${t}>${t}</option>`)}</select>`;
    if (e.control === "target") return i`<ha-target-picker .hass=${this.hass} .value=${a} @value-changed=${(t) => this.change(e.path, t.detail.value)}></ha-target-picker>
      <label>Zone<input .value=${String((a == null ? void 0 : a.zone_id) ?? "")} @change=${(t) => this.change(e.path, { zone_id: t.target.value })}></label>`;
    if (e.control === "action") return this.action(e.path, a ?? {});
    if (e.control === "scene") {
      const t = Array.isArray(a) ? a : [a];
      return i`<input type="search" aria-label="Search / Zoeken" .value=${this.query} @input=${(o) => {
        this.query = o.target.value;
      }}>
        <select multiple .value=${String(a)} @change=${(o) => {
        const n = Array.from(o.target.selectedOptions).map((s) => s.value);
        this.change(e.path, Array.isArray(e.default) ? n : n[0] ?? "");
      }}>${this.catalog.filter((o) => Object.values(o.name).some((n) => n.toLowerCase().includes(this.query.toLowerCase()))).map((o) => {
        var n;
        return i`
          <option value=${o.id} ?selected=${t.includes(o.id)}>${x(o, ((n = this.hass) == null ? void 0 : n.locale.language) ?? "en")}</option>`;
      })}</select>`;
    }
    if (e.control === "list") {
      const t = Array.isArray(a) ? a : [], o = (n, s) => {
        const r = [...t];
        [r[n], r[n + s]] = [r[n + s], r[n]], this.change(e.path, r);
      };
      return i`${t.map((n, s) => i`<div class="list-item"><span>${String(n)}</span>
        <button aria-label="Up / Omhoog" ?disabled=${s === 0} @click=${() => o(s, -1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button aria-label="Down / Omlaag" ?disabled=${s === t.length - 1} @click=${() => o(s, 1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <button aria-label="Delete / Verwijderen" @click=${() => this.change(e.path, t.filter((r, $) => $ !== s))}><ha-icon icon="mdi:close"></ha-icon></button>
      </div>`)}${e.options ? i`<select aria-label="Add / Toevoegen" @change=${(n) => {
        const s = n.target;
        s.value && this.change(e.path, [...t, s.value]), s.value = "";
      }}><option value="">+</option>${e.options.filter((n) => !t.includes(n)).map((n) => i`<option value=${n}>${n}</option>`)}</select>` : i`<input placeholder="+" @change=${(n) => {
        const s = n.target;
        s.value && this.change(e.path, [...t, e.path === "timer.presets" ? Number(s.value) : s.value]), s.value = "";
      }}>`}`;
    }
    return i`<input type=${e.control === "number" ? "number" : "text"} .value=${String(a ?? "")} min=${e.min ?? u} max=${e.max ?? u}
      @input=${(t) => this.change(e.path, e.control === "number" ? Number(t.target.value) : t.target.value)}>`;
  }
  action(e, a) {
    const c = (t, o) => this.change(e, { ...a, [t]: o });
    return i`<select .value=${String(a.action ?? "none")} @change=${(t) => c("action", t.target.value)}>
      ${["none", "scene-library", "more-info", "toggle", "navigate", "url", "perform-action", "assist"].map((t) => i`<option value=${t}>${t}</option>`)}</select>
      ${a.action === "scene-library" ? i`<select .value=${String(a.sl_action ?? "activate")} @change=${(t) => c("sl_action", t.target.value)}>
        ${A.map((t) => i`<option value=${t}>${t}</option>`)}</select>` : u}
      ${["entity", "scene", "navigation_path", "url_path", "perform_action", "path", "sheet", "minutes", "end_action", "confirmation"].map((t) => i`<label>${t.replaceAll("_", " ")}<input .value=${String(a[t] ?? "")}
        @change=${(o) => c(t, t === "minutes" ? Number(o.target.value) : o.target.value)}></label>`)}`;
  }
};
l.properties = { hass: { attribute: !1 }, config: { state: !0 }, catalog: { state: !0 }, query: { state: !0 } }, l.styles = [d, v`
    details{border:1px solid var(--sl-divider);border-radius:var(--sl-radius);margin:10px 0;padding:12px}
    summary{cursor:pointer;text-transform:capitalize}label{display:grid;gap:6px;margin:12px 0}
    .unused{background:#e8bc52;color:#241e0f;border-radius:20px;padding:4px 8px;display:inline-block;margin:4px}
    .list-item{display:flex;align-items:center;gap:6px;margin:6px 0}.list-item span{flex:1}
  `];
let h = l;
customElements.define("scene-library-card-editor", h);
export {
  h as CardEditor
};
