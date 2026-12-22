import { css, html } from "lit";

export const sceneArtworkIconStyles=css`
  ha-icon.scene-artwork-icon { --mdc-icon-size:24px; width:24px; height:24px }
  .daylight-artwork { position:relative; box-shadow:0 0 7px rgba(245,179,60,.55) }
  .daylight-artwork[data-active] { box-shadow:0 0 0 2px #ffc451,0 0 14px rgba(245,179,60,.85) }
  .daylight-auto-badge {
    position:absolute; inset-inline:0; inset-block-end:0; margin-inline:auto; inline-size:max-content;
    padding:2px 4px; border-radius:5px; background:var(--sl-surface); color:var(--sl-text);
    box-shadow:0 0 0 1px var(--sl-divider); font-size:9px; font-weight:600; line-height:1; white-space:nowrap;
    pointer-events:none; translate:0 25%;
  }
`;

export function sceneArtworkIcon(icon:string) {
  return html`<ha-icon class="scene-artwork-icon" aria-hidden="true" icon=${icon}></ha-icon>`;
}

export const daylightAutoBadge=html`<span class="daylight-auto-badge" aria-hidden="true">24h auto</span>`;

export function rangeFill(value:number,min:number,max:number) {
  return `--sl-fill:${max>min?Math.min(100,Math.max(0,(value-min)/(max-min)*100)):0}%`;
}

export function updateRangeFill(event:Event) {
  const input=event.currentTarget as HTMLInputElement;
  input.style.cssText=rangeFill(input.valueAsNumber,Number(input.min),Number(input.max));
}

export function roomSection(name:string,icon:string,content:unknown,open=true,className="") {
  return html`<details class=${`room-section ${className}`} ?open=${open}>
    <summary><ha-icon icon=${icon}></ha-icon><span>${name}</span><ha-icon class="section-chevron" icon="mdi:chevron-down"></ha-icon></summary>
    <div class="section-content">${content}</div>
  </details>`;
}

export const areaButtonStyles = css`
  .area-button {
    display:inline-flex; align-items:center; gap:8px; flex:none; text-align:start;
    box-sizing:border-box; inline-size:10rem; max-inline-size:100%; block-size:44px;
    border:1px solid var(--sl-divider); border-radius:var(--sl-control-r); padding:0 10px;
    background:var(--sl-tile); cursor:pointer;
  }
  .area-button ha-icon { flex:none; --mdc-icon-size:20px; color:var(--sl-accent) }
  .area-button .area-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap }
  .area-button[aria-pressed=true] { border-color:var(--sl-accent); background:var(--sl-active) }
`;

export const theme = css`
  :host {
    display:block; color:var(--primary-text-color);
    --sl-bg:var(--primary-background-color);
    --sl-surface:var(--card-background-color,var(--ha-card-background));
    --sl-text:var(--primary-text-color); --sl-text-2:var(--secondary-text-color);
    --sl-accent:var(--primary-color); --sl-divider:var(--divider-color);
    --sl-spacing:var(--mush-spacing,12px);
    --sl-radius:var(--sl-corner-radius,var(--mush-card-border-radius,var(--ha-card-border-radius,12px)));
    --sl-icon-size:var(--mush-icon-size,40px); --sl-shape-radius:var(--mush-icon-border-radius,50%);
    --sl-control-h:var(--mush-control-height,42px); --sl-control-r:var(--mush-control-border-radius,12px);
    --sl-chip-h:var(--mush-chip-height,36px); --sl-chip-r:var(--mush-chip-border-radius,19px);
    --sl-title-size:var(--mush-card-primary-font-size,14px);
    --sl-sub-size:var(--mush-card-secondary-font-size,12px);
    --sl-tile:rgba(0,0,0,.04); --sl-active:rgba(0,0,0,.09); --sl-scrim:rgba(0,0,0,.25);
    font-family:var(--paper-font-body1_-_font-family,system-ui);
  }
  :host([dark]) { --sl-tile:rgba(255,255,255,.08); --sl-active:rgba(255,255,255,.16); --sl-scrim:rgba(0,0,0,.55); }
  * { box-sizing:border-box }
  button,input,select { font:inherit; color:inherit }
  button { border:1px solid var(--sl-divider); background:var(--sl-tile); border-radius:var(--sl-control-r); padding:10px; cursor:pointer; transition:var(--sl-button-transition,transform 180ms ease-out,background 180ms ease-out) }
  button:active { transform:var(--sl-button-press-transform,scale(.97)) }
  button:focus-visible,input:focus-visible,select:focus-visible { outline:2px solid var(--sl-accent); outline-offset:3px }
  button[aria-pressed=true] { background:var(--sl-active); border-color:var(--sl-accent) }
  input,select { background:var(--sl-surface); border:1px solid var(--sl-divider); padding:10px; border-radius:var(--sl-control-r) }
  input[type=range] {
    appearance:none; width:100%; height:var(--sl-control-h); margin:0; padding:0; border:0;
    border-radius:var(--sl-control-r); cursor:pointer; touch-action:pan-y;
    background:linear-gradient(to right,var(--sl-range-color,var(--sl-accent)) var(--sl-fill,0%),transparent var(--sl-fill,0%)),var(--addition-track-background,var(--sl-active));
  }
  input[type=range]::-webkit-slider-runnable-track { height:100%; background:transparent }
  input[type=range]::-moz-range-track { height:100%; background:transparent }
  input[type=range]::-webkit-slider-thumb {
    appearance:none; width:4px; height:calc(var(--sl-control-h) - 14px); margin-block:7px;
    border-radius:2px; background:white;
  }
  input[type=range]::-moz-range-thumb { width:4px; height:calc(var(--sl-control-h) - 14px); border:0; border-radius:2px; background:white }
  input[type=range]:disabled { background:var(--sl-tile); cursor:not-allowed }
  nav,.row { display:flex; flex-wrap:wrap; gap:8px; align-items:center }
  .room-section { min-width:0; margin-block:8px; background:var(--sl-tile); border-radius:var(--sl-radius) }
  .room-section > summary {
    display:flex; align-items:center; gap:8px; min-height:var(--sl-control-h);
    padding:6px 12px; list-style:none; cursor:pointer; font-weight:600;
  }
  .room-section > summary::-webkit-details-marker { display:none }
  .room-section > summary ha-icon { --mdc-icon-size:20px; color:var(--sl-text-2) }
  .section-chevron { margin-inline-start:auto }
  .room-section[open] .section-chevron { transform:rotate(180deg) }
  .section-content { padding:0 12px 12px; min-width:0 }
  h2 { font-size:20px } h3 { font-size:16px }
  .error { color:var(--error-color,#b00020); padding:12px }
  .muted { color:var(--sl-text-2) }
  @media(prefers-reduced-motion:reduce) {
    * { transition:none!important; animation:none!important }
    button:active { transform:none }
  }
`;
