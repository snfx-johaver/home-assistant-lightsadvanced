// @vitest-environment jsdom
import {afterEach,expect,it,vi} from "vitest";
import {CreateView} from "./create-view";
import type {CatalogScene} from "./catalog-types";
import type {Hass} from "./types";

afterEach(()=>document.body.replaceChildren());

const custom:CatalogScene={
  id:"custom-1",name:{en:"Evening",nl:"Avond"},category:"custom",type:"custom",
  brightness:70,palette:["#ff0000"],lightSlots:[{brightness:30},null,{brightness:60,effect:"candle"}],
  moods:[],occasions:[],style:"custom",fanFavourite:false,roomFit:[],image:{query:"",files:{}},
};
async function editor(definition?:CatalogScene) {
  const view=new CreateView();
  const callWS=vi.fn().mockResolvedValue({});
  view.hass={locale:{language:"en"},themes:{darkMode:false},states:{},
    connection:{subscribeMessage:vi.fn()},callWS} as unknown as Hass;
  view.definition=definition;
  document.body.append(view);
  await view.updateComplete;
  return {view,root:view.shadowRoot!,callWS};
}

it("creates a scene without a room or a light entity ID",async()=>{
  const {view,root,callWS}=await editor();
  [...root.querySelectorAll("button")].find(button=>button.textContent==="Add slot")!.click();
  await view.updateComplete;
  expect(root.textContent).toContain("Light slot 2");
  view.name="Evening";
  await view["save"]();
  expect(callWS).toHaveBeenCalledWith({type:"scene_library/catalog/save",name:"Evening",
    slots:[{colour:"#ffb880",brightness:70},{colour:"#ffb880",brightness:70}]});
});

it("edits a shared definition without rewriting its photo or shifting sparse slots",async()=>{
  const {view,root,callWS}=await editor({...custom,uploads:{thumb:"photo"}});
  const brightness=root.querySelectorAll<HTMLInputElement>('input[type="range"]')[1];
  brightness.value="92";
  brightness.dispatchEvent(new Event("input"));
  view.name="After dark";
  await view["save"]();
  expect(callWS).toHaveBeenCalledWith({type:"scene_library/catalog/save",scene:"custom-1",name:"After dark",
    slots:[{brightness:30},null,{brightness:92,effect:"candle"}],
    playback:{brightness:null,brightness_mode:"scene",dynamic:false}});
});

it("saves multiple gallery classifications and room-default membership",async()=>{
  const {view,root,callWS}=await editor();
  view.categoryOptions=["ocean","forest","everyday"];
  view.moodOptions=["calm","cozy"];
  view.occasionOptions=["christmas","halloween"];
  view.styleOptions=["nature","pastel"];
  view.name="Evening";
  await view.updateComplete;
  for(const name of ["Ocean","Forest"]) {
    const option=[...root.querySelectorAll(".category-options label")].find(label=>label.textContent===name)!;
    option.querySelector("input")!.click();
  }
  for(const selection of [view.moodOptions,view.occasionOptions,view.styleOptions]){
    const labels=[...root.querySelectorAll("label")].filter(label=>selection.some(value=>label.textContent?.trim().toLowerCase()===value));
    expect(labels).toHaveLength(2);
    for(const label of labels)label.querySelector("input")!.click();
  }
  root.querySelector<HTMLInputElement>('input[name="room-default"]')!.click();
  await view["save"]();
  expect(callWS).toHaveBeenCalledWith(expect.objectContaining({
    categories:["ocean","forest"],moods:expect.arrayContaining(["calm","cozy"]),
    occasions:expect.arrayContaining(["christmas","halloween"]),
    styles:expect.arrayContaining(["nature","pastel"]),roomDefault:true,
  }));
});

it("does not offer photo replacement for a protected catalogue variant",async()=>{
  const {root}=await editor({...custom,id:"variant-1",base_id:"everyday-energize",type:"white",lightSlots:undefined});
  expect(root.querySelector("input[type=file]")).toBeNull();
  expect(root.querySelector('input[name="scene-name"]')).not.toBeNull();
});
