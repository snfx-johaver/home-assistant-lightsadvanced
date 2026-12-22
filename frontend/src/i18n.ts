import type { Hass } from "./types";

const en = {
  request_failed:"Scene Library request failed",
  scenes:"Scenes", gallery:"Gallery", lights:"Lights", daylight:"Daylight", effects:"Effects",
  create:"Create", settings:"Settings", save:"Save", cancel:"Cancel", close:"Close", delete:"Delete", search:"Search",
  admin_settings_required:"These settings require a Home Assistant administrator.",
  play:"Play", stop:"Stop", playing:"Playing", idle:"Idle", lights_on:"lights on", preview:"Preview", add:"Add", favourites:"Favourites",
  brightness:"Brightness", speed:"Speed", target:"Room", resume:"Resume", sleep:"Sleep", variants:"Variants",
  default_scenes:"Default scenes", recommended:"For this room", seasons:"In season", all:"All", all_scenes:"All scenes",
  room_default_help:"Adds to rooms with starter scenes enabled. Unchecking keeps existing room copies.",
  only_on:"Already on", copy:"Copy action", photo:"Photo", name:"Name", colour:"Colour", owner:"Owner", temperature:"Colour temperature",
  copy_play:"Copy dynamic action", copy_effect:"Copy effect action", copy_timer:"Copy timer action",
  playback_settings:"Playback settings",
  scene_options:"Scene options",activate_scene:"Activate scene",
  daylight_active:"Daylight active",stop_daylight:"Stop Daylight",daylight_intensity:"Daylight intensity",
  controls:"Controls", migration_notes:"Migration notes",
  daylight_group_limits:"Brightness and colour limits", daylight_group_curves:"Daylight curves",
  daylight_group_sun:"Sunrise and sunset", daylight_group_sleep:"Sleep settings",
  daylight_group_timing:"Timing and transitions", daylight_group_manual:"Manual control",
  daylight_group_commands:"Light commands", daylight_group_environment:"Lux, weather and schedule",
  template_chip_loading:"Rendering template...",
  template_chip_render:"Render template",
  template_chip_read_only:"Template unavailable in read-only mode",
  template_chip_admin:"Template requires a Home Assistant administrator",
  template_chip_error:"Home Assistant could not render the template",
  filters:"Filters",categories:"Categories",moods:"Moods",occasions:"Occasions",styles:"Styles",rooms:"Rooms",selected:"Selected",
  scene_navigation:"Scene Library navigation",toggle_navigation:"Toggle menu",other_targets:"Other targets",browse_scenes:"Browse scenes",
  undo:"Undo",up:"Up",down:"Down",power:"Power",
  timer:"Timer",minutes:"min",scene:"Scene",photo_required:"Choose a photo to create a scene",
  invalid_timer_colour:"Timer end colour must use #RRGGBB",
  timer_custom_duration:"Custom duration (min)",start_timer:"Start timer",
  lights_off:"Lights off",lights_unavailable:"Lights unavailable",timer_active:"Running",
  timer_presets:"Duration presets",timer_finishes:"Ends at",timer_not_running:"No timer running",
  timer_end_label:"When it ends",timer_end_flash:"Flash lights that are on",timer_end_off:"Turn off lights",
  timer_end_scene:"Activate scene",timer_end_colour:"Set light colour",replace_timer:"Replace timer",
  timer_automation:"Automation",timer_copy_yaml:"Copy action YAML",timer_yaml_copied:"Action YAML copied",
  recent_home_scenes:"Recent scenes in this home",
  crop_horizontal:"Horizontal crop",crop_vertical:"Vertical crop",height:"Height",
  canvas_unavailable:"Image editing is unavailable",webp_unavailable:"WebP conversion is unavailable",
  confirm_action:"Confirm action",unsupported_url:"Unsupported URL protocol",domain_service:"Enter domain.service",
  unsupported_action:"Unsupported action",no_scenes:"No scenes available",unsupported_sl_action:"Unsupported Scene Library action",
  target_unavailable:"Selected room is unavailable",
  scene_edit_unavailable:"This scene is not saved in the selected room",
  edit_scene:"Edit scene", dynamic:"Dynamic", default_scene_name:"Leave blank to use the original scene name",
  light_slot:"Light slot", add_light_slot:"Add slot", light_slots_hint:"Slots follow each room’s light order. Lights without a slot use the scene palette.",
  custom_scenes:"Custom scenes", confirm_remove_room_scene:"Remove the link from this room? The scene will stay in the catalogue.",
  all_lights_on_only:"Only lights already on", turn_off_room:"Turn off lights",
  all_custom_action_unavailable:"Use a Scene Library action for the All room.",
  move_scene_up:"Move scene up",move_scene_down:"Move scene down",copy_saved_action:"Copy saved action",
  confirm_delete_scene:"Delete this saved scene? Unsaved changes will be lost.",
  dynamic_unavailable:"Dynamic playback requires a palette or effect",
  invalid_light_settings:"Check the per-light colour, temperature and brightness",
  add_light:"Add light",remove_light:"Remove light assignment",remove:"Remove",
  light_assignment_required:"Keep at least one light assignment",
  light_assignment_outside_target:"Remove assignments no longer in this room before saving light changes",
  unassigned_lights_hint:"Unassigned lights use the scene palette during playback. Keep at least one assignment.",
  scene_brightness:"Scene brightness (%)", default_brightness:"Leave blank to use scene brightness",
  invalid_playback_settings:"Check brightness and speed", brightness_mode:"Brightness mode",
  migration_partial:"Partial brightness and colour control is not equivalent yet.",
  migration_compatibility:"Compatibility, sun, daylight saving time and polar cases still need testing.",
  migration_rewrite:"Automations and scripts are not rewritten until compatibility is verified.",
  blueprint_mimic:"Mimic presence",blueprint_arrive:"Arrive and leave",blueprint_sun:"Sun routine",
  spatial_spread:"Spatial colour spread",
  location_confirmation:"Confirm the Home Assistant home location for sunset-anchored time slots. Save the profile to apply.",
  confirm_location:"Confirm home location",location_missing:"Home location unavailable; sunset anchors are disabled.",
  time_slots:"Time slots",add_time_slot:"Add time slot",edit_time_slot:"Edit time slot",
  remove_time_slot:"Remove time slot",apply_time_slot:"Apply time slot",time_slot_type:"Timing",
  fixed_time:"Fixed time",sunset_anchor:"Relative to sunset",
  sunset_slot_offset:"Offset from sunset (minutes; negative is before sunset)",
  slot_temperature:"Colour temperature (K)",slot_brightness:"Brightness (%)",
  duplicate_time_slot:"Another time slot already uses this time or offset.",
  fixed_slots_required:"Keep two distinct fixed times or a fixed slot at midnight so the curve works without sunset.",
  spatial_spread_room_hint:"Room-wide setting. Set light positions in room settings; supported scenes use them for distribution.",
  save_room_distribution_first:"Save or undo the room distribution change before saving the scene.",
  save_room_distribution:"Save room distribution",smart_shuffle_info:"Smart shuffle is always used for dynamic palette playback.",
};
const nl:Record<keyof typeof en,string> = {
  request_failed:"Scene Library-verzoek mislukt",
  timer_custom_duration:"Aangepaste duur (min)",start_timer:"Timer starten",
  lights_off:"Lampen uit",lights_unavailable:"Lampen niet beschikbaar",timer_active:"Actief",
  timer_presets:"Vaste tijdsduren",timer_finishes:"Eindigt om",timer_not_running:"Geen actieve timer",
  timer_end_label:"Na afloop",timer_end_flash:"Lampen die aanstaan laten knipperen",timer_end_off:"Lampen uitschakelen",
  timer_end_scene:"Scène activeren",timer_end_colour:"Lichtkleur instellen",replace_timer:"Timer vervangen",
  timer_automation:"Automatisering",timer_copy_yaml:"Actie-YAML kopiëren",timer_yaml_copied:"Actie-YAML gekopieerd",
  template_chip_loading:"Sjabloon wordt verwerkt...",
  template_chip_render:"Sjabloon verwerken",
  template_chip_read_only:"Sjabloon niet beschikbaar in alleen-lezenmodus",
  template_chip_admin:"Sjabloon vereist een Home Assistant-beheerder",
  template_chip_error:"Home Assistant kon het sjabloon niet verwerken",
  scenes:"Scènes", gallery:"Galerij", lights:"Lampen", daylight:"Daglicht", effects:"Effecten",
  create:"Maken", settings:"Instellingen", save:"Opslaan", cancel:"Annuleren", close:"Sluiten", delete:"Verwijderen", search:"Zoeken",
  admin_settings_required:"Voor deze instellingen is een Home Assistant-beheerder vereist.",
  play:"Afspelen", stop:"Stoppen", playing:"Bezig", idle:"Inactief", lights_on:"lampen aan", preview:"Voorbeeld", add:"Toevoegen", favourites:"Favorieten",
  brightness:"Helderheid", speed:"Snelheid", target:"Kamer", resume:"Hervatten", sleep:"Slapen", variants:"Varianten",
  default_scenes:"Standaardscènes", recommended:"Voor deze kamer", seasons:"In het seizoen", all:"Alles", all_scenes:"Alle scènes",
  room_default_help:"Voegt toe aan kamers als startscènes zijn ingeschakeld. Uitvinken behoudt bestaande kamerexemplaren.",
  only_on:"Al aan", copy:"Actie kopiëren", photo:"Foto", name:"Naam", colour:"Kleur", owner:"Eigenaar", temperature:"Kleurtemperatuur",
  copy_play:"Dynamische actie kopiëren", copy_effect:"Effectactie kopiëren", copy_timer:"Timeractie kopiëren",
  playback_settings:"Afspeelinstellingen",
  scene_options:"Scène-opties",activate_scene:"Scène activeren",
  daylight_active:"Daglicht actief",stop_daylight:"Daglicht stoppen",daylight_intensity:"Daglichtintensiteit",
  controls:"Bediening", migration_notes:"Migratienotities",
  daylight_group_limits:"Helderheids- en kleurgrenzen", daylight_group_curves:"Daglichtcurves",
  daylight_group_sun:"Zonsopkomst en zonsondergang", daylight_group_sleep:"Slaapinstellingen",
  daylight_group_timing:"Timing en overgangen", daylight_group_manual:"Handmatige bediening",
  daylight_group_commands:"Lichtcommando's", daylight_group_environment:"Lux, weer en planning",
  filters:"Filters",categories:"Categorieën",moods:"Stemmingen",occasions:"Gelegenheden",styles:"Stijlen",rooms:"Kamers",selected:"Geselecteerd",
  scene_navigation:"Scènebibliotheeknavigatie",toggle_navigation:"Menu wisselen",other_targets:"Andere doelen",browse_scenes:"Scènes zoeken",
  undo:"Ongedaan maken",up:"Omhoog",down:"Omlaag",power:"Aan/uit",
  timer:"Timer",minutes:"min",scene:"Scène",photo_required:"Kies een foto om een scène te maken",
  invalid_timer_colour:"Gebruik #RRGGBB voor de timereindkleur",
  recent_home_scenes:"Recente scènes in dit huis",
  crop_horizontal:"Horizontaal bijsnijden",crop_vertical:"Verticaal bijsnijden",height:"Hoogte",
  canvas_unavailable:"Afbeeldingen bewerken is niet beschikbaar",webp_unavailable:"WebP-conversie is niet beschikbaar",
  confirm_action:"Actie bevestigen",unsupported_url:"Niet-ondersteund URL-protocol",domain_service:"Vul domein.actie in",
  unsupported_action:"Niet-ondersteunde actie",no_scenes:"Geen scènes beschikbaar",unsupported_sl_action:"Niet-ondersteunde actie van Scenebibliotheek",
  target_unavailable:"Geselecteerde kamer is niet beschikbaar",
  scene_edit_unavailable:"Deze scène is niet opgeslagen in de geselecteerde kamer",
  edit_scene:"Scène bewerken", dynamic:"Dynamisch", default_scene_name:"Laat leeg om de oorspronkelijke scenenaam te gebruiken",
  light_slot:"Lampslot", add_light_slot:"Slot toevoegen", light_slots_hint:"Slots volgen de lampvolgorde van elke kamer. Lampen zonder slot gebruiken het scènepalet.",
  custom_scenes:"Eigen scènes", confirm_remove_room_scene:"Koppeling met deze kamer verwijderen? De scène blijft in de catalogus.",
  all_lights_on_only:"Alleen lampen die al aanstaan", turn_off_room:"Lampen uitzetten",
  all_custom_action_unavailable:"Gebruik een Scene Library-actie voor de kamer Alles.",
  move_scene_up:"Scène omhoog",move_scene_down:"Scène omlaag",copy_saved_action:"Opgeslagen actie kopiëren",
  confirm_delete_scene:"Deze opgeslagen scène verwijderen? Niet-opgeslagen wijzigingen gaan verloren.",
  dynamic_unavailable:"Dynamisch afspelen vereist een palet of effect",
  invalid_light_settings:"Controleer de kleur, kleurtemperatuur en helderheid per lamp",
  add_light:"Lamp toevoegen",remove_light:"Lamptoewijzing verwijderen",remove:"Verwijderen",
  light_assignment_required:"Behoud ten minste één lamptoewijzing",
  light_assignment_outside_target:"Verwijder lamptoewijzingen buiten deze kamer voordat je lampwijzigingen opslaat",
  unassigned_lights_hint:"Lampen zonder toewijzing gebruiken het scènepalet bij afspelen. Behoud ten minste één toewijzing.",
  scene_brightness:"Scènehelderheid (%)", default_brightness:"Laat leeg om de scènehelderheid te gebruiken",
  invalid_playback_settings:"Controleer helderheid en snelheid", brightness_mode:"Helderheidsmodus",
  migration_partial:"Gedeeltelijke helderheids- en kleurregeling werkt nog niet hetzelfde.",
  migration_compatibility:"Compatibiliteit, zon, zomer- en wintertijd en poolgebieden moeten nog worden getest.",
  migration_rewrite:"Automatiseringen en scripts worden niet aangepast totdat compatibiliteit is gecontroleerd.",
  blueprint_mimic:"Aanwezigheid nabootsen",blueprint_arrive:"Aankomst en vertrek",blueprint_sun:"Zonroutine",
  spatial_spread:"Ruimtelijke kleurverdeling",
  location_confirmation:"Bevestig de thuislocatie van Home Assistant voor tijdvakken gekoppeld aan zonsondergang. Sla het profiel op om toe te passen.",
  confirm_location:"Thuislocatie bevestigen",location_missing:"Thuislocatie niet beschikbaar; koppelingen aan zonsondergang zijn uitgeschakeld.",
  time_slots:"Tijdvakken",add_time_slot:"Tijdvak toevoegen",edit_time_slot:"Tijdvak bewerken",
  remove_time_slot:"Tijdvak verwijderen",apply_time_slot:"Tijdvak toepassen",time_slot_type:"Tijdinstelling",
  fixed_time:"Vaste tijd",sunset_anchor:"Ten opzichte van zonsondergang",
  sunset_slot_offset:"Verschuiving ten opzichte van zonsondergang (minuten; negatief is ervoor)",
  slot_temperature:"Kleurtemperatuur (K)",slot_brightness:"Helderheid (%)",
  duplicate_time_slot:"Een ander tijdvak gebruikt deze tijd of verschuiving al.",
  fixed_slots_required:"Behoud twee verschillende vaste tijden of een vast tijdvak om middernacht, zodat de curve zonder zonsondergang werkt.",
  spatial_spread_room_hint:"Kamerinstelling. Stel lampposities in bij kamerinstellingen; ondersteunde scènes gebruiken deze voor verdeling.",
  save_room_distribution_first:"Sla de wijziging in kamerverdeling op of maak deze ongedaan voordat je de scène opslaat.",
  save_room_distribution:"Kamerverdeling opslaan",smart_shuffle_info:"Slim schudden wordt altijd gebruikt voor dynamisch afspelen van paletten.",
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
  natural:["Natural","Natuurlijk"],custom:["Custom","Aangepast"],
  carnival:["Carnival","Carnaval"],christmas:["Christmas","Kerstmis"],diwali:["Diwali","Divali"],
  easter:["Easter","Pasen"],"frosty-xmas":["Frosty Christmas","Winterkerst"],halloween:["Halloween","Halloween"],
  hanukkah:["Hanukkah","Chanoeka"],holi:["Holi","Holi"],"king-s-day":["King's Day","Koningsdag"],
  "lunar-new-year":["Lunar New Year","Lunair nieuwjaar"],"new-year-s-eve":["New Year's Eve","Oudejaarsavond"],
  pride:["Pride","Pride"],sinterklaas:["Sinterklaas","Sinterklaas"],valentine:["Valentine's Day","Valentijnsdag"],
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
  adapt_brightness:["Adapt brightness","Helderheid aanpassen"],adapt_color:["Adapt colour","Kleur aanpassen"],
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
export function requestError(language:string|undefined,error:unknown):string {
  if(typeof error==="string"&&error.trim()) return error;
  if(error&&typeof error==="object"&&"message" in error
    &&typeof error.message==="string"&&error.message.trim()) return error.message;
  return t(language,"request_failed");
}
export async function localizedRequestError(hass:Hass|undefined,error:unknown):Promise<string> {
  const fallback=requestError(hass?.locale.language,error);
  if(!hass?.loadBackendTranslation||!error||typeof error!=="object"
    ||!("translation_domain" in error)||error.translation_domain!=="scene_library"
    ||!("translation_key" in error)||typeof error.translation_key!=="string"
    ||!/^[a-z0-9_]+$/.test(error.translation_key)) return fallback;
  const values="translation_placeholders" in error?error.translation_placeholders:undefined;
  const placeholders=values&&typeof values==="object"
    ?Object.fromEntries(Object.entries(values).filter(([,value])=>typeof value==="string")):undefined;
  const key=`component.scene_library.exceptions.${error.translation_key}.message`;
  try {
    const localize=await hass.loadBackendTranslation("exceptions","scene_library");
    const message=localize(key,placeholders);
    return message&&message!==key?message:fallback;
  } catch {
    return fallback;
  }
}
export function daylightName(language:string,key:string) {
  return daylightNames[key]?.[language.startsWith("nl")?1:0]??key.replaceAll("_"," ");
}
export function daylightValue(language:string,value:string) {
  return daylightValues[value]?.[language.startsWith("nl")?1:0]??value;
}
