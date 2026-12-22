// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {DaylightView} from "./daylight-view";
import {RoomView} from "./room";
import type {Hass} from "./types";
import type {Snapshot} from "./ws-client";

const target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
const snapshot:Snapshot={targets:[target],savedScenes:{},favourites:[],lightOwner:{},timers:{},runningState:{}};

afterEach(()=>document.body.replaceChildren());

const defaultSlots=[{time:"07:00",kelvin:5000,brightness:100},{time:"23:00",kelvin:2000,brightness:5}];
async function setupSlots({admin=true,readOnly=false,settings=true}={}) {
  const view=new DaylightView();
  const callWS=vi.fn().mockImplementation(({type}:{type:string})=>Promise.resolve(
    type==="scene_library/daylight/profiles" ? {profiles:{},defaults:{curve_source:"timeslots",timeslots:defaultSlots}} : [],
  ));
  view.hass={
    states:{},config:{latitude:52.37,longitude:4.9},locale:{language:"en"},themes:{darkMode:false},
    user:{is_admin:admin},connection:{subscribeMessage:vi.fn()},callWS,callService:vi.fn(),fetchWithAuth:vi.fn(),
  } as unknown as Hass;
  view.config=settings?{}:{daylight:{allow_settings:"never"}};
  view.readOnly=readOnly;
  view.target=target;
  document.body.append(view);
  await vi.waitFor(()=>expect(view.profile.timeslots).toEqual(defaultSlots));
  await view.updateComplete;
  return {view,root:view.shadowRoot!,callWS};
}

function pointerOnDial(root:ShadowRoot,index:number) {
  const dial=root.querySelector("scene-library-sun-dial")!.shadowRoot!;
  const face=dial.querySelector("svg")!,handle=dial.querySelector<HTMLButtonElement>(`[data-slot-index="${index}"]`)!;
  vi.spyOn(face,"getBoundingClientRect").mockReturnValue(new DOMRect(30,40,200,200));
  const capture=vi.fn();
  Object.defineProperty(handle,"setPointerCapture",{value:capture});
  const point=(type:string,hour:number,pointerId=1)=>{
    const angle=(hour/24*360-90)*Math.PI/180;
    const event=new MouseEvent(type,{bubbles:true,clientX:130+82*Math.cos(angle),clientY:140+82*Math.sin(angle),detail:1});
    Object.defineProperties(event,{isPrimary:{value:true},pointerId:{value:pointerId}});
    handle.dispatchEvent(event);
  };
  return {dial,handle,capture,point};
}

describe("daylight card options",()=>{
  it("offers contextual entity choices and preserves a previously selected missing entity",async()=>{
    const {view,root}=await setupSlots();
    view.hass={...view.hass!,states:{
      "sensor.luminosity":{state:"120",attributes:{friendly_name:"Window sensor",device_class:"illuminance"}},
      "sensor.room_temp":{state:"22",attributes:{device_class:"temperature"}},
      "weather.home":{state:"clear",attributes:{}},
      "schedule.workday":{state:"on",attributes:{}},
      "light.lamp":{state:"on",attributes:{}},
    }};
    view.profile={...view.profile,weather_entity:"weather.previous"};
    await view.updateComplete;
    const picker=(name:string)=>root.querySelector<HTMLSelectElement>(`select[name="${name}"]`)!;
    const options=(name:string)=>[...picker(name).options].map(option=>option.value);
    expect(options("lux_sensor")).toEqual(["","sensor.luminosity"]);
    expect(options("weather_entity")).toEqual(["","weather.home","weather.previous"]);
    expect(picker("weather_entity").value).toBe("weather.previous");
    expect(options("schedule_entity")).toContain("schedule.workday");
    expect(options("schedule_entity")).not.toContain("light.lamp");
    picker("lux_sensor").value="sensor.luminosity";
    picker("lux_sensor").dispatchEvent(new Event("change"));
    expect(view.profile.lux_sensor).toBe("sensor.luminosity");
    picker("weather_entity").value="";
    picker("weather_entity").dispatchEvent(new Event("change"));
    expect(view.profile.weather_entity).toBeNull();
  });

  it("drags across midnight, updates the profile only on release, and requires Save",async()=>{
    const {view,root,callWS}=await setupSlots();
    const sunset={anchor:"sunset",offset:-1800,kelvin:3000,brightness:50};
    view.profile={...view.profile,timeslots:[defaultSlots[0],sunset,defaultSlots[1]]};
    await view.updateComplete;
    const {dial,handle,capture,point}=pointerOnDial(root,2);
    callWS.mockClear();
    point("pointerdown",23);
    point("pointermove",23.5);
    await vi.waitFor(()=>expect(dial.querySelector(".drag-time")?.textContent).toBe("23:30"));
    expect(capture).toHaveBeenCalledExactlyOnceWith(1);
    expect(callWS).not.toHaveBeenCalled();
    expect(view.profile.timeslots).toEqual([defaultSlots[0],sunset,defaultSlots[1]]);
    point("pointerup",24.25,2);
    expect(callWS).not.toHaveBeenCalled();
    point("pointerup",24.25);
    point("lostpointercapture",24.25);
    point("click",24.25);
    await view.updateComplete;
    const profile={target:target.target,curve_source:"timeslots",timeslots:[defaultSlots[0],sunset,{...defaultSlots[1],time:"00:15"}]};
    expect(callWS).toHaveBeenCalledExactlyOnceWith({type:"scene_library/daylight/preview",profile});
    expect(handle.getAttribute("aria-label")).toBe("Edit time slot 3: 00:15");
    expect(root.querySelector(".dial-slot")).toBeNull();
    root.querySelector<HTMLButtonElement>('[aria-label="Save"]')!.click();
    expect(callWS).toHaveBeenLastCalledWith({type:"scene_library/daylight/profiles",action:"save",target:target.target,profile});
  });

  it.each(["pointercancel","lostpointercapture"])("does not commit a drag after %s and preserves pointer click",async(type)=>{
    const {view,root,callWS}=await setupSlots();
    const {dial,point}=pointerOnDial(root,0);
    callWS.mockClear();
    point("pointerdown",7);
    point("pointermove",10);
    await vi.waitFor(()=>expect(dial.querySelector(".drag-time")?.textContent).toBe("10:00"));
    point(type,10);
    point("pointerup",10);
    await vi.waitFor(()=>expect(dial.querySelector(".drag-time")).toBeNull());
    expect(callWS).not.toHaveBeenCalled();
    expect(view.profile.timeslots).toEqual(defaultSlots);
    point("pointerdown",7);
    point("pointerup",7);
    point("click",7);
    await view.updateComplete;
    expect(root.querySelector<HTMLInputElement>('.dial-slot [name="time"]')?.value).toBe("07:00");
  });

  it.each([
    [defaultSlots,7,23,"already uses this time"],
    [[{...defaultSlots[0],time:"00:00"}],0,6,"two distinct fixed times"],
  ] as const)("validates an invalid drop against the current fixed slot schedule",async(slots,start,end,error)=>{
    const {view,root,callWS}=await setupSlots();
    view.profile={...view.profile,timeslots:slots};
    await view.updateComplete;
    const {point}=pointerOnDial(root,0);
    callWS.mockClear();
    point("pointerdown",start);
    point("pointerup",end);
    await view.updateComplete;
    expect(root.querySelector(".slots")?.closest("details")?.open).toBe(true);
    expect(root.querySelector(".slots [role=alert]")?.textContent).toContain(error);
    expect(view.profile.timeslots).toEqual(slots);
    expect(callWS).not.toHaveBeenCalled();
  });

  it("edits a fixed time from its dial handle without editing sunset or saving until asked",async()=>{
    const {view,root,callWS}=await setupSlots();
    const sunset={anchor:"sunset",offset:-1800,kelvin:3000,brightness:50};
    view.profile={...view.profile,timeslots:[defaultSlots[0],sunset,defaultSlots[1]]};
    await view.updateComplete;
    const dial=root.querySelector("scene-library-sun-dial")!;
    const handles=()=>[...dial.shadowRoot!.querySelectorAll<HTMLButtonElement>(".handle")];
    expect(handles().map(button=>button.getAttribute("aria-label"))).toEqual(["Edit time slot 1: 07:00","Edit time slot 3: 23:00"]);
    expect(root.textContent).toContain("Confirm home location");
    callWS.mockClear();
    handles()[0].click();
    await view.updateComplete;
    const time=root.querySelector<HTMLInputElement>('.dial-slot [name="time"]')!;
    const apply=root.querySelector<HTMLButtonElement>('.dial-slot button[type="submit"]')!;
    const save=root.querySelector<HTMLButtonElement>('[aria-label="Save"]')!;
    expect(root.activeElement).toBe(time);
    expect(time.value).toBe("07:00");
    expect(save.disabled).toBe(true);
    time.value="23:00";
    apply.click();
    await view.updateComplete;
    expect(root.querySelector(".dial-slot [role=alert]")?.textContent).toContain("already uses this time");
    expect(callWS).not.toHaveBeenCalled();
    time.value="08:30";
    apply.click();
    await view.updateComplete;
    const profile={target:target.target,curve_source:"timeslots",timeslots:[{...defaultSlots[0],time:"08:30"},sunset,defaultSlots[1]]};
    expect(callWS).toHaveBeenCalledExactlyOnceWith({type:"scene_library/daylight/preview",profile});
    expect(handles()[0].getAttribute("aria-label")).toBe("Edit time slot 1: 08:30");
    await vi.waitFor(()=>expect(dial.shadowRoot!.activeElement).toBe(handles()[0]));
    handles()[1].click();
    await view.updateComplete;
    root.querySelector<HTMLInputElement>('.dial-slot [name="time"]')!.value="22:00";
    root.querySelector<HTMLButtonElement>('.dial-slot button[type="button"]')!.click();
    await view.updateComplete;
    expect(callWS).toHaveBeenCalledTimes(1);
    expect(handles()[1].getAttribute("aria-label")).toBe("Edit time slot 3: 23:00");
    save.click();
    expect(callWS).toHaveBeenLastCalledWith({
      type:"scene_library/daylight/profiles",action:"save",target:target.target,profile,
    });
  });

  it("uses the Home Assistant exception translation for profile errors and retains the wire fallback",async()=>{
    const {view,root,callWS}=await setupSlots();
    const localize=vi.fn().mockReturnValue("Ongeldige daglichtinstelling");
    const load=vi.fn().mockResolvedValue(localize);
    view.hass!.loadBackendTranslation=load;
    const error={code:"invalid_request",message:"Invalid sleep_brightness",translation_domain:"scene_library",
      translation_key:"daylight_profile_brightness",translation_placeholders:{field:"sleep_brightness"}};
    const save=root.querySelector<HTMLButtonElement>('[aria-label="Save"]')!;
    callWS.mockRejectedValueOnce(error);
    save.click();
    await vi.waitFor(()=>expect(view.error).toBe("Ongeldige daglichtinstelling"));
    expect(load).toHaveBeenCalledExactlyOnceWith("exceptions","scene_library");
    expect(localize).toHaveBeenCalledExactlyOnceWith(
      "component.scene_library.exceptions.daylight_profile_brightness.message",{field:"sleep_brightness"},
    );
    load.mockRejectedValueOnce(new Error("Translation lookup unavailable"));
    callWS.mockRejectedValueOnce(error);
    save.click();
    await vi.waitFor(()=>expect(view.error).toBe("Invalid sleep_brightness"));
  });

  it("adds a fixed slot, edits it to a sunset offset, and removes it using preview and save",async()=>{
    const {view,root,callWS}=await setupSlots();
    root.querySelector(".slots")!.closest("details")!.open=true;
    const button=(selector:string)=>root.querySelector<HTMLButtonElement>(selector)!;
    const field=(name:string)=>root.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
    const save=button('[aria-label="Save"]');
    const apply=()=>button(".slots button[type=submit]").click();

    button("#add-slot").click();
    await view.updateComplete;
    expect(root.activeElement?.getAttribute("name")).toBe("slot-timing");
    expect(save.disabled).toBe(true);
    field("time").value="12:30";
    field("kelvin").value="3900";
    field("brightness").value="60";
    apply();
    await view.updateComplete;
    expect(callWS).toHaveBeenLastCalledWith({
      type:"scene_library/daylight/preview",
      profile:{target:target.target,curve_source:"timeslots",
        timeslots:[...defaultSlots,{time:"12:30",kelvin:3900,brightness:60}]},
    });

    button("#edit-slot-2").click();
    await view.updateComplete;
    field("slot-timing").value="sunset";
    field("slot-timing").dispatchEvent(new Event("change"));
    await view.updateComplete;
    field("offset").value="-45";
    apply();
    await view.updateComplete;
    expect(view.profile.anchors_confirmed).toBeUndefined();
    save.click();
    await vi.waitFor(()=>expect(callWS).toHaveBeenLastCalledWith({
      type:"scene_library/daylight/profiles",action:"save",target:target.target,
      profile:{target:target.target,curve_source:"timeslots",
        timeslots:[...defaultSlots,{anchor:"sunset",offset:-2700,kelvin:3900,brightness:60}]},
    }));

    button("#edit-slot-2").click();
    await view.updateComplete;
    expect(field("slot-timing").value).toBe("sunset");
    expect(field("offset").value).toBe("-45");
    button(".slots fieldset button[type=button]").click();
    await view.updateComplete;
    button('[aria-label="Remove time slot 3"]').click();
    await view.updateComplete;
    expect(view.profile.timeslots).toEqual(defaultSlots);
  });

  it("rejects out-of-range values, duplicate timings, and removal of the fixed fallback",async()=>{
    const {view,root,callWS}=await setupSlots();
    const click=(selector:string)=>root.querySelector<HTMLButtonElement>(selector)!.click();
    const value=(name:string,value:string)=>{root.querySelector<HTMLInputElement>(`[name="${name}"]`)!.value=value;};
    callWS.mockClear();
    click('[aria-label="Remove time slot 1"]');
    await view.updateComplete;
    expect(root.querySelector(".slots [role=alert]")?.textContent).toContain("two distinct fixed times");
    click("#add-slot");
    await view.updateComplete;
    value("time","07:00");
    value("kelvin","999");
    value("brightness","80");
    click(".slots button[type=submit]");
    expect(root.querySelector<HTMLInputElement>('[name="kelvin"]')!.validity.rangeUnderflow).toBe(true);
    expect(view.profile.timeslots).toEqual(defaultSlots);
    value("kelvin","5000");
    click(".slots button[type=submit]");
    await view.updateComplete;
    expect(root.querySelector(".slots [role=alert]")?.textContent).toContain("already uses this time");
    expect(view.profile.timeslots).toEqual(defaultSlots);
    expect(callWS).not.toHaveBeenCalled();
  });

  it.each([{admin:false},{readOnly:true},{settings:false}])("hides authoring with %o",async(options)=>{
    const {root}=await setupSlots(options);
    expect(root.querySelector(".slots")).toBeNull();
    const dial=root.querySelector("scene-library-sun-dial")!;
    expect(dial.shadowRoot!.querySelector(".handle")).toBeNull();
  });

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
    const notice="These settings require a Home Assistant administrator.";
    expect(root.textContent).not.toContain(notice);
    const access={hide_admin_settings_for_non_admins:false};
    view.config={daylight:{allow_settings:"everyone"},access};
    await view.updateComplete;
    expect(root.querySelector('[role="status"]')?.textContent).toBe(notice);
    expect(root.querySelector('button[aria-label="Save"], input[type="range"]')).toBeNull();
    view.config={daylight:{allow_settings:"never"},access};
    await view.updateComplete;
    expect(root.textContent).not.toContain(notice);
    view.config={access};
    view.readOnly=true;
    await view.updateComplete;
    expect(root.querySelector("button")).toBeNull();
    expect(root.textContent).not.toContain(notice);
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
