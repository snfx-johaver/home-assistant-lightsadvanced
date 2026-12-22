import { css,html } from "lit";
import { t } from "./i18n";
import { rangeFill, updateRangeFill } from "./theme";

export type Playback = {speed:number;brightness:number};

export const tilePlaybackStyles=css`
  .tile-playback { position:absolute; inset-inline-end:4px; top:4px; padding:3px; background:var(--sl-surface) }
  .playback-form label { display:grid; gap:4px; margin-block:12px }
`;

export function playbackForm(language:string,defaults:Playback,play:(data:Playback)=>void,copy:(data:Playback)=>void) {
  const values=(form:HTMLFormElement):Playback=>{
    const data=new FormData(form);
    return {speed:Number(data.get("speed")),brightness:Number(data.get("brightness"))};
  };
  return html`<form class="playback-form" @submit=${(event:SubmitEvent)=>{
    event.preventDefault();
    const form=event.currentTarget as HTMLFormElement;
    if(form.isConnected) play(values(form));
  }}><h3>${t(language,"playback_settings")}</h3>
    <label>${t(language,"speed")}<input type="range" name="speed" min="1" max="5" value=${defaults.speed} style=${rangeFill(defaults.speed,1,5)} @input=${updateRangeFill}></label>
    <label>${t(language,"brightness")}<input type="range" name="brightness" min="0" max="100" step="any" value=${defaults.brightness} style=${rangeFill(defaults.brightness,0,100)} @input=${updateRangeFill}></label>
    <div class="row"><button type="submit">${t(language,"play")}</button>
      <button type="button" @click=${(event:Event)=>{
        const form=(event.currentTarget as HTMLButtonElement).form;
        if(form?.isConnected) copy(values(form));
      }}>${t(language,"copy_play")}</button>
    </div>
  </form>`;
}
