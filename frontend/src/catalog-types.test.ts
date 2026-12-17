import {describe,it,expect} from "vitest";
import {inSeason,type CatalogScene} from "./catalog-types";

describe("season windows",()=>{
  it("includes both edges and year-wrapping holidays",()=>{
    const scene={season:"12-26/01-02"} as CatalogScene;
    expect(inSeason(scene,new Date(2026,11,26))).toBe(true);
    expect(inSeason(scene,new Date(2027,0,2))).toBe(true);
    expect(inSeason(scene,new Date(2027,0,3))).toBe(false);
    expect(inSeason({season:"04-20/04-28"} as CatalogScene,new Date(2026,3,25))).toBe(true);
  });
});
