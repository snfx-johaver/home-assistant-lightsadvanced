/** Single source for configuration defaults, controls, migration and documentation. */
export type Control = "toggle"|"text"|"textarea"|"number"|"select"|"target"|"list"|"action"|"scene"|"colour"|"entity"|"icon"|"theme-colour";
export const TIMER_END_ACTIONS=["flash","off","scene","colour"];
export const DEFAULT_TIMER_COLOUR="#ffaa66";
export function isHexColour(value:unknown):value is string {
  return typeof value==="string"&&/^#[0-9a-f]{6}$/i.test(value);
}
export interface Field {
  path:string; section:string; type:string; default:unknown; control:Control;
  label:{en:string;nl:string}; options?:string[]; min?:number;max?:number;
  visible?:{path:string}&({equals:unknown}|{includes:string});
}
const fields:Field[]=[];
function field(path:string, value:unknown, control:Control, en:string,nl:string, options?:string[],min?:number,max?:number,visible?:Field["visible"]) {
  fields.push({path,section:path.includes(".")?path.split(".")[0]:"layout",type:typeof value,
    default:value,control,label:{en,nl},options,min,max,visible});
}
const select=(path:string,value:string,options:string[],en:string,nl:string)=>field(path,value,"select",en,nl,options);
const toggle=(path:string,value:boolean,en:string,nl:string)=>field(path,value,"toggle",en,nl);
const list=(path:string,value:unknown[],en:string,nl:string,options?:string[])=>field(path,value,"list",en,nl,options);
const text=(path:string,en:string,nl:string,value="")=>field(path,value,"text",en,nl);
const tabs=["scenes","daylight","effects","gallery","create","lights"];
export const CARD_SECTIONS=["scenes","daylight","effects","gallery","create","lights","settings"] as const;
export type CardSection=typeof CARD_SECTIONS[number];
export function sectionEnabled(config:CardConfig,section:string) {
  return getPath(config,`sections.${section}`)!==false;
}
for(const [key,en,nl] of [
  ["scenes","Room scenes","Kamerscènes"],["daylight","Daylight","Daglicht"],["effects","Effects","Effecten"],
  ["gallery","Gallery","Galerij"],["create","Scene creator","Scènemaker"],["lights","Individual lights","Afzonderlijke lampen"],
  ["settings","Room settings","Kamerinstellingen"],
]) toggle(`sections.${key}`,true,en,nl);

field("target",{},"target","Target","Doel");
toggle("allow_target_switching",false,"Allow switching from the default room","Wisselen vanaf de standaardkamer toestaan");
select("show_target_switcher","auto",["auto","always","never"],"Target switcher","Kamerkeuze");
select("target_switcher_style","pills",["pills","dropdown","avatars"],"Switcher style","Keuzestijl");
select("view","full",["full","room","scenes","daylight","effects","gallery","lights","chips","scene"],"View","Weergave");
select("layout","default",["default","horizontal","vertical","strip","grid"],"Layout","Indeling");
toggle("fill_container",false,"Fill container","Container vullen");
select("density","comfortable",["compact","comfortable","spacious"],"Density","Dichtheid");
toggle("side_by_side",false,"Side by side","Naast elkaar");
toggle("header.show",true,"Show header","Kop tonen");
text("header.name","Name","Naam");field("header.icon","","icon","Icon","Pictogram");
select("header.icon_type","icon",["photo","icon","none"],"Icon type","Pictogramtype");
field("header.icon_color","auto","theme-colour","Icon colour","Pictogramkleur");
select("header.primary_info","name",["name","scene","none"],"Primary information","Hoofdinformatie");
select("header.secondary_info","scene_state",["scene_state","owner","brightness","kelvin","lights_on","none"],"Secondary information","Extra informatie");
select("header.background","none",["gradient","tint","photo","none"],"Background","Achtergrond");
for(const [key,en,nl] of [
  ["show_power","Power","Aan/uit"],["show_play","Play","Afspelen"],
  ["show_daylight_button","Daylight","Daglicht"],["show_brightness","Brightness","Helderheid"],
]) toggle(`header.${key}`,true,en,nl);
field("header.tap_action",{action:"scene-library",sl_action:"open-panel"},"action","Tap action","Tikactie");
field("header.hold_action",{action:"more-info"},"action","Hold action","Vasthoudactie");
field("header.double_tap_action",{action:"scene-library",sl_action:"toggle-daylight"},"action","Double tap","Dubbele tik");
toggle("chips.show",true,"Show chips","Chips tonen");
select("chips.alignment","start",["start","center","end","justify"],"Alignment","Uitlijning");
list("chips.items",["mode","now_playing"],"Chips","Chips",["mode","now_playing","manual","sleep","timer","lux","scene","daylight","effect","target","action","template"]);
const whenActionChip={path:"chips.items",includes:"action"};
field("chips.action.label","","text","Action chip label","Label actiechip",undefined,undefined,undefined,whenActionChip);
field("chips.action.icon","","icon","Action chip icon","Pictogram actiechip",undefined,undefined,undefined,whenActionChip);
field("chips.action.tap_action",{action:"none"},"action","Action chip tap action","Tikactie actiechip",undefined,undefined,undefined,whenActionChip);
field("chips.template.content","","textarea","Template chip (admin only, on demand)","Sjabloonchip (alleen beheerders, op aanvraag)",undefined,undefined,undefined,{path:"chips.items",includes:"template"});
toggle("tabs.show",true,"Show tabs","Tabbladen tonen");
select("tabs.style","icons",["icons","icons_label_active","icons_labels","segmented"],"Tab style","Tabbladstijl");
select("tabs.position","top",["top","bottom"],"Tab position","Tabbladpositie");
select("tabs.default","scenes",tabs,"Default tab","Starttabblad");
list("tabs.items",tabs,"Tabs","Tabbladen",tabs);
select("scenes.source","my_scenes",["my_scenes","favourites","pinned","recommended"],"Scene source","Scenebron");
field("scenes.pinned",[],"scene","Pinned scenes","Vastgezette scènes");
for(const [key,en,nl] of [
  ["show_daylight_tile","Daylight tile","Daglichttegel"],["show_recipes","Recipes","Lichtrecepten"],
  ["show_add_tile","Add tile","Toevoegtegel"],["show_names","Names","Namen"],
  ["show_play_overlay","Play overlay","Afspeelknop"],["show_favourite_badge","Favourite badge","Favorietenbadge"],
]) toggle(`scenes.${key}`,true,en,nl);
select("scenes.tile_style","mushroom",["round","square","mushroom"],"Tile style","Tegelstijl");
select("scenes.tile_size","small",["small","medium","large"],"Tile size","Tegelgrootte");
field("scenes.columns",4,"number","Columns (0 = auto)","Kolommen (0 = automatisch)",undefined,0,8);
field("scenes.rows",2,"number","Rows (0 = auto)","Rijen (0 = automatisch)",undefined,0,6);
select("scenes.tap_action","activate",["activate","play","edit","none"],"Tap action","Tikactie");
select("scenes.hold_action","edit",["activate","play","edit","none"],"Hold action","Vasthoudactie");
select("scenes.double_tap_action","play",["activate","play","edit","none"],"Double tap","Dubbele tik");
select("daylight.dial_size","medium",["small","medium","large"],"Dial size","Wijzerplaatgrootte");
for(const [key,en,nl] of [
  ["show_sleep","Sleep","Slapen"],["show_intensity","Intensity","Intensiteit"],
  ["show_routines","Routines","Routines"],["show_resume","Resume","Hervatten"],
  ["show_curve_source","Curve source","Curvebron"],
]) toggle(`daylight.${key}`,true,en,nl);
select("daylight.allow_settings","admin",["admin","everyone","never"],"Settings access","Instellingentoegang");
list("effects.items",[],"Effects (empty = all)","Effecten (leeg = alle)",["candle","fireplace","sparkle","prism","opal","underwater","cosmos","thunderstorm","breathe","party-pulse","glisten","enchant","sunbeam","colour-loop","random"]);
for(const [key,en,nl] of [
  ["show_variants","Variants","Varianten"],["show_base_colour","Base colour","Basiskleur"],
  ["show_speed","Speed","Snelheid"],["show_brightness","Brightness","Helderheid"],
]) toggle(`effects.${key}`,true,en,nl);
const GALLERY_ROWS=["for_this_room","in_season","favourites","moods","occasions","styles","categories"];
list("gallery.rows",GALLERY_ROWS,"Gallery rows","Galerijrijen",GALLERY_ROWS);
export function galleryRows(value:unknown):string[] {
  if(!Array.isArray(value)) return GALLERY_ROWS;
  return [...new Set(value.filter((row):row is string=>typeof row==="string"&&row!=="recipes")
    .map(row=>row==="fan_favourites"?"favourites":row))];
}
list("gallery.categories",[],"Categories (empty = all)","Categorieën (leeg = alle)");
for(const [key,en,nl] of [
  ["show_search","Search","Zoeken"],["allow_add","Add scenes","Scènes toevoegen"],
  ["allow_multi_room_add","Multiple rooms","Meerdere kamers"],["allow_preview","Preview","Voorbeeld"],
]) toggle(`gallery.${key}`,true,en,nl);
for(const [key,en,nl] of [
  ["allow_custom","Custom scenes","Eigen scènes"],["allow_photo","Photo scenes","Fotoscènes"],
  ["allow_effects_per_light","Per-light effects","Effecten per lamp"],
]) toggle(`create.${key}`,true,en,nl);
toggle("lights.show",true,"Show lights","Lampen tonen");
select("lights.style","mushroom",["cards","avatars","mushroom"],"Light style","Lampstijl");
field("lights.include",[],"entity","Include only these lights","Alleen deze lampen opnemen");
field("lights.exclude",[],"entity","Exclude lights","Lampen uitsluiten");
toggle("lights.use_light_color",true,"Use the light's colour","Lampkleur gebruiken");
toggle("lights.show_brightness",true,"Show brightness control","Helderheid tonen");
toggle("lights.show_temperature",true,"Show colour temperature control","Kleurtemperatuur tonen");
toggle("lights.show_colour",true,"Show colour control","Kleurbediening tonen");
toggle("lights.collapsible_controls",false,"Collapse individual light controls","Lampbediening inklappen");
for(const [key,en,nl] of [
  ["show_owner_badge","Owner badge","Eigenaarsbadge"],["show_capability_badge","Capability badge","Mogelijkhedenbadge"],
  ["show_recent_colours","Recent colours","Recente kleuren"],
]) toggle(`lights.${key}`,true,en,nl);
select("lights.tap_action","toggle",["toggle","light-sheet","none"],"Light tap","Lamptik");
select("lights.hold_action","light-sheet",["toggle","light-sheet","none"],"Light hold","Lamp vasthouden");
toggle("controls.show",true,"Show controls","Bediening tonen");
toggle("controls.collapsible_controls",true,"Collapsible controls","Inklapbare bediening");
list("controls.items",["brightness","color_temp","color","speed"],"Controls","Bediening",["brightness","color_temp","color","speed"]);
select("controls.slider_style","mushroom",["pill","mushroom","hue"],"Slider style","Schuifregelaarstijl");
select("now_playing.scope","target",["target","home"],"Playback scope","Afspeelbereik");
toggle("now_playing.show_stop",true,"Stop button","Stopknop");
toggle("timer.show_button",true,"Timer button","Timerknop");
list("timer.presets",[5,15,30,60],"Timer minutes","Timerminuten");
select("timer.end_action","flash",TIMER_END_ACTIONS,"Timer end action","Timereindactie");
field("timer.colour",DEFAULT_TIMER_COLOUR,"colour","Timer end colour","Timereindkleur",
  undefined,undefined,undefined,{path:"timer.end_action",equals:"colour"});
select("appearance.theme_tokens","auto",["auto","mushroom","ha"],"Theme tokens","Themawaarden");
text("appearance.corner_radius","Corner radius","Hoekstraal","theme");
select("appearance.shape","circle",["circle","rounded_square"],"Shape","Vorm");
toggle("appearance.animate",true,"Animation","Animatie");
select("appearance.image_quality","thumb",["thumb","card"],"Image quality","Beeldkwaliteit");
toggle("access.hide_admin_settings_for_non_admins",true,"Hide admin settings","Beheerinstellingen verbergen");
toggle("access.read_only",false,"Read only","Alleen lezen");
field("scene","","scene","Featured scene","Uitgelichte scène");
toggle("show_play",true,"Play button","Afspeelknop");
toggle("dynamic",false,"Dynamic","Dynamisch");
field("speed",3,"number","Speed","Snelheid",undefined,1,5);
field("brightness",100,"number","Brightness","Helderheid",undefined,0,100);
select("brightness_mode","scene",["scene","keep","only_on"],"Brightness mode","Helderheidsmodus");
select("tile_style","mushroom",["round","mushroom","picture"],"Scene tile","Scenetegel");
toggle("show_header",true,"Show header","Kop tonen");
toggle("show_lights",true,"Show lights","Lampen tonen");

export const CARD_SCHEMA:readonly Field[]=fields;
export type CardConfig=Record<string,unknown>;
export const CARD_VIEWS={room:"room",scene:"scene",daylight:"daylight",effect:"effects",chips:"chips",gallery:"gallery"} as const;
function cardView(config:CardConfig) {
  if(typeof config.view==="string") return config.view;
  for(const [suffix,view] of Object.entries(CARD_VIEWS)) {
    if(config.type===`custom:scene-library-${suffix}-card`) return view;
  }
  return "full";
}
export const PRESETS:Record<string,CardConfig>={
  full:{view:"full"},room:{view:"room"},scenes:{view:"scenes",header:{show:false}},
  daylight:{view:"daylight"},chips:{view:"chips",header:{show:false}},
  wall:{view:"full",side_by_side:true,density:"spacious",fill_container:true},
};
export function getPath(config:CardConfig,path:string):unknown {
  let value:unknown=config;
  for(const key of path.split(".")) {
    if(!value||typeof value!=="object"||Array.isArray(value)) return undefined;
    value=(value as CardConfig)[key];
  }
  return value;
}
export function isFieldVisible(config:CardConfig,field:Field) {
  const condition=field.visible;
  if(!condition) return true;
  const value=getPath(config,condition.path);
  return "includes" in condition?Array.isArray(value)&&value.includes(condition.includes):value===condition.equals;
}
export function setPath(config:CardConfig,path:string,value:unknown) {
  const keys=path.split("."),result=structuredClone(config);
  let object=result;
  for(const key of keys.slice(0,-1)) {
    const existing=object[key];
    if(!existing||typeof existing!=="object"||Array.isArray(existing)) object[key]={};
    object=object[key] as CardConfig;
  }
  object[keys.at(-1)!]=value;
  return result;
}
export function migrateConfig(input:CardConfig):CardConfig {
  let config=structuredClone(input);
  if(Array.isArray(config.tabs)) config.tabs={items:config.tabs};
  if(config.show_header===false&&getPath(config,"header.show")===undefined)config=setPath(config,"header.show",false);
  if(config.show_lights===false||getPath(config,"lights.show")===false) {
    if(getPath(config,"sections.lights")===undefined)config=setPath(config,"sections.lights",false);
    if(config.lights&&typeof config.lights==="object"&&!Array.isArray(config.lights))delete (config.lights as CardConfig).show;
  }
  delete config.show_header;
  delete config.show_lights;
  if(config.columns!==undefined) { config=setPath(config,"scenes.columns",config.columns);delete config.columns; }
  if(config.show_now_playing!==undefined) {
    const chips=getPath(config,"chips.items");
    const items=Array.isArray(chips)?chips:["mode"];
    config=setPath(config,"chips.items",config.show_now_playing?[...new Set([...items,"now_playing"])]:items.filter(item=>item!=="now_playing"));
    delete config.show_now_playing;
  }
  if(getPath(config,"scenes.columns")==="auto") config=setPath(config,"scenes.columns",0);
  if(getPath(config,"scenes.rows")==="auto") config=setPath(config,"scenes.rows",0);
  const rows=getPath(config,"gallery.rows");
  if(Array.isArray(rows)&&(rows.includes("fan_favourites")||rows.includes("recipes")))
    config=setPath(config,"gallery.rows",galleryRows(rows));
  config.config_version=2;
  return config;
}
export function resolveConfig(input:CardConfig):CardConfig {
  let config=migrateConfig(input);
  const view=cardView(config);
  for(const field of CARD_SCHEMA) if(getPath(config,field.path)===undefined)
    config=setPath(config,field.path,field.path==="view"?view:structuredClone(field.default));
  return config;
}
export function nonDefaults(input:CardConfig):CardConfig {
  const config=migrateConfig(input);
  const defaultView=cardView({type:config.type});
  function prune(object:CardConfig,prefix=""):CardConfig {
    const result:CardConfig={};
    for(const [key,value] of Object.entries(object)) {
      const path=prefix?`${prefix}.${key}`:key,field=CARD_SCHEMA.find(field=>field.path===path);
      if(field && JSON.stringify(value)===JSON.stringify(path==="view"?defaultView:field.default)) continue;
      if(!field&&value&&typeof value==="object"&&!Array.isArray(value)) {
        const nested=prune(value as CardConfig,path);if(Object.keys(nested).length) result[key]=nested;
      } else result[key]=value;
    }
    return result;
  }
  return prune(config);
}
export function unknownKeys(config:CardConfig,prefix=""):string[] {
  return Object.entries(config).flatMap(([key,value])=>{
    const path=prefix?`${prefix}.${key}`:key;
    if(["type","config_version","visibility","grid_options"].includes(path)||CARD_SCHEMA.some(field=>field.path===path)) return [];
    if(value&&typeof value==="object"&&!Array.isArray(value)) return unknownKeys(value as CardConfig,path);
    return [path];
  });
}
export function validateConfig(config:CardConfig):string[] {
  return CARD_SCHEMA.flatMap(field=>{
    const value=getPath(config,field.path);
    if(value===undefined) return [];
    if(field.control==="select"&&!field.options?.includes(String(value))) return [field.path];
    if(field.control==="toggle"&&typeof value!=="boolean") return [field.path];
    if(field.control==="colour"&&!isHexColour(value)) return [field.path];
    if(field.control==="number"&&(typeof value!=="number"||!Number.isFinite(value)||value<(field.min??-Infinity)||value>(field.max??Infinity))) return [field.path];
    return [];
  });
}
