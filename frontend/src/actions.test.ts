import {describe,it,expect,vi} from "vitest";
import {SL_ACTIONS,performAction} from "./actions";
import type {Hass} from "./types";

describe("Scene Library actions",()=>{
  it("keeps activation in the card's room even when action data supplies selectors",async()=>{
    const hass={callService:vi.fn()} as unknown as Hass;
    const target={area_id:"living"};
    await performAction({action:"scene-library",sl_action:"activate",
      data:{target:{area_id:"kitchen"},scene:"other",entity_id:"light.kitchen",speed:4}},
      {hass,host:{} as HTMLElement,target,scene:"cities-tokyo"});
    expect(hass.callService).toHaveBeenCalledExactlyOnceWith("scene_library","activate",{
      target,scene:"cities-tokyo",speed:4,
    });
  });

  it("validates the timer colour before dispatching",async()=>{
    const hass={callService:vi.fn(),locale:{language:"en"}} as unknown as Hass;
    const context={hass,host:{} as HTMLElement,target:{area_id:"living"}};
    const action={action:"scene-library",sl_action:"timer",end_action:"colour"};
    await expect(performAction({...action,colour:"red"},context)).rejects.toThrow("#RRGGBB");
    expect(hass.callService).not.toHaveBeenCalled();
    await performAction(action,context);
    expect(hass.callService).toHaveBeenCalledExactlyOnceWith("scene_library","light_timer",{
      target:context.target,minutes:15,end_action:"colour",colour:"#ffaa66",
    });
  });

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
