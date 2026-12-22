import { S as g, t as b, a as m, l as $, c as s, A as n, b as i, h as c, d as k } from "./room-BxH-OaQd.js";
import "./sun-dial-B7XNpNjF.js";
const w = /* @__PURE__ */ new Set(["migration_partial", "migration_compatibility", "migration_rewrite"]), r = class r extends g {
  constructor() {
    super(...arguments), this.entries = [], this.journals = [], this.error = "", this.acknowledged = !1, this.disable = !1, this.adopt = !1, this.samples = [], this.loaded = !1;
  }
  updated() {
    this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode), this.hass && !this.loaded && (this.loaded = !0, this.run(() => this.load()));
  }
  async run(a) {
    try {
      await a(), this.error = "";
    } catch (t) {
      this.error = await $(this.hass, t);
    }
  }
  async load() {
    const a = await s(this.hass).call("migration/preview");
    this.entries = a.entries, this.journals = a.journals;
  }
  render() {
    var t, h;
    if (!((h = (t = this.hass) == null ? void 0 : t.user) != null && h.is_admin)) return n;
    const a = this.hass.locale.language.startsWith("nl");
    return i`
      ${this.error ? i`<div class="error" role="alert">${this.error}</div>` : n}
      <label><input type="checkbox" .checked=${this.acknowledged} @change=${(e) => {
      this.acknowledged = e.target.checked;
    }}>
        ${a ? "Ongeverifieerde pariteit" : "Unverified parity"}</label>
      <label><input type="checkbox" .checked=${this.disable} @change=${(e) => {
      this.disable = e.target.checked;
    }}>${a ? "Oude uitschakelen" : "Disable original"}</label>
      <label><input type="checkbox" .checked=${this.adopt} @change=${(e) => {
      this.adopt = e.target.checked;
    }}>${a ? "Entiteiten overnemen" : "Adopt entities"}</label>
      ${this.entries.map((e) => i`<article><h3>${e.title}</h3>
        <details><summary aria-label=${c(this.hass.locale.language, "migration_notes")}><ha-icon icon="mdi:information-outline"></ha-icon></summary>
          ${e.warnings.map((u, p) => {
      var d;
      const l = (d = e.warning_codes) == null ? void 0 : d[p];
      return i`<p>${l && w.has(l) ? c(this.hass.locale.language, l) : u}</p>`;
    })}${e.unrecognised.length ? i`<p>${e.unrecognised.join(", ")}</p>` : n}
        </details>
        <button aria-label=${a ? "Voorbeeld" : "Preview"} @click=${() => void this.run(async () => {
      this.samples = await s(this.hass).call("daylight/preview", { profile: e.profile });
    })}><ha-icon icon="mdi:eye"></ha-icon></button>
        <button aria-label=${a ? "Importeren" : "Import"} ?disabled=${!this.acknowledged || e.unrecognised.length > 0} @click=${() => void this.run(async () => {
      await s(this.hass).call("migration/apply", { entry_id: e.entry_id, acknowledge_unverified: this.acknowledged, disable_original: this.disable, adopt_entity_ids: this.adopt }), await this.load();
    })}><ha-icon icon="mdi:import"></ha-icon></button>
      </article>`)}
      <scene-library-sun-dial .samples=${this.samples}></scene-library-sun-dial>
      ${this.journals.filter((e) => e.status !== "rolled_back").map((e) => i`<button aria-label=${a ? "Terugdraaien" : "Rollback"} @click=${() => void this.run(async () => {
      await s(this.hass).call("migration/rollback", { journal: e.id }), await this.load();
    })}><ha-icon icon="mdi:undo"></ha-icon></button>`)}`;
  }
};
r.properties = { hass: { attribute: !1 }, entries: { state: !0 }, journals: { state: !0 }, error: { state: !0 }, acknowledged: { state: !0 }, disable: { state: !0 }, adopt: { state: !0 }, samples: { state: !0 } }, r.styles = [b, m`label{display:flex;align-items:center;gap:12px;margin:12px 0}article{border:1px solid var(--sl-divider);border-radius:16px;padding:12px;margin:12px 0}p{line-height:1.6}`];
let o = r;
k("scene-library-migration-view", o);
export {
  o as MigrationView
};
