import { i as p, t as g, a as m, d as b, c as r, A as o, b as i, f as $ } from "./room-RcmlAQrf.js";
import "./sun-dial-B-7Q8aii.js";
const k = /* @__PURE__ */ new Set(["migration_partial", "migration_compatibility", "migration_rewrite"]), l = class l extends p {
  constructor() {
    super(...arguments), this.entries = [], this.journals = [], this.error = "", this.acknowledged = !1, this.disable = !1, this.adopt = !1, this.samples = [], this.loaded = !1;
  }
  updated() {
    this.hass && this.toggleAttribute("dark", this.hass.themes.darkMode), this.hass && !this.loaded && (this.loaded = !0, this.run(() => this.load()));
  }
  async run(t) {
    var a;
    try {
      await t(), this.error = "";
    } catch (s) {
      this.error = b((a = this.hass) == null ? void 0 : a.locale.language, s);
    }
  }
  async load() {
    const t = await r(this.hass).call("migration/preview");
    this.entries = t.entries, this.journals = t.journals;
  }
  render() {
    var a, s;
    if (!((s = (a = this.hass) == null ? void 0 : a.user) != null && s.is_admin)) return o;
    const t = this.hass.locale.language.startsWith("nl");
    return i`
      ${this.error ? i`<div class="error" role="alert">${this.error}</div>` : o}
      <label><input type="checkbox" .checked=${this.acknowledged} @change=${(e) => {
      this.acknowledged = e.target.checked;
    }}>
        ${t ? "Ongeverifieerde pariteit" : "Unverified parity"}</label>
      <label><input type="checkbox" .checked=${this.disable} @change=${(e) => {
      this.disable = e.target.checked;
    }}>${t ? "Oude uitschakelen" : "Disable original"}</label>
      <label><input type="checkbox" .checked=${this.adopt} @change=${(e) => {
      this.adopt = e.target.checked;
    }}>${t ? "Entiteiten overnemen" : "Adopt entities"}</label>
      ${this.entries.map((e) => i`<article><h3>${e.title}</h3>
        <details><summary><ha-icon icon="mdi:information-outline"></ha-icon></summary>
          ${e.warnings.map((c, u) => {
      var d;
      const n = (d = e.warning_codes) == null ? void 0 : d[u];
      return i`<p>${n && k.has(n) ? $(this.hass.locale.language, n) : c}</p>`;
    })}${e.unrecognised.length ? i`<p>${e.unrecognised.join(", ")}</p>` : o}
        </details>
        <button aria-label=${t ? "Voorbeeld" : "Preview"} @click=${() => void this.run(async () => {
      this.samples = await r(this.hass).call("daylight/preview", { profile: e.profile });
    })}><ha-icon icon="mdi:eye"></ha-icon></button>
        <button aria-label=${t ? "Importeren" : "Import"} ?disabled=${!this.acknowledged || e.unrecognised.length > 0} @click=${() => void this.run(async () => {
      await r(this.hass).call("migration/apply", { entry_id: e.entry_id, acknowledge_unverified: this.acknowledged, disable_original: this.disable, adopt_entity_ids: this.adopt }), await this.load();
    })}><ha-icon icon="mdi:import"></ha-icon></button>
      </article>`)}
      <scene-library-sun-dial .samples=${this.samples}></scene-library-sun-dial>
      ${this.journals.filter((e) => e.status !== "rolled_back").map((e) => i`<button aria-label=${t ? "Terugdraaien" : "Rollback"} @click=${() => void this.run(async () => {
      await r(this.hass).call("migration/rollback", { journal: e.id }), await this.load();
    })}><ha-icon icon="mdi:undo"></ha-icon></button>`)}`;
  }
};
l.properties = { hass: { attribute: !1 }, entries: { state: !0 }, journals: { state: !0 }, error: { state: !0 }, acknowledged: { state: !0 }, disable: { state: !0 }, adopt: { state: !0 }, samples: { state: !0 } }, l.styles = [g, m`label{display:flex;align-items:center;gap:12px;margin:12px 0}article{border:1px solid var(--sl-divider);border-radius:16px;padding:12px;margin:12px 0}p{line-height:1.6}`];
let h = l;
customElements.define("scene-library-migration-view", h);
export {
  h as MigrationView
};
