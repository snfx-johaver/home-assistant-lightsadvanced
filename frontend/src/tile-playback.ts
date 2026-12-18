import { css,html } from "lit";
import { t } from "./i18n";

type Playback = {speed:number;brightness:number};

export const tilePlaybackStyles=css`
  .tile-playback { position:absolute; inset-inline-end:4px; top:4px; padding:3px; background:var(--sl-surface) }
  .tile-playback-dialog { color:var(--sl-text); background:var(--sl-surface); border:1px solid var(--sl-divider);
    border-radius:var(--sl-radius); padding:16px; width:min(340px,90vw) }
  .tile-playback-dialog::backdrop { background:var(--sl-scrim) }
  .tile-playback-dialog label { display:grid; gap:4px; margin-block:12px }
  .tile-playback-dialog h3 { margin-top:0 }
  .tile-playback-dialog .row { flex-wrap:wrap }
`;

export function tilePlayback(language:string,name:string,defaults:Playback,
  play:(data:Playback)=>void,copy:(data:Playback)=>void) {
  const title=`${t(language,"playback_settings")}: ${name}`;
  const values=(form:HTMLFormElement):Playback=>{
    const data=new FormData(form);
    return {speed:Number(data.get("speed")),brightness:Number(data.get("brightness"))};
  };
  return html`<button class="tile-playback" type="button" aria-label=${title} title=${title} aria-haspopup="dialog"
    @click=${(event:Event)=>{
      const dialog=(event.currentTarget as HTMLButtonElement).nextElementSibling as HTMLDialogElement;
      dialog.querySelector("form")?.reset();
      dialog.showModal();
    }}><ha-icon icon="mdi:dots-horizontal"></ha-icon></button>
    <dialog class="tile-playback-dialog" aria-label=${title}>
      <form @submit=${(event:SubmitEvent)=>{
        event.preventDefault();
        const form=event.currentTarget as HTMLFormElement;
        if(!form.isConnected) return;
        play(values(form));
        form.closest("dialog")?.close();
      }}>
        <h3>${title}</h3>
        <label>${t(language,"speed")}<input type="range" name="speed" min="1" max="5" value=${defaults.speed}></label>
        <label>${t(language,"brightness")}<input type="range" name="brightness" min="0" max="100" step="any" value=${defaults.brightness}></label>
        <div class="row"><button type="submit">${t(language,"play")}</button>
          <button type="button" @click=${(event:Event)=>{
            const form=(event.currentTarget as HTMLButtonElement).form;
            if(form?.isConnected) copy(values(form));
          }}>${t(language,"copy_play")}</button>
          <button type="button" @click=${(event:Event)=>(event.currentTarget as HTMLButtonElement).closest("dialog")?.close()}>${t(language,"cancel")}</button>
        </div>
      </form>
    </dialog>`;
}
