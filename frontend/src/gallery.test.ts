// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {Gallery} from "./gallery";
import type {CatalogScene} from "./catalog-types";
import type {Hass} from "./types";

const target={id:"living",name:"Living",target:{area_id:"living"},lights:[],icon:"mdi:sofa"};
const scene:CatalogScene={
  id:"example",name:{en:"Example",nl:"Voorbeeld"},category:"everyday",type:"white",
  brightness:80,moods:[],occasions:[],style:"white",fanFavourite:false,roomFit:[],
  image:{query:"",files:{}},
};

class TestResizeObserver implements ResizeObserver {
  static instances:TestResizeObserver[]=[];
  observed:Element[]=[];
  disconnected=false;
  constructor(_callback:ResizeObserverCallback){TestResizeObserver.instances.push(this);}
  observe(target:Element){this.observed.push(target);}
  unobserve(_target:Element){}
  disconnect(){this.disconnected=true;}
}

async function gallery(config:Record<string,unknown>) {
  const element=new Gallery();
  element.config=config;
  element.target=target;
  element.targets=[target,{id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"},lights:[]}];
  element.hass={
    locale:{language:"nl"},themes:{darkMode:false},connection:{},
    callWS:vi.fn().mockImplementation(({type}:{type:string})=>Promise.resolve(
      type==="scene_library/catalog/search"?[scene]:[],
    )),
  } as unknown as Hass;
  document.body.append(element);
  await vi.waitFor(()=>expect(element.scenes).toHaveLength(1));
  element.detail=scene;
  await element.updateComplete;
  return element;
}

beforeEach(()=>{
  // jsdom does not implement the modal top layer.
  Object.defineProperty(HTMLDialogElement.prototype,"showModal",{
    configurable:true,writable:true,value(this:HTMLDialogElement){this.open=true;},
  });
});

afterEach(()=>{
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe("gallery card options",()=>{
  it("offers Play for Cosmos and keeps ordinary tile activation static",async()=>{
    const element=await gallery({});
    const cosmos:CatalogScene={...scene,id:"effects-cosmos",name:{en:"Cosmos",nl:"Kosmos"},type:"effect",effect:"cosmos"};
    element.scenes=[cosmos];
    element.detail=undefined;
    const callService=vi.fn();
    element.hass={...element.hass!,callService};
    await element.updateComplete;
    const root=element.shadowRoot!;
    root.querySelector<HTMLButtonElement>('.tile[aria-label="Kosmos"]')!.click();
    root.querySelector<HTMLButtonElement>(".tile-shell button.play")!.click();
    expect(callService).toHaveBeenNthCalledWith(1,"scene_library","activate",{target:target.target,scene:cosmos.id,dynamic:false});
    expect(callService).toHaveBeenNthCalledWith(2,"scene_library","activate",{target:target.target,scene:cosmos.id,dynamic:true});
  });

  it("puts the defaults including the three sunsets first, without repeating them in other rows",async()=>{
    const element=await gallery({gallery:{rows:["for_this_room","fan_favourites","recipes","categories"]}});
    const entries=[
      ["everyday-bright","Bright"],["everyday-concentrate","Concentrate"],["daylight-follow","Daylight"],
      ["everyday-dimmed","Dimmed"],["everyday-energize","Energize"],["daylight-natural-light","Natural Light"],
      ["everyday-nightlight","Nightlight"],["everyday-read","Read"],["everyday-relax","Relax"],["everyday-rest","Rest"],
      ["sunsets-savanna-sunset","Savanna Sunset"],["sunsets-pink-dusk","Pink Dusk"],["sunsets-golden-hour","Golden Hour"],
    ];
    const defaults=entries.map(([id,name])=>({...scene,id,name:{en:name,nl:name},fanFavourite:true}));
    element.scenes=[scene,...[...defaults].reverse()];
    element.recommended=[defaults[0],scene];
    element.favourites=[defaults[0].id,scene.id];
    element.detail=undefined;
    await element.updateComplete;
    const root=element.shadowRoot!;
    const row=root.querySelector("[data-gallery-row]")!;
    expect(row.getAttribute("data-gallery-row")).toBe("default_scenes");
    expect(row.querySelector("h3")?.textContent).toBe("Standaardscènes (13)");
    expect([...row.querySelectorAll(".tile")].map(tile=>tile.getAttribute("aria-label"))).toEqual(entries.map(([,name])=>name));
    for(const [,name] of entries) expect(root.querySelectorAll(`.tile[aria-label="${name}"]`)).toHaveLength(1);
    expect(root.querySelector('[data-gallery-row="favourites"] .tile[aria-label="Voorbeeld"]')).not.toBeNull();
    expect(row.querySelectorAll(".daylight-auto-badge")).toHaveLength(1);
    expect(row.querySelector(".daylight-artwork .daylight-auto-badge")?.textContent).toBe("24h auto");

    const search=root.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value="Nightlight";
    search.dispatchEvent(new Event("input"));
    await element.updateComplete;
    expect([...root.querySelectorAll(".tile")].map(tile=>tile.getAttribute("aria-label"))).toEqual(["Nightlight"]);
    expect(row.querySelector('ha-icon[icon="mdi:weather-night"]')).not.toBeNull();
    expect(row.querySelector(".daylight-auto-badge")).toBeNull();
  });

  it("shows artwork without a credits link in scene details or the shared Gallery",async()=>{
    const element=await gallery({});
    element.sharedGallery=true;
    element.target=undefined;
    element.detail={...scene,image:{query:"",files:{card:"example.webp"},credit:{
      author:"Example author",title:"Example image",license:"CC BY",page:"https://commons.wikimedia.org/",
      license_url:"https://creativecommons.org/licenses/by/4.0/",
    }}};
    await element.updateComplete;
    const root=element.shadowRoot!;
    expect(root.querySelector("dialog .hero")).not.toBeNull();
    expect(root.querySelector("dialog a")).toBeNull();
    expect(root.querySelector(".gallery-toolbar a")).toBeNull();
  });

  it("requires an explicit room choice when adding from the shared Gallery",async()=>{
    const element=await gallery({});
    element.sharedGallery=true;
    element.target=undefined;
    await element.updateComplete;
    const root=element.shadowRoot!;
    root.querySelector<HTMLButtonElement>('dialog button[aria-label="Toevoegen"]')!.click();
    const confirm=()=>root.querySelector<HTMLButtonElement>('dialog[aria-label="Kamers"] > button:last-child');
    await vi.waitFor(()=>expect(confirm()?.disabled).toBe(true));
    expect(root.querySelector("dialog input:checked")).toBeNull();
    root.querySelector<HTMLInputElement>('dialog label[title="Bedroom"] input')!.click();
    await element.updateComplete;
    confirm()!.click();
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/save",scene:scene.id,target:{area_id:"bedroom"},
    }));
    expect(element.hass!.callWS).not.toHaveBeenCalledWith({
      type:"scene_library/scene/save",scene:scene.id,target:target.target,
    });
  });

  it("only adds to the current room in the room browser and never offers catalogue editing there",async()=>{
    const element=await gallery({});
    element.roomBrowser=true;
    await element.updateComplete;
    const root=element.shadowRoot!;
    expect(root.querySelector('button[aria-label="Maken"], button[aria-label="Scène bewerken"]')).toBeNull();
    root.querySelector<HTMLButtonElement>('dialog button[aria-label="Toevoegen"]')!.click();
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/save",scene:scene.id,target:target.target,
    }));
    expect(root.querySelector('dialog[aria-label="Kamers"]')).toBeNull();
  });

  it("offers catalogue creation even when Home Assistant has no room selected",async()=>{
    const element=await gallery({});
    element.target=undefined;
    element.targets=[];
    await element["close"]();
    const root=element.shadowRoot!;
    root.querySelector<HTMLButtonElement>('button[aria-label="Maken"]')!.click();
    await vi.waitFor(()=>expect(root.querySelector("scene-library-create-view")?.shadowRoot
      ?.querySelector('input[name="scene-name"]')).toBeTruthy());
  });

  it("switches gallery tiles to card images with a thumbnail fallback without changing detail quality",async()=>{
    const element=await gallery({gallery:{rows:[]}});
    const first={...scene,image:{query:"",files:{thumb:"first-thumb.webp",card:"first-card.webp"}}};
    const second={...scene,id:"second",image:{query:"",files:{thumb:"second-thumb.webp"}}};
    element.scenes=[first,second];
    element.detail=first;
    await element.updateComplete;
    const root=element.shadowRoot!;
    const tiles=()=>[...root.querySelectorAll<HTMLImageElement>(".virtual-grid img")].map(image=>image.getAttribute("src"));
    expect(tiles()).toEqual(["/scene_library/catalog/first-thumb.webp","/scene_library/catalog/second-thumb.webp"]);
    const dialog=root.querySelector<HTMLDialogElement>("dialog.detail")!;
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector("img.hero")?.getAttribute("src")).toBe("/scene_library/catalog/first-card.webp");
    expect(dialog.querySelector(".dialog-close")?.getAttribute("aria-label")).toBe("Sluiten");
    element.config={...element.config,appearance:{image_quality:"card"}};
    await element.updateComplete;
    expect(tiles()).toEqual(["/scene_library/catalog/first-card.webp","/scene_library/catalog/second-thumb.webp"]);
  });

  it("activates a room tile, starts dynamic playback from Play and combines controls under the dots",async()=>{
    const writeText=vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator",{clipboard:{writeText}});
    const element=await gallery({gallery:{rows:[]}});
    const callService=vi.fn().mockResolvedValue({});
    element.hass={...element.hass!,callService};
    element.detail=undefined;
    element.scenes=[{...scene,type:"palette",palette:["#112233","#445566"]}];
    await element.updateComplete;
    const root=element.shadowRoot!;
    const tile=root.querySelector<HTMLButtonElement>(".tile")!;
    const menu=root.querySelector<HTMLButtonElement>(".tile-playback")!;
    tile.click();
    root.querySelector<HTMLButtonElement>(".play")!.click();
    expect(callService).toHaveBeenNthCalledWith(1,"scene_library","activate",{target:target.target,scene:"example",dynamic:false});
    expect(callService).toHaveBeenNthCalledWith(2,"scene_library","activate",{target:target.target,scene:"example",dynamic:true});
    expect(root.querySelector("dialog")).toBeNull();
    menu.click();
    await element.updateComplete;
    const dialog=root.querySelector<HTMLDialogElement>("dialog.detail")!;
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('button[aria-label="Voorbeeld"]')).not.toBeNull();
    expect(root.querySelectorAll("dialog")).toHaveLength(1);
    const speed=dialog.querySelector<HTMLInputElement>('[name="speed"]')!;
    const brightness=dialog.querySelector<HTMLInputElement>('[name="brightness"]')!;
    expect([speed.value,brightness.value]).toEqual(["3","80"]);
    speed.value="5";brightness.value="20";
    dialog.querySelector<HTMLButtonElement>('.playback-form button[type="button"]')!.click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      'action: scene_library.play\ntarget: {"area_id":"living"}\ndata:\n  "scene": "example"\n  "speed": 5\n  "brightness": 20\n',
    );
    dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    expect(callService).toHaveBeenNthCalledWith(3,"scene_library","play",{target:target.target,scene:"example",speed:5,brightness:20});
    await vi.waitFor(()=>expect(root.querySelector("dialog")).toBeNull());
    expect(element.shadowRoot!.activeElement).toBe(menu);
    element.readOnly=true;
    await element.updateComplete;
    expect(root.querySelector(".play")).toBeNull();
    expect(root.querySelector(".tile-playback")).not.toBeNull();
  });

  it("never activates in the shared Gallery or while selecting scenes to add",async()=>{
    const element=await gallery({});
    await element["close"]();
    const callService=vi.fn();
    element.hass={...element.hass!,callService};
    element.sharedGallery=true;
    element.target=undefined;
    element.scenes=[{...scene,type:"palette",palette:["#112233","#445566"]}];
    await element.updateComplete;
    const root=element.shadowRoot!;
    const tile=()=>root.querySelector<HTMLButtonElement>(".virtual-grid .tile")!;
    tile().click();
    expect(root.querySelector(".play,dialog")).toBeNull();
    expect(tile().getAttribute("aria-disabled")).toBe("true");
    element.target=target;
    element.sharedGallery=false;
    element.selecting=true;
    await element.updateComplete;
    tile().click();
    expect(element.selected.has(scene.id)).toBe(true);
    expect(root.querySelector(".play")).toBeNull();
    expect(callService).not.toHaveBeenCalled();
  });

  it("hides search, preview and adding when disabled",async()=>{
    const element=await gallery({gallery:{show_search:false,allow_preview:false,allow_add:false}});
    const root=element.shadowRoot!;
    expect(root.querySelector('input[type="search"]')).toBeNull();
    expect(root.querySelector('.detail button[aria-label="Voorbeeld"]')).toBeNull();
    expect(root.querySelector('.detail button[aria-label="Toevoegen"]')).toBeNull();
    expect(root.querySelector('[aria-label="Geselecteerd"]')).toBeNull();
    root.querySelector<HTMLButtonElement>(".detail button")!.click();
    await vi.waitFor(()=>expect(element.detail).toBeUndefined());
    expect(element.hass!.callWS).not.toHaveBeenCalledWith(
      expect.objectContaining({type:"scene_library/scene/preview_end"}),
    );
  });

  it("clears an active search when search is hidden",async()=>{
    const element=await gallery({gallery:{show_search:true,rows:["categories"]}});
    element.detail=undefined;
    element.query="no match";
    await element.updateComplete;
    element.config={gallery:{show_search:false,rows:["categories"]}};
    await vi.waitFor(()=>expect(element.query).toBe(""));
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('input[type="search"]')).toBeNull();
    expect(element.shadowRoot!.querySelectorAll(".virtual-grid .tile")).toHaveLength(1);
    expect(element.shadowRoot!.querySelector('.gallery-toolbar [role="group"][aria-label="Stijlen"]')).not.toBeNull();
  });

  it("replaces the legacy favourites row with marked scenes and keeps recipes only in the full gallery",async()=>{
    const element=await gallery({gallery:{rows:["moods","fan_favourites","recipes","categories"]}});
    const oldFan={...scene,id:"fan",name:{en:"Fan pick",nl:"Publiekskeuze"},fanFavourite:true};
    element.scenes=[oldFan,scene];
    element.favourites=[scene.id];
    element.detail=undefined;
    await element.updateComplete;
    const root=element.shadowRoot!;
    expect([...root.querySelectorAll<HTMLElement>("[data-gallery-row]")].map(row=>row.dataset.galleryRow))
      .toEqual(["favourites","all_scenes"]);
    expect(root.querySelector('[data-gallery-row="favourites"] h3')?.textContent).toBe("Favorieten");
    expect([...root.querySelectorAll('[data-gallery-row="favourites"] .tile')].map(tile=>tile.getAttribute("aria-label")))
      .toEqual(["Voorbeeld"]);
    expect(root.querySelectorAll(".virtual-grid .tile")).toHaveLength(2);
    expect(root.querySelector('nav button[aria-label="Favorieten"]')).toBeNull();
    element.favourites=[oldFan.id];
    await element.updateComplete;
    expect([...root.querySelectorAll('[data-gallery-row="favourites"] .tile')].map(tile=>tile.getAttribute("aria-label")))
      .toEqual(["Publiekskeuze"]);
  });

  it("keeps icon moods, occasions and combined styles in the toolbar while filtering",async()=>{
    const element=await gallery({});
    element.detail=undefined;
    element.scenes=[{...scene,moods:["cozy"]},{...scene,id:"holiday",category:"holidays",
      moods:["calm"],occasions:["christmas"],style:"nature",styles:["pastel"],name:{en:"Holiday",nl:"Vakantie"}}];
    await element.updateComplete;
    const root=element.shadowRoot!;
    const toolbar=root.querySelector<HTMLElement>(".gallery-toolbar")!;
    const tiles=()=>[...root.querySelectorAll(".virtual-grid .tile")].map(tile=>tile.getAttribute("aria-label"));
    const choose=(text:string)=>[...toolbar.querySelectorAll("button")].find(button=>(button.getAttribute("aria-label")??button.textContent)===text)!.click();
    expect([...toolbar.querySelectorAll('[role="group"]')].map(group=>group.getAttribute("aria-label")))
      .toEqual(["Stemmingen","Gelegenheden","Stijlen"]);
    expect([...toolbar.querySelectorAll(".filter-heading")].map(heading=>heading.textContent?.trim()))
      .toEqual(["Stemmingen","Gelegenheden","Stijlen"]);
    expect(toolbar.querySelector('button[aria-label="Gezellig"] ha-icon[icon="mdi:sofa"]')).not.toBeNull();
    expect(toolbar.querySelectorAll(".filter-divider")).toHaveLength(3);
    choose("Gezellig");
    await element.updateComplete;
    expect(tiles()).toEqual(["Voorbeeld"]);
    choose("Rustig");
    choose("Kerstmis");
    choose("Pastel");
    await element.updateComplete;
    expect(tiles()).toEqual(["Vakantie"]);
    expect(root.querySelector('[data-gallery-row="all_scenes"] h3')?.textContent).toBe("Alle scènes (1)");
    expect(toolbar.querySelectorAll('[aria-pressed="true"]')).toHaveLength(3);
    choose("Feestdagen");
    await element.updateComplete;
    expect(element.styleFilter).toBe("");
    expect(element.category).toBe("holidays");
    root.querySelector<HTMLButtonElement>("nav > button")!.click();
    await element.updateComplete;
    expect(tiles()).toEqual(["Voorbeeld","Vakantie"]);
    expect(root.querySelector('[data-gallery-row="all_scenes"] h3')?.textContent).toBe("Alle scènes (2)");
    expect(toolbar.querySelectorAll('[aria-pressed="true"]')).toHaveLength(0);
  });

  it("limits category choices to the configured categories and keeps other filters",async()=>{
    const element=await gallery({gallery:{rows:["categories"],categories:["everyday"]}});
    element.detail=undefined;
    const matching={...scene,category:"custom",categories:["everyday","ocean"],moods:["cozy"]};
    const otherEveryday={...scene,id:"other",name:{en:"Other",nl:"Anders"},moods:[]};
    const holiday={...scene,id:"holiday",category:"holidays",name:{en:"Holiday",nl:"Vakantie"},moods:["cozy"]};
    element.scenes=[matching,otherEveryday,holiday];
    await element.updateComplete;

    const root=element.shadowRoot!;
    const choices=root.querySelectorAll<HTMLButtonElement>('[aria-label="Stijlen"] button');
    expect(choices).toHaveLength(1);
    element.query="Example";
    element.mood="cozy";
    choices[0].click();
    await element.updateComplete;
    expect(element.category).toBe("everyday");
    expect(element.query).toBe("Example");
    expect(element.mood).toBe("cozy");
    expect([...root.querySelectorAll(".virtual-grid .tile span:last-child")].map(tile=>tile.textContent?.trim()))
      .toEqual(["Voorbeeld"]);
  });

  it("shows every scene category when the configured list is empty",async()=>{
    const element=await gallery({gallery:{rows:["categories"],categories:[]}});
    element.detail=undefined;
    element.scenes=[scene,{...scene,id:"holiday",category:"holidays",name:{en:"Holiday",nl:"Vakantie"}}];
    await element.updateComplete;
    expect(element.shadowRoot!.querySelectorAll<HTMLButtonElement>('[aria-label="Stijlen"] button'))
      .toHaveLength(2);
  });

  it("adds directly to the current room when multiple-room adding is disabled",async()=>{
    const element=await gallery({gallery:{allow_multi_room_add:false}});
    element.shadowRoot!.querySelector<HTMLButtonElement>('[aria-label="Toevoegen"]')!.click();
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/save",scene:"example",target:target.target,
    }));
    expect(element.roomSheet).toBe(false);
    expect(element.selected.size).toBe(0);
    expect(element.hass!.callWS).not.toHaveBeenCalledWith(
      expect.objectContaining({type:"scene_library/scene/preview_end"}),
    );
  });

  it("shows a failed room save in the open dialog and keeps the selected scene",async()=>{
    const element=await gallery({});
    const root=element.shadowRoot!;
    root.querySelector<HTMLButtonElement>('.detail button[aria-label="Toevoegen"]')!.click();
    await vi.waitFor(()=>expect(root.querySelector(".detail input")).toBeTruthy());
    vi.mocked(element.hass!.callWS).mockRejectedValueOnce(new Error("Save failed"));
    Array.from(root.querySelectorAll<HTMLButtonElement>(".detail button"))
      .find(button=>button.textContent?.trim()==="Toevoegen 1")!.click();
    await vi.waitFor(()=>expect(root.querySelector("dialog[open] [role=alert]")?.textContent).toBeTruthy());
    expect(element.selected.has("example")).toBe(true);
  });

  it("falls back to the current room if multiple-room adding is disabled while choosing rooms",async()=>{
    const element=await gallery({});
    element.shadowRoot!.querySelector<HTMLButtonElement>('.detail button[aria-label="Toevoegen"]')!.click();
    await vi.waitFor(()=>expect(element.roomSheet).toBe(true));
    await element.updateComplete;
    element.shadowRoot!.querySelectorAll<HTMLInputElement>('.detail input[type="checkbox"]')[1].click();
    element.config={gallery:{allow_multi_room_add:false}};
    await element.updateComplete;

    expect(element.roomSheet).toBe(false);
    expect(element.shadowRoot!.querySelector('.detail input[type="checkbox"]')).toBeNull();
    element.shadowRoot!.querySelector<HTMLButtonElement>(".sticky button")!.click();
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/save",scene:"example",target:target.target,
    }));
    expect(element.hass!.callWS).not.toHaveBeenCalledWith({
      type:"scene_library/scene/save",scene:"example",target:{area_id:"bedroom"},
    });
  });

  it("keeps the room chooser when multiple-room adding is enabled",async()=>{
    const element=await gallery({});
    element.shadowRoot!.querySelector<HTMLButtonElement>('.detail button[aria-label="Toevoegen"]')!.click();
    await vi.waitFor(()=>expect(element.roomSheet).toBe(true));
    await element.updateComplete;
    const option=element.shadowRoot!.querySelector('.area-button[title="Living"]')!;
    expect(option.querySelector(".area-name")?.textContent).toBe("Living");
    expect(option.querySelector("ha-icon")?.getAttribute("icon")).toBe("mdi:sofa");
    const rooms=element.shadowRoot!.querySelectorAll<HTMLInputElement>('.detail input[type="checkbox"]');
    rooms[0].click();
    rooms[1].click();
    await element.updateComplete;
    const add=[...element.shadowRoot!.querySelectorAll<HTMLButtonElement>(".detail button")]
      .find(button=>button.textContent?.trim()==="Toevoegen 1");
    add!.click();
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/save",scene:"example",target:{area_id:"bedroom"},
    }));
    expect(element.hass!.callWS).not.toHaveBeenCalledWith({
      type:"scene_library/scene/save",scene:"example",target:target.target,
    });
  });

  it("keeps preview enabled by default and ends it when the detail closes",async()=>{
    const element=await gallery({});
    element.shadowRoot!.querySelector<HTMLButtonElement>('.detail button[aria-label="Voorbeeld"]')!.click();
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith(
      expect.objectContaining({type:"scene_library/scene/preview",scene:"example"}),
    ));
    element.shadowRoot!.querySelector<HTMLButtonElement>(".detail button")!.click();
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith(
      expect.objectContaining({type:"scene_library/scene/preview_end"}),
    ));
  });

  it("opens the three named sections by default and lets each collapse independently",async()=>{
    const element=await gallery({gallery:{rows:["in_season"]}});
    element.scenes=[{...scene,id:"everyday-bright"},{...scene,season:"01-01/12-31"}];
    element.detail=undefined;
    await element.updateComplete;
    const sections=[...element.shadowRoot!.querySelectorAll<HTMLDetailsElement>("details.gallery-row")];
    expect(sections.map(section=>section.querySelector("summary h3")?.textContent))
      .toEqual(["Standaardscènes (1)","In het seizoen (1)","Alle scènes (1)"]);
    expect(sections.every(section=>section.open)).toBe(true);
    for (const section of sections) {
      section.querySelector("summary")!.click();
      expect(sections.filter(item=>!item.open)).toEqual([section]);
      section.querySelector("summary")!.click();
      expect(section.open).toBe(true);
    }
    element.scenes=[...element.scenes,{...scene,id:"added-default",roomDefault:true},{...scene,id:"added-scene"}];
    await element.updateComplete;
    expect(sections.map(section=>section.querySelector("summary h3")?.textContent))
      .toEqual(["Standaardscènes (2)","In het seizoen (1)","Alle scènes (2)"]);
  });

  it("keeps the scroll window stable and moves focus across offscreen tiles",async()=>{
    const element=await gallery({gallery:{rows:[]}});
    element.detail=undefined;
    element.scenes=Array.from({length:100},(_,index)=>({
      ...scene,id:`scene-${index}`,name:{en:`Scene ${index}`,nl:`Scène ${index}`},
      image:{query:"",files:index===0?{thumb:"thumb.webp"}:{}},
    }));
    await element.updateComplete;

    const root=element.shadowRoot!;
    const scroll=root.querySelector<HTMLElement>(".gallery-scroll")!;
    expect(root.querySelectorAll(".virtual-grid .tile").length).toBeLessThan(100);
    expect(root.querySelector(".virtual-grid img")?.getAttribute("loading")).toBe("lazy");
    expect(root.querySelector(".gallery-pages")).toBeNull();

    scroll.scrollTop=154*24;
    scroll.dispatchEvent(new Event("scroll"));
    await element.updateComplete;
    expect(root.querySelector('.virtual-grid .tile[data-scene-index="0"]')).toBeNull();
    const visibleTile=root.querySelector('.virtual-grid .tile[data-scene-index="72"]');
    expect(visibleTile).not.toBeNull();
    scroll.scrollTop=154*25;
    scroll.dispatchEvent(new Event("scroll"));
    await element.updateComplete;
    expect(root.querySelector('.virtual-grid .tile[data-scene-index="72"]')).toBe(visibleTile);
    element.scenes=element.scenes.map(item=>({...item}));
    await element.updateComplete;
    expect(scroll.scrollTop).toBe(154*25);
    expect(root.querySelector('.virtual-grid .tile[data-scene-index="72"]')).toBe(visibleTile);

    const current=root.querySelector<HTMLButtonElement>('.virtual-grid .tile[data-scene-index="89"]')!;
    expect(root.querySelector('.virtual-grid .tile[data-scene-index="92"]')).toBeNull();
    current.focus();
    current.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true,cancelable:true}));
    await element.updateComplete;
    expect(root.activeElement?.getAttribute("data-scene-index")).toBe("92");

    const search=root.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value="Scene 2";
    search.dispatchEvent(new Event("input",{bubbles:true}));
    await element.updateComplete;
    expect(scroll.scrollTop).toBe(0);
    expect([...root.querySelectorAll<HTMLButtonElement>(".virtual-grid .tile")]
      .map(tile=>tile.getAttribute("aria-label"))).toEqual([
        "Scène 2","Scène 20","Scène 21","Scène 22","Scène 23","Scène 24",
        "Scène 25","Scène 26","Scène 27","Scène 28","Scène 29",
      ]);
  });

  it("reconnects its resize observer and makes the scroll region keyboard-focusable",async()=>{
    TestResizeObserver.instances=[];
    vi.stubGlobal("ResizeObserver",TestResizeObserver);
    const element=await gallery({});
    element.detail=undefined;
    await element.updateComplete;
    const root=element.shadowRoot!;
    const scroll=root.querySelector<HTMLElement>(".gallery-scroll")!;
    expect(scroll.tabIndex).toBe(0);
    scroll.focus();
    expect(root.activeElement).toBe(scroll);
    expect(TestResizeObserver.instances).toHaveLength(1);
    const previousObserver=TestResizeObserver.instances[0];
    expect(previousObserver.observed).toContain(scroll);

    element.remove();
    expect(previousObserver.disconnected).toBe(true);
    document.body.append(element);
    await vi.waitFor(()=>expect(TestResizeObserver.instances).toHaveLength(2));
    expect(TestResizeObserver.instances[1].observed).toContain(scroll);
  });
});
