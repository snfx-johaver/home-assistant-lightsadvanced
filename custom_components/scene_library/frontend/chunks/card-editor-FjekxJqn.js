import { S as D, t as I, a as L, r as M, c as z, l as H, s as U, n as j, g as _, e as B, f as F, A as u, b as r, h as w, u as G, j as K, k as y, m as T, o as N, p as V, D as q, q as W, w as O, R as Z, d as J, T as Q } from "./room-BxH-OaQd.js";
const X = [
  ["layout", "Layout", "Indeling", "mdi:view-dashboard-outline"],
  ["controls", "Controls", "Bediening", "mdi:tune-variant"],
  ["interactions", "Interactions", "Interacties", "mdi:gesture-tap"],
  ["advanced", "Advanced", "Geavanceerd", "mdi:cog-outline"]
], C = ["header.show", "header.name", "header.icon", "header.primary_info", "header.secondary_info", "header.icon_type", "header.icon_color"], Y = [
  "auto",
  "red",
  "pink",
  "purple",
  "deep-purple",
  "indigo",
  "blue",
  "light-blue",
  "cyan",
  "teal",
  "green",
  "light-green",
  "lime",
  "yellow",
  "amber",
  "orange",
  "deep-orange",
  "brown",
  "grey",
  "blue-grey"
];
function P({ path: k, section: e, control: t }) {
  return t === "action" || k.endsWith("_action") && ["scenes", "lights"].includes(e) ? "interactions" : C.includes(k) || e === "sections" || ["tabs.show", "chips.show", "controls.show", "timer.show_button"].includes(k) ? "content" : ["appearance", "tabs"].includes(e) || ["header.background", "layout", "fill_container", "density", "side_by_side", "allow_target_switching", "show_target_switcher", "target_switcher_style"].includes(k) ? "layout" : e === "header" || ["scenes", "daylight", "effects", "gallery", "create", "lights", "controls", "chips", "timer", "now_playing"].includes(e) || k === "scene" || ["show_play", "dynamic", "speed", "brightness", "brightness_mode", "tile_style"].includes(k) ? "controls" : "advanced";
}
const S = class S extends D {
  constructor() {
    super(...arguments), this.config = {}, this.catalog = [], this.catalogError = "", this.editingCustomName = !1, this.loaded = !1;
  }
  setConfig(e) {
    this.config = M(e);
  }
  updated() {
    this.hass && !this.loaded && (this.loaded = !0, z(this.hass).call("catalog/search").then((e) => {
      this.catalog = e;
    }).catch(async (e) => {
      this.catalogError = await H(this.hass, e);
    }));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), clearTimeout(this.debounce);
  }
  change(e, t) {
    this.config = U(this.config, e, t), clearTimeout(this.debounce), this.debounce = setTimeout(() => this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config: j(this.config) },
      bubbles: !0,
      composed: !0
    })), 150);
  }
  render() {
    var d;
    const e = ((d = this.hass) == null ? void 0 : d.locale.language) ?? "en", t = e.startsWith("nl"), p = _(this.config, "target"), o = p == null ? void 0 : p.area_id, h = typeof o == "string" ? o : Array.isArray(o) && o.length === 1 && typeof o[0] == "string" ? o[0] : void 0, v = _(this.config, "lights.style"), i = B.filter((s) => F(this.config, s) && !["target", "view", "show_header", "show_lights", "tabs.items"].includes(s.path) && s.path !== "lights.show" && (!["lights.show_owner_badge", "lights.show_capability_badge"].includes(s.path) || v === "cards" || v === "avatars") && (!["show_play", "dynamic", "speed", "brightness", "brightness_mode", "tile_style"].includes(s.path) || !!this.config.scene || this.config.view === "scene")), b = {
      "header.show": t ? "Naam, pictogram en kaartinformatie." : "Name, icon and card information.",
      "header.name": t ? "Vervangt de automatisch gekozen kamernaam." : "Overrides the automatically chosen room name.",
      "header.icon": t ? "Laat leeg om het kamerpictogram te gebruiken." : "Leave blank to use the room icon.",
      "header.primary_info": t ? "De hoofdtekst in de kaartkop." : "The main text in the card header.",
      "header.secondary_info": t ? "De tekst onder de hoofdtekst." : "The text below the main heading.",
      "header.icon_type": t ? "Kies een pictogram, foto of geen pictogram." : "Choose an icon, a photo, or no icon."
    }, n = (s) => {
      const a = s.path === "header.show" ? t ? "Kaartkop tonen" : "Show card header" : s.label[t ? "nl" : "en"], g = b[s.path];
      return s.control === "toggle" ? r`<label class="toggle"><span>${a}
        ${g ? r`<span class="help">${g}</span>` : u}</span>${this.control(s, a, g)}</label>` : s.control === "action" ? r`<fieldset><legend>${a}</legend>${this.control(s, a)}</fieldset>` : r`<label>${a}${this.control(s, a)}${g ? r`<span class="help">${g}</span>` : u}</label>`;
    }, c = (s) => i.filter((a) => a.path === s).map(n), f = (s, a, g, x, $ = !1) => r`
      <details class="group" data-group=${s} ?open=${$}>
        <summary><ha-icon aria-hidden="true" icon=${g}></ha-icon>${a}<ha-icon class="chevron" aria-hidden="true" icon="mdi:chevron-down"></ha-icon></summary>
        <div class="group-body">${x}</div>
      </details>`, l = this.editingCustomName || !!_(this.config, "header.name");
    return r`${this.catalogError ? r`<p role="alert">${this.catalogError}</p>` : u}
      ${f("context", "Context", "mdi:shape-outline", r`
        <label>${w(e, "target")}
          <ha-selector class="area-picker" .hass=${this.hass} .selector=${{ area: {} }}
            .label=${w(e, "target")} .value=${h}
            @value-changed=${(s) => {
      const a = s.detail.value;
      typeof a == "string" && a ? this.change("target", { area_id: a }) : h && this.change("target", {});
    }}></ha-selector>
        </label>
        <p class="help field-help">${t ? "De Home Assistant-kamer die deze kaart toont en bedient." : "The Home Assistant room shown and controlled by this card."}</p>
      `, !0)}
      ${f("content", t ? "Inhoud" : "Content", "mdi:text-align-left", r`
        ${c("header.show")}
        ${_(this.config, "header.show") !== !1 ? r`
          <div class="name-row"><span id="name-heading">${t ? "Naam" : "Name"}</span>
            <div class="name-options" role="group" aria-labelledby="name-heading">
              <button type="button" aria-pressed=${!l} @click=${() => {
      this.editingCustomName = !1, _(this.config, "header.name") && this.change("header.name", "");
    }}>${t ? "Automatisch" : "Composed"}</button>
              <button type="button" aria-pressed=${l} @click=${() => {
      this.editingCustomName = !0;
    }}>${t ? "Aangepast" : "Custom"}</button>
            </div>
          </div>
          ${l ? c("header.name") : u}
          ${c("header.icon")}
          <div class="paired">${c("header.primary_info")}${c("header.secondary_info")}</div>
          <div class="paired">${c("header.icon_type")}${c("header.icon_color")}</div>
        ` : u}
        <details><summary>${t ? "Zichtbare onderdelen" : "Visible sections"}</summary>
          ${i.filter((s) => P(s) === "content" && !C.includes(s.path)).map(n)}
        </details>
      `, !0)}
      ${X.map(([s, a, g, x]) => {
      const $ = i.filter((m) => P(m) === s);
      return f(s, t ? g : a, x, r`
          ${s === "advanced" ? G(this.config).map((m) => r`<span class="unused">${t ? "Ongebruikte sleutel" : "Unused key"}: ${m}</span>`) : u}
          ${[...new Set($.map((m) => m.section))].map((m) => {
        const E = $.filter((R) => R.section === m).map(n);
        return m === "layout" || m === s ? E : r`<details><summary>${K(e, m)}</summary>${E}</details>`;
      })}
        `);
    })}`;
  }
  control(e, t, p) {
    var v, i, b;
    const o = _(this.config, e.path), h = ((v = this.hass) == null ? void 0 : v.locale.language) ?? "en";
    if (e.control === "icon") return r`<ha-icon-picker .hass=${this.hass} .value=${o}
      @value-changed=${(n) => this.change(e.path, n.detail.value ?? "")}></ha-icon-picker>`;
    if (e.control === "theme-colour") {
      const n = [.../* @__PURE__ */ new Set([...Y, ...typeof o == "string" && o ? [o] : []])];
      return r`<select @change=${(c) => this.change(e.path, c.target.value)}>
        ${n.map((c) => r`<option value=${c} .selected=${o === c}>${y(h, c)}</option>`)}</select>`;
    }
    if (e.control === "entity") return this.entityPicker(o, (n) => this.change(e.path, n), !0, "light");
    if (e.control === "toggle") return r`<input type="checkbox" role="switch" aria-label=${t} aria-description=${p ?? u}
      .checked=${!!o} @change=${(n) => this.change(e.path, n.target.checked)}>`;
    if (e.control === "textarea") return r`<textarea rows="3" .value=${String(o ?? "")}
      @change=${(n) => this.change(e.path, n.target.value)}></textarea>`;
    if (e.control === "colour") return this.colourPicker(o, (n) => this.change(e.path, n));
    if (e.control === "select" && C.includes(e.path)) return r`
      <ha-selector .hass=${this.hass} .label=${t} .value=${o}
        .selector=${{ select: { mode: "dropdown", options: (i = e.options) == null ? void 0 : i.map((n) => ({ value: n, label: y(h, n) })) } }}
        @value-changed=${(n) => {
      const c = n.detail.value ?? e.default;
      c !== o && this.change(e.path, c);
    }}></ha-selector>`;
    if (e.control === "select") return r`<select @change=${(n) => this.change(e.path, n.target.value)}>
      ${(b = e.options) == null ? void 0 : b.map((n) => r`<option value=${n} .selected=${o === n}>${y(h, n)}</option>`)}</select>`;
    if (e.control === "action") return this.action(e.path, o ?? {});
    if (e.control === "scene") return this.scenePicker(o, (n) => this.change(e.path, n), Array.isArray(e.default));
    if (e.control === "list") {
      const n = Array.isArray(o) ? o : [], c = (l, d) => {
        const s = [...n];
        [s[l], s[l + d]] = [s[l + d], s[l]], this.change(e.path, s);
      }, f = e.options ?? (e.path === "gallery.categories" ? [...new Set(this.catalog.flatMap(T))] : void 0);
      return r`${n.map((l, d) => r`<div class="list-item"><span>${e.options ? y(h, String(l)) : f ? N(h, String(l)) : String(l)}</span>
        <button aria-label=${w(h, "up")} ?disabled=${d === 0} @click=${() => c(d, -1)}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
        <button aria-label=${w(h, "down")} ?disabled=${d === n.length - 1} @click=${() => c(d, 1)}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
        <button aria-label=${w(h, "delete")} @click=${() => this.change(e.path, n.filter((s, a) => a !== d))}><ha-icon icon="mdi:close"></ha-icon></button>
      </div>`)}${f ? r`<select aria-label=${w(h, "add")} @change=${(l) => {
        const d = l.target;
        d.value && this.change(e.path, [...n, d.value]), d.value = "";
      }}><option value="">+</option>${f.filter((l) => !n.includes(l)).map((l) => r`<option value=${l}>${e.options ? y(h, l) : N(h, l)}</option>`)}</select>` : r`<input type="number" min="1" placeholder="+" @change=${(l) => {
        const d = l.target;
        d.validity.valid && d.value && this.change(e.path, [...n, d.valueAsNumber]), d.value = "";
      }}>`}`;
    }
    return r`<input type=${e.control === "number" ? "number" : "text"} .value=${String(o ?? "")} min=${e.min ?? u} max=${e.max ?? u}
      @input=${(n) => {
      const c = n.target;
      e.path === "header.name" && (this.editingCustomName = !0), this.change(e.path, e.control === "number" ? Number(c.value) : c.value);
    }}>`;
  }
  entityPicker(e, t, p = !1, o) {
    return r`<ha-selector .hass=${this.hass} .selector=${{ entity: { multiple: p, ...o ? { filter: [{ domain: o }] } : {} } }} .value=${e}
      @value-changed=${(h) => t(h.detail.value ?? (p ? [] : ""))}></ha-selector>`;
  }
  scenePicker(e, t, p = !1) {
    var v;
    const o = ((v = this.hass) == null ? void 0 : v.locale.language) ?? "en", h = this.catalog.map((i) => ({ value: i.id, label: V(i, o) })).sort((i, b) => i.label.localeCompare(b.label));
    p || h.unshift({ value: "", label: y(o, "none") });
    for (const i of Array.isArray(e) ? e : [e]) typeof i == "string" && i && !h.some((b) => b.value === i) && h.push({ value: i, label: i });
    return r`<ha-selector .hass=${this.hass} .selector=${{ select: { options: h, multiple: p, mode: "dropdown", sort: !1 } }} .value=${e}
      @value-changed=${(i) => t(i.detail.value ?? (p ? [] : ""))}></ha-selector>`;
  }
  colourPicker(e, t) {
    return r`<input type="color" .value=${String(e ?? q)}
      @change=${(p) => t(p.target.value)}>`;
  }
  action(e, t) {
    var d, s;
    const p = (a, g) => this.change(e, { ...t, [a]: g }), o = ((d = this.hass) == null ? void 0 : d.locale.language) ?? "en", h = t.action === "scene-library" && t.sl_action === "timer", v = t.action === "scene-library" && t.sl_action === "random-scene", i = t.action === "scene-library" ? t.sl_action ?? "activate" : void 0, b = (a) => O(o, a), n = (a, g = "text") => r`<label>${b(a)}<input type=${g} .value=${String(t[a] ?? "")}
      @change=${(x) => {
      const $ = x.target;
      (g !== "number" || $.value && $.validity.valid) && p(a, g === "number" ? $.valueAsNumber : $.value);
    }}></label>`, c = (a, g, x = "", $ = (m) => y(o, m)) => r`<label>${b(a)}
      <select @change=${(m) => p(a, m.target.value)}>
        ${g.map((m) => r`<option value=${m} .selected=${(t[a] ?? x) === m}>${$(m)}</option>`)}
      </select></label>`, f = [...new Set(this.catalog.flatMap(T))].sort(), l = Object.entries(((s = this.hass) == null ? void 0 : s.services) ?? {}).flatMap(([a, g]) => Object.keys(g).map((x) => `${a}.${x}`)).sort();
    return typeof t.perform_action == "string" && t.perform_action && !l.includes(t.perform_action) && l.unshift(t.perform_action), r`<select aria-label=${y(o, "action")} .value=${String(t.action ?? "none")} @change=${(a) => {
      const g = a.target.value;
      this.change(e, { ...t, action: g, ...g === "scene-library" && !t.sl_action ? { sl_action: "activate" } : {} });
    }}>
      ${["none", "scene-library", "more-info", "toggle", "navigate", "url", "perform-action", "assist"].map((a) => r`<option value=${a}>${y(o, a)}</option>`)}</select>
      ${t.action === "scene-library" ? r`<select .value=${String(t.sl_action ?? "activate")} @change=${(a) => p("sl_action", a.target.value)}>
        ${W.map((a) => r`<option value=${a}>${y(o, a)}</option>`)}</select>` : u}
      ${v ? r`<label>${O(o, "from")}
        <select @change=${(a) => p("from", a.target.value)}>
          ${Z.map((a) => r`<option value=${a} .selected=${(t.from ?? "my_scenes") === a}>${y(o, a)}</option>`)}
        </select></label>${t.from === "category" ? c("category", ["", .../* @__PURE__ */ new Set([...f, ...typeof t.category == "string" && t.category ? [t.category] : []])], "", (a) => N(o, a)) : u}` : u}
      ${["more-info", "toggle"].includes(String(t.action)) || i === "light-sheet" || i === "open-sheet" && t.sheet === "light" ? r`<label>${b("entity")}${this.entityPicker(t.entity, (a) => p("entity", a), !1, i ? "light" : void 0)}</label>` : u}
      ${["activate", "play", "edit"].includes(String(i)) || h && t.end_action === "scene" || i === "open-sheet" && t.sheet === "scene" ? r`<label>${b("scene")}${this.scenePicker(t.scene, (a) => p("scene", a))}</label>` : u}
      ${t.action === "navigate" ? n("navigation_path") : u}
      ${t.action === "url" ? n("url_path", "url") : u}
      ${t.action === "perform-action" ? r`${c("perform_action", ["", ...l], "", (a) => a)}
        <label>${w(o, "target")}<ha-target-picker .hass=${this.hass} .value=${t.target}
          @value-changed=${(a) => p("target", a.detail.value ?? {})}></ha-target-picker></label>` : u}
      ${i === "open-panel" ? n("path") : u}
      ${i === "open-sheet" ? c("sheet", ["", "scene", "light", "timer", "create", "gallery"]) : u}
      ${h ? r`${n("minutes", "number")}${c("end_action", Q, "off")}
        ${t.end_action === "colour" ? r`<label>${b("colour")}${this.colourPicker(t.colour, (a) => p("colour", a))}</label>` : u}` : u}
      ${t.action && t.action !== "none" ? n("confirmation") : u}`;
  }
};
S.properties = { hass: { attribute: !1 }, config: { state: !0 }, catalog: { state: !0 }, catalogError: { state: !0 }, editingCustomName: { state: !0 } }, S.styles = [I, L`
    :host{display:block;color:var(--primary-text-color)}
    details.group{border:1px solid var(--divider-color,var(--sl-divider));border-radius:12px;margin:0 0 12px}
    summary{cursor:pointer;font-weight:600}
    summary:focus-visible{outline:2px solid var(--sl-accent);outline-offset:-2px}
    .group>summary{list-style:none;display:flex;align-items:center;gap:12px;padding:14px 12px;border-radius:11px;min-height:20px}
    .group>summary::-webkit-details-marker{display:none}
    .group>summary:hover,.group[open]>summary{background:var(--sl-tile)}
    .group[open]>summary{border-end-start-radius:0;border-end-end-radius:0}
    .group>summary ha-icon{--mdc-icon-size:20px;color:var(--secondary-text-color);flex:none}
    .group>summary .chevron{margin-inline-start:auto;color:inherit}
    .group[open]>summary .chevron{transform:rotate(180deg)}
    .group-body{padding:8px clamp(12px,5%,24px) 16px}
    .group-body>details{border-top:1px solid var(--sl-divider);margin-top:12px;padding:12px 0 2px}
    label{display:grid;gap:8px;margin:12px 0;min-width:0}
    label.toggle,.name-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
    .help{display:block;color:var(--secondary-text-color);font-size:.875em;line-height:1.35}
    .field-help{padding-inline:12px;margin-top:-5px}
    label.toggle .help{margin-top:6px}
    select,ha-selector,ha-icon-picker,ha-target-picker{width:100%;min-width:0}
    input,select,textarea{box-sizing:border-box;min-width:0}
    input[type=text],input[type=number],input[type=url],select{
      min-height:46px;background:var(--input-fill-color,var(--sl-tile));border:0;
      border-bottom:1px solid var(--input-idle-line-color,var(--secondary-text-color));border-radius:4px 4px 0 0
    }
    select option{background:var(--card-background-color,var(--sl-surface))}
    fieldset{min-width:0;border:1px solid var(--sl-divider);border-radius:var(--sl-control-r);margin:12px 0}
    .paired{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr));gap:0 8px}
    .name-row{margin-top:20px;font-weight:600}
    .name-options{display:inline-flex;flex-wrap:wrap;border-radius:18px;background:var(--sl-tile)}
    .name-options button{padding:7px 12px;border:0;border-radius:0;font-weight:600;background:transparent}
    .name-options button:first-child{border-start-start-radius:18px;border-end-start-radius:18px}
    .name-options button:last-child{border-start-end-radius:18px;border-end-end-radius:18px}
    .name-options button[aria-pressed=true]{background:var(--primary-color);color:var(--text-primary-color,#fff)}
    input[role=switch]{appearance:none;flex:none;width:46px;height:24px;padding:2px;
      border:1px solid var(--secondary-text-color);border-radius:20px;background:var(--sl-tile);cursor:pointer}
    input[role=switch]::before{content:"";display:block;width:18px;height:18px;border-radius:50%;background:var(--secondary-text-color)}
    input[role=switch]:checked{border-color:var(--sl-accent);background:var(--sl-active)}
    input[role=switch]:checked::before{margin-inline-start:auto;background:var(--sl-accent)}
    .unused{background:#e8bc52;color:#241e0f;border-radius:20px;padding:4px 8px;display:inline-block;margin:4px}
    .list-item{display:flex;align-items:center;gap:6px;margin:6px 0}.list-item span{flex:1}
    textarea{color:inherit;background:var(--sl-surface);border:1px solid var(--sl-divider);border-radius:var(--sl-control-r);padding:10px;resize:vertical}
  `];
let A = S;
J("scene-library-card-editor", A);
export {
  A as CardEditor
};
