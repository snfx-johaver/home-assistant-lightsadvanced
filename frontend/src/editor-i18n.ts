const choices:Record<string,[string,string]>={
  action:["Action","Actie"],activate:["Activate","Activeren"],admin:["Administrators","Beheerders"],
  always:["Always","Altijd"],auto:["Automatic","Automatisch"],avatars:["Avatars","Avatars"],
  bottom:["Bottom","Onder"],brightness:["Brightness","Helderheid"],card:["Card","Kaart"],
  cards:["Cards","Kaarten"],categories:["Categories","Categorieën"],category:["Category","Categorie"],center:["Center","Midden"],
  chips:["Chips","Chips"],circle:["Circle","Cirkel"],color:["Colour","Kleur"],colour:["Colour","Kleur"],
  color_temp:["Colour temperature","Kleurtemperatuur"],comfortable:["Comfortable","Comfortabel"],
  compact:["Compact","Compact"],create:["Create","Maken"],daylight:["Daylight","Daglicht"],
  default:["Default","Standaard"],dropdown:["Dropdown","Keuzelijst"],edit:["Edit","Bewerken"],
  effect:["Effect","Effect"],effects:["Effects","Effecten"],end:["End","Einde"],
  everyone:["Everyone","Iedereen"],
  favourites:["Favourites","Favorieten"],flash:["Flash","Knipperen"],for_this_room:["For this room","Voor deze kamer"],
  full:["Full","Volledig"],gallery:["Gallery","Galerij"],gradient:["Gradient","Kleurverloop"],grid:["Grid","Raster"],
  ha:["Home Assistant","Home Assistant"],home:["Home","Hele huis"],horizontal:["Horizontal","Horizontaal"],
  hue:["Hue style","Hue-stijl"],icon:["Icon","Pictogram"],icons:["Icons","Pictogrammen"],
  icons_label_active:["Active label","Actief label"],icons_labels:["Icons and labels","Pictogrammen en labels"],
  in_season:["In season","In het seizoen"],justify:["Justified","Uitgevuld"],keep:["Keep brightness","Helderheid behouden"],
  kelvin:["Kelvin","Kelvin"],large:["Large","Groot"],"light-sheet":["Light controls","Lampbediening"],
  lights:["Lights","Lampen"],lights_on:["Lights on","Lampen aan"],lux:["Illuminance","Lichtsterkte"],
  manual:["Manual","Handmatig"],medium:["Medium","Gemiddeld"],mode:["Mode","Modus"],moods:["Moods","Stemmingen"],
  mushroom:["Mushroom style","Mushroom-stijl"],my_scenes:["My scenes","Mijn scènes"],name:["Name","Naam"],
  never:["Never","Nooit"],none:["None","Geen"],now_playing:["Now playing","Nu actief"],
  occasions:["Occasions","Gelegenheden"],off:["Off","Uit"],on:["On","Aan"],only_on:["Only lights on","Alleen lampen die aan zijn"],
  owner:["Owner","Eigenaar"],photo:["Photo","Foto"],picture:["Picture","Afbeelding"],pill:["Pill","Pil"],
  pills:["Pills","Pillen"],pinned:["Pinned","Vastgezet"],play:["Play","Afspelen"],
  recommended:["Recommended","Aanbevolen"],room:["Room","Kamer"],
  round:["Round","Rond"],rounded_square:["Rounded square","Afgerond vierkant"],scene:["Scene","Scène"],
  scene_state:["Scene status","Scènestatus"],scenes:["Scenes","Scènes"],segmented:["Segmented","Segmenten"],
  sleep:["Sleep","Slapen"],small:["Small","Klein"],spacious:["Spacious","Ruim"],speed:["Speed","Snelheid"],
  square:["Square","Vierkant"],start:["Start","Begin"],strip:["Strip","Strook"],styles:["Styles","Stijlen"],target:["Target","Doel"],
  template:["Template","Sjabloon"],thumb:["Thumbnail","Miniatuur"],timer:["Timer","Timer"],tint:["Tint","Tint"],
  toggle:["Toggle","Omschakelen"],top:["Top","Boven"],vertical:["Vertical","Verticaal"],
  candle:["Candle","Kaars"],fireplace:["Fireplace","Open haard"],sparkle:["Sparkle","Fonkel"],
  prism:["Prism","Prisma"],opal:["Opal","Opaal"],underwater:["Underwater","Onderwater"],
  cosmos:["Cosmos","Kosmos"],thunderstorm:["Thunderstorm","Onweer"],breathe:["Breathe","Ademen"],
  "party-pulse":["Party Pulse","Feestpuls"],glisten:["Glisten","Glinsteren"],enchant:["Enchant","Betovering"],
  sunbeam:["Sunbeam","Zonnestraal"],"colour-loop":["Colour loop","Kleurencyclus"],random:["Random","Willekeurig"],
  "scene-library":["Scene Library","Scenebibliotheek"],"more-info":["More info","Meer informatie"],
  navigate:["Navigate","Navigeren"],url:["URL","URL"],"perform-action":["Perform action","Actie uitvoeren"],
  assist:["Assist","Assist"],stop:["Stop","Stoppen"],"toggle-daylight":["Toggle Daylight","Daglicht omschakelen"],
  "toggle-sleep":["Toggle sleep","Slaapstand omschakelen"],resume:["Resume","Hervatten"],
  "open-panel":["Open panel","Paneel openen"],"open-sheet":["Open sheet","Venster openen"],
  "random-scene":["Random scene","Willekeurige scène"],wall:["Wall panel","Wandpaneel"],
  classic:["Classic","Klassiek"],rose:["Rose","Roos"],ocean:["Ocean","Oceaan"],
  forest:["Forest","Bos"],"blue-flame":["Blue flame","Blauwe vlam"],emerald:["Emerald","Smaragd"],
};
const sections:Record<string,[string,string]>={
  layout:["Layout","Indeling"],header:["Header","Kop"],chips:["Chips","Chips"],
  tabs:["Tabs","Tabbladen"],scenes:["Scenes","Scènes"],daylight:["Daylight","Daglicht"],
  effects:["Effects","Effecten"],gallery:["Gallery","Galerij"],create:["Create","Maken"],
  lights:["Lights","Lampen"],controls:["Controls","Bediening"],now_playing:["Now playing","Nu actief"],
  timer:["Timer","Timer"],appearance:["Appearance","Uiterlijk"],access:["Access","Toegang"],
};
const actionFields:Record<string,[string,string]>={
  entity:["Entity","Entiteit"],scene:["Scene","Scène"],navigation_path:["Navigation path","Navigatiepad"],
  url_path:["URL","URL"],perform_action:["Action","Actie"],path:["Panel path","Paneelpad"],
  sheet:["Sheet","Venster"],minutes:["Minutes","Minuten"],end_action:["End action","Eindactie"],
  confirmation:["Confirmation","Bevestiging"],colour:["End colour","Eindkleur"],
  from:["Scene source","Scenebron"],category:["Category","Categorie"],
};
function translate(language:string,value:[string,string]) {return value[language.startsWith("nl")?1:0];}
export function choiceName(language:string,value:string) {
  return choices[value]?translate(language,choices[value]):value.replaceAll("_"," ").replaceAll("-"," ");
}
export function hasChoiceName(value:string) {return value in choices;}
export function sectionName(language:string,value:string) {
  return sections[value]?translate(language,sections[value]):value;
}
export function actionFieldName(language:string,value:string) {
  return actionFields[value]?translate(language,actionFields[value]):value;
}
