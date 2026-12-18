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

afterEach(()=>document.body.replaceChildren());

describe("gallery card options",()=>{
  it("hides search, preview and adding when disabled",async()=>{
    const element=await gallery({gallery:{show_search:false,allow_preview:false,allow_add:false}});
    const root=element.shadowRoot!;
    expect(root.querySelector('input[type="search"]')).toBeNull();
    expect(root.querySelector('.detail button[aria-label="Voorbeeld"]')).toBeNull();
    expect(root.querySelector('.detail button[aria-label="Toevoegen"]')).toBeNull();
    expect(root.querySelector('[aria-label="Geselecteerd"]')).toBeNull();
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

  it("adds directly to the current room when multiple-room adding is disabled",async()=>{
    const element=await gallery({gallery:{allow_multi_room_add:false}});
    element.shadowRoot!.querySelector<HTMLButtonElement>('[aria-label="Toevoegen"]')!.click();
    await vi.waitFor(()=>expect(element.hass!.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/save",scene:"example",target:target.target,
    }));
    expect(element.roomSheet).toBe(false);
    expect(element.selected.size).toBe(0);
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
});
