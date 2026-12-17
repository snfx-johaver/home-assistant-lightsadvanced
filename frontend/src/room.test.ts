// @vitest-environment jsdom
import {afterEach, describe, expect, it, vi} from "vitest";
import {RoomView} from "./room";
import type {Hass} from "./types";
import type {Snapshot} from "./ws-client";

const target={id:"living",name:"Living",target:{area_id:"living"},lights:["light.a","light.b","light.c"]};
const snapshot:Snapshot={
  targets:[target],savedScenes:{},favourites:[],lightOwner:{},timers:{},
  runningState:{
    current:{scene:"local",target:{area_id:"living"}},
    other:{scene:"elsewhere",target:{area_id:"bedroom"}},
  },
};

async function room(config:Record<string,unknown>) {
  const element=new RoomView();
  element.config=config;
  element.snapshot=snapshot;
  element.effects=[
    {id:"candle",name:{en:"Candle",nl:"Kaars"},variants:[]},
    {id:"prism",name:{en:"Prism",nl:"Prisma"},variants:[]},
  ];
  element.hass={
    states:Object.fromEntries(target.lights.map(id=>[id,{state:"on",attributes:{friendly_name:id}}])),
    locale:{language:"en"},themes:{darkMode:false},
    connection:{subscribeMessage:vi.fn().mockResolvedValue(()=>{})},
    callWS:vi.fn().mockResolvedValue([]),callService:vi.fn(),fetchWithAuth:vi.fn(),
  } as unknown as Hass;
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(()=>document.body.replaceChildren());

describe("room card options",()=>{
  it("uses configured tabs and playback scope",async()=>{
    const element=await room({view:"full",tabs:{items:["lights","scenes"],position:"bottom"},now_playing:{scope:"target",show_stop:false}});
    const root=element.shadowRoot!;
    expect([...root.querySelectorAll("nav.tabs button")].map(button=>button.getAttribute("aria-label")))
      .toEqual(["Lights","Scenes","Settings"]);
    expect(root.querySelector("nav.tabs")?.classList.contains("bottom")).toBe(true);
    expect(root.textContent).toContain("local");
    expect(root.textContent).not.toContain("elsewhere");
    expect(root.querySelector('[aria-label="Stop local"]')).toBeNull();
    element.config={...element.config,now_playing:{scope:"home",show_stop:true}};
    await element.updateComplete;
    expect(root.querySelector('[aria-label="Stop elsewhere"]')).not.toBeNull();
  });

  it("filters lights and effect controls",async()=>{
    const element=await room({view:"room",lights:{include:["light.a","light.b"],exclude:["light.b"]}});
    expect([...element.shadowRoot!.querySelectorAll(".light")].map(button=>button.textContent))
      .toEqual([expect.stringContaining("light.a")]);
    element.config={view:"effects",effects:{items:["prism"],show_base_colour:false,show_speed:false,show_brightness:true}};
    await element.updateComplete;
    await element.updateComplete;
    expect(element.shadowRoot!.textContent).toContain("Prism");
    expect(element.shadowRoot!.textContent).not.toContain("Candle");
    expect(element.shadowRoot!.querySelector('input[type="color"]')).toBeNull();
    expect(element.shadowRoot!.querySelector('input[max="5"]')).toBeNull();
    expect(element.shadowRoot!.querySelector('input[max="100"]')).not.toBeNull();
  });
});
