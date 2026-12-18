import { i as p, t as g, a as m, c as s, A as n, b as t, e as b } from "./room-BXKwPH3r.js";
import "./sun-dial-C32zbzil.js";
const $ = /* @__PURE__ */ new Set(["migration_partial", "migration_compatibility", "migration_rewrite"]), r = class r extends p {
  constructor() {
    super(...arguments), this.entries = [], this.journals = [], this.error = "", this.acknowledged = !1, this.disable = !1, this.adopt = !1, this.samples = [], this.loaded = !1;
  }
  updated() {
    this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode), this.hass && !this.loaded && (this.loaded = !0, this.run(() => this.load()));
  }
  async run(i) {
    try {
      await i(), this.error = "";
    } catch (a) {
      this.error = String(a);
    }
  }
  async load() {
    const i = await s(this.hass).call("migration/preview");
    this.entries = i.entries, this.journals = i.journals;
  }
  render() {
    var a, h;
    if (!((h = (a = this.hass) == null ? void 0 : a.user) != null && h.is_admin)) return n;
    const i = this.hass.locale.language.startsWith("nl");
    return t`
      ${this.error ? t`<div class="error" role="alert">${this.error}</div>` : n}
      <label><input type="checkbox" .checked=${this.acknowledged} @change=${(e) => {
      this.acknowledged = e.target.checked;
    }}>
        ${i ? "Ongeverifieerde pariteit" : "Unverified parity"}</label>
      <label><input type="checkbox" .checked=${this.disable} @change=${(e) => {
      this.disable = e.target.checked;
    }}>${i ? "Oude uitschakelen" : "Disable original"}</label>
      <label><input type="checkbox" .checked=${this.adopt} @change=${(e) => {
      this.adopt = e.target.checked;
    }}>${i ? "Entiteiten overnemen" : "Adopt entities"}</label>
      ${this.entries.map((e) => t`<article><h3>${e.title}</h3>
        <details><summary><ha-icon icon="mdi:information-outline"></ha-icon></summary>
          ${e.warnings.map((c, u) => {
      var d;
      const l = (d = e.warning_codes) == null ? void 0 : d[u];
      return t`<p>${l && $.has(l) ? b(this.hass.locale.language, l) : c}</p>`;
    })}${e.unrecognised.length ? t`<p>${e.unrecognised.join(", ")}</p>` : n}
        </details>
        <button aria-label=${i ? "Voorbeeld" : "Preview"} @click=${() => void this.run(async () => {
      this.samples = await s(this.hass).call("daylight/preview", { profile: e.profile });
    })}><ha-icon icon="mdi:eye"></ha-icon></button>
        <button aria-label=${i ? "Importeren" : "Import"} ?disabled=${!this.acknowledged || e.unrecognised.length > 0} @click=${() => void this.run(async () => {
      await s(this.hass).call("migration/apply", { entry_id: e.entry_id, acknowledge_unverified: this.acknowledged, disable_original: this.disable, adopt_entity_ids: this.adopt }), await this.load();
    })}><ha-icon icon="mdi:import"></ha-icon></button>
      </article>`)}
      <scene-library-sun-dial .samples=${this.samples}></scene-library-sun-dial>
      ${this.journals.filter((e) => e.status !== "rolled_back").map((e) => t`<button aria-label=${i ? "Terugdraaien" : "Rollback"} @click=${() => void this.run(async () => {
      await s(this.hass).call("migration/rollback", { journal: e.id }), await this.load();
    })}><ha-icon icon="mdi:undo"></ha-icon></button>`)}`;
  }
};
r.properties = { hass: { attribute: !1 }, entries: { state: !0 }, journals: { state: !0 }, error: { state: !0 }, acknowledged: { state: !0 }, disable: { state: !0 }, adopt: { state: !0 }, samples: { state: !0 } }, r.styles = [g, m`label{display:flex;align-items:center;gap:12px;margin:12px 0}article{border:1px solid var(--sl-divider);border-radius:16px;padding:12px;margin:12px 0}p{line-height:1.6}`];
let o = r;
customElements.define("scene-library-migration-view", o);
export {
  o as MigrationView
};
