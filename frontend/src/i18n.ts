const en = {
  scenes:"Scenes", gallery:"Gallery", lights:"Lights", daylight:"Daylight", effects:"Effects",
  create:"Create", settings:"Settings", save:"Save", cancel:"Cancel", delete:"Delete", search:"Search",
  play:"Play", stop:"Stop", preview:"Preview", add:"Add", favourites:"Favourites", credits:"Credits",
  brightness:"Brightness", speed:"Speed", target:"Room", resume:"Resume", sleep:"Sleep",
  recipes:"Light recipes", recommended:"For this room", seasons:"In season", all:"All",
  only_on:"Already on", copy:"Copy action", photo:"Photo", name:"Name", colour:"Colour",
};
const nl:Record<keyof typeof en,string> = {
  scenes:"Scenes", gallery:"Galerij", lights:"Lampen", daylight:"Daglicht", effects:"Effecten",
  create:"Maken", settings:"Instellingen", save:"Opslaan", cancel:"Annuleren", delete:"Verwijderen", search:"Zoeken",
  play:"Afspelen", stop:"Stoppen", preview:"Voorbeeld", add:"Toevoegen", favourites:"Favorieten", credits:"Bronnen",
  brightness:"Helderheid", speed:"Snelheid", target:"Kamer", resume:"Hervatten", sleep:"Slapen",
  recipes:"Lichtrecepten", recommended:"Voor deze kamer", seasons:"In het seizoen", all:"Alles",
  only_on:"Al aan", copy:"Actie kopieren", photo:"Foto", name:"Naam", colour:"Kleur",
};
export type TranslationKey = keyof typeof en;
export function t(language:string|undefined, key:TranslationKey) {
  return (language?.startsWith("nl") ? nl : en)[key];
}
