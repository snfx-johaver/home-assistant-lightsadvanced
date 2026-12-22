import type { Hass } from "./types";
import { DEFAULT_TIMER_COLOUR,isHexColour,type CardConfig } from "./card-schema";
import {t} from "./i18n";
import {client,isAllRooms} from "./ws-client";

export const SL_ACTIONS=["activate","play","stop","edit","toggle-daylight","toggle-sleep","resume","open-panel","open-sheet","light-sheet","timer","random-scene"] as const;
export const RANDOM_SCENE_SOURCES=["my_scenes","favourites","category"] as const;
export interface ActionContext { hass:Hass;target:Record<string,unknown>;scene?:string;entity?:string;scenes?:string[];host:HTMLElement }
export async function performAction(action:CardConfig,context:ActionContext) {
  const {hass,target,host}=context;
  const language=hass.locale?.language;
  if(action.confirmation && !window.confirm(typeof action.confirmation==="string"?action.confirmation:t(language,"confirm_action"))) return;
  const type=action.action;
  if(type==="none"||type===undefined) return;
  if(type==="more-info") {
    host.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:action.entity??context.entity},bubbles:true,composed:true}));return;
  }
  if(type==="navigate") { history.pushState(null,"",String(action.navigation_path??"/scene-library"));window.dispatchEvent(new Event("location-changed"));return; }
  if(type==="url") {
    const url=new URL(String(action.url_path),location.href);
    if(!["https:","http:"].includes(url.protocol)) throw new Error(t(language,"unsupported_url"));
    window.open(url,"_blank","noopener,noreferrer");return;
  }
  if(type==="assist") { host.dispatchEvent(new CustomEvent("hass-start-voice-conversation",{bubbles:true,composed:true}));return; }
  if(type==="toggle") {
    if(isAllRooms(target)) await client(hass).call("light/control",{target,action:"off"});
    else await hass.callService("homeassistant","toggle",{entity_id:action.entity??context.entity});
    return;
  }
  if(type==="perform-action") {
    if(isAllRooms(target)) throw new Error(t(language,"all_custom_action_unavailable"));
    const [domain,service]=String(action.perform_action??"").split(".");
    if(!domain||!service) throw new Error(t(language,"domain_service"));
    await hass.callService(domain,service,{...(action.data as CardConfig??{}),...(action.target as CardConfig??{})});return;
  }
  if(type!=="scene-library") throw new Error(t(language,"unsupported_action"));
  const sl=action.sl_action;
  const scene=String(action.scene??context.scene??"");
  if(sl==="activate"||sl==="play") {
    const options=Object.fromEntries(Object.entries((action.data as CardConfig)??{})
      .filter(([key])=>["brightness","brightness_mode","dynamic","speed","transition"].includes(key)));
    await hass.callService("scene_library",String(sl),{...options,target,scene});return;
  }
  if(sl==="stop") { await hass.callService("scene_library","stop",{target});return; }
  if(sl==="resume") { await hass.callWS({type:"scene_library/daylight/resume",target});return; }
  if(sl==="timer") {
    const end_action=action.end_action??"off";
    const data={target,minutes:action.minutes??15,end_action};
    if(end_action==="colour") {
      const colour=action.colour??DEFAULT_TIMER_COLOUR;
      if(!isHexColour(colour)) throw new Error(t(language,"invalid_timer_colour"));
      await hass.callService("scene_library","light_timer",{...data,colour});
    } else await hass.callService("scene_library","light_timer",{...data,...(end_action==="scene"&&scene?{scene}:{})});
    return;
  }
  if(sl==="toggle-daylight"||sl==="toggle-sleep") {
    await hass.callWS({type:"scene_library/daylight/toggle",target,control:sl==="toggle-sleep"?"sleep":"enabled"});return;
  }
  if(sl==="open-panel") { history.pushState(null,"",String(action.path??"/scene-library"));window.dispatchEvent(new Event("location-changed"));return; }
  if(sl==="random-scene") {
    const ids=context.scenes??[];
    if(!ids.length) throw new Error(t(language,"no_scenes"));
    await hass.callService("scene_library","activate",{target,scene:ids[Math.floor(Math.random()*ids.length)]});return;
  }
  if(["edit","open-sheet","light-sheet"].includes(String(sl))) {
    host.dispatchEvent(new CustomEvent("scene-library-sheet",{detail:{sheet:sl==="edit"?"scene":sl==="light-sheet"?"light":action.sheet,scene,entity:action.entity??context.entity},bubbles:true,composed:true}));return;
  }
  throw new Error(t(language,"unsupported_sl_action"));
}
