// @vitest-environment jsdom
import {afterEach, describe, expect, it, vi} from "vitest";
import {RoomView} from "./room";
import type {Hass} from "./types";
import type {Snapshot} from "./ws-client";
import type {CatalogScene} from "./catalog-types";
import {resolveConfig} from "./card-schema";

Object.defineProperty(HTMLDialogElement.prototype,"showModal",{configurable:true,value:function(){this.open=true;}});

const target={id:"living",name:"Living",target:{area_id:"living"},lights:["light.a","light.b","light.c"]};
const snapshot:Snapshot={
  targets:[target],savedScenes:{},favourites:[],lightOwner:{},timers:{},
  runningState:{
    current:{scene:"local",target:{area_id:"living"}},
    other:{scene:"elsewhere",target:{area_id:"bedroom"}},
  },
};

async function room(config:Record<string,unknown>,state:Snapshot=snapshot,catalog:CatalogScene[] = [],
  recommend:(targetId:string)=>Promise<CatalogScene[]>=async()=>[],sidebar=false) {
  const element=new RoomView();
  if(sidebar) element.setAttribute("sidebar-panel","");
  element.config=config;
  element.snapshot=state;
  element.effects=[
    {id:"candle",name:{en:"Candle",nl:"Kaars"},variants:[]},
    {id:"prism",name:{en:"Prism",nl:"Prisma"},variants:[]},
  ];
  element.hass={
    states:Object.fromEntries(target.lights.map(id=>[id,{state:"on",attributes:{friendly_name:id}}])),
    locale:{language:"en"},themes:{darkMode:false},
    connection:{subscribeMessage:vi.fn().mockResolvedValue(()=>{})},
    callWS:vi.fn().mockImplementation(({type,target_id}: {type:string;target_id:string})=>
      type==="scene_library/catalog/recommend"?recommend(target_id):Promise.resolve(type==="scene_library/catalog/search"?catalog:[])),
    callService:vi.fn(),fetchWithAuth:vi.fn(),
  } as unknown as Hass;
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(()=>{
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe("room card options",()=>{
  it("opens the first enabled section and hides disabled shortcuts",async()=>{
    const element=await room({sections:{scenes:false,daylight:false,effects:false,gallery:false,create:false,settings:false}});
    await element.updateComplete;
    expect(element.tab).toBe("lights");
    const root=element.shadowRoot!;
    expect([...root.querySelectorAll(".tabs button")].map(button=>button.getAttribute("aria-label"))).toEqual(["Lights"]);
    expect(root.querySelector("scene-library-gallery")).toBeNull();
    expect(root.querySelector(".light-control")).not.toBeNull();
  });

  it("shows capability-aware inline sliders and sends changes to the chosen light only",async()=>{
    const element=await room({view:"lights"});
    element.hass={...element.hass!,states:{
      "light.a":{state:"on",attributes:{friendly_name:"Accent",brightness:127,supported_color_modes:["color_temp","rgb"]}},
      "light.b":{state:"off",attributes:{friendly_name:"Switch",supported_color_modes:["onoff"]}},
      "light.c":{state:"unavailable",attributes:{friendly_name:"Missing",supported_color_modes:["brightness"]}},
    }};
    await element.updateComplete;
    const [accent,power,missing]=element.shadowRoot!.querySelectorAll(".light-control");
    const slider=accent.querySelector("input")!;
    const callWS=vi.mocked(element.hass.callWS);
    expect(slider.value).toBe("50");
    expect(power.querySelector("input")).toBeNull();
    expect(missing.querySelector("input")?.disabled).toBe(true);
    callWS.mockClear();
    slider.value="65";
    slider.dispatchEvent(new Event("input"));
    expect(callWS).not.toHaveBeenCalled();
    slider.dispatchEvent(new Event("change"));
    expect(callWS).toHaveBeenLastCalledWith({
      type:"scene_library/light/control",target:{entity_id:["light.a"]},brightness:65,
    });
    accent.querySelector<HTMLButtonElement>('[aria-label="Colour temperature"]')!.click();
    await element.updateComplete;
    slider.value="3600";
    slider.dispatchEvent(new Event("change"));
    expect(callWS).toHaveBeenLastCalledWith({
      type:"scene_library/light/control",target:{entity_id:["light.a"]},kelvin:3600,
    });
  });

  it("opens the shared Gallery without using a room and lets the sidebar switch to and browse a room",async()=>{
    const all={id:"all",name:"All",target:{zone_id:"__scene_library_all__"},lights:target.lights};
    const zone={id:"zone",name:"Downstairs",target:{zone_id:"zone"},lights:target.lights};
    const scene:CatalogScene={id:"one",name:{en:"One",nl:"Een"},category:"everyday",type:"white",
      brightness:80,moods:[],occasions:[],style:"white",fanFavourite:false,roomFit:[],image:{query:"",files:{}}};
    const element=await room({}, {...snapshot,targets:[all,target,zone],
      savedScenes:{saved:{id:"saved",scene:"one",target:target.target}}}, [scene], undefined, true);
    const root=element.shadowRoot!;
    const gallery=()=>root.querySelector("scene-library-gallery");
    const menuButton=(name:string)=>root.querySelector<HTMLButtonElement>(`.panel-menu button[aria-label="${name}"]`)!;
    expect([...root.querySelectorAll(".panel-menu section button")].map(button=>button.getAttribute("aria-label")))
      .toEqual(["Gallery","All","Living","Downstairs"]);
    expect(menuButton("Gallery").getAttribute("aria-current")).toBe("page");
    expect(element.target).toBeUndefined();
    expect(root.querySelector(".room-header,.target-switcher")).toBeNull();
    expect(element.hass!.callWS).not.toHaveBeenCalledWith({type:"scene_library/target/use",target:target.target});
    expect(gallery()).toHaveProperty("sharedGallery",true);
    menuButton("Toggle menu").click();
    await element.updateComplete;
    expect(menuButton("Toggle menu").getAttribute("aria-expanded")).toBe("false");
    expect(root.querySelector(".panel-menu.collapsed")).not.toBeNull();

    menuButton("Living").click();
    await element.updateComplete;
    expect(menuButton("Living").getAttribute("aria-current")).toBe("page");
    expect(gallery()).toBeNull();
    expect(root.querySelector(".room-header h2")?.textContent).toBe("Living");
    expect(root.querySelector(".lights .light")).not.toBeNull();
    expect(root.querySelector('button[aria-label="Create"]')).toBeNull();
    root.querySelector<HTMLButtonElement>('button[aria-label="Add"]')!.click();
    await vi.waitFor(()=>expect(gallery()).toHaveProperty("roomBrowser",true));
    expect(gallery()).toHaveProperty("target",target);

    element.dispatchEvent(new CustomEvent("scene-library-sheet",{detail:{sheet:"scene",scene:"saved"}}));
    await vi.waitFor(()=>expect(gallery()?.shadowRoot?.querySelector('button[aria-label="Edit scene"]')).toBeTruthy());
    expect(menuButton("Gallery").getAttribute("aria-current")).toBe("page");
    expect(gallery()).toHaveProperty("sharedGallery",true);
    expect(gallery()).toHaveProperty("target",undefined);
  });
  it("lists All first, keeps the normal default, and uses scoped group controls",async()=>{
    const allTarget={zone_id:"__scene_library_all__"};
    const bedroom={id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"},lights:["light.bedroom"]};
    const all={id:allTarget.zone_id,name:"All",target:allTarget,
      lights:[...target.lights,...bedroom.lights],groups:[target,bedroom]};
    const state:Snapshot={...snapshot,targets:[all,target,bedroom]};
    const element=await room({view:"room"},state);
    const hass=element.hass!;
    element.hass={...hass,states:{...hass.states,
      "light.a":{...hass.states["light.a"],attributes:{brightness:128}},
      "light.bedroom":{...hass.states["light.a"],state:"off"}}};
    const root=element.shadowRoot!;
    const switcher=root.querySelectorAll<HTMLButtonElement>(".target-switcher button");
    expect(switcher[0].textContent).toContain("All");
    expect(element.target?.id).toBe("living");
    switcher[0].click();
    await element.updateComplete;
    expect(hass.callWS).not.toHaveBeenCalledWith({type:"scene_library/target/use",target:allTarget});
    expect(root.querySelectorAll(".light-group")).toHaveLength(2);
    expect(root.querySelector(".lights .light")).toBeNull();
    expect(root.querySelector<HTMLButtonElement>('button[aria-label="Turn off lights: Bedroom"]')!.disabled).toBe(true);
    const brightness=root.querySelector<HTMLInputElement>('input[aria-label="Brightness: Living"]')!;
    brightness.value="50";
    brightness.dispatchEvent(new Event("change"));
    await vi.waitFor(()=>expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/light/control",target:{...allTarget,area_id:"living"},brightness:50,
    }));
  });
  it("shows actual power without scene playback and offers one Create entry",async()=>{
    const element=await room({view:"full"},{...snapshot,runningState:{}});
    const root=element.shadowRoot!;
    const states=Object.fromEntries(target.lights.map((id,index)=>[id,{
      state:index===0?"on":"off",attributes:{brightness:128},
    }]));
    element.hass={...element.hass!,states};
    await element.updateComplete;
    expect(root.querySelector(".header-secondary")?.textContent).toBe("1/3 lights on");
    expect(root.querySelector('[aria-label="Power"]')?.getAttribute("aria-pressed")).toBe("true");
    expect(root.querySelector<HTMLInputElement>("header input")?.value).toBe("50");
    expect(root.querySelectorAll('button[aria-label="Create"]')).toHaveLength(1);
    expect(root.querySelector(".scenes")?.closest("details")?.open).toBe(true);

    element.hass={...element.hass!,states:Object.fromEntries(Object.entries(states)
      .map(([id,state])=>[id,{...state,state:"off"}]))};
    element.config={view:"full",tabs:{show:false}};
    await element.updateComplete;
    expect(root.querySelector(".header-secondary")?.textContent).toBe("Lights off");
    expect(root.querySelector('[aria-label="Power"]')?.getAttribute("aria-pressed")).toBe("false");
    expect(root.querySelectorAll('button[aria-label="Create"]')).toHaveLength(1);
  });

  it("uses the Mushroom scene grid on dashboards without restyling the unconfigured sidebar",async()=>{
    const sidebar=await room({});
    const dashboard=await room({});
    dashboard.setAttribute("dashboard-card","");
    dashboard.config=resolveConfig({target:{area_id:"living"}});
    await dashboard.updateComplete;
    expect(dashboard.shadowRoot?.querySelector(".room-header.none")).not.toBeNull();
    expect(dashboard.shadowRoot?.querySelector(".scenes.mushroom")?.getAttribute("style")).toContain("--sl-scene-column:");
    expect(dashboard.shadowRoot?.querySelector(".controls-mushroom")).not.toBeNull();
    expect(sidebar.shadowRoot?.querySelector(".room-header.gradient")).not.toBeNull();
    expect(sidebar.shadowRoot?.querySelector(".scenes.round")).not.toBeNull();
  });

  it("uses the explicitly chosen HA area and never falls back for an unmatched target",async()=>{
    const bedroom={...target,id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"}};
    const element=await room({view:"room",target:{area_id:["bedroom"],entity_id:[]}},
      {...snapshot,targets:[target,bedroom]});
    expect(element.target).toEqual(bedroom);
    element.config={view:"room",target:{area_id:["living","bedroom"]}};
    await element.updateComplete;
    expect(element.target).toBeUndefined();
    expect(element.hass?.callService).not.toHaveBeenCalled();
  });

  it("ignores late snapshots from a replaced Home Assistant connection",async()=>{
    const element=await room({view:"room"});
    const old=vi.mocked(element.hass!.connection.subscribeMessage).mock.calls[0][0] as (snapshot:Snapshot)=>void;
    const subscribeMessage=vi.fn().mockResolvedValue(()=>{});
    element.hass={...element.hass!,connection:{subscribeMessage}} as unknown as Hass;
    await element.updateComplete;
    const next=subscribeMessage.mock.calls[0][0] as (snapshot:Snapshot)=>void;
    next({...snapshot,targets:[]});
    old(snapshot);
    await element.updateComplete;
    expect(element.target).toBeUndefined();
  });

  it("only exposes an administrator notice when requested, not restricted room settings",async()=>{
    const element=await room({view:"room"});
    element.hass={...element.hass!,user:{is_admin:false},locale:{language:"nl"},
      states:{"light.private":{state:"on",attributes:{friendly_name:"Privileged zone fixture"}}}};
    await element.updateComplete;
    const openSettings=()=>element.shadowRoot!.querySelector<HTMLButtonElement>('[aria-label="Instellingen"]')!.click();
    openSettings();
    const settings=()=>element.shadowRoot!.querySelector("scene-library-settings-view")?.shadowRoot;
    await vi.waitFor(()=>expect(settings()?.querySelector("scene-library-spatial-plan")).toBeTruthy());
    expect(settings()?.querySelector('[role="status"]')).toBeNull();
    element.config={view:"room",access:{hide_admin_settings_for_non_admins:false}};
    await element.updateComplete;
    openSettings();
    await vi.waitFor(()=>expect(settings()?.querySelector('[role="status"]')?.textContent)
      .toBe("Voor deze instellingen is een Home Assistant-beheerder vereist."));
    expect(settings()?.querySelector("input[type=file], select, [aria-label='Adaptive Lighting'], scene-library-migration-view")).toBeNull();
    expect(settings()?.textContent).not.toContain("Privileged zone fixture");
    expect(element.hass.callWS).not.toHaveBeenCalledWith({type:"scene_library/migration/preview"});
    element.hass={...element.hass,user:{is_admin:true}};
    await vi.waitFor(()=>expect(settings()?.querySelector("input[type=file]")).toBeTruthy());
    expect(settings()?.querySelector('[role="status"]')).toBeNull();
    element.config={view:"room",access:{hide_admin_settings_for_non_admins:false,read_only:true}};
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector("scene-library-settings-view")).toBeNull();
  });

  it("only renders or refreshes one plain-text template snapshot after an admin clicks",async()=>{
    const content="{{ states('sensor.test') }}";
    const element=await room({view:"chips"});
    const hass=element.hass!,fetchWithAuth=vi.mocked(hass.fetchWithAuth);
    const root=element.shadowRoot!;
    const chip=()=>root.querySelector("scene-library-template-chip");
    const button=()=>chip()?.shadowRoot?.querySelector("button");
    const output=()=>chip()?.shadowRoot?.querySelector('[role="status"]')?.textContent;
    fetchWithAuth.mockResolvedValueOnce(new Response("<b>21</b>")).mockResolvedValueOnce(new Response("22"));
    element.hass={...hass,user:{is_admin:true}};
    element.config={view:"chips",chips:{items:["template","template"],template:{content}}};
    await vi.waitFor(()=>expect(button()?.textContent).toBe("Render template"));
    expect(fetchWithAuth).not.toHaveBeenCalled();
    button()!.click();
    await vi.waitFor(()=>expect(output()).toBe("<b>21</b>"));
    expect(chip()?.shadowRoot?.querySelector("b")).toBeNull();
    expect(root.querySelectorAll("scene-library-template-chip")).toHaveLength(1);
    expect(fetchWithAuth).toHaveBeenCalledExactlyOnceWith("/api/template",expect.objectContaining({
      method:"POST",body:JSON.stringify({template:content}),
    }));
    element.hass={...element.hass,states:{}};
    await element.updateComplete;
    expect(fetchWithAuth).toHaveBeenCalledTimes(1);
    button()!.click();
    await vi.waitFor(()=>expect(output()).toBe("22"));
    expect(fetchWithAuth).toHaveBeenCalledTimes(2);
    expect(hass.connection.subscribeMessage).toHaveBeenCalledExactlyOnceWith(expect.any(Function),{type:"scene_library/subscribe"});
    expect(hass.callService).not.toHaveBeenCalled();
  });

  it.each([
    [false,false,"Sjabloon vereist een Home Assistant-beheerder"],
    [true,true,"Sjabloon niet beschikbaar in alleen-lezenmodus"],
  ])("has no render control for admin=%s, read-only=%s",async(admin,readOnly,status)=>{
    const element=await room({view:"chips"});
    element.hass={...element.hass!,user:{is_admin:admin},locale:{language:"nl"}};
    element.config={view:"chips",access:{read_only:readOnly},chips:{items:["template"],template:{content:"test"}}};
    const chip=()=>element.shadowRoot!.querySelector("scene-library-template-chip")?.shadowRoot;
    await vi.waitFor(()=>expect(chip()?.querySelector('[role="status"]')?.textContent).toBe(status));
    expect(chip()?.querySelector("button")).toBeNull();
    expect(element.hass.fetchWithAuth).not.toHaveBeenCalled();
  });

  it("ignores an obsolete template response and localizes the current rendering error",async()=>{
    const config=(content:string)=>({view:"chips",chips:{items:["template"],template:{content}}});
    const element=await room(config("first"));
    const hass=element.hass!,fetchWithAuth=vi.mocked(hass.fetchWithAuth);
    let finishObsolete!:(response:Response)=>void;
    const obsolete=new Promise<Response>(resolve=>{finishObsolete=resolve;});
    fetchWithAuth.mockReturnValueOnce(obsolete)
      .mockResolvedValueOnce(new Response("internal diagnostic", {status:400}));
    element.hass={...hass,user:{is_admin:true},locale:{language:"nl"}};
    const chip=()=>element.shadowRoot!.querySelector("scene-library-template-chip")?.shadowRoot;
    const button=()=>chip()?.querySelector("button");
    const output=()=>chip()?.querySelector('[role="status"]')?.textContent;
    await vi.waitFor(()=>expect(button()?.textContent).toBe("Sjabloon verwerken"));
    button()!.click();
    await vi.waitFor(()=>expect(fetchWithAuth).toHaveBeenCalledTimes(1));
    await vi.waitFor(()=>expect(output()).toBe("Sjabloon wordt verwerkt..."));
    expect(button()?.disabled).toBe(true);
    const signal=fetchWithAuth.mock.calls[0][1]?.signal;
    element.config=config("second");
    await vi.waitFor(()=>expect(button()?.disabled).toBe(false));
    expect(signal?.aborted).toBe(true);
    expect(fetchWithAuth).toHaveBeenCalledTimes(1);
    button()!.click();
    await vi.waitFor(()=>expect(output()).toBe("Home Assistant kon het sjabloon niet verwerken"));
    const oldResponse=new Response("obsolete"),readOld=vi.spyOn(oldResponse,"text");
    finishObsolete(oldResponse);
    await obsolete;
    expect(readOld).not.toHaveBeenCalled();
    expect(output()).toBe("Home Assistant kon het sjabloon niet verwerken");
  });

  it("dispatches a configured action chip on the current room and renders it as text in read-only mode",async()=>{
    const config={view:"chips",chips:{items:["target","action","template"],action:{
      label:"Evening",icon:"mdi:moon-waning-crescent",tap_action:{action:"scene-library",sl_action:"activate",scene:"daylight-sleep"},
    }}};
    const bedroom={id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"},lights:[]};
    const element=await room(config,{...snapshot,targets:[target,bedroom]});
    const root=element.shadowRoot!;
    const button=()=>root.querySelector<HTMLButtonElement>(".chips button.chip");
    expect(button()?.textContent?.trim()).toBe("Evening");
    expect(button()?.querySelector("ha-icon")?.getAttribute("icon")).toBe("mdi:moon-waning-crescent");
    element.selected=bedroom.id;
    await element.updateComplete;
    button()!.click();
    expect(element.hass!.callService).toHaveBeenCalledExactlyOnceWith(
      "scene_library","activate",{target:bedroom.target,scene:"daylight-sleep"},
    );
    const writable=button()!;
    element.config={...config,access:{read_only:true}};
    writable.click();
    await element.updateComplete;
    expect(button()).toBeNull();
    expect([...root.querySelectorAll(".chips .chip")].map(chip=>chip.textContent?.trim())).toEqual(["Bedroom","Evening"]);
    expect(element.hass!.callService).toHaveBeenCalledTimes(1);
  });

  it("only picks random scenes from the chosen source and never uses a saved scene from another room",async()=>{
    const ocean:CatalogScene={
      id:"ocean",name:{en:"Ocean",nl:"Oceaan"},category:"water",type:"palette",palette:["#0000ff"],
      brightness:100,moods:[],occasions:[],style:"vivid",fanFavourite:false,roomFit:[],image:{query:"",files:{}},
    };
    const baseConfig={view:"chips",target:target.target};
    const config=(from?:string,category?:string)=>({...baseConfig,chips:{items:["action"],action:{
      label:"Random",tap_action:{action:"scene-library",sl_action:"random-scene",from,category},
    }}});
    const element=await room(config(),{...snapshot,favourites:["remote","ocean"],savedScenes:{
      remote:{id:"remote",scene:"ocean",target:{area_id:"bedroom"}},
      local:{id:"local",scene:"land",target:target.target},
    }},[ocean,{...ocean,id:"land",category:"land"}]);
    const calls=vi.mocked(element.hass!.callService);
    for(const [from,category,id] of [[undefined,undefined,"local"],["favourites",undefined,"ocean"],["category","water","ocean"]]){
      element.config=config(from,category);
      await element.updateComplete;
      element.shadowRoot!.querySelector<HTMLButtonElement>(".chips button.chip")!.click();
      expect(calls).toHaveBeenLastCalledWith("scene_library","activate",{target:target.target,scene:id});
    }
    element.config=config("category","unknown");
    await element.updateComplete;
    element.shadowRoot!.querySelector<HTMLButtonElement>(".chips button.chip")!.click();
    await vi.waitFor(()=>expect(element.shadowRoot?.querySelector(".error")?.textContent).toContain("No scenes available"));
    expect(calls).toHaveBeenCalledTimes(3);
  });

  it("only bypasses Mushroom tokens in HA mode and preserves an explicit corner radius",async()=>{
    const element=await room({view:"room"});
    expect(element.hasAttribute("ha-theme-tokens")).toBe(false);
    for(const mode of ["ha","mushroom","auto"]) {
      element.config={view:"room",appearance:{theme_tokens:mode,corner_radius:"16px"}};
      await element.updateComplete;
      expect(element.hasAttribute("ha-theme-tokens")).toBe(mode==="ha");
      expect(element.style.getPropertyValue("--sl-corner-radius")).toBe("16px");
    }
    element.config={view:"room",appearance:{theme_tokens:"ha",corner_radius:"theme"}};
    await element.updateComplete;
    expect(element.hasAttribute("ha-theme-tokens")).toBe(true);
    expect(element.style.getPropertyValue("--sl-corner-radius")).toBe("");
  });

  it("uses the configured image size for saved tiles and lets cards opt out of button motion",async()=>{
    const scene:CatalogScene={
      id:"ocean",name:{en:"Ocean",nl:"Oceaan"},category:"ocean",type:"palette",
      palette:["#0077cc","#33aaff"],brightness:70,moods:[],occasions:[],style:"",
      fanFavourite:false,roomFit:[],image:{query:"",files:{thumb:"ocean-thumb.webp",card:"ocean-card.webp"}},
    };
    const element=await room({view:"scenes"},snapshot,[scene]);
    const callWS=vi.mocked(element.hass!.callWS);
    callWS.mockResolvedValueOnce({url:"/signed/saved-thumb"}).mockResolvedValueOnce({url:"/signed/saved-card"});
    element.snapshot={...snapshot,catalogScenes:{ocean:{...scene,uploads:{thumb:"saved-thumb",card:"saved-card"}}},
      savedScenes:{saved:{id:"saved",scene:"ocean",target:target.target}}};
    const style=()=>element.shadowRoot!.querySelector('[data-scene-id="saved"] .scene-picture')?.getAttribute("style");
    await vi.waitFor(()=>expect(style()).toContain("/signed/saved-thumb"));
    expect(callWS).not.toHaveBeenCalledWith({type:"scene_library/upload/sign",image:"saved-card"});
    expect(element.hasAttribute("no-motion")).toBe(false);
    element.config={view:"scenes",appearance:{image_quality:"card",animate:false}};
    await vi.waitFor(()=>expect(style()).toContain("/signed/saved-card"));
    expect(element.hasAttribute("no-motion")).toBe(true);
    element.config={view:"scene",scene:"ocean",appearance:{image_quality:"card"}};
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector(".standalone-scene .scene-picture")?.getAttribute("style")).toContain("/signed/saved-card");
    expect(element.hasAttribute("no-motion")).toBe(false);
  });

  it("uses the chosen timer end colour without sending it for other actions or exposing a read-only picker",async()=>{
    const writeText=vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator",{clipboard:{writeText}});
    const config={view:"room",timer:{end_action:"colour",colour:"#123456",presets:[]}};
    const element=await room(config);
    const root=element.shadowRoot!;
    const picker=root.querySelector<HTMLInputElement>('.timer input[name="colour"]')!;
    expect(picker.value).toBe("#123456");
    picker.value="#abcdef";
    root.querySelector<HTMLInputElement>('.timer input[name="duration"]')!.value="0.01";
    root.querySelector<HTMLButtonElement>('.timer button[name="copy-custom"]')!.click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      'action: scene_library.light_timer\ntarget: {"area_id":"living"}\ndata:\n  "minutes": 0.01\n  "end_action": "colour"\n  "colour": "#abcdef"\n',
    );
    expect(element.hass!.callService).not.toHaveBeenCalled();
    root.querySelector<HTMLButtonElement>('.timer button[name="start-custom"]')!.click();
    expect(element.hass!.callService).toHaveBeenNthCalledWith(1,"scene_library","light_timer",{
      target:target.target,minutes:0.01,end_action:"colour",colour:"#abcdef",
    });
    element.config={...config,timer:{...config.timer,end_action:"off",presets:[5]}};
    await element.updateComplete;
    expect(root.querySelector('.timer input[name="colour"]')).toBeNull();
    root.querySelector<HTMLButtonElement>('.timer button[value="5"]:not([name])')!.click();
    expect(element.hass!.callService).toHaveBeenCalledTimes(1);
    root.querySelector<HTMLButtonElement>('.timer button[name="start-custom"]')!.click();
    expect(element.hass!.callService).toHaveBeenNthCalledWith(2,"scene_library","light_timer",{
      target:target.target,minutes:5,end_action:"off",
    });
    element.config={...config,access:{read_only:true}};
    await element.updateComplete;
    expect(root.querySelector(".timer")).toBeNull();
  });

  const historyCatalog:CatalogScene={
    id:"ocean",name:{en:"Ocean",nl:"Oceaan"},category:"ocean",type:"palette",
    palette:["#0077cc","#33aaff"],brightness:70,moods:[],occasions:[],style:"",
    fanFavourite:false,roomFit:[],image:{query:"",files:{thumb:"ocean.webp"}},
  };

  it("applies standalone tile styles and separates the optional play affordance from tile activation",async()=>{
    const writeText=vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator",{clipboard:{writeText}});
    const config={view:"scene",scene:"ocean",speed:4,brightness:60,brightness_mode:"only_on"};
    const element=await room({...config,tile_style:"picture"},snapshot,[historyCatalog]);
    const root=element.shadowRoot!;
    const tile=()=>root.querySelector<HTMLButtonElement>(".standalone-scene > .scene")!;
    const play=()=>root.querySelector<HTMLButtonElement>('.standalone-scene button[aria-label="Play Ocean"]');
    expect(root.querySelector(".standalone-scene.picture .scene-picture")?.getAttribute("style")).toContain("ocean.webp");
    expect(root.querySelector(".scenes")).toBeNull();
    tile().click();
    play()?.click();
    const data={scene:"ocean",target:target.target,speed:4,brightness:60,brightness_mode:"only_on"};
    expect(element.hass!.callService).toHaveBeenNthCalledWith(1,"scene_library","activate",{...data,dynamic:false});
    expect(element.hass!.callService).toHaveBeenNthCalledWith(2,"scene_library","play",data);
    const options=()=>root.querySelector<HTMLButtonElement>('[aria-label="Scene options: Ocean"]')!;
    options().click();
    const dialog=await vi.waitFor(()=>{
      const dialog=root.querySelector("scene-library-gallery")?.shadowRoot?.querySelector("dialog");
      expect(dialog?.open).toBe(true);
      return dialog!;
    });
    const copy=()=>dialog.querySelector<HTMLButtonElement>('.playback-form button[type="button"]');
    copy()!.click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      'action: scene_library.play\ntarget: {"area_id":"living"}\ndata:\n  "scene": "ocean"\n  "speed": 4\n  "brightness": 60\n  "brightness_mode": "only_on"\n',
    );
    expect(element.hass!.callService).toHaveBeenCalledTimes(2);
    dialog.querySelector<HTMLButtonElement>('[aria-label="Close"]')!.click();
    await vi.waitFor(()=>expect(root.querySelector("scene-library-gallery")).toBeNull());
    element.config={...config,tile_style:"mushroom",show_play:false,dynamic:true};
    await element.updateComplete;
    expect(root.querySelector(".standalone-scene.mushroom")).not.toBeNull();
    expect(play()).toBeNull();
    tile().click();
    expect(element.hass!.callService).toHaveBeenNthCalledWith(3,"scene_library","play",data);
    element.config={...config,access:{read_only:true}};
    await element.updateComplete;
    expect(root.querySelector(".standalone-scene.round")).not.toBeNull();
    expect(play()).toBeNull();
    expect(tile().disabled).toBe(true);
    expect(options()).not.toBeNull();
    tile().click();
    expect(element.hass!.callService).toHaveBeenCalledTimes(3);
  });

  it("features an existing room scene without duplicating its tile or dropping its settings",async()=>{
    const saved={id:"saved-ocean",scene:"ocean",target:target.target,name:"Soft waves",brightness:24};
    const element=await room({scene:"ocean"}, {...snapshot,savedScenes:{[saved.id]:saved}}, [historyCatalog]);
    const root=element.shadowRoot!;
    const tiles=[...root.querySelectorAll<HTMLButtonElement>(".scene")].filter(tile=>tile.textContent?.includes("Soft waves"));
    expect(tiles).toHaveLength(1);
    expect(tiles[0].closest(".standalone-scene")).not.toBeNull();
    tiles[0].click();
    expect(element.hass!.callService).toHaveBeenLastCalledWith("scene_library","activate",expect.objectContaining({
      scene:saved.id,target:target.target,brightness:24,
    }));
  });

  it("shows home-wide catalogue history and only saved scenes safe to use on the current target",async()=>{
    const bedroom={id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"},lights:[]};
    const local={id:"living-saved",scene:"local-custom",name:"My Living Scene",target:target.target,custom:{...historyCatalog,id:"local-custom"}};
    const remote={id:"bedroom-saved",scene:"remote-custom",name:"My Bedroom Scene",target:bedroom.target,custom:{...historyCatalog,id:"remote-custom"}};
    const ambiguous={...remote,id:"ambiguous",scene:"collision"};
    const state={...snapshot,targets:[target,bedroom],savedScenes:{local,remote,ambiguous,copy:{...ambiguous,id:"copy",target:target.target}},
      recentScenes:["ocean","remote-custom","local-custom","living-saved","collision","missing"]};
    const config={view:"room",lights:{tap_action:"light-sheet"}};
    const element=await room(config,state,[historyCatalog]);
    const root=element.shadowRoot!;
    const row=()=>root.querySelector<HTMLElement>('.room-section [aria-label="Recent scenes in this home"]')!;
    const names=()=>[...row().querySelectorAll("li")].map(item=>item.textContent?.trim());
    await vi.waitFor(()=>expect(names()).toEqual(["Ocean","My Living Scene"]));
    row().querySelectorAll("button")[1].click();
    expect(element.hass!.callService).toHaveBeenCalledExactlyOnceWith(
      "scene_library","activate",{scene:local.id,target:target.target},
    );
    root.querySelector<HTMLButtonElement>(".lights .light")!.click();
    await vi.waitFor(()=>{
      const sheet=root.querySelector("scene-library-light-sheet")!;
      expect(sheet.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="recent-scenes"]')!.assignedElements()[0].textContent).toContain("My Living Scene");
      expect(sheet.querySelector(".recent-scenes button")).toBeNull();
    });
    root.querySelector("scene-library-light-sheet")!.dispatchEvent(new Event("sheet-close"));
    element.config={...config,target:bedroom.target,access:{read_only:true}};
    await vi.waitFor(()=>expect(names()).toEqual(["Ocean","My Bedroom Scene"]));
    expect(row().querySelector("button")).toBeNull();
    expect(element.hass!.callService).toHaveBeenCalledTimes(1);
  });

  it("validates custom timer duration and scene for Start and Copy without blocking presets or read-only status",async()=>{
    const writeText=vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator",{clipboard:{writeText}});
    const saved={id:"saved",scene:"custom-1",name:"Evening",target:target.target};
    const state={...snapshot,savedScenes:{saved},timers:{living:{target:target.target,ends_at:"2026-12-18T18:00:00Z",end_action:"off"}}};
    const config={view:"room",chips:{items:["timer"]},timer:{presets:[2.5,2.5,0,1441,15],end_action:"scene"}};
    const element=await room(config,state);
    const root=element.shadowRoot!;
    const buttons=[...root.querySelectorAll<HTMLButtonElement>(".timer button:not([name])")];
    const input=root.querySelector<HTMLInputElement>('.timer input[name="duration"]')!;
    const startCustom=root.querySelector<HTMLButtonElement>('.timer button[name="start-custom"]')!;
    const copyCustom=root.querySelector<HTMLButtonElement>('.timer button[name="copy-custom"]')!;
    expect(buttons.map(button=>button.value)).toEqual(["2.5","15"]);
    expect(root.querySelector(".timer summary")?.textContent).toContain("Running");
    expect(root.querySelector(".timer time")?.getAttribute("datetime")).toBe(state.timers.living.ends_at);
    buttons[0].click();
    expect(input.value).toBe("2.5");
    copyCustom.click();
    input.value="7.125";
    startCustom.click();
    copyCustom.click();
    expect(element.hass!.callService).not.toHaveBeenCalled();
    expect(writeText).not.toHaveBeenCalled();
    root.querySelector<HTMLSelectElement>(".timer select")!.value="saved";
    for(const invalid of ["","0.009","1440.01"]) {
      input.value=invalid;
      startCustom.click();
      copyCustom.click();
    }
    expect(element.hass!.callService).not.toHaveBeenCalled();
    expect(writeText).not.toHaveBeenCalled();
    buttons[0].click();
    copyCustom.click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      'action: scene_library.light_timer\ntarget: {"area_id":"living"}\ndata:\n  "minutes": 2.5\n  "end_action": "scene"\n  "scene": "saved"\n',
    );
    expect(element.hass!.callService).not.toHaveBeenCalled();
    startCustom.click();
    await vi.waitFor(()=>expect(element.hass!.callService).toHaveBeenCalledExactlyOnceWith(
      "scene_library","light_timer",{target:target.target,minutes:2.5,end_action:"scene",scene:"saved"},
    ));
    input.value="7.125";
    copyCustom.click();
    expect(writeText).toHaveBeenLastCalledWith(
      'action: scene_library.light_timer\ntarget: {"area_id":"living"}\ndata:\n  "minutes": 7.125\n  "end_action": "scene"\n  "scene": "saved"\n',
    );
    startCustom.click();
    expect(element.hass!.callService).toHaveBeenLastCalledWith(
      "scene_library","light_timer",{target:target.target,minutes:7.125,end_action:"scene",scene:"saved"},
    );
    element.config={...config,timer:{...config.timer,show_button:false}};
    await element.updateComplete;
    expect(root.querySelector(".timer")).toBeNull();
    element.config={...config,access:{read_only:true}};
    await element.updateComplete;
    expect(root.querySelector(".timer")).toBeNull();
    expect(root.querySelector(".chips time")?.getAttribute("datetime")).toBe(state.timers.living.ends_at);
  });

  it("hides creation entry points and ignores a disabled create default",async()=>{
    const element=await room({view:"full",tabs:{default:"create"},create:{allow_custom:false,allow_photo:false}});
    await element.updateComplete;
    expect(element.tab).toBe("scenes");
    expect(element.shadowRoot!.querySelector('button[aria-label="Create"]')).toBeNull();
    expect(element.shadowRoot!.querySelector("scene-library-create-view")).toBeNull();
  });

  it("applies target switcher visibility and styles without changing fixed targets",async()=>{
    const bedroom={id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"},lights:[],icon:"mdi:bed"};
    const element=await room({view:"room",target_switcher_style:"dropdown"},{...snapshot,targets:[target,bedroom]});
    const root=element.shadowRoot!;
    const dropdown=root.querySelector<HTMLDetailsElement>(".target-dropdown")!;
    dropdown.open=true;
    const option=dropdown.querySelector<HTMLButtonElement>('button[title="Bedroom"]')!;
    expect(option.textContent?.trim()).toBe("Bedroom");
    expect(option.querySelector("ha-icon")?.getAttribute("icon")).toBe("mdi:bed");
    option.click();
    await element.updateComplete;
    expect(element.target?.id).toBe("bedroom");
    expect(dropdown.open).toBe(false);
    expect(dropdown.querySelector("summary ha-icon")?.getAttribute("icon")).toBe("mdi:bed");
    element.config={view:"room",target_switcher_style:"avatars"};
    await element.updateComplete;
    expect(root.querySelector(".target-avatars button.area-button[title='Bedroom']")?.textContent?.trim()).toBe("Bedroom");
    expect(root.querySelector(".header-shape ha-icon")?.getAttribute("icon")).toBe("mdi:bed");
    element.config={view:"room",show_target_switcher:"never"};
    await element.updateComplete;
    expect(root.querySelector(".target-switcher")).toBeNull();
    element.config={view:"room",target:target.target,show_target_switcher:"always"};
    await element.updateComplete;
    expect(root.querySelector(".target-switcher")).toBeNull();
    expect(element.target?.id).toBe("living");
    element.config={view:"room",show_target_switcher:"always"};
    element.snapshot={...snapshot,targets:[target]};
    await element.updateComplete;
    expect(root.querySelectorAll(".target-switcher button")).toHaveLength(1);
    element.config={view:"room",show_target_switcher:"auto"};
    await element.updateComplete;
    expect(root.querySelector(".target-switcher")).toBeNull();
  });

  it("can use a configured room as the dropdown default without changing other cards",async()=>{
    const office={...target,id:"office",name:"Study",target:{area_id:"office"}};
    const state={...snapshot,targets:[target,office]};
    const config={view:"room",target:office.target,allow_target_switching:true,target_switcher_style:"dropdown"};
    const element=await room(config,state);
    const sibling=await room({...config,allow_target_switching:false},state);
    const picker=element.shadowRoot!.querySelector(".target-dropdown")!;
    expect(picker.querySelector("summary")?.textContent?.trim()).toBe("Study");
    picker.querySelector<HTMLButtonElement>('button[title="Living"]')!.click();
    await element.updateComplete;
    expect(element.target?.id).toBe("living");
    expect(sibling.target?.id).toBe("office");
    expect(sibling.shadowRoot!.querySelector(".target-dropdown")).toBeNull();
    expect(element.config.target).toEqual(office.target);

    element.config={...config,show_target_switcher:"never"};
    await element.updateComplete;
    expect(element.target?.id).toBe("office");
    expect(element.shadowRoot!.querySelector(".target-dropdown")).toBeNull();

    element.snapshot={...state,targets:[target]};
    await element.updateComplete;
    expect(element.target).toBeUndefined();
  });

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

  it("supports icon and labeled tab styles",async()=>{
    const element=await room({view:"full",tabs:{items:["scenes","lights"],style:"icons_label_active"}});
    const root=element.shadowRoot!;
    let buttons=[...root.querySelectorAll("nav.tabs button")];
    expect(root.querySelector("nav.tabs")?.classList.contains("icons_label_active")).toBe(true);
    expect(buttons.map(button=>button.querySelector("span")?.textContent?.trim()))
      .toEqual(["Scenes","Lights","Settings"]);
    element.config={...element.config,tabs:{items:["scenes","lights"],style:"segmented"}};
    await element.updateComplete;
    buttons=[...root.querySelectorAll("nav.tabs button")];
    expect(root.querySelector("nav.tabs")?.classList.contains("segmented")).toBe(true);
    expect(buttons.map(button=>button.querySelector("span")?.textContent?.trim()))
      .toEqual(["Scenes","Lights","Settings"]);
  });

  it("localizes room header status in Dutch",async()=>{
    const element=await room({view:"room",header:{secondary_info:"scene_state"}});
    element.hass={...element.hass!,locale:{language:"nl"}};
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector(".header-secondary")?.textContent).toBe("3/3 lampen aan · Bezig");
    element.config={view:"room",header:{secondary_info:"lights_on"}};
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector(".header-secondary")?.textContent).toBe("3/3 lampen aan");
  });

  it("controls chip visibility and alignment",async()=>{
    const element=await room({view:"chips",chips:{alignment:"end"}});
    const root=element.shadowRoot!;
    expect(root.querySelector(".chips")?.classList.contains("end")).toBe(true);
    expect(root.querySelector(".chips")?.textContent).toContain("local");
    element.config={...element.config,chips:{show:false,alignment:"center"}};
    await element.updateComplete;
    expect(root.querySelector(".chips")).toBeNull();
    element.config={...element.config,chips:{items:["mode"]}};
    await element.updateComplete;
    expect(root.querySelector(".chips")?.textContent).toContain("Idle");
    element.config={...element.config,chips:{items:["now_playing"]}};
    await element.updateComplete;
    expect(root.querySelector(".chips")?.textContent).toContain("local");
  });

  it("renders configured state chips and keeps target actions scoped to the room",async()=>{
    const state:Snapshot={...snapshot,lightOwner:{"light.a":{kind:"manual",token:"x"}},
      daylightProfiles:{living:{target:target.target,enabled:true,sleep:false,lux_sensor:"sensor.lux"}},
      timers:{living:{target:target.target,ends_at:"2026-12-18T18:00:00Z",end_action:"off"}}};
    const element=await room({view:"chips",chips:{items:["target","manual","scene","daylight","sleep","timer","lux"]}},state);
    element.hass!.states["sensor.lux"]={state:"42",attributes:{unit_of_measurement:"lx"}};
    element.requestUpdate();
    await element.updateComplete;
    const root=element.shadowRoot!;
    expect(root.querySelector(".chips")?.textContent).toContain("Living");
    expect(root.querySelector(".chips")?.textContent).toContain("Manual 1");
    expect(root.querySelector(".chips")?.textContent).toContain("local");
    expect(root.querySelector(".chips")?.textContent).toContain("42 lx");
    expect(root.querySelector("time")?.getAttribute("datetime")).toBe("2026-12-18T18:00:00Z");
    const buttons=[...root.querySelectorAll<HTMLButtonElement>(".chips button")];
    expect(buttons.find(button=>button.textContent?.includes("Daylight"))?.getAttribute("aria-pressed")).toBe("true");
    buttons.find(button=>button.textContent?.includes("Manual"))!.click();
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({type:"scene_library/daylight/resume",target:target.target}));
    buttons.find(button=>button.textContent?.includes("Sleep"))!.click();
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({type:"scene_library/daylight/toggle",target:target.target,control:"sleep"}));
    element.config={view:"chips",access:{read_only:true},chips:{items:["manual","daylight","sleep"]}};
    await element.updateComplete;
    expect(root.querySelectorAll(".chips button")).toHaveLength(0);
  });

  it("loads target-specific recommended scenes and ignores stale responses",async()=>{
    const makeScene=(id:string):CatalogScene=>({id,name:{en:id,nl:id},category:"ocean",type:"palette",
      palette:["#ff0000"],brightness:100,moods:[],occasions:[],style:"vivid",fanFavourite:false,roomFit:[],image:{query:"",files:{}}});
    const bedroom={id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"},lights:[]};
    let finishLiving!:(scenes:CatalogScene[])=>void;
    const living=new Promise<CatalogScene[]>(resolve=>{finishLiving=resolve;});
    const recommend=vi.fn((id:string)=>id==="living"?living:Promise.resolve([makeScene("bed")]));
    const element=await room({view:"room",scenes:{source:"recommended",rows:0}}, {...snapshot,targets:[target,bedroom]},[],recommend);
    await vi.waitFor(()=>expect(recommend).toHaveBeenCalledWith("living"));
    element.selected="bedroom";
    await vi.waitFor(()=>expect(element.shadowRoot!.querySelector('.scene[aria-label="bed"]')).not.toBeNull());
    finishLiving([makeScene("stale")]);
    await Promise.resolve();
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('.scene[aria-label="stale"]')).toBeNull();
    expect(element.shadowRoot!.querySelector('.scene[aria-label="bed"]')).not.toBeNull();
    expect(element.shadowRoot!.querySelector('[aria-label="Photo"]')).toBeNull();
    element.shadowRoot!.querySelector<HTMLButtonElement>('.scene[aria-label="bed"]')!.click();
    await vi.waitFor(()=>expect(element.hass!.callService).toHaveBeenCalledWith(
      "scene_library","activate",{target:bedroom.target,scene:"bed",dynamic:false},
    ));
  });

  it("filters lights and effect controls",async()=>{
    const element=await room({view:"room",lights:{include:["light.a","light.b"],exclude:["light.b"]}});
    expect([...element.shadowRoot!.querySelectorAll(".light")].map(button=>button.textContent))
      .toEqual([expect.stringContaining("light.a")]);
    element.config={view:"effects",layout:"grid",effects:{items:["prism"],show_base_colour:false,show_speed:false,show_brightness:true},controls:{show:false}};
    await element.updateComplete;
    await element.updateComplete;
    const grid=element.shadowRoot!.querySelector(".effects-grid")!;
    expect(grid.textContent).toContain("Prism");
    expect(grid.textContent).not.toContain("Candle");
    expect(element.shadowRoot!.querySelector('input[type="color"]')).toBeNull();
    expect(element.shadowRoot!.querySelector('input[max="5"]')).toBeNull();
    expect(element.shadowRoot!.querySelector('input[max="100"]')).not.toBeNull();
    element.config={...element.config,layout:"strip"};
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector(".effects-strip")?.textContent).toContain("Prism");
  });

  it("applies light style and badge visibility and hides recent colours in the light sheet",async()=>{
    const state:Snapshot={...snapshot,lightOwner:{"light.a":{kind:"daylight",token:"one"}},recentColours:["#123456"]};
    const element=await room({view:"room",lights:{style:"avatars",show_recent_colours:false}},state);
    element.hass!.states["light.a"].attributes.supported_color_modes=["color_temp"];
    element.requestUpdate();
    await element.updateComplete;
    const root=element.shadowRoot!;
    expect(root.querySelector(".lights")?.classList.contains("avatars")).toBe(true);
    expect(root.querySelector(".light-badge.owner")?.getAttribute("aria-label")).toBe("Owner: Daylight");
    expect(root.querySelector(".light-badge.capability")?.getAttribute("aria-label")).toBe("Colour temperature");
    element.lightSheet="light.a";
    await element.updateComplete;
    expect((root.querySelector("scene-library-light-sheet") as HTMLElement & {recent:string[]}).recent).toEqual([]);
    element.config={view:"room",lights:{style:"avatars",show_owner_badge:false,show_capability_badge:false}};
    await element.updateComplete;
    expect(root.querySelector(".light-badge")).toBeNull();
    element.config={view:"room",lights:{style:"mushroom",show_owner_badge:true,show_capability_badge:true,show_recent_colours:true}};
    await element.updateComplete;
    expect(root.querySelector(".lights")?.classList.contains("mushroom")).toBe(true);
    expect(root.querySelector(".light-badge")).toBeNull();
    expect(root.querySelector(".light-control input[type=range]")).not.toBeNull();
    expect((root.querySelector("scene-library-light-sheet") as HTMLElement & {recent:string[]}).recent).toEqual(["#123456"]);
  });

  it("renders configured scene tile sizes",async()=>{
    const element=await room({view:"scenes",scenes:{tile_size:"small"}});
    const root=element.shadowRoot!;
    expect(root.querySelector(".scenes")?.getAttribute("style")).toContain("--scene-tile-size:40px");
    element.config={view:"scenes",scenes:{tile_size:"large"}};
    await element.updateComplete;
    expect(root.querySelector(".scenes")?.getAttribute("style")).toContain("--scene-tile-size:72px");
    element.config={view:"scenes",scenes:{tile_size:"medium"}};
    await element.updateComplete;
    expect(root.querySelector(".scenes")?.getAttribute("style")).toContain("--scene-tile-size:56px");
  });

  it("filters and orders saved room scenes by favourites or pinned ids",async()=>{
    const makeScene=(id:string):CatalogScene=>({
      id,name:{en:id,nl:id},category:"ocean",type:"palette",palette:["#ff0000"],
      brightness:100,moods:[],occasions:[],style:"vivid",fanFavourite:false,roomFit:[],image:{query:"",files:{}},
    });
    const state:Snapshot={...snapshot,favourites:["one"],savedScenes:{
      a:{id:"saved-one",scene:"one",target:target.target,order:1},
      b:{id:"saved-two",scene:"two",target:target.target,order:0},
      c:{id:"other",scene:"one",target:{area_id:"bedroom"}},
    }};
    const element=await room({view:"room",scenes:{source:"favourites"}},state,[makeScene("one"),makeScene("two")]);
    const names=()=>[...element.shadowRoot!.querySelectorAll(".scene-tile > .scene[data-scene-id]")].map(button=>button.getAttribute("aria-label"));
    await vi.waitFor(()=>expect(names()).toEqual(["one"]));
    element.config={view:"room",scenes:{source:"my_scenes"}};
    await element.updateComplete;
    expect(names()).toEqual(["two","one"]);
    element.config={view:"room",scenes:{source:"pinned",pinned:["two","one"]}};
    await element.updateComplete;
    expect(names()).toEqual(["two","one"]);
    element.config={view:"room",scenes:{source:"pinned",pinned:["saved-one"]}};
    await element.updateComplete;
    expect(names()).toEqual(["one"]);
    element.config={view:"room",scenes:{source:"pinned",pinned:[]}};
    await element.updateComplete;
    expect(names()).toEqual([]);
  });

  it("limits fixed scene grids and supports automatic columns and unlimited rows",async()=>{
    const scene:CatalogScene={id:"one",name:{en:"One",nl:"Een"},category:"ocean",type:"palette",
      palette:["#ff0000"],brightness:100,moods:[],occasions:[],style:"vivid",fanFavourite:false,roomFit:[],image:{query:"",files:{}}};
    const state:Snapshot={...snapshot,savedScenes:Object.fromEntries([1,2,3,4].map(number=>[String(number),
      {id:String(number),scene:"one",name:`Scene ${number}`,target:target.target}]))};
    const element=await room({view:"room",scenes:{columns:2,rows:1,show_add_tile:false}},state,[scene]);
    const root=element.shadowRoot!;
    await vi.waitFor(()=>expect(root.querySelectorAll(".scene-tile")).toHaveLength(2));
    expect(root.querySelector('.scenes button[aria-label="Add"]')).toBeNull();
    element.config={view:"room",scenes:{columns:2,rows:1}};
    await element.updateComplete;
    expect(root.querySelectorAll(".scene-tile")).toHaveLength(1);
    expect(root.querySelector('.scenes button[aria-label="Add"]')).not.toBeNull();
    element.config={view:"room",scenes:{columns:2,rows:0}};
    await element.updateComplete;
    expect(root.querySelectorAll(".scene-tile")).toHaveLength(5);
    expect(root.querySelector('.scenes button[aria-label="Add"]')).not.toBeNull();
    element.config={view:"room",scenes:{columns:0,rows:0}};
    await element.updateComplete;
    expect(root.querySelector<HTMLElement>(".scenes")?.style.getPropertyValue("--sl-scene-column")).toBe("0px");
  });

  it("shows all saved sidebar scenes, including ones past the first two rows",async()=>{
    const scene:CatalogScene={id:"one",name:{en:"One",nl:"Een"},category:"ocean",type:"palette",
      palette:["#ff0000","#445566"],brightness:100,moods:[],occasions:[],style:"vivid",fanFavourite:false,roomFit:[],image:{query:"",files:{}}};
    const state:Snapshot={...snapshot,savedScenes:Object.fromEntries(Array.from({length:9},(_,index)=>
      [String(index),{id:String(index),scene:"one",name:`Saved ${index}`,target:target.target}]))};
    const element=await room({},state,[scene]);
    const root=element.shadowRoot!;
    await vi.waitFor(()=>expect(root.querySelectorAll(".scene-tile")).toHaveLength(10));
    const tile=root.querySelector('[data-scene-id="8"]')!.closest(".scene-tile")!;
    expect(tile.querySelector(":scope > .play-overlay")).not.toBeNull();
    expect(tile.querySelector(".tile-playback")).not.toBeNull();
  });

  it("applies room header icon, colour, layout and scene tile styles",async()=>{
    const state:Snapshot={...snapshot,targets:[{...target,picture:"/local/living.jpg"}]};
    const element=await room({view:"room",layout:"vertical",fill_container:true,
      header:{icon_type:"photo",icon_color:"red"},scenes:{tile_style:"square"}},state);
    const root=element.shadowRoot!;
    expect(element.hasAttribute("fill-container")).toBe(true);
    expect(root.querySelector(".header-content")?.classList.contains("vertical")).toBe(true);
    expect(root.querySelector(".header-shape")?.getAttribute("style")).toContain("--rgb-red-color");
    expect(root.querySelector(".header-shape")?.getAttribute("style")).toContain('/local/living.jpg');
    expect(root.querySelector(".scenes")?.classList.contains("square")).toBe(true);
    element.config={view:"room",header:{icon_type:"icon",icon:"mdi:home"},scenes:{tile_style:"mushroom"}};
    await element.updateComplete;
    expect(element.hasAttribute("fill-container")).toBe(false);
    expect(root.querySelector(".header-shape ha-icon")?.getAttribute("icon")).toBe("mdi:home");
    expect(root.querySelector(".scenes")?.classList.contains("mushroom")).toBe(true);
    element.config={view:"room",header:{icon_type:"none"}};
    await element.updateComplete;
    expect(root.querySelector(".header-shape")).toBeNull();
  });

  it("distinguishes header tap, double tap and hold without triggering header controls",async()=>{
    const element=await room({view:"room",header:{
      tap_action:{action:"scene-library",sl_action:"play",scene:"tap"},
      hold_action:{action:"scene-library",sl_action:"play",scene:"hold"},
      double_tap_action:{action:"scene-library",sl_action:"play",scene:"double"},
    }});
    const identity=element.shadowRoot!.querySelector<HTMLElement>(".header-identity")!;
    vi.useFakeTimers();
    try {
      vi.mocked(element.hass!.callService).mockClear();
      identity.click();
      await vi.advanceTimersByTimeAsync(300);
      expect(element.hass!.callService).toHaveBeenCalledWith("scene_library","play",{target:target.target,scene:"tap"});
      vi.mocked(element.hass!.callService).mockClear();
      identity.dispatchEvent(new MouseEvent("click",{bubbles:true,detail:1}));
      identity.dispatchEvent(new MouseEvent("click",{bubbles:true,detail:2}));
      identity.dispatchEvent(new MouseEvent("dblclick",{bubbles:true,detail:2}));
      await vi.advanceTimersByTimeAsync(300);
      expect(element.hass!.callService).toHaveBeenCalledTimes(1);
      expect(element.hass!.callService).toHaveBeenCalledWith("scene_library","play",{target:target.target,scene:"double"});
      vi.mocked(element.hass!.callService).mockClear();
      identity.dispatchEvent(new MouseEvent("pointerdown",{button:0,bubbles:true}));
      await vi.advanceTimersByTimeAsync(600);
      identity.dispatchEvent(new MouseEvent("pointerup",{button:0,bubbles:true}));
      identity.click();
      await vi.advanceTimersByTimeAsync(300);
      expect(element.hass!.callService).toHaveBeenCalledTimes(1);
      expect(element.hass!.callService).toHaveBeenCalledWith("scene_library","play",{target:target.target,scene:"hold"});
      vi.mocked(element.hass!.callService).mockClear();
      element.shadowRoot!.querySelector<HTMLButtonElement>('header button[aria-label="Power"]')!.click();
      await vi.advanceTimersByTimeAsync(300);
      expect(element.hass!.callService).not.toHaveBeenCalled();
    } finally { vi.useRealTimers(); }
  });

  it("honours scene hold and suppresses tap after a hold or double tap",async()=>{
    const scene:CatalogScene={id:"one",name:{en:"One",nl:"Een"},category:"ocean",type:"palette",
      palette:["#ff0000"],brightness:100,moods:[],occasions:[],style:"vivid",fanFavourite:false,roomFit:[],image:{query:"",files:{}}};
    const state:Snapshot={...snapshot,savedScenes:{one:{id:"saved",scene:"one",target:target.target}}};
    const element=await room({view:"room",scenes:{hold_action:"edit"}},state,[scene]);
    await import("./create-view");
    await vi.waitFor(()=>expect(element.shadowRoot!.querySelector('.scene[aria-label="One"]')).not.toBeNull());
    const tile=element.shadowRoot!.querySelector<HTMLButtonElement>('.scene[aria-label="One"]')!;
    const sheet=vi.fn();
    element.addEventListener("scene-library-sheet",sheet);
    vi.useFakeTimers();
    try {
      vi.mocked(element.hass!.callService).mockClear();
      tile.dispatchEvent(new MouseEvent("pointerdown",{button:0,bubbles:true}));
      await vi.advanceTimersByTimeAsync(600);
      tile.dispatchEvent(new MouseEvent("pointerup",{button:0,bubbles:true}));
      tile.click();
      await vi.advanceTimersByTimeAsync(300);
      expect(sheet).toHaveBeenCalledTimes(1);
      expect((sheet.mock.calls[0][0] as CustomEvent).detail).toMatchObject({sheet:"scene",scene:"saved"});
      expect(element.hass!.callService).not.toHaveBeenCalled();
      tile.dispatchEvent(new MouseEvent("click",{bubbles:true,detail:1}));
      tile.dispatchEvent(new MouseEvent("click",{bubbles:true,detail:2}));
      tile.dispatchEvent(new MouseEvent("dblclick",{bubbles:true,detail:2}));
      await vi.advanceTimersByTimeAsync(300);
      expect(element.hass!.callService).toHaveBeenCalledTimes(1);
      expect(element.hass!.callService).toHaveBeenCalledWith("scene_library","play",{target:target.target,scene:"saved"});
    } finally { vi.useRealTimers(); }
  });

  it("applies a still look on tap even if the saved scene has dynamic enabled",async()=>{
    const scene:CatalogScene={id:"one",name:{en:"One",nl:"Een"},category:"ocean",type:"palette",
      palette:["#ff0000"],brightness:100,moods:[],occasions:[],style:"vivid",fanFavourite:false,roomFit:[],image:{query:"",files:{}}};
    const state:Snapshot={...snapshot,savedScenes:{one:{id:"saved",scene:"one",target:target.target,dynamic:true}}};
    const element=await room({view:"room",scenes:{double_tap_action:"none"}},state,[scene]);
    await vi.waitFor(()=>expect(element.shadowRoot!.querySelector('.scene[aria-label="One"]')).not.toBeNull());
    element.shadowRoot!.querySelector<HTMLButtonElement>('.scene[aria-label="One"]')!.click();
    await vi.waitFor(()=>expect(element.hass!.callService).toHaveBeenCalledWith(
      "scene_library","activate",{target:target.target,scene:"saved",dynamic:false},
    ));
  });

  it("keeps a built-in scene's icon and permits editing its name but not its photo",async()=>{
    const scene:CatalogScene={id:"daylight-natural-light",name:{en:"Natural Light",nl:"Natuurlijk licht"},
      category:"daylight",type:"daylight",brightness:100,moods:[],occasions:[],style:"natural",
      fanFavourite:false,roomFit:[],image:{query:"",files:{thumb:"natural.webp"}}};
    const state:Snapshot={...snapshot,savedScenes:{saved:{id:"saved",scene:scene.id,target:target.target,
      uploads:{thumb:"old-picture",card:"old-card"}}}};
    const element=await room({view:"room"},state,[scene]);
    const root=element.shadowRoot!;
    await vi.waitFor(()=>expect(root.querySelector('[data-scene-id="saved"] .scene-artwork-icon')
      ?.getAttribute("icon")).toBe("mdi:white-balance-sunny"));
    expect(root.querySelector('[data-scene-id="saved"]')?.closest(".scene-tile")
      ?.querySelector('ha-icon[icon="mdi:image-edit-outline"]')).toBeNull();
    element.dispatchEvent(new CustomEvent("scene-library-sheet",{
      detail:{sheet:"scene",scene:"saved"},bubbles:true,composed:true,
    }));
    const gallery=await vi.waitFor(()=> {
      const found=root.querySelector("scene-library-gallery");
      expect(found?.shadowRoot?.querySelector('button[aria-label="Edit scene"]')).toBeTruthy();
      return found!;
    });
    gallery.shadowRoot!.querySelector<HTMLButtonElement>('button[aria-label="Edit scene"]')!.click();
    await vi.waitFor(()=>expect(gallery.shadowRoot!.querySelector("scene-library-create-view")?.shadowRoot
      ?.querySelector('[name="scene-name"]')).toBeTruthy());
    expect(gallery.shadowRoot!.querySelector("scene-library-create-view")!.shadowRoot!.querySelector('input[type="file"]')).toBeNull();
  });

  it("opens the shared gallery definition from a room link and keeps editing when rooms change",async()=>{
    const scene:CatalogScene={id:"one",name:{en:"One",nl:"Een"},category:"ocean",type:"palette",
      palette:["#ff0000"],spread:{mode:"height"},brightness:100,moods:[],occasions:[],style:"vivid",fanFavourite:false,roomFit:[],image:{query:"",files:{}}};
    const bedroom={id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"},lights:[]};
    const state:Snapshot={...snapshot,targets:[target,bedroom],savedScenes:{one:{id:"saved",scene:"one",target:target.target}}};
    const element=await room({view:"room"},state,[scene]);
    await vi.waitFor(()=>expect(element.shadowRoot!.querySelector('.scene[aria-label="One"]')).not.toBeNull());
    const open=()=>element.dispatchEvent(new CustomEvent("scene-library-sheet",{
      detail:{sheet:"scene",scene:"saved"},bubbles:true,composed:true,
    }));
    open();
    const gallery=await vi.waitFor(()=>{
      const found=element.shadowRoot!.querySelector("scene-library-gallery");
      expect(found?.shadowRoot?.querySelector('button[aria-label="Edit scene"]')).toBeTruthy();
      return found!;
    });
    gallery.shadowRoot!.querySelector<HTMLButtonElement>('button[aria-label="Edit scene"]')!.click();
    const editor=await vi.waitFor(()=>{
      const found=gallery.shadowRoot!.querySelector("scene-library-create-view");
      expect(found?.shadowRoot?.querySelector('input[type="file"]')).toBeTruthy();
      return found!;
    });
    expect(editor.shadowRoot?.querySelector('input[type="file"]')).not.toBeNull();
    element.selected="bedroom";
    element.snapshot={...state,savedScenes:{}};
    await element.updateComplete;
    expect(gallery.shadowRoot!.querySelector("scene-library-create-view")).toBe(editor);
  });

  it("refuses to edit an unsaved or different-room scene",async()=>{
    const state:Snapshot={...snapshot,savedScenes:{other:{id:"other",scene:"one",target:{area_id:"bedroom"}}}};
    const element=await room({view:"room"},state);
    element.dispatchEvent(new CustomEvent("scene-library-sheet",{detail:{sheet:"scene",scene:"other"}}));
    await vi.waitFor(()=>expect(element.shadowRoot!.querySelector(".error")?.textContent)
      .toContain("not saved in the selected room"));
    expect(element.shadowRoot!.querySelector("scene-library-create-view")).toBeNull();
  });

  it("keeps taps on different scenes independent and cancels holds on scroll",async()=>{
    const scene:CatalogScene={id:"one",name:{en:"One",nl:"Een"},category:"ocean",type:"palette",
      palette:["#ff0000"],brightness:100,moods:[],occasions:[],style:"vivid",fanFavourite:false,roomFit:[],image:{query:"",files:{}}};
    const state:Snapshot={...snapshot,savedScenes:{
      one:{id:"a",scene:"one",name:"A",target:target.target},
      two:{id:"b",scene:"one",name:"B",target:target.target},
    }};
    const element=await room({view:"room"},state,[scene]);
    await vi.waitFor(()=>expect(element.shadowRoot!.querySelector('.scene[aria-label="A"]')).not.toBeNull());
    const a=element.shadowRoot!.querySelector<HTMLButtonElement>('.scene[aria-label="A"]')!;
    const b=element.shadowRoot!.querySelector<HTMLButtonElement>('.scene[aria-label="B"]')!;
    const sheet=vi.fn();element.addEventListener("scene-library-sheet",sheet);
    vi.useFakeTimers();
    try {
      vi.mocked(element.hass!.callService).mockClear();
      a.click(); b.click();
      await vi.advanceTimersByTimeAsync(300);
      expect(element.hass!.callService).toHaveBeenCalledTimes(2);
      expect(element.hass!.callService).toHaveBeenCalledWith("scene_library","activate",{target:target.target,scene:"a",dynamic:false});
      expect(element.hass!.callService).toHaveBeenCalledWith("scene_library","activate",{target:target.target,scene:"b",dynamic:false});
      a.dispatchEvent(new MouseEvent("pointerdown",{button:0,clientX:0,clientY:0,bubbles:true}));
      a.dispatchEvent(new MouseEvent("pointermove",{clientX:30,clientY:0,bubbles:true}));
      await vi.advanceTimersByTimeAsync(600);
      expect(sheet).not.toHaveBeenCalled();
    } finally { vi.useRealTimers(); }
  });

  it("renders configured room header information, backgrounds, and play action",async()=>{
    const state:Snapshot={
      ...snapshot,
      targets:[{...target,picture:"/local/living.jpg"}],
      lightOwner:{
        "light.a":{kind:"daylight",token:"one"},
        "light.b":{kind:"manual",token:"two"},
      },
    };
    const element=await room({view:"room",header:{
      primary_info:"scene",secondary_info:"scene_state",background:"gradient",show_play:true,
    }},state,[{id:"local",name:{en:"local",nl:"local"},category:"ocean",type:"palette",
      palette:["#ff0000","#445566"],brightness:100,moods:[],occasions:[],style:"vivid",fanFavourite:false,roomFit:[],image:{query:"",files:{}}}]);
    const root=element.shadowRoot!;
    expect(root.querySelector("header h2")?.textContent).toBe("local");
    expect(root.querySelector(".header-secondary")?.textContent).toBe("3/3 lights on · Playing");
    const play=root.querySelector<HTMLButtonElement>('header button[aria-label="Play local"]')!;
    expect(play).not.toBeNull();
    play.click();
    await vi.waitFor(()=>expect(element.hass!.callService).toHaveBeenCalledWith(
      "scene_library","play",{target:target.target,scene:"local"},
    ));

    element.config={view:"room",header:{
      primary_info:"none",secondary_info:"owner",background:"photo",show_play:true,
    }};
    await element.updateComplete;
    expect(root.querySelector("header h2")).toBeNull();
    expect(root.querySelector(".header-secondary")?.textContent).toBe("daylight, manual");
    expect(root.querySelector("header")?.getAttribute("style")).toContain('url("/local/living.jpg")');
    expect(root.querySelector('header button[aria-label="Play local"]')).not.toBeNull();

    element.config={view:"room",header:{
      primary_info:"name",secondary_info:"brightness",background:"tint",show_play:false,
    }};
    element.hass!.states["light.a"].attributes.brightness=128;
    element.hass!.states["light.b"].attributes.brightness=128;
    await element.updateComplete;
    expect(root.querySelector("header h2")?.textContent).toBe("Living");
    expect(root.querySelector(".header-secondary")?.textContent).toBe("50%");
    expect(root.querySelector("header")?.getAttribute("style")).toContain("linear-gradient");
    expect(root.querySelector('header button[aria-label="Play local"]')).toBeNull();

    element.config={view:"room",header:{primary_info:"name",secondary_info:"kelvin",background:"gradient"}};
    element.hass!.states["light.a"].attributes.color_temp_kelvin=3000;
    element.hass!.states["light.b"].attributes.color_temp_kelvin=4000;
    await element.updateComplete;
    expect(root.querySelector(".header-secondary")?.textContent).toBe("3500 K");
    expect(root.querySelector<HTMLElement>("header")?.style.background).toBe("");
    expect(root.querySelector<HTMLElement>("header")?.style.getPropertyValue("--sl-brightness-paint")).toContain("linear-gradient");
    expect(root.querySelector(".header-brightness")).not.toBeNull();

    element.config={view:"room",header:{primary_info:"name",secondary_info:"lights_on"}};
    await element.updateComplete;
    expect(root.querySelector(".header-secondary")?.textContent).toBe("3/3 lights on");

    element.config={view:"room",access:{read_only:true},header:{
      primary_info:"none",secondary_info:"none",background:"none",show_play:true,
    }};
    await element.updateComplete;
    expect(root.querySelector("header")?.getAttribute("style")).toContain("background:none");
    expect(root.querySelector('header button[aria-label="Play local"]')).toBeNull();
  });

  it("shows scene tile names by default and hides them without losing accessible labels",async()=>{
    const scene:CatalogScene={
      id:"colourful",name:{en:"Colourful",nl:"Kleurrijk"},category:"ocean",type:"palette",
      palette:["#ff0000"],brightness:100,moods:[],occasions:[],style:"vivid",
      fanFavourite:false,roomFit:[],image:{query:"",files:{}},
    };
    const state:Snapshot={...snapshot,savedScenes:{saved:{id:"saved",scene:"colourful",name:"My scene",target:target.target}}};
    const element=await room({view:"scenes"},state,[scene]);
    const root=element.shadowRoot!;
    await vi.waitFor(()=>expect(root.querySelector('.scenes [aria-label="My scene"]')).not.toBeNull());
    const tiles=()=>["Daylight","My scene","Add"].map(name=>root.querySelector<HTMLButtonElement>(`.scenes button[aria-label="${name}"]`)!);
    const names=()=>tiles().map(button=>button.querySelector(":scope > span:not(.scene-picture)")?.textContent??"");
    expect(names()).toEqual(["Daylight","My scene","Add"]);

    element.config={view:"scenes",scenes:{show_names:false}};
    await element.updateComplete;
    expect(names()).toEqual(["","",""]);
    expect(tiles()[0].querySelector(".daylight-auto-badge")?.textContent).toBe("24h auto");
    expect(tiles().every(Boolean)).toBe(true);

    element.config={view:"scenes",scenes:{show_names:true}};
    await element.updateComplete;
    expect(names()).toEqual(["Daylight","My scene","Add"]);
  });

  it("independently controls the daylight and add tiles and retains their actions",async()=>{
    const element=await room({view:"scenes"});
    const root=element.shadowRoot!;
    const tile=(name:string)=>root.querySelector<HTMLButtonElement>(`.scenes button[aria-label="${name}"]`);
    expect(tile("Daylight")).not.toBeNull();
    expect(tile("Add")).not.toBeNull();
    tile("Daylight")!.click();
    await vi.waitFor(()=>expect(element.hass!.callService).toHaveBeenCalledWith(
      "scene_library","activate",{target:target.target,scene:"daylight-follow"},
    ));

    element.config={view:"scenes",scenes:{show_daylight_tile:false}};
    await element.updateComplete;
    expect(tile("Daylight")).toBeNull();
    expect(tile("Add")).not.toBeNull();
    element.config={view:"scenes",scenes:{show_add_tile:false}};
    await element.updateComplete;
    expect(tile("Daylight")).not.toBeNull();
    expect(tile("Add")).toBeNull();
    element.config={view:"scenes",scenes:{show_add_tile:true,show_daylight_tile:true}};
    await element.updateComplete;
    tile("Add")!.click();
    await vi.waitFor(()=>expect(element.tab).toBe("gallery"));

    element.config={view:"scenes",access:{read_only:true}};
    await element.updateComplete;
    await element.updateComplete;
    expect(tile("Daylight")).toBeNull();
    expect(tile("Add")).toBeNull();
  });

  it("deduplicates a saved Daylight scene and glows only for the room's Daylight owner",async()=>{
    const scene:CatalogScene={id:"daylight-follow",name:{en:"Daylight",nl:"Daglicht"},category:"daylight",
      type:"daylight",brightness:100,moods:[],occasions:[],style:"white",fanFavourite:false,
      roomFit:[],image:{query:"",files:{}}};
    const state:Snapshot={...snapshot,savedScenes:{saved:{id:"saved",scene:scene.id,target:target.target}},
      daylightProfiles:{profile:{target:target.target,enabled:true}},daylightTokens:{profile:"ours"},
      lightOwner:{"light.a":{kind:"daylight",token:"other"}}};
    const element=await room({view:"scenes"},state,[scene]);
    const root=element.shadowRoot!;
    expect(root.querySelectorAll('.scenes button[aria-label="Daylight"]')).toHaveLength(1);
    expect(root.querySelector(".daylight-artwork")?.hasAttribute("data-active")).toBe(false);
    expect(root.querySelector(".daylight-artwork .daylight-auto-badge")?.textContent).toBe("24h auto");
    element.snapshot={...state,lightOwner:{"light.a":{kind:"daylight",token:"ours"}}};
    await element.updateComplete;
    expect(root.querySelector(".daylight-artwork")?.hasAttribute("data-active")).toBe(true);

    root.querySelector<HTMLButtonElement>('[aria-label="Scene options: Daylight"]')!.click();
    const dialog=await vi.waitFor(()=>{
      const dialog=root.querySelector("scene-library-gallery")?.shadowRoot?.querySelector("dialog");
      expect(dialog?.open).toBe(true);
      return dialog!;
    });
    expect(dialog.querySelector(".playback-form")).toBeNull();
    const stop=await vi.waitFor(()=>{
      const stop=dialog.querySelector("scene-library-daylight-view")?.shadowRoot
        ?.querySelector<HTMLButtonElement>('[aria-label="Stop Daylight"]');
      expect(stop?.disabled).toBe(false);
      return stop!;
    });
    stop.click();
    expect(element.hass!.callWS).toHaveBeenCalledWith(
      {type:"scene_library/daylight/toggle",target:target.target,control:"enabled",value:false});
  });

  it("honours scene play-overlay and favourite-badge options",async()=>{
    const paletteScene:CatalogScene={
      id:"colourful",name:{en:"Colourful",nl:"Kleurrijk"},category:"ocean",type:"palette",
      palette:["#ff0000","#0000ff"],brightness:100,moods:[],occasions:[],style:"vivid",
      fanFavourite:false,roomFit:[],image:{query:"",files:{}},
    };
    const whiteScene:CatalogScene={...paletteScene,id:"white",name:{en:"White",nl:"Wit"},type:"white",palette:undefined};
    const state:Snapshot={...snapshot,favourites:["colourful"],savedScenes:{
      saved:{id:"saved",scene:"colourful",target:target.target,speed:4,brightness:75,brightness_mode:"only_on"},
      white:{id:"white-saved",scene:"white",target:target.target},
    }};
    const element=await room({view:"scenes"},state,[paletteScene,whiteScene]);
    await vi.waitFor(()=>expect(element.shadowRoot!.querySelector(".play-overlay")).not.toBeNull());
    const root=element.shadowRoot!;
    expect(root.querySelector(".favourite-badge")).not.toBeNull();
    expect(root.querySelector(".scene-tile:has(.scene[aria-label='White']) .favourite-badge")).toBeNull();
    expect(root.querySelectorAll(".play-overlay")).toHaveLength(1);
    root.querySelector<HTMLButtonElement>(".play-overlay")!.click();
    await vi.waitFor(()=>expect(element.hass!.callService).toHaveBeenCalledWith(
      "scene_library","play",{target:target.target,scene:"saved"},
    ));
    expect(root.querySelectorAll(".tile-playback")).toHaveLength(3);
    root.querySelector<HTMLButtonElement>('[aria-label="Scene options: Colourful"]')!.click();
    const dialog=await vi.waitFor(()=>{
      const dialog=root.querySelector("scene-library-gallery")?.shadowRoot?.querySelector("dialog");
      expect(dialog?.open).toBe(true);
      return dialog!;
    });
    const speed=dialog.querySelector<HTMLInputElement>('[name="speed"]')!;
    const brightness=dialog.querySelector<HTMLInputElement>('[name="brightness"]')!;
    expect([speed.value,brightness.value]).toEqual(["4","75"]);
    speed.value="2";brightness.value="0";
    dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    expect(element.hass!.callService).toHaveBeenLastCalledWith(
      "scene_library","play",{target:target.target,scene:"saved",speed:2,brightness:0,brightness_mode:"only_on"},
    );

    element.config={view:"scenes",scenes:{show_play_overlay:false,show_favourite_badge:false}};
    await element.updateComplete;
    expect(root.querySelector(".play-overlay")).toBeNull();
    expect(root.querySelector('[aria-label="Scene options: White"]')).not.toBeNull();
    expect(root.querySelector(".favourite-badge")).toBeNull();
  });

  it("uses the configured light tap action",async()=>{
    const element=await room({view:"room",lights:{tap_action:"toggle"}});
    const button=element.shadowRoot!.querySelector<HTMLButtonElement>(".light")!;
    button.click();
    await Promise.resolve();
    expect(element.hass!.callWS).toHaveBeenCalledWith({
      type:"scene_library/light/control",target:{entity_id:["light.a"]},action:"toggle",
    });
    vi.mocked(element.hass!.callWS).mockClear();
    element.config={view:"room",lights:{tap_action:"none"}};
    await element.updateComplete;
    element.shadowRoot!.querySelector<HTMLButtonElement>(".light")!.click();
    await Promise.resolve();
    expect(element.hass!.callWS).not.toHaveBeenCalled();
    element.config={view:"room",lights:{tap_action:"light-sheet"}};
    await element.updateComplete;
    element.shadowRoot!.querySelector<HTMLButtonElement>(".light")!.click();
    await vi.waitFor(()=>expect(element.lightSheet).toBe("light.a"));
  });

  it("offers localized effect variants and sends their stable identifiers",async()=>{
    const writeText=vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator",{clipboard:{writeText}});
    const element=await room({view:"effects",effects:{show_variants:true}});
    element.hass!.locale.language="nl";
    element.effects=[{id:"candle",name:{en:"Candle",nl:"Kaars"},variants:["classic","rose"]}];
    await element.updateComplete;
    const root=element.shadowRoot!;
    expect(root.querySelector(".effects-strip details > summary")?.textContent).toBe("Varianten");
    const variant=[...root.querySelectorAll<HTMLButtonElement>("details button")].find(button=>button.textContent==="Klassiek");
    expect(variant).toBeDefined();
    variant!.click();
    await Promise.resolve();
    expect(element.hass!.callService).toHaveBeenCalledWith("scene_library","effect",
      expect.objectContaining({effect:"candle",variant:"classic",target:target.target}));
    element.baseColour="#123456";
    element.speed=4;
    element.brightness=65;
    await element.updateComplete;
    root.querySelector<HTMLButtonElement>('[aria-label="Effectactie kopiëren: Kaars - Klassiek"]')!.click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      'action: scene_library.effect\ntarget: {"area_id":"living"}\ndata:\n  "effect": "candle"\n  "variant": "classic"\n  "base_colour": "#123456"\n  "speed": 4\n  "brightness": 65\n',
    );
    expect(element.hass!.callService).toHaveBeenCalledTimes(1);
    element.config={view:"effects",effects:{show_variants:false},controls:{show:false}};
    await element.updateComplete;
    expect(root.querySelector(".effects-strip details")).toBeNull();
    element.config={view:"effects",access:{read_only:true}};
    await element.updateComplete;
    expect(root.querySelector('[aria-label^="Effectactie kopiëren"]')).toBeNull();
  });

  it("copies a light-sheet effect for the individual light, not the room",async()=>{
    const writeText=vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator",{clipboard:{writeText}});
    const element=await room({view:"room",lights:{tap_action:"light-sheet"}});
    element.shadowRoot!.querySelector<HTMLButtonElement>(".light")!.click();
    const {LightSheet}=await import("./light-sheet");
    const getSheet=()=>element.shadowRoot!.querySelector<InstanceType<typeof LightSheet>>("scene-library-light-sheet");
    await vi.waitFor(()=>expect(getSheet()).not.toBeNull());
    const sheet=getSheet()!;
    sheet.effects=[{id:"candle",name:{en:"Candle",nl:"Kaars"},variants:["classic"]}];
    sheet.showEffects=true;
    await sheet.updateComplete;
    sheet.shadowRoot!.querySelector<HTMLButtonElement>('[aria-label^="Copy effect action"]')!.click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      'action: scene_library.effect\ntarget: {"entity_id":["light.a"]}\ndata:\n  "effect": "candle"\n  "variant": "classic"\n',
    );
    expect(element.hass!.callService).not.toHaveBeenCalled();
  });

  it("runs the hold action without also running the tap action",async()=>{
    const element=await room({view:"room",lights:{tap_action:"none",hold_action:"toggle"}});
    const button=element.shadowRoot!.querySelector<HTMLButtonElement>(".light")!;
    vi.mocked(element.hass!.callWS).mockClear();
    vi.useFakeTimers();
    try {
      button.dispatchEvent(new MouseEvent("pointerdown",{button:0,bubbles:true}));
      await vi.advanceTimersByTimeAsync(600);
      button.dispatchEvent(new MouseEvent("pointerup",{button:0,bubbles:true}));
      button.click();
      expect(element.hass!.callWS).toHaveBeenCalledTimes(1);
      expect(element.hass!.callWS).toHaveBeenCalledWith({
        type:"scene_library/light/control",target:{entity_id:["light.a"]},action:"toggle",
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it("cancels the hold when the pointer moves to scroll",async()=>{
    const element=await room({view:"room",lights:{tap_action:"none",hold_action:"toggle"}});
    const button=element.shadowRoot!.querySelector<HTMLButtonElement>(".light")!;
    vi.mocked(element.hass!.callWS).mockClear();
    vi.useFakeTimers();
    try {
      button.dispatchEvent(new MouseEvent("pointerdown",{button:0,clientX:0,clientY:0,bubbles:true}));
      button.dispatchEvent(new MouseEvent("pointermove",{clientX:20,clientY:0,bubbles:true}));
      await vi.advanceTimersByTimeAsync(600);
      expect(element.hass!.callWS).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders and controls only the configured room control items",async()=>{
    const element=await room({view:"room",controls:{
      show:true,
      collapsible_controls:false,
      items:["brightness","color_temp","color"],
      slider_style:"hue",
    }});
    const root=element.shadowRoot!;
    expect(root.querySelector("details.collapsible-controls")).toBeNull();
    expect(root.querySelector("section.controls-hue")).not.toBeNull();
    expect(root.querySelectorAll(".controls input")).toHaveLength(3);
    expect(root.querySelector('input[aria-label="Brightness"]')).not.toBeNull();
    expect(root.querySelector('input[aria-label="Colour"]')).not.toBeNull();
    expect(root.querySelector('input.control-kelvin')).not.toBeNull();

    const brightness=root.querySelector<HTMLInputElement>('input[aria-label="Brightness"]')!;
    brightness.value="45";
    brightness.dispatchEvent(new Event("change",{bubbles:true}));
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({
      type:"scene_library/light/control",target:target.target,brightness:45,
    }));

    vi.mocked(element.hass!.callWS).mockClear();
    const colour=root.querySelector<HTMLInputElement>('input[aria-label="Colour"]')!;
    colour.value="#abcdef";
    colour.dispatchEvent(new Event("change",{bubbles:true}));
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({
      type:"scene_library/light/control",target:target.target,colour:"#abcdef",
    }));
  });

  it("supports collapsed controls and the configured speed control",async()=>{
    const element=await room({view:"room",controls:{
      show:true,
      collapsible_controls:true,
      items:["speed"],
      slider_style:"mushroom",
    }});
    const root=element.shadowRoot!;
    expect(root.querySelector("details.collapsible-controls")).not.toBeNull();
    expect(root.querySelector("section.controls-mushroom")).not.toBeNull();
    expect(root.querySelectorAll(".controls input")).toHaveLength(1);
    const speed=root.querySelector<HTMLInputElement>('input[aria-label="Speed"], .controls input[max="5"]')!;
    speed.value="5";
    speed.dispatchEvent(new Event("change",{bubbles:true}));
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({
      type:"scene_library/runner/speed",target:target.target,speed:5,
    }));
    expect(element.hass!.callService).not.toHaveBeenCalledWith(
      "number","set_value",expect.anything(),
    );

    element.config={view:"room",controls:{show:false}};
    await element.updateComplete;
    expect(root.querySelector(".controls")).toBeNull();
  });
});
