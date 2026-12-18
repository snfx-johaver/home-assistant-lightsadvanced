// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {DaylightView} from "./daylight-view";
import {RoomView} from "./room";
import type {Hass} from "./types";
import type {Snapshot} from "./ws-client";

const target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
const snapshot:Snapshot={targets:[target],savedScenes:{},favourites:[],lightOwner:{},timers:{},runningState:{}};

afterEach(()=>document.body.replaceChildren());

describe("daylight card options",()=>{
  it("applies Daylight controls and never grants profile editing to non-admins",async()=>{
    const view=new DaylightView();
    view.config={daylight:{dial_size:"small",show_sleep:false,show_resume:false,show_routines:false,show_intensity:false}};
    view.hass={
      states:{},locale:{language:"en"},themes:{darkMode:false},user:{is_admin:true},
      connection:{subscribeMessage:vi.fn()},
      callWS:vi.fn().mockImplementation(({type}:{type:string})=>Promise.resolve(
        type==="scene_library/daylight/profiles"?{profiles:{},defaults:{intensity:70}}:[],
      )),callService:vi.fn(),fetchWithAuth:vi.fn(),
    } as unknown as Hass;
    view.target=target;
    document.body.append(view);
    const root=view.shadowRoot!;
    await vi.waitFor(()=>expect(root.querySelector('button[aria-label="Save"]')).not.toBeNull());
    expect(root.querySelector("scene-library-sun-dial.dial-small")).not.toBeNull();
    expect(root.querySelector('input[type="range"]')).toBeNull();
    expect([...root.querySelectorAll("button")].map(button=>button.ariaLabel)).toEqual(["Daylight","Save"]);
    view.config={daylight:{allow_settings:"never"}};
    await view.updateComplete;
    expect(root.querySelector('button[aria-label="Save"]')).toBeNull();
    view.config={daylight:{allow_settings:"everyone"}};
    view.hass={...view.hass,user:{is_admin:false}};
    await view.updateComplete;
    expect(root.querySelector('button[aria-label="Save"]')).toBeNull();
    expect(root.querySelector('button[aria-label="Sleep"]')).not.toBeNull();
    view.readOnly=true;
    await view.updateComplete;
    expect(root.querySelector("button")).toBeNull();
  });

  it("requires explicit location confirmation and saves only the confirmation flag",async()=>{
    const view=new DaylightView();
    const callWS=vi.fn().mockImplementation(({type}:{type:string})=>Promise.resolve(
      type==="scene_library/daylight/profiles" ? {profiles:{},defaults:{curve_source:"timeslots"}} : [],
    ));
    view.hass={
      states:{},config:{latitude:52.37,longitude:4.9},locale:{language:"en"},themes:{darkMode:false},
      user:{is_admin:true},connection:{subscribeMessage:vi.fn()},callWS,callService:vi.fn(),fetchWithAuth:vi.fn(),
    } as unknown as Hass;
    view.target=target;
    document.body.append(view);
    await vi.waitFor(()=>expect(view.shadowRoot?.textContent).toContain("52.37, 4.9"));
    expect(view.profile.anchors_confirmed).toBeUndefined();
    const confirm=[...view.shadowRoot!.querySelectorAll("button")].find(button=>button.textContent?.includes("Confirm home location"))!;
    confirm.click();
    await view.updateComplete;
    expect(view.shadowRoot!.textContent).not.toContain("52.37, 4.9");
    view.shadowRoot!.querySelector<HTMLButtonElement>('button[aria-label="Save"]')!.click();
    await vi.waitFor(()=>expect(callWS).toHaveBeenCalledWith({
      type:"scene_library/daylight/profiles",action:"save",target:target.target,
      profile:{curve_source:"timeslots",target:target.target,anchors_confirmed:true},
    }));
    expect(JSON.stringify(callWS.mock.calls)).not.toContain("52.37");
  });

  it("shows a localized missing-location notice instead of confirmation",async()=>{
    const view=new DaylightView();
    view.hass={
      states:{},config:{latitude:null,longitude:null},locale:{language:"nl"},themes:{darkMode:false},
      user:{is_admin:true},connection:{subscribeMessage:vi.fn()},
      callWS:vi.fn().mockImplementation(({type}:{type:string})=>Promise.resolve(
        type==="scene_library/daylight/profiles" ? {profiles:{},defaults:{curve_source:"timeslots",anchors_confirmed:true}} : [],
      )),callService:vi.fn(),fetchWithAuth:vi.fn(),
    } as unknown as Hass;
    view.target=target;
    document.body.append(view);
    await vi.waitFor(()=>expect(view.shadowRoot?.textContent).toContain("Thuislocatie niet beschikbaar"));
    expect(view.shadowRoot!.querySelector('ha-icon[icon="mdi:information-outline"]')).not.toBeNull();
    expect(view.shadowRoot!.textContent).not.toContain("Thuislocatie bevestigen");
  });

  it("uses the configured routine duration",async()=>{
    const view=new DaylightView();
    const callWS=vi.fn().mockResolvedValue([]);
    view.hass={
      states:{},locale:{language:"en"},themes:{darkMode:false},user:{is_admin:false},
      connection:{subscribeMessage:vi.fn()},callWS,callService:vi.fn(),fetchWithAuth:vi.fn(),
    } as unknown as Hass;
    view.target=target;
    document.body.append(view);
    await view.updateComplete;
    view.shadowRoot!.querySelector<HTMLButtonElement>('button[aria-label="Wake up"]')!.click();
    await vi.waitFor(()=>expect(callWS).toHaveBeenCalledWith({
      type:"scene_library/daylight/routine",target:target.target,routine:"wake_up",
    }));
  });

  it("hides only the curve source control and preserves its value",async()=>{
    const room=new RoomView();
    room.config={view:"daylight"};
    room.snapshot=snapshot;
    room.hass={
      states:{},locale:{language:"en"},themes:{darkMode:false},user:{is_admin:true},
      connection:{subscribeMessage:vi.fn().mockResolvedValue(()=>{})},
      callWS:vi.fn().mockImplementation(({type}:{type:string})=>Promise.resolve(
        type==="scene_library/daylight/profiles"
          ? {profiles:{},defaults:{curve_source:"timeslots",brightness_mode:"linear",max_brightness:80}}
          : [],
      )),
      callService:vi.fn(),fetchWithAuth:vi.fn(),
    } as unknown as Hass;
    document.body.append(room);
    await vi.waitFor(()=>{
      const view=room.shadowRoot?.querySelector<DaylightView>("scene-library-daylight-view");
      expect(view?.profile.curve_source).toBe("timeslots");
    });
    const view=room.shadowRoot!.querySelector<DaylightView>("scene-library-daylight-view")!;
    const root=view.shadowRoot!;
    const source=()=>[...root.querySelectorAll("label")].find(label=>label.textContent?.includes("Curve source"))?.querySelector("select");
    expect(source()?.value).toBe("timeslots");
    const neighbouringLabel=()=>[...root.querySelectorAll("label")].find(label=>label.textContent?.includes("Brightness curve"));
    expect(neighbouringLabel()).toBeDefined();

    room.config={view:"daylight",daylight:{show_curve_source:false}};
    await room.updateComplete;
    await view.updateComplete;
    expect(source()).toBeUndefined();
    expect(neighbouringLabel()).toBeDefined();
    expect(view.profile.curve_source).toBe("timeslots");
    root.querySelector<HTMLButtonElement>('button[aria-label="Save"]')!.click();
    await vi.waitFor(()=>expect(room.hass!.callWS).toHaveBeenCalledWith(expect.objectContaining({
      type:"scene_library/daylight/profiles",action:"save",
      profile:expect.objectContaining({curve_source:"timeslots"}),
    })));

    room.config={view:"daylight",daylight:{show_curve_source:true}};
    await room.updateComplete;
    await view.updateComplete;
    expect(source()?.value).toBe("timeslots");
    source()!.value="sun";
    source()!.dispatchEvent(new Event("change"));
    await vi.waitFor(()=>expect(room.hass!.callWS).toHaveBeenCalledWith(expect.objectContaining({
      type:"scene_library/daylight/preview",profile:expect.objectContaining({curve_source:"sun"}),
    })));
  });
});
