export interface CatalogScene {
  id:string; name:{en:string; nl:string}; category:string;
  type:"white"|"palette"|"effect"|"daylight"|"routine";
  palette?:string[]; kelvin?:number; brightness:number; effect?:string;
  spread?:{mode:"gradient";angle:number}|{mode:"height"};
  moods:string[]; occasions:string[]; style:string; season?:string;
  fanFavourite:boolean; roomFit:string[];
  image:{ query:string; files:{thumb?:string;card?:string}; credit?:{title:string;author:string;license:string;page:string;license_url:string} };
}
export function sceneName(scene:CatalogScene, language:string) {
  return language.startsWith("nl") ? scene.name.nl : scene.name.en;
}
export type ImageQuality="thumb"|"card";
export function imageVariant(files:Partial<Record<ImageQuality,string>>|undefined,quality:ImageQuality) {
  return files?.[quality]||files?.[quality==="card"?"thumb":"card"];
}
export function sceneImageUrl(scene:CatalogScene,quality:ImageQuality) {
  const file=imageVariant(scene.image.files,quality);
  return file?`/scene_library/catalog/${file}`:undefined;
}
export function sceneBackground(scene:CatalogScene,quality:ImageQuality="thumb") {
  const image=sceneImageUrl(scene,quality);
  if (image) return `url(${JSON.stringify(image)}) center/cover`;
  const colours = scene.palette ?? (scene.kelvin && scene.kelvin > 4500 ? ["#dceaff","#b8d5ff"] : ["#ffe4b2","#e9ac62"]);
  return `linear-gradient(140deg,${colours.join(",")})`;
}
export function inSeason(scene:CatalogScene,date=new Date()) {
  if(!scene.season)return false;
  const [start,end]=scene.season.split("/");
  const day=`${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
  return start<=end ? start<=day&&day<=end : day>=start||day<=end;
}
