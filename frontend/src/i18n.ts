const en = {
  scenes:"Scenes", gallery:"Gallery", lights:"Lights", daylight:"Daylight", effects:"Effects",
  create:"Create", settings:"Settings", save:"Save", cancel:"Cancel", delete:"Delete", search:"Search",
  play:"Play", stop:"Stop", preview:"Preview", add:"Add", favourites:"Favourites", credits:"Credits",
  brightness:"Brightness", speed:"Speed", target:"Room", resume:"Resume", sleep:"Sleep",
  recipes:"Light recipes", recommended:"For this room", seasons:"In season", all:"All",
  only_on:"Already on", copy:"Copy action", photo:"Photo", name:"Name", colour:"Colour",
  fan_favourites:"Fan favourites",moods:"Moods",occasions:"Occasions",styles:"Styles",rooms:"Rooms",selected:"Selected",
};
const nl:Record<keyof typeof en,string> = {
  scenes:"Scenes", gallery:"Galerij", lights:"Lampen", daylight:"Daglicht", effects:"Effecten",
  create:"Maken", settings:"Instellingen", save:"Opslaan", cancel:"Annuleren", delete:"Verwijderen", search:"Zoeken",
  play:"Afspelen", stop:"Stoppen", preview:"Voorbeeld", add:"Toevoegen", favourites:"Favorieten", credits:"Bronnen",
  brightness:"Helderheid", speed:"Snelheid", target:"Kamer", resume:"Hervatten", sleep:"Slapen",
  recipes:"Lichtrecepten", recommended:"Voor deze kamer", seasons:"In het seizoen", all:"Alles",
  only_on:"Al aan", copy:"Actie kopieren", photo:"Foto", name:"Naam", colour:"Kleur",
  fan_favourites:"Publieksfavorieten",moods:"Stemmingen",occasions:"Gelegenheden",styles:"Stijlen",rooms:"Kamers",selected:"Geselecteerd",
};
export type TranslationKey = keyof typeof en;
export function t(language:string|undefined, key:TranslationKey) {
  return (language?.startsWith("nl") ? nl : en)[key];
}
const tagNames:Record<string,[string,string]>={
  everyday:["Everyday","Dagelijks"],daylight:["Daylight","Daglicht"],effects:["Effects","Effecten"],sunsets:["Sunsets","Zonsondergangen"],
  ocean:["Ocean","Oceaan"],forest:["Forest","Bos"],mountains:["Mountains","Bergen"],cities:["Cities","Steden"],space:["Space","Ruimte"],
  seasons:["Seasons","Seizoenen"],holidays:["Holidays","Feestdagen"],flowers:["Flowers","Bloemen"],relax:["Relax","Ontspanning"],
  party:["Party","Feest"],art:["Art","Kunst"],food:["Food","Eten"],travel:["Travel","Reizen"],kids:["Kids","Kinderen"],
  cozy:["Cozy","Gezellig"],calm:["Calm","Rustig"],energize:["Energize","Energiek"],focus:["Focus","Focus"],romantic:["Romantic","Romantisch"],
  playful:["Playful","Speels"],dreamy:["Dreamy","Dromerig"],nature:["Nature","Natuur"],city:["City","Stad"],
  pastel:["Pastel","Pastel"],vivid:["Vivid","Levendig"],white:["White","Wit"],
};
export function tagName(language:string,tag:string){return tagNames[tag]?.[language.startsWith("nl")?1:0]??tag;}
