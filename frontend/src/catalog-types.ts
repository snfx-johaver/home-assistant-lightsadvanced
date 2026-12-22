import DEFAULT_SCENE_IDS from "../../custom_components/scene_library/catalog/default_scenes.json";

export interface CatalogScene {
  id:string; name:{en:string; nl:string}; category:string;
  categories?:string[]; styles?:string[]; roomDefault?:boolean;
  type:"white"|"palette"|"effect"|"daylight"|"routine"|"custom"|"photo";
  base_id?:string;
  uploads?:Partial<Record<ImageQuality,string>>;
  lightSlots?:(LightSettings|null)[];
  playback?:{dynamic?:boolean;brightness?:number|null;brightness_mode?:"scene"|"keep"|"only_on";speed?:number};
  palette?:string[]; kelvin?:number; brightness:number; effect?:string;
  spread?:{mode:"gradient";angle:number}|{mode:"height"};
  moods:string[]; occasions:string[]; style:string; season?:string;
  fanFavourite:boolean; roomFit:string[];
  image:{ query:string; files:{thumb?:string;card?:string}; credit?:{title:string;author:string;license:string;page:string;license_url:string} };
}
export type LightSettings = {colour?:string;kelvin?:number;brightness:number;effect?:string};
export function sceneName(scene:CatalogScene, language:string) {
  return language.startsWith("nl") ? scene.name.nl : scene.name.en;
}
export function sceneCategories(scene:CatalogScene) {
  return [scene.category,...(scene.categories??[])];
}
export function sceneStyles(scene:CatalogScene) {
  return [scene.style,...(scene.styles??[])];
}
export function canPlayScene(scene:CatalogScene) {
  return scene.type==="effect"||Boolean(scene.palette?.length);
}
export type ImageQuality="thumb"|"card";
export const DAYLIGHT_SCENE="daylight-follow";
const NIGHTLIGHT_SCENE="everyday-nightlight";
export { DEFAULT_SCENE_IDS };
const defaultSceneIds=new Set<string>(DEFAULT_SCENE_IDS);
export function isDefaultScene(scene:CatalogScene) {
  return defaultSceneIds.has(scene.id)||scene.roomDefault===true;
}
const fixedArtwork=new Set([
  DAYLIGHT_SCENE,NIGHTLIGHT_SCENE,
  "daylight-natural-light","everyday-energize","everyday-concentrate","everyday-read","everyday-relax",
]);
export function hasFixedSceneArtwork(id:string) {
  return fixedArtwork.has(id);
}
const recipes:Record<string,{icon:string;token:string;rgb:string}>={
  "everyday-energize":{icon:"mdi:brightness-7",token:"cyan",rgb:"0,188,212"},
  "everyday-concentrate":{icon:"mdi:head-cog",token:"light-blue",rgb:"3,169,244"},
  "everyday-read":{icon:"mdi:book-open-variant",token:"brown",rgb:"121,85,72"},
  "everyday-relax":{icon:"mdi:yin-yang",token:"amber",rgb:"255,193,7"},
  "everyday-dimmed":{icon:"mdi:weather-sunset-down",token:"blue-grey",rgb:"96,125,139"},
  "everyday-bright":{icon:"mdi:white-balance-sunny",token:"yellow",rgb:"255,235,59"},
  "everyday-rest":{icon:"mdi:beach",token:"orange",rgb:"255,152,0"},
  [NIGHTLIGHT_SCENE]:{icon:"mdi:weather-night",token:"deep-purple",rgb:"103,58,183"},
};
const subjectIcons:Record<string,string>={
  "effects-candle":"mdi:candle","effects-fireplace":"mdi:fireplace","effects-thunderstorm":"mdi:weather-lightning",
  "effects-sparkle":"mdi:shimmer","effects-prism":"mdi:triangle-outline","effects-opal":"mdi:diamond-stone",
  "effects-underwater":"mdi:diving-scuba","effects-cosmos":"mdi:creation","effects-breathe":"mdi:weather-windy",
  "effects-party-pulse":"mdi:party-popper","effects-glisten":"mdi:water-opacity","effects-enchant":"mdi:magic-staff",
  "effects-sunbeam":"mdi:weather-sunny","everyday-cooking":"mdi:chef-hat",
  "everyday-movie-night":"mdi:movie-open","everyday-gentle-wake":"mdi:weather-sunset-up",
  "daylight-sleep":"mdi:weather-night","daylight-wake-up":"mdi:weather-sunset-up",
  "daylight-wind-down":"mdi:weather-sunset-down",
};
const unsuitableStock=new Set([
  "File:Crocus in the morning - Flickr - Theo Crazzolara.jpg",
  "File:Sunlit Chamber with Antique Charm in Sintra (54924590605).jpg",
]);
export function sceneIcon(scene:CatalogScene) {
  const id=scene.base_id??scene.id;
  return recipes[id]?.icon??subjectIcons[id]??(scene.type==="effect"?"mdi:creation":
    scene.type==="daylight"?"mdi:white-balance-sunny":"mdi:palette");
}
export function imageVariant(files:Partial<Record<ImageQuality,string>>|undefined,quality:ImageQuality) {
  return files?.[quality]||files?.[quality==="card"?"thumb":"card"];
}
export function sceneImageUrl(scene:CatalogScene,quality:ImageQuality,images?:Record<string,{url:string}>) {
  const id=scene.base_id??scene.id;
  if(hasFixedSceneArtwork(id)) return undefined;
  const upload=imageVariant(scene.uploads,quality);
  if(upload&&images?.[upload]) return images[upload].url;
  const credit=scene.image.credit?.title;
  if(recipes[id]||(credit&&unsuitableStock.has(credit))
      ||(credit==="File:Over The Hills And Far Away (229284627).jpeg"&&id!=="daylight-wind-down")) return undefined;
  const file=imageVariant(scene.image.files,quality);
  return file?`/scene_library/catalog/${file}`:undefined;
}
export function sceneBackground(scene:CatalogScene,quality:ImageQuality="thumb") {
  const image=sceneImageUrl(scene,quality);
  if (image) return `url(${JSON.stringify(image)}) center/cover`;
  const colours = scene.palette ?? (scene.kelvin && scene.kelvin > 4500 ? ["#dceaff","#b8d5ff"] : ["#ffe4b2","#e9ac62"]);
  return colours.length===1?colours[0]:`linear-gradient(140deg,${colours.join(",")})`;
}
export function sceneArtworkStyle(scene:CatalogScene,quality:ImageQuality="thumb") {
  const recipe=recipes[scene.base_id??scene.id];
  if(recipe) {
    const rgb=`var(--rgb-${recipe.token}-color,${recipe.rgb})`;
    return `background:rgba(${rgb},.22);color:rgb(${rgb})`;
  }
  return `background:${sceneBackground(scene,quality)}`;
}
export function inSeason(scene:CatalogScene,date=new Date()) {
  if(!scene.season)return false;
  const [start,end]=scene.season.split("/");
  const day=`${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
  return start<=end ? start<=day&&day<=end : day>=start||day<=end;
}
