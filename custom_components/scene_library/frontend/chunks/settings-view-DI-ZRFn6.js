import { i as m, t as d, a as g, c as o, A as l, b as n, f as h } from "./room-BjpLO81i.js";
const c = class c extends m {
  constructor() {
    super(...arguments), this.scenes = {}, this.error = "", this.zoneName = "", this.selectedLights = [], this.migration = !1;
  }
  async run(i) {
    try {
      await i(), this.error = "";
    } catch (a) {
      this.error = String(a);
    }
  }
  async exportPack() {
    const i = Object.values(this.scenes).filter((s) => {
      var u;
      return JSON.stringify(s.target) === JSON.stringify((u = this.target) == null ? void 0 : u.target);
    }).map((s) => s.id), a = await o(this.hass).call("pack/export", { scenes: i }), r = Uint8Array.from(atob(a.pack), (s) => s.charCodeAt(0)), t = URL.createObjectURL(new Blob([r], { type: "application/zip" })), e = document.createElement("a");
    e.href = t, e.download = "scene-library.zip", e.click(), setTimeout(() => URL.revokeObjectURL(t), 1e3);
  }
  async importPack(i) {
    var e;
    const a = (e = i.target.files) == null ? void 0 : e[0];
    if (!a) return;
    if (a.size > 20 * 1024 * 1024) throw new Error("20 MB");
    const r = new Uint8Array(await a.arrayBuffer());
    let t = "";
    for (let s = 0; s < r.length; s += 8192) t += String.fromCharCode(...r.slice(s, s + 8192));
    await o(this.hass).call("pack/import", { pack: btoa(t), target: this.target.target });
  }
  render() {
    var r;
    if (!this.hass || !this.target) return l;
    const i = this.hass.locale.language, a = i.startsWith("nl");
    return n`
      ${this.error ? n`<div class="error" role="alert">${this.error}</div>` : l}
      <div class="tiles">
        <button aria-label=${a ? "Standaardscenes" : "Restore defaults"} @click=${() => void this.run(() => o(this.hass).call("defaults/restore", { target: this.target.target }))}><ha-icon icon="mdi:restore"></ha-icon></button>
        <button aria-label=${a ? "Scenepakket exporteren" : "Export pack"} @click=${() => void this.run(() => this.exportPack())}><ha-icon icon="mdi:package-up"></ha-icon></button>
        <button aria-label=${h(i, "credits")} @click=${() => window.open("https://github.com/snfx-johaver/home-assistant-lightsadvanced/blob/main/CREDITS.md", "_blank", "noopener")}><ha-icon icon="mdi:information-outline"></ha-icon></button>
      </div>
      ${(r = this.hass.user) != null && r.is_admin ? n`
        <button aria-label="Adaptive Lighting" @click=${() => void this.run(async () => {
      await import("./migration-view-D6MypYb0.js"), this.migration = !this.migration;
    })}><ha-icon icon="mdi:sun-compass"></ha-icon></button>
        ${this.migration ? n`<scene-library-migration-view .hass=${this.hass}></scene-library-migration-view>` : l}
        <label>${a ? "Pakket importeren" : "Import pack"}<input type="file" accept=".zip,application/zip" @change=${(t) => void this.run(() => this.importPack(t))}></label>
        <div class="tiles">${["mimic_presence", "arrive_leave", "sun_routine"].map((t, e) => n`
          <button aria-label=${t.replaceAll("_", " ")} @click=${() => void this.run(() => o(this.hass).call("blueprint/import", { blueprint: t }))}>
            <ha-icon icon=${["mdi:home-clock", "mdi:home-switch", "mdi:weather-sunset"][e]}></ha-icon></button>`)}</div>
        <label>Zone<input .value=${this.zoneName} @input=${(t) => {
      this.zoneName = t.target.value;
    }}></label>
        <select multiple aria-label=${h(i, "lights")} @change=${(t) => {
      this.selectedLights = Array.from(t.target.selectedOptions).map((e) => e.value);
    }}>
          ${Object.entries(this.hass.states).filter(([t]) => t.startsWith("light.")).map(([t, e]) => n`<option value=${t}>${e.attributes.friendly_name ?? t}</option>`)}</select>
        <button aria-label=${h(i, "save")} @click=${() => void this.run(() => o(this.hass).call("zone/save", {
      id: this.zoneName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: this.zoneName,
      target: { entity_id: this.selectedLights }
    }))}><ha-icon icon="mdi:content-save"></ha-icon></button>
      ` : l}`;
  }
};
c.properties = { hass: { attribute: !1 }, target: { attribute: !1 }, scenes: { attribute: !1 }, error: { state: !0 }, zoneName: { state: !0 }, selectedLights: { state: !0 }, migration: { state: !0 } }, c.styles = [d, g`label{display:grid;gap:8px;margin:12px 0}.tiles{display:flex;flex-wrap:wrap;gap:12px}.tiles button{width:96px;height:80px;background:linear-gradient(140deg,var(--sl-tile),var(--sl-active))}`];
let p = c;
customElements.define("scene-library-settings-view", p);
export {
  p as SettingsView
};
