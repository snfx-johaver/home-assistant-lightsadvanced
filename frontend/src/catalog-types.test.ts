import {describe,it,expect} from "vitest";
import {inSeason,sceneBackground,type CatalogScene} from "./catalog-types";

describe("scene placeholders",()=>{
  it("uses palette and white gradients when no photo is available",()=>{
    expect(sceneBackground({image:{files:{}},palette:["#112233","#445566"]} as CatalogScene))
      .toBe("linear-gradient(140deg,#112233,#445566)");
    expect(sceneBackground({image:{files:{}},kelvin:5000} as CatalogScene))
      .toBe("linear-gradient(140deg,#dceaff,#b8d5ff)");
  });
});

describe("season windows",()=>{
  it("includes both edges and year-wrapping holidays",()=>{
    const scene={season:"12-26/01-02"} as CatalogScene;
    expect(inSeason(scene,new Date(2026,11,26))).toBe(true);
    expect(inSeason(scene,new Date(2027,0,2))).toBe(true);
    expect(inSeason(scene,new Date(2027,0,3))).toBe(false);
    expect(inSeason({season:"04-20/04-28"} as CatalogScene,new Date(2026,3,25))).toBe(true);
  });
});
