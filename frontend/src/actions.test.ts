import {describe,it,expect,vi} from "vitest";
import {SL_ACTIONS,performAction} from "./actions";
import type {Hass} from "./types";

describe("Scene Library actions",()=>{
  it.each(SL_ACTIONS)("maps %s to a service, route or sheet",async sl_action=>{
    const hass={callService:vi.fn().mockResolvedValue({}),callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
    const host={dispatchEvent:vi.fn()} as unknown as HTMLElement;
    vi.stubGlobal("history",{pushState:vi.fn()});
    vi.stubGlobal("window",{dispatchEvent:vi.fn()});
    vi.stubGlobal("CustomEvent",class {constructor(public type:string,public options:unknown){}});
    await performAction({action:"scene-library",sl_action},{hass,host,target:{area_id:"living"},scene:"cities-tokyo",scenes:["cities-tokyo"]});
    expect([vi.mocked(hass.callService).mock.calls.length,vi.mocked(hass.callWS).mock.calls.length,
      vi.mocked(host.dispatchEvent).mock.calls.length,vi.mocked(window.dispatchEvent).mock.calls.length].reduce((a,b)=>a+b,0)).toBeGreaterThan(0);
    vi.unstubAllGlobals();
  });
});
