import { i as e, t as i, b as r } from "./chunks/room-CU3RGric.js";
const s = class s extends e {
  render() {
    return r`<scene-library-room-view .hass=${this.hass}></scene-library-room-view>`;
  }
};
s.properties = { hass: { attribute: !1 } }, s.styles = i;
let t = s;
customElements.define("scene-library-panel", t);
export {
  t as SceneLibraryPanel
};
