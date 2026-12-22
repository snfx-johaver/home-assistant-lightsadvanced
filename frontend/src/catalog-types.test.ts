import {describe,it,expect} from "vitest";
import {inSeason,sceneArtworkStyle,sceneBackground,sceneIcon,sceneImageUrl,type CatalogScene} from "./catalog-types";

describe("scene placeholders",()=>{
  it("uses palette and white gradients when no photo is available",()=>{
    expect(sceneBackground({image:{files:{}},palette:["#112233","#445566"]} as CatalogScene))
      .toBe("linear-gradient(140deg,#112233,#445566)");
    expect(sceneBackground({image:{files:{}},kelvin:5000} as CatalogScene))
      .toBe("linear-gradient(140deg,#dceaff,#b8d5ff)");
  });

  it.each([
    ["energize","mdi:brightness-7","cyan"],["concentrate","mdi:head-cog","light-blue"],
    ["read","mdi:book-open-variant","brown"],["relax","mdi:yin-yang","amber"],
    ["dimmed","mdi:weather-sunset-down","blue-grey"],["bright","mdi:white-balance-sunny","yellow"],
    ["rest","mdi:beach","orange"],
  ])("keeps the Advanced Light icon and colour for %s instead of using a bundled photo",(id,icon,token)=>{
    const scene={id:`everyday-${id}`,image:{files:{thumb:"images/thumb/recipe.webp"}}} as CatalogScene;
    expect(sceneImageUrl(scene,"thumb")).toBeUndefined();
    expect(sceneIcon(scene)).toBe(icon);
    expect(sceneArtworkStyle(scene)).toContain(`--rgb-${token}-color`);
  });

  it("uses a subject icon for a mismatched stock photo but displays a real replacement",()=>{
    const scene={id:"effects-thunderstorm",type:"effect",image:{files:{card:"storm.webp"},
      credit:{title:"File:Crocus in the morning - Flickr - Theo Crazzolara.jpg"}}} as CatalogScene;
    expect(sceneImageUrl(scene,"card")).toBeUndefined();
    expect(sceneIcon(scene)).toBe("mdi:weather-lightning");
    scene.image.credit!.title="File:Thunderstorm over Corfu - Lightning Strikes.jpg";
    expect(sceneImageUrl(scene,"card")).toBe("/scene_library/catalog/storm.webp");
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
