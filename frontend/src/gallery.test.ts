// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {Gallery} from "./gallery";
import type {CatalogScene} from "./catalog-types";
import type {Hass} from "./types";

const target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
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

afterEach(()=>{
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe("gallery card options",()=>{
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
    expect(root.querySelector("img.hero")?.getAttribute("src")).toBe("/scene_library/catalog/first-card.webp");
    element.config={...element.config,appearance:{image_quality:"card"}};
    await element.updateComplete;
    expect(tiles()).toEqual(["/scene_library/catalog/first-card.webp","/scene_library/catalog/second-thumb.webp"]);
  });

  it("plays and copies a gallery tile's adjusted speed and brightness without changing quick Play",async()=>{
    const writeText=vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator",{clipboard:{writeText}});
    const element=await gallery({gallery:{rows:[]}});
    const callService=vi.fn().mockResolvedValue({});
    element.hass={...element.hass!,callService};
    element.detail=undefined;
    element.scenes=[{...scene,type:"palette",palette:["#112233","#445566"]}];
    await element.updateComplete;
    const root=element.shadowRoot!;
    const menu=root.querySelector<HTMLButtonElement>(".tile-playback")!;
    const dialog=root.querySelector<HTMLDialogElement>(".tile-playback-dialog")!;
    dialog.showModal=vi.fn();
    dialog.close=vi.fn();
    menu.click();
    expect(dialog.showModal).toHaveBeenCalledOnce();
    const speed=dialog.querySelector<HTMLInputElement>('[name="speed"]')!;
    const brightness=dialog.querySelector<HTMLInputElement>('[name="brightness"]')!;
    expect([speed.value,brightness.value]).toEqual(["3","80"]);
    speed.value="5";brightness.value="20";
    dialog.querySelector<HTMLButtonElement>('button[type="button"]')!.click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      'action: scene_library.play\ntarget: {"area_id":"living"}\ndata:\n  "scene": "example"\n  "speed": 5\n  "brightness": 20\n',
    );
    dialog.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    root.querySelector<HTMLButtonElement>(".play")!.click();
    expect(callService).toHaveBeenNthCalledWith(1,"scene_library","play",{target:target.target,scene:"example",speed:5,brightness:20});
    expect(callService).toHaveBeenNthCalledWith(2,"scene_library","activate",{target:target.target,scene:"example",dynamic:true});
    element.readOnly=true;
    await element.updateComplete;
    expect(root.querySelector(".play,.tile-playback,.tile-playback-dialog")).toBeNull();
  });

  it("copies dynamic activation only for a playable detail with a selected target",async()=>{
    const writeText=vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator",{clipboard:{writeText}});
    const element=await gallery({});
    const button=()=>element.shadowRoot!.querySelector<HTMLButtonElement>('[aria-label="Dynamische actie kopiëren"]');
    expect(button()).toBeNull();
    element.detail={...scene,type:"palette",palette:["#112233","#445566"]};
    element.target={...target,target:{zone_id:"custom"}};
    await element.updateComplete;
    button()!.click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      'action: scene_library.activate\ndata:\n  "scene": "example"\n  "dynamic": true\n  "target": {"zone_id":"custom"}\n',
    );
    element.readOnly=true;
    await element.updateComplete;
    expect(button()).toBeNull();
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
    expect(element.shadowRoot!.querySelector('[data-gallery-row="categories"]')).not.toBeNull();
  });

  it("renders configured gallery rows in order and omits the others",async()=>{
    const element=await gallery({gallery:{rows:["moods","recipes","categories"]}});
    element.detail=undefined;
    await element.updateComplete;
    const root=element.shadowRoot!;
    expect([...root.querySelectorAll<HTMLElement>("[data-gallery-row]")].map(row=>row.dataset.galleryRow))
      .toEqual(["moods","recipes","categories"]);
    expect(root.querySelector('[data-gallery-row="moods"] h3')?.textContent).toBe("Stemmingen");
    expect(root.querySelector('[data-gallery-row="recipes"] h3')?.textContent).toBe("Lichtrecepten");
    expect(root.querySelector('[data-gallery-row="fan_favourites"]')).toBeNull();
  });

  it("keeps configured occasion and style rows in the default gallery",async()=>{
    const element=await gallery({});
    element.detail=undefined;
    element.scenes=[scene,{...scene,id:"holiday",category:"holidays",name:{en:"Holiday",nl:"Vakantie"}}];
    await element.updateComplete;
    const root=element.shadowRoot!;
    expect(root.querySelector('[data-gallery-row="occasions"]')).not.toBeNull();
    expect(root.querySelector('[data-gallery-row="styles"]')).not.toBeNull();
  });

  it("limits category choices to the configured categories and keeps other filters",async()=>{
    const element=await gallery({gallery:{rows:["categories"],categories:["everyday"]}});
    element.detail=undefined;
    const matching={...scene,moods:["cozy"]};
    const otherEveryday={...scene,id:"other",name:{en:"Other",nl:"Anders"},moods:[]};
    const holiday={...scene,id:"holiday",category:"holidays",name:{en:"Holiday",nl:"Vakantie"},moods:["cozy"]};
    element.scenes=[matching,otherEveryday,holiday];
    await element.updateComplete;

    const root=element.shadowRoot!;
    const choices=root.querySelectorAll<HTMLButtonElement>('[data-gallery-row="categories"] button');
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
    expect(element.shadowRoot!.querySelectorAll<HTMLButtonElement>('[data-gallery-row="categories"] button'))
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

  it("virtualizes the filtered gallery and moves keyboard focus across offscreen tiles",async()=>{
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
    const current=root.querySelector<HTMLButtonElement>('.virtual-grid .tile[data-scene-index="70"]')!;
    current.focus();
    current.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true,cancelable:true}));
    await element.updateComplete;
    expect(root.activeElement?.getAttribute("data-scene-index")).toBe("73");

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
