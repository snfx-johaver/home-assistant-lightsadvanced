import { css,html,nothing } from "lit";
import { defineSceneLibraryElement, SceneLibraryElement } from "./scene-library-element";
import { t } from "./i18n";
import type { Hass } from "./types";

type Status="template_chip_loading"|"template_chip_admin"|"template_chip_error";

class TemplateChip extends SceneLibraryElement {
  static properties={hass:{attribute:false},source:{attribute:false},readOnly:{attribute:false},result:{state:true}};
  static styles=css`
    span{min-inline-size:0;overflow-wrap:anywhere}
    button{font:inherit;color:inherit;background:var(--sl-tile);border:1px solid var(--sl-divider);
      border-radius:var(--sl-chip-r);padding:4px 8px;cursor:pointer}
    button:focus-visible{outline:2px solid var(--sl-accent);outline-offset:2px}
  `;
  hass?:Hass;
  source="";
  readOnly=false;
  private result?:{text:string}|{status:Status};
  private request?:{source:string;connection:Hass["connection"];controller:AbortController};

  disconnectedCallback() {
    super.disconnectedCallback();
    this.cancel();
  }
  private cancel() {
    this.request?.controller.abort();
    this.request=undefined;
    this.result=undefined;
  }
  protected willUpdate() {
    if(this.request&&(this.readOnly||!this.hass?.user?.is_admin
      ||this.request.source!==this.source||this.request.connection!==this.hass.connection)) this.cancel();
  }
  private renderOnDemand() {
    const hass=this.hass;
    if(!this.isConnected||this.readOnly||!hass?.user?.is_admin||!this.source.trim()
      ||(this.result&&"status" in this.result&&this.result.status==="template_chip_loading")) return;
    this.cancel();
    const controller=new AbortController();
    this.request={source:this.source,connection:hass.connection,controller};
    this.result={status:"template_chip_loading"};
    void this.load(hass,this.source,controller.signal);
  }
  private async load(hass:Hass,source:string,signal:AbortSignal) {
    try {
      const response=await hass.fetchWithAuth("/api/template",{
        method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({template:source}),signal,
      });
      if(signal.aborted) return;
      if(!response.ok) {
        this.result={status:response.status===401||response.status===403?"template_chip_admin":"template_chip_error"};
        return;
      }
      const text=await response.text();
      if(!signal.aborted) this.result={text};
    } catch {
      if(!signal.aborted) this.result={status:"template_chip_error"};
    }
  }
  render() {
    const language=this.hass?.locale.language??"en";
    if(this.readOnly||!this.hass?.user?.is_admin) {
      return html`<span role="status">${t(language,this.readOnly?"template_chip_read_only":"template_chip_admin")}</span>`;
    }
    const result=this.result,pending=result&&"status" in result&&result.status==="template_chip_loading";
    return html`<button type="button" ?disabled=${!!pending} @click=${this.renderOnDemand}>${t(language,"template_chip_render")}</button>
      <span role="status">${result?("text" in result?result.text:t(language,result.status)):nothing}</span>`;
  }
}
defineSceneLibraryElement("scene-library-template-chip",TemplateChip);
