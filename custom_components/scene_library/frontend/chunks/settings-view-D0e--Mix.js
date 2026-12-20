import { i as m, t as b, a as $, b as n, f as o, d as f, c as h, A as l } from "./room-RcmlAQrf.js";
const c = class c extends m {
  constructor() {
    super(...arguments), this.lights = [], this.positions = {}, this.names = {}, this.language = "en", this.dragging = "";
  }
  position(t, e) {
    return this.positions[t] ?? { x: (e + 1) / (this.lights.length + 1), y: 0.5, h: 0.5 };
  }
  emit(t) {
    this.dispatchEvent(new CustomEvent("positions-change", { detail: t, bubbles: !0, composed: !0 }));
  }
  render() {
    return n`<div class="plan" @pointermove=${(t) => {
      if (!this.dragging) return;
      const e = t.currentTarget.getBoundingClientRect(), a = this.positions[this.dragging] ?? { x: 0.5, y: 0.5, h: 0.5 };
      this.emit({ ...this.positions, [this.dragging]: { ...a, x: Math.max(0, Math.min(1, (t.clientX - e.left) / e.width)), y: Math.max(0, Math.min(1, (t.clientY - e.top) / e.height)) } });
    }} @pointerup=${() => {
      this.dragging = "";
    }} @pointercancel=${() => {
      this.dragging = "";
    }}>
    ${this.lights.map((t, e) => {
      const a = this.position(t, e);
      return n`
      <button class="pin" aria-label=${this.names[t] ?? t} style=${`left:${a.x * 100}%;top:${a.y * 100}%`}
        @pointerdown=${(r) => {
        this.dragging = t, r.currentTarget.setPointerCapture(r.pointerId);
      }}
        @keydown=${(r) => {
        const s = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[r.key];
        s && (r.preventDefault(), this.emit({ ...this.positions, [t]: { ...a, x: Math.max(0, Math.min(1, a.x + s[0])), y: Math.max(0, Math.min(1, a.y + s[1])) } }));
      }}><ha-icon icon="mdi:lightbulb"></ha-icon></button>`;
    })}
    </div><div class="row">${this.lights.map((t, e) => {
      const a = this.position(t, e);
      return n`
      <button class="height" aria-label=${`${this.names[t] ?? t}: ${o(this.language, "height")}`} @click=${() => this.emit({ ...this.positions, [t]: { ...a, h: a.h >= 1 ? 0 : a.h + 0.5 } })}>
        ${this.names[t] ?? t} ↕ ${a.h}</button>`;
    })}</div>`;
  }
};
c.properties = { lights: { attribute: !1 }, positions: { attribute: !1 }, names: { attribute: !1 }, language: { type: String } }, c.styles = [b, $`
    .plan{height:240px;position:relative;touch-action:none;border:1px solid var(--sl-divider);border-radius:16px;background:repeating-linear-gradient(90deg,transparent 0 24%,var(--sl-divider) 25% 25.3%,transparent 26% 50%)}
    .pin{position:absolute;transform:translate(-50%,-50%);border-radius:50%;touch-action:none}.height{font-size:10px}
  `];
let d = c;
customElements.define("scene-library-spatial-plan", d);
const p = class p extends m {
  constructor() {
    super(...arguments), this.scenes = {}, this.error = "", this.zoneName = "", this.selectedLights = [], this.showCreditsLink = !0, this.hideAdminSettings = !0, this.migration = !1, this.positions = {}, this.spatial = !1, this.room = "";
  }
  updated() {
    var t, e;
    this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode), this.target && this.room !== this.target.id && (this.room = this.target.id, this.positions = ((t = this.target.settings) == null ? void 0 : t.positions) ?? {}, this.spatial = ((e = this.target.settings) == null ? void 0 : e.spatial_spread) ?? !1);
  }
  async run(t) {
    var e;
    try {
      await t(), this.error = "";
    } catch (a) {
      this.error = f((e = this.hass) == null ? void 0 : e.locale.language, a);
    }
  }
  async exportPack() {
    const t = Object.values(this.scenes).filter((s) => {
      var g;
      return JSON.stringify(s.target) === JSON.stringify((g = this.target) == null ? void 0 : g.target);
    }).map((s) => s.id), e = await h(this.hass).call("pack/export", { scenes: t }), a = Uint8Array.from(atob(e.pack), (s) => s.charCodeAt(0)), r = URL.createObjectURL(new Blob([a], { type: "application/zip" })), i = document.createElement("a");
    i.href = r, i.download = "scene-library.zip", i.click(), setTimeout(() => URL.revokeObjectURL(r), 1e3);
  }
  async importPack(t) {
    var i;
    const e = (i = t.target.files) == null ? void 0 : i[0];
    if (!e) return;
    if (e.size > 20 * 1024 * 1024) throw new Error("20 MB");
    const a = new Uint8Array(await e.arrayBuffer());
    let r = "";
    for (let s = 0; s < a.length; s += 8192) r += String.fromCharCode(...a.slice(s, s + 8192));
    await h(this.hass).call("pack/import", { pack: btoa(r), target: this.target.target });
  }
  render() {
    var a, r;
    if (!this.hass || !this.target) return l;
    const t = this.hass.locale.language, e = t.startsWith("nl");
    return n`
      ${this.error ? n`<div class="error" role="alert">${this.error}</div>` : l}
      <label><input type="checkbox" aria-label=${o(t, "spatial_spread")} .checked=${this.spatial} @change=${(i) => {
      this.spatial = i.target.checked;
    }}><ha-icon icon="mdi:axis-arrow"></ha-icon></label>
      <scene-library-spatial-plan ?dark=${this.hass.themes.darkMode} .lights=${this.target.lights} .positions=${this.positions}
        .language=${t}
        .names=${Object.fromEntries(this.target.lights.map((i) => {
      var s;
      return [i, ((s = this.hass.states[i]) == null ? void 0 : s.attributes.friendly_name) ?? i];
    }))}
        @positions-change=${(i) => {
      this.positions = i.detail;
    }}></scene-library-spatial-plan>
      <button aria-label=${o(t, "save")} @click=${() => void this.run(() => h(this.hass).call("target/save", { target: this.target.target, positions: this.positions, spatial_spread: this.spatial }))}><ha-icon icon="mdi:content-save"></ha-icon></button>
      <div class="tiles">
        <button aria-label=${e ? "Standaardscènes" : "Restore defaults"} @click=${() => void this.run(() => h(this.hass).call("defaults/restore", { target: this.target.target }))}><ha-icon icon="mdi:restore"></ha-icon></button>
        <button aria-label=${e ? "Scenepakket exporteren" : "Export pack"} @click=${() => void this.run(() => this.exportPack())}><ha-icon icon="mdi:package-up"></ha-icon></button>
        ${this.showCreditsLink ? n`<button aria-label=${o(t, "credits")} @click=${() => window.open("https://github.com/snfx-johaver/home-assistant-lightsadvanced/blob/main/CREDITS.md", "_blank", "noopener")}><ha-icon icon="mdi:information-outline"></ha-icon></button>` : l}
      </div>
      ${(a = this.hass.user) != null && a.is_admin ? n`
        <button aria-label="Adaptive Lighting" @click=${() => void this.run(async () => {
      await import("./migration-view-BrKOxqeO.js"), this.migration = !this.migration;
    })}><ha-icon icon="mdi:sun-compass"></ha-icon></button>
        ${this.migration ? n`<scene-library-migration-view .hass=${this.hass}></scene-library-migration-view>` : l}
        <label>${e ? "Pakket importeren" : "Import pack"}<input type="file" accept=".zip,application/zip" @change=${(i) => void this.run(() => this.importPack(i))}></label>
        <div class="tiles">${["mimic_presence", "arrive_leave", "sun_routine"].map((i, s) => n`
          <button aria-label=${o(t, ["blueprint_mimic", "blueprint_arrive", "blueprint_sun"][s])} @click=${() => void this.run(() => h(this.hass).call("blueprint/import", { blueprint: i }))}>
            <ha-icon icon=${["mdi:home-clock", "mdi:home-switch", "mdi:weather-sunset"][s]}></ha-icon></button>`)}</div>
        <label>Zone<input .value=${this.zoneName} @input=${(i) => {
      this.zoneName = i.target.value;
    }}></label>
        <select multiple aria-label=${o(t, "lights")} @change=${(i) => {
      this.selectedLights = Array.from(i.target.selectedOptions).map((s) => s.value);
    }}>
          ${Object.entries(this.hass.states).filter(([i]) => i.startsWith("light.")).map(([i, s]) => n`<option value=${i}>${s.attributes.friendly_name ?? i}</option>`)}</select>
        <button aria-label=${o(t, "save")} @click=${() => void this.run(() => h(this.hass).call("zone/save", {
      id: this.zoneName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: this.zoneName,
      target: { entity_id: this.selectedLights }
    }))}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : ((r = this.hass.user) == null ? void 0 : r.is_admin) === !1 && !this.hideAdminSettings ? n`<p role="status">${o(t, "admin_settings_required")}</p>` : l}`;
  }
};
p.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, scenes: { attribute: !1 }, showCreditsLink: { type: Boolean }, hideAdminSettings: { attribute: !1 }, error: { state: !0 }, zoneName: { state: !0 }, selectedLights: { state: !0 }, migration: { state: !0 }, positions: { state: !0 }, spatial: { state: !0 } }, p.styles = [b, $`label{display:grid;gap:8px;margin:12px 0}.tiles{display:flex;flex-wrap:wrap;gap:12px}.tiles button{width:96px;height:80px;background:linear-gradient(140deg,var(--sl-tile),var(--sl-active))}`];
let u = p;
customElements.define("scene-library-settings-view", u);
export {
  u as SettingsView
};
