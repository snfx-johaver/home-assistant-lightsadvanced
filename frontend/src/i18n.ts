const en = {
  scenes:"Scenes", gallery:"Gallery", lights:"Lights", daylight:"Daylight", effects:"Effects",
  create:"Create", settings:"Settings", save:"Save", cancel:"Cancel", delete:"Delete", search:"Search",
  play:"Play", stop:"Stop", playing:"Playing", idle:"Idle", lights_on:"lights on", preview:"Preview", add:"Add", favourites:"Favourites", credits:"Credits",
  brightness:"Brightness", speed:"Speed", target:"Room", resume:"Resume", sleep:"Sleep", variants:"Variants",
  recipes:"Light recipes", recommended:"For this room", seasons:"In season", all:"All",
  only_on:"Already on", copy:"Copy action", photo:"Photo", name:"Name", colour:"Colour", owner:"Owner", temperature:"Colour temperature",
  fan_favourites:"Fan favourites",moods:"Moods",occasions:"Occasions",styles:"Styles",rooms:"Rooms",selected:"Selected",
  undo:"Undo",up:"Up",down:"Down",power:"Power",
  crop_horizontal:"Horizontal crop",crop_vertical:"Vertical crop",height:"Height",
  canvas_unavailable:"Image editing is unavailable",webp_unavailable:"WebP conversion is unavailable",
  confirm_action:"Confirm action",unsupported_url:"Unsupported URL protocol",domain_service:"Enter domain.service",
  unsupported_action:"Unsupported action",no_scenes:"No scenes available",unsupported_sl_action:"Unsupported Scene Library action",
  target_unavailable:"Selected room is unavailable",
  scene_edit_unavailable:"This scene is not saved in the selected room",
  edit_scene:"Edit scene", dynamic:"Dynamic", default_scene_name:"Leave blank to use the original scene name",
  dynamic_unavailable:"Dynamic playback requires a palette or effect",
  invalid_light_settings:"Check the per-light colour, temperature and brightness",
  scene_brightness:"Scene brightness (%)", default_brightness:"Leave blank to use scene brightness",
  invalid_playback_settings:"Check brightness and speed", brightness_mode:"Brightness mode",
  migration_partial:"Partial brightness and colour control is not equivalent yet.",
  migration_compatibility:"Compatibility, sun, daylight saving time and polar cases still need testing.",
  migration_rewrite:"Automations and scripts are not rewritten until compatibility is verified.",
  blueprint_mimic:"Mimic presence",blueprint_arrive:"Arrive and leave",blueprint_sun:"Sun routine",
  spatial_spread:"Spatial colour spread",
  location_confirmation:"Confirm the Home Assistant home location for sunset-anchored time slots. Save the profile to apply.",
  confirm_location:"Confirm home location",location_missing:"Home location unavailable; sunset anchors are disabled.",
};
const nl:Record<keyof typeof en,string> = {
  scenes:"Scènes", gallery:"Galerij", lights:"Lampen", daylight:"Daglicht", effects:"Effecten",
  create:"Maken", settings:"Instellingen", save:"Opslaan", cancel:"Annuleren", delete:"Verwijderen", search:"Zoeken",
  play:"Afspelen", stop:"Stoppen", playing:"Bezig", idle:"Inactief", lights_on:"lampen aan", preview:"Voorbeeld", add:"Toevoegen", favourites:"Favorieten", credits:"Bronnen",
  brightness:"Helderheid", speed:"Snelheid", target:"Kamer", resume:"Hervatten", sleep:"Slapen", variants:"Varianten",
  recipes:"Lichtrecepten", recommended:"Voor deze kamer", seasons:"In het seizoen", all:"Alles",
  only_on:"Al aan", copy:"Actie kopiëren", photo:"Foto", name:"Naam", colour:"Kleur", owner:"Eigenaar", temperature:"Kleurtemperatuur",
  fan_favourites:"Publieksfavorieten",moods:"Stemmingen",occasions:"Gelegenheden",styles:"Stijlen",rooms:"Kamers",selected:"Geselecteerd",
  undo:"Ongedaan maken",up:"Omhoog",down:"Omlaag",power:"Aan/uit",
  crop_horizontal:"Horizontaal bijsnijden",crop_vertical:"Verticaal bijsnijden",height:"Hoogte",
  canvas_unavailable:"Afbeeldingen bewerken is niet beschikbaar",webp_unavailable:"WebP-conversie is niet beschikbaar",
  confirm_action:"Actie bevestigen",unsupported_url:"Niet-ondersteund URL-protocol",domain_service:"Vul domein.actie in",
  unsupported_action:"Niet-ondersteunde actie",no_scenes:"Geen scènes beschikbaar",unsupported_sl_action:"Niet-ondersteunde actie van Scenebibliotheek",
  target_unavailable:"Geselecteerde kamer is niet beschikbaar",
  scene_edit_unavailable:"Deze scène is niet opgeslagen in de geselecteerde kamer",
  edit_scene:"Scène bewerken", dynamic:"Dynamisch", default_scene_name:"Laat leeg om de oorspronkelijke scenenaam te gebruiken",
  dynamic_unavailable:"Dynamisch afspelen vereist een palet of effect",
  invalid_light_settings:"Controleer de kleur, kleurtemperatuur en helderheid per lamp",
  scene_brightness:"Scènehelderheid (%)", default_brightness:"Laat leeg om de scènehelderheid te gebruiken",
  invalid_playback_settings:"Controleer helderheid en snelheid", brightness_mode:"Helderheidsmodus",
  migration_partial:"Gedeeltelijke helderheids- en kleurregeling werkt nog niet hetzelfde.",
  migration_compatibility:"Compatibiliteit, zon, zomer- en wintertijd en poolgebieden moeten nog worden getest.",
  migration_rewrite:"Automatiseringen en scripts worden niet aangepast totdat compatibiliteit is gecontroleerd.",
  blueprint_mimic:"Aanwezigheid nabootsen",blueprint_arrive:"Aankomst en vertrek",blueprint_sun:"Zonroutine",
  spatial_spread:"Ruimtelijke kleurverdeling",
  location_confirmation:"Bevestig de thuislocatie van Home Assistant voor tijdvakken gekoppeld aan zonsondergang. Sla het profiel op om toe te passen.",
  confirm_location:"Thuislocatie bevestigen",location_missing:"Thuislocatie niet beschikbaar; koppelingen aan zonsondergang zijn uitgeschakeld.",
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

const daylightNames:Record<string,[string,string]>={
  min_brightness:["Minimum brightness","Minimumhelderheid"],max_brightness:["Maximum brightness","Maximumhelderheid"],
  min_color_temp:["Minimum temperature","Minimumkleurtemperatuur"],max_color_temp:["Maximum temperature","Maximumkleurtemperatuur"],
  prefer_rgb_color:["Prefer RGB","RGB gebruiken"],use_xy_for_color_temp:["Use xy for temperature","Xy voor kleurtemperatuur"],
  brightness_mode:["Brightness curve","Helderheidscurve"],brightness_mode_time_dark:["Brightness dark time","Helderheid donkere tijd"],
  brightness_mode_time_light:["Brightness light time","Helderheid lichte tijd"],color_temp_mode:["Temperature curve","Kleurtemperatuurcurve"],
  color_temp_mode_time_dark:["Temperature dark time","Kleurtemperatuur donkere tijd"],color_temp_mode_time_light:["Temperature light time","Kleurtemperatuur lichte tijd"],
  curve_source:["Curve source","Curvebron"],auto_adjust_sunset:["Adjust to sunset","Aanpassen aan zonsondergang"],
  sunrise_time:["Sunrise time","Tijd zonsopkomst"],min_sunrise_time:["Earliest sunrise","Vroegste zonsopkomst"],
  max_sunrise_time:["Latest sunrise","Laatste zonsopkomst"],sunrise_offset:["Sunrise offset","Verschuiving zonsopkomst"],
  sunset_time:["Sunset time","Tijd zonsondergang"],min_sunset_time:["Earliest sunset","Vroegste zonsondergang"],
  max_sunset_time:["Latest sunset","Laatste zonsondergang"],sunset_offset:["Sunset offset","Verschuiving zonsondergang"],
  sleep_brightness:["Sleep brightness","Slaaphelderheid"],sleep_rgb_or_color_temp:["Sleep colour type","Slaapkleurtype"],
  sleep_color_temp:["Sleep temperature","Slaapkleurtemperatuur"],sleep_transition:["Sleep transition","Slaapovergang"],
  transition_until_sleep:["Transition to sleep","Overgang naar slaap"],intensity_floor:["Intensity floor","Intensiteitsminimum"],
  interval:["Interval","Interval"],transition:["Transition","Overgang"],initial_transition:["Initial transition","Eerste overgang"],
  adapt_delay:["Adapt delay","Aanpassingsvertraging"],only_once:["Only once","Eenmalig"],
  take_over_control:["Detect manual control","Handmatige bediening detecteren"],take_over_control_mode:["Manual control mode","Handmatige bedieningsmodus"],
  detect_non_ha_changes:["Detect device changes","Apparaatwijzigingen detecteren"],detect_color_mode_changes:["Detect colour mode changes","Kleurmoduswijzigingen detecteren"],
  autoreset_control_seconds:["Manual reset delay","Hersteltijd handmatige bediening"],adapt_only_on_bare_turn_on:["Adapt bare turn-on only","Alleen zonder extra instellingen"],
  manual_control_on_external_turn_on:["Manual on external turn-on","Handmatig bij extern inschakelen"],
  reset_manual_control_on_sleep_mode_change:["Reset on sleep change","Herstellen bij slaapwijziging"],
  intercept:["Intercept turn-on","Inschakelen onderscheppen"],multi_light_intercept:["Intercept multiple lights","Meerdere lampen onderscheppen"],
  separate_turn_on_commands:["Separate commands","Afzonderlijke opdrachten"],send_split_delay:["Split command delay","Pauze tussen opdrachten"],
  skip_redundant_commands:["Skip redundant commands","Dubbele opdrachten overslaan"],include_config_in_attributes:["Show configuration","Configuratie tonen"],
  expand_light_groups:["Expand light groups","Lampgroepen uitvouwen"],lux_sensor:["Lux sensor","Luxsensor"],
  low_lux:["Low lux","Lage luxwaarde"],high_lux:["High lux","Hoge luxwaarde"],daylight_max_brightness:["Daylight brightness cap","Daglichthelderheidslimiet"],
  weather_entity:["Weather entity","Weerentiteit"],cloudy_boost:["Cloudy boost","Extra bij bewolking"],brightness_offset:["Brightness offset","Helderheidscorrectie"],
  kelvin_offset:["Temperature offset","Kleurtemperatuurcorrectie"],schedule_entity:["Schedule entity","Schema-entiteit"],turn_off_at_minimum:["Off at minimum","Uit op minimum"],
  wake_up:["Wake up","Wakker worden"],wind_down:["Wind down","Tot rust komen"],
};
const daylightValues:Record<string,[string,string]>={
  default:["Default","Standaard"],linear:["Linear","Lineair"],tanh:["Smooth","Geleidelijk"],
  sun:["Sun","Zon"],timeslots:["Time slots","Tijdvakken"],color_temp:["Temperature","Kleurtemperatuur"],
  rgb_color:["RGB colour","RGB-kleur"],sleep:["Sleep","Slaap"],minimum:["Minimum","Minimum"],
  pause_all:["Pause all","Alles pauzeren"],pause_changed:["Pause changed","Wijzigingen pauzeren"],
};
export function daylightName(language:string,key:string) {
  return daylightNames[key]?.[language.startsWith("nl")?1:0]??key.replaceAll("_"," ");
}
export function daylightValue(language:string,value:string) {
  return daylightValues[value]?.[language.startsWith("nl")?1:0]??value;
}
