import { i as m, t as b, a as $, b as n, e as o, c as h, A as l } from "./room-DkcsPXvn.js";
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
      const e = t.currentTarget.getBoundingClientRect(), s = this.positions[this.dragging] ?? { x: 0.5, y: 0.5, h: 0.5 };
      this.emit({ ...this.positions, [this.dragging]: { ...s, x: Math.max(0, Math.min(1, (t.clientX - e.left) / e.width)), y: Math.max(0, Math.min(1, (t.clientY - e.top) / e.height)) } });
    }} @pointerup=${() => {
      this.dragging = "";
    }} @pointercancel=${() => {
      this.dragging = "";
    }}>
    ${this.lights.map((t, e) => {
      const s = this.position(t, e);
      return n`
      <button class="pin" aria-label=${this.names[t] ?? t} style=${`left:${s.x * 100}%;top:${s.y * 100}%`}
        @pointerdown=${(i) => {
        this.dragging = t, i.currentTarget.setPointerCapture(i.pointerId);
      }}
        @keydown=${(i) => {
        const r = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[i.key];
        r && (i.preventDefault(), this.emit({ ...this.positions, [t]: { ...s, x: Math.max(0, Math.min(1, s.x + r[0])), y: Math.max(0, Math.min(1, s.y + r[1])) } }));
      }}><ha-icon icon="mdi:lightbulb"></ha-icon></button>`;
    })}
    </div><div class="row">${this.lights.map((t, e) => {
      const s = this.position(t, e);
      return n`
      <button class="height" aria-label=${`${this.names[t] ?? t}: ${o(this.language, "height")}`} @click=${() => this.emit({ ...this.positions, [t]: { ...s, h: s.h >= 1 ? 0 : s.h + 0.5 } })}>
        ${this.names[t] ?? t} ↕ ${s.h}</button>`;
    })}</div>`;
  }
};
c.properties = { lights: { attribute: !1 }, positions: { attribute: !1 }, names: { attribute: !1 }, language: { type: String } }, c.styles = [b, $`
    .plan{height:240px;position:relative;touch-action:none;border:1px solid var(--sl-divider);border-radius:16px;background:repeating-linear-gradient(90deg,transparent 0 24%,var(--sl-divider) 25% 25.3%,transparent 26% 50%)}
    .pin{position:absolute;transform:translate(-50%,-50%);border-radius:50%;touch-action:none}.height{font-size:10px}
  `];
let u = c;
customElements.define("scene-library-spatial-plan", u);
const p = class p extends m {
  constructor() {
    super(...arguments), this.scenes = {}, this.error = "", this.zoneName = "", this.selectedLights = [], this.showCreditsLink = !0, this.migration = !1, this.positions = {}, this.spatial = !1, this.room = "";
  }
  updated() {
    var t, e;
    this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode), this.target && this.room !== this.target.id && (this.room = this.target.id, this.positions = ((t = this.target.settings) == null ? void 0 : t.positions) ?? {}, this.spatial = ((e = this.target.settings) == null ? void 0 : e.spatial_spread) ?? !1);
  }
  async run(t) {
    try {
      await t(), this.error = "";
    } catch (e) {
      this.error = String(e);
    }
  }
  async exportPack() {
    const t = Object.values(this.scenes).filter((r) => {
      var g;
      return JSON.stringify(r.target) === JSON.stringify((g = this.target) == null ? void 0 : g.target);
    }).map((r) => r.id), e = await h(this.hass).call("pack/export", { scenes: t }), s = Uint8Array.from(atob(e.pack), (r) => r.charCodeAt(0)), i = URL.createObjectURL(new Blob([s], { type: "application/zip" })), a = document.createElement("a");
    a.href = i, a.download = "scene-library.zip", a.click(), setTimeout(() => URL.revokeObjectURL(i), 1e3);
  }
  async importPack(t) {
    var a;
    const e = (a = t.target.files) == null ? void 0 : a[0];
    if (!e) return;
    if (e.size > 20 * 1024 * 1024) throw new Error("20 MB");
    const s = new Uint8Array(await e.arrayBuffer());
    let i = "";
    for (let r = 0; r < s.length; r += 8192) i += String.fromCharCode(...s.slice(r, r + 8192));
    await h(this.hass).call("pack/import", { pack: btoa(i), target: this.target.target });
  }
  render() {
    var s;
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
      var a;
      return [i, ((a = this.hass.states[i]) == null ? void 0 : a.attributes.friendly_name) ?? i];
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
      ${(s = this.hass.user) != null && s.is_admin ? n`
        <button aria-label="Adaptive Lighting" @click=${() => void this.run(async () => {
      await import("./migration-view-qXpw1U_t.js"), this.migration = !this.migration;
    })}><ha-icon icon="mdi:sun-compass"></ha-icon></button>
        ${this.migration ? n`<scene-library-migration-view .hass=${this.hass}></scene-library-migration-view>` : l}
        <label>${e ? "Pakket importeren" : "Import pack"}<input type="file" accept=".zip,application/zip" @change=${(i) => void this.run(() => this.importPack(i))}></label>
        <div class="tiles">${["mimic_presence", "arrive_leave", "sun_routine"].map((i, a) => n`
          <button aria-label=${o(t, ["blueprint_mimic", "blueprint_arrive", "blueprint_sun"][a])} @click=${() => void this.run(() => h(this.hass).call("blueprint/import", { blueprint: i }))}>
            <ha-icon icon=${["mdi:home-clock", "mdi:home-switch", "mdi:weather-sunset"][a]}></ha-icon></button>`)}</div>
        <label>Zone<input .value=${this.zoneName} @input=${(i) => {
      this.zoneName = i.target.value;
    }}></label>
        <select multiple aria-label=${o(t, "lights")} @change=${(i) => {
      this.selectedLights = Array.from(i.target.selectedOptions).map((a) => a.value);
    }}>
          ${Object.entries(this.hass.states).filter(([i]) => i.startsWith("light.")).map(([i, a]) => n`<option value=${i}>${a.attributes.friendly_name ?? i}</option>`)}</select>
        <button aria-label=${o(t, "save")} @click=${() => void this.run(() => h(this.hass).call("zone/save", {
      id: this.zoneName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: this.zoneName,
      target: { entity_id: this.selectedLights }
    }))}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : l}`;
  }
};
p.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, scenes: { attribute: !1 }, showCreditsLink: { type: Boolean }, error: { state: !0 }, zoneName: { state: !0 }, selectedLights: { state: !0 }, migration: { state: !0 }, positions: { state: !0 }, spatial: { state: !0 } }, p.styles = [b, $`label{display:grid;gap:8px;margin:12px 0}.tiles{display:flex;flex-wrap:wrap;gap:12px}.tiles button{width:96px;height:80px;background:linear-gradient(140deg,var(--sl-tile),var(--sl-active))}`];
let d = p;
customElements.define("scene-library-settings-view", d);
export {
  d as SettingsView
};
