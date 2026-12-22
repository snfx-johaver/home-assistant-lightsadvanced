import { S as y, t as k, a as w, b as o, h, d as x, l as z, c as l, A as p, p as A, a8 as L } from "./room-BxH-OaQd.js";
const u = class u extends y {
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
    return o`<div class="plan" @pointermove=${(t) => {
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
      return o`
      <button class="pin" aria-label=${this.names[t] ?? t} style=${`left:${s.x * 100}%;top:${s.y * 100}%`}
        @pointerdown=${(r) => {
        this.dragging = t, r.currentTarget.setPointerCapture(r.pointerId);
      }}
        @keydown=${(r) => {
        const a = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] }[r.key];
        a && (r.preventDefault(), this.emit({ ...this.positions, [t]: { ...s, x: Math.max(0, Math.min(1, s.x + a[0])), y: Math.max(0, Math.min(1, s.y + a[1])) } }));
      }}><ha-icon icon="mdi:lightbulb"></ha-icon></button>`;
    })}
    </div><div class="row">${this.lights.map((t, e) => {
      const s = this.position(t, e);
      return o`
      <button class="height" aria-label=${`${this.names[t] ?? t}: ${h(this.language, "height")}`} @click=${() => this.emit({ ...this.positions, [t]: { ...s, h: s.h >= 1 ? 0 : s.h + 0.5 } })}>
        ${this.names[t] ?? t} ↕ ${s.h}</button>`;
    })}</div>`;
  }
};
u.properties = { lights: { attribute: !1 }, positions: { attribute: !1 }, names: { attribute: !1 }, language: { type: String } }, u.styles = [k, w`
    .plan{height:240px;position:relative;touch-action:none;border:1px solid var(--sl-divider);border-radius:16px;background:repeating-linear-gradient(90deg,transparent 0 24%,var(--sl-divider) 25% 25.3%,transparent 26% 50%)}
    .pin{position:absolute;transform:translate(-50%,-50%);border-radius:50%;touch-action:none}.height{font-size:10px}
  `];
let m = u;
x("scene-library-spatial-plan", m);
const g = class g extends y {
  constructor() {
    super(...arguments), this.scenes = {}, this.error = "", this.zoneName = "", this.selectedLights = [], this.hideAdminSettings = !0, this.migration = !1, this.positions = {}, this.spatial = !1, this.room = "";
  }
  updated() {
    var t, e;
    this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode), this.target && this.room !== this.target.id && (this.room = this.target.id, this.positions = ((t = this.target.settings) == null ? void 0 : t.positions) ?? {}, this.spatial = ((e = this.target.settings) == null ? void 0 : e.spatial_spread) ?? !1);
  }
  async run(t) {
    try {
      await t(), this.error = "";
    } catch (e) {
      this.error = await z(this.hass, e);
    }
  }
  async exportPack() {
    const t = Object.values(this.scenes).filter((a) => {
      var i;
      return JSON.stringify(a.target) === JSON.stringify((i = this.target) == null ? void 0 : i.target);
    }).map((a) => a.id), e = await l(this.hass).call("pack/export", { scenes: t }), s = Uint8Array.from(atob(e.pack), (a) => a.charCodeAt(0)), r = URL.createObjectURL(new Blob([s], { type: "application/zip" })), c = document.createElement("a");
    c.href = r, c.download = "scene-library.zip", c.click(), setTimeout(() => URL.revokeObjectURL(r), 1e3);
  }
  async importPack(t) {
    var c;
    const e = (c = t.target.files) == null ? void 0 : c[0];
    if (!e) return;
    if (e.size > 20 * 1024 * 1024) throw new Error("20 MB");
    const s = new Uint8Array(await e.arrayBuffer());
    let r = "";
    for (let a = 0; a < s.length; a += 8192) r += String.fromCharCode(...s.slice(a, a + 8192));
    await l(this.hass).call("pack/import", { pack: btoa(r), target: this.target.target });
  }
  render() {
    var c, a;
    if (!this.hass || !this.target) return p;
    const t = this.hass.locale.language, e = t.startsWith("nl"), s = this.target.target, r = Object.values(this.scenes ?? {}).filter((i) => JSON.stringify(i.target) === JSON.stringify(s)).sort((i, n) => (i.order ?? 1 / 0) - (n.order ?? 1 / 0));
    return o`
      ${this.error ? o`<div class="error" role="alert">${this.error}</div>` : p}
      ${r.length ? o`<details><summary>${h(t, "scenes")}</summary>${r.map((i, n) => {
      var v;
      const $ = (v = this.catalogue) == null ? void 0 : v.get(i.scene), d = $ ? A($, t) : i.scene, f = (_) => this.run(() => l(this.hass).call("scene/reorder", { scene: i.id, target: s, direction: _ }));
      return o`<div class="row"><span>${d}</span>
          <button ?disabled=${n === 0} aria-label=${`${h(t, "move_scene_up")}: ${d}`} @click=${() => void f("up")}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
          <button ?disabled=${n === r.length - 1} aria-label=${`${h(t, "move_scene_down")}: ${d}`} @click=${() => void f("down")}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
          <button aria-label=${`${h(t, "remove")}: ${d}`} @click=${() => {
        window.confirm(h(t, "confirm_remove_room_scene")) && this.run(() => l(this.hass).call("scene/delete", { scene: i.id, target: s }));
      }}><ha-icon icon="mdi:link-off"></ha-icon></button></div>`;
    })}</details>` : p}
      ${L(s) ? p : o`<label><input type="checkbox" aria-label=${h(t, "spatial_spread")} .checked=${this.spatial} @change=${(i) => {
      this.spatial = i.target.checked;
    }}><ha-icon icon="mdi:axis-arrow"></ha-icon></label>
      <scene-library-spatial-plan ?dark=${this.hass.themes.darkMode} .lights=${this.target.lights} .positions=${this.positions}
        .language=${t}
        .names=${Object.fromEntries(this.target.lights.map((i) => {
      var n;
      return [i, ((n = this.hass.states[i]) == null ? void 0 : n.attributes.friendly_name) ?? i];
    }))}
        @positions-change=${(i) => {
      this.positions = i.detail;
    }}></scene-library-spatial-plan>
      <button aria-label=${h(t, "save")} @click=${() => void this.run(() => l(this.hass).call("target/save", { target: this.target.target, positions: this.positions, spatial_spread: this.spatial }))}><ha-icon icon="mdi:content-save"></ha-icon></button>`}
      <div class="tiles">
        <button aria-label=${e ? "Standaardscènes" : "Restore defaults"} @click=${() => void this.run(() => l(this.hass).call("defaults/restore", { target: this.target.target }))}><ha-icon icon="mdi:restore"></ha-icon></button>
        <button aria-label=${e ? "Scenepakket exporteren" : "Export pack"} @click=${() => void this.run(() => this.exportPack())}><ha-icon icon="mdi:package-up"></ha-icon></button>
      </div>
      ${(c = this.hass.user) != null && c.is_admin ? o`
        <button aria-label="Adaptive Lighting" @click=${() => void this.run(async () => {
      await import("./migration-view-D31WvMK3.js"), this.migration = !this.migration;
    })}><ha-icon icon="mdi:sun-compass"></ha-icon></button>
        ${this.migration ? o`<scene-library-migration-view .hass=${this.hass}></scene-library-migration-view>` : p}
        <label>${e ? "Pakket importeren" : "Import pack"}<input type="file" accept=".zip,application/zip" @change=${(i) => void this.run(() => this.importPack(i))}></label>
        <div class="tiles">${["mimic_presence", "arrive_leave", "sun_routine"].map((i, n) => o`
          <button aria-label=${h(t, ["blueprint_mimic", "blueprint_arrive", "blueprint_sun"][n])} @click=${() => void this.run(() => l(this.hass).call("blueprint/import", { blueprint: i }))}>
            <ha-icon icon=${["mdi:home-clock", "mdi:home-switch", "mdi:weather-sunset"][n]}></ha-icon></button>`)}</div>
        <label>Zone<input .value=${this.zoneName} @input=${(i) => {
      this.zoneName = i.target.value;
    }}></label>
        <select multiple aria-label=${h(t, "lights")} @change=${(i) => {
      this.selectedLights = Array.from(i.target.selectedOptions).map((n) => n.value);
    }}>
          ${Object.entries(this.hass.states).filter(([i]) => i.startsWith("light.")).map(([i, n]) => o`<option value=${i}>${n.attributes.friendly_name ?? i}</option>`)}</select>
        <button aria-label=${h(t, "save")} @click=${() => void this.run(() => l(this.hass).call("zone/save", {
      id: this.zoneName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: this.zoneName,
      target: { entity_id: this.selectedLights }
    }))}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : ((a = this.hass.user) == null ? void 0 : a.is_admin) === !1 && !this.hideAdminSettings ? o`<p role="status">${h(t, "admin_settings_required")}</p>` : p}`;
  }
};
g.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, scenes: { attribute: !1 }, catalogue: { attribute: !1 }, hideAdminSettings: { attribute: !1 }, error: { state: !0 }, zoneName: { state: !0 }, selectedLights: { state: !0 }, migration: { state: !0 }, positions: { state: !0 }, spatial: { state: !0 } }, g.styles = [k, w`label{display:grid;gap:8px;margin:12px 0}.tiles{display:flex;flex-wrap:wrap;gap:12px}.tiles button{width:96px;height:80px;background:linear-gradient(140deg,var(--sl-tile),var(--sl-active))}`];
let b = g;
x("scene-library-settings-view", b);
export {
  b as SettingsView
};
