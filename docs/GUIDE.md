# Light Scene Library guide

See the [README](../README.md) for installation and the [specification](SPEC.md)
for design goals. Daylight is a preview, not a verified drop-in replacement for
Adaptive Lighting. Test it with your lights before removing another controller.

The original 218 catalogue entries include [attributed WebP images](../ATTRIBUTION.md):
256 × 256 thumbnails and 480 × 300 card images. The default section combines
lighting presets with photos for Savanna Sunset, Pink Dusk, and Golden Hour.
Natural Light, Energize, Concentrate, Read and Relax have fixed icons that cannot be replaced with photos.
Scenes without suitable artwork use an icon and palette rather than a misleading photo.
The sidebar keeps the room selector visible while scrolling and shows every saved scene for the selected room.
Dashboard cards can still limit scene rows.

Do not add a separate Scene Library entry in **Settings → Dashboards → Resources**.
The integration registers the versioned card bundle for you. If an older
installation added a manual resource, remove that duplicate and reload the browser
after updating.

To install without HACS, copy
`custom_components/scene_library` from the matching release tag into
`/config/custom_components/scene_library`, restart Home Assistant, and add the
integration in **Devices & services**.

The integration is local and compatible with HA OS, Supervised, Container and
Core. It requires Home Assistant 2025.4 or newer; development tests target
2026.2.3. Physical device compatibility still needs the checks below.

## Cards

Add `custom:scene-library-card` and choose a room under **Context**. Use
**Content** to configure the header and choose which sections the card shows.
**Layout** contains appearance, navigation, and sizing options; use
**Controls**, **Interactions**, and **Advanced** for the rest. Select a
**Featured scene** for a dedicated tile. Existing variant card
types and YAML remain supported but no longer appear in the card picker.
All views share one WebSocket subscription per Home Assistant connection.

The featured scene can show a separate Play button for supported scenes.
Home-wide recent scenes appear in the room,
light sheet and Create editor. Replay from the room view applies to the selected
target; saved scenes from other targets are not shown.

```yaml
type: custom:scene-library-card
target:
  area_id: living_room
scenes:
  columns: 4
access:
  read_only: false
```

## Automation example

Catalogue scenes work without creating any native scene entities. Save a scene
to a target to get a native scene entity with an English name and Dutch alias.
The custom `data.target` selector supports areas, floors, labels, entities,
devices and custom zones. `activate`, `play`, `effect` and `light_timer` also
accept Home Assistant's native top-level target block.

The **Scenes** sidebar opens to the shared **Gallery**, with room navigation on the
left. Use the menu button to collapse navigation to icons. In any room (including
**All**), use **Add** to browse the full catalogue and add shortcuts to that room.
From the shared Gallery, **Add** instead lets you choose which rooms receive the
shortcut.
When browsing from a room, tap a scene to activate it in that room, tap **Play**
for dynamic playback, or use **…** for scene options and playback settings.
The shared Gallery has no implicit activation target.

**Default scenes** is the first section in the shared Gallery and in room
browsing. Its ten presets appear only there, even when filtered. Nightlight
uses 1% brightness and warm white (1700 K, limited by each light's supported
range), with a purple crescent icon from the Home Assistant icon set.

Use a scene's **…** menu to mark it as a favourite. Marked scenes appear in
**Favourites**, except default scenes, which stay in their own section.
Everyday recipes remain in the full Gallery without a separate shortcut row.
With the starter set enabled, every room with lights gets the same scenes as
**Default scenes**. Existing rooms get the missing defaults once, with existing
scene names, settings, and extra scenes left intact. **Restore defaults** adds
back any missing defaults without changing saved scenes.

The Gallery toolbar labels the **Moods**, **Occasions**, and **Styles** groups
and keeps them available while you browse filtered results. Styles includes
categories such as Everyday. The controls wrap on narrower screens.
Daylight tiles have a **24h auto** badge to distinguish them from static presets.
Select **Default scenes**, **In season**, or **All scenes** to collapse or
expand that section. Each header shows its current scene count. In the scene editor, choose
multiple **Moods**, **Occasions**, and **Styles** (including categories).
Mark a scene as a **Default scene** to add it to current and future rooms with
lights when starter scenes are enabled. Unmarking it leaves existing room
links in place. Scene packs keep tags but do not deploy imported scenes as defaults.

On room scene tiles, tap to apply a still look, including for effects such as
Cosmos. Use **▶** to start dynamic playback.

**Daylight** is a scene that starts or resumes the room's existing Sun or Time
slots profile without changing its settings. The sun icon glows more brightly
when Daylight owns a light that is on. Its **…** menu contains Sleep, Resume,
Stop, Intensity and the profile settings. Add it to a room to create a native
`scene` entity for automations and Assist. **Natural Light** is still a separate
preset. Existing Daylight helper switches and numbers remain available to
automations; new Daylight helpers are hidden by default.

Create and edit scenes in the **Gallery**. A scene's name, photo, light settings
and playback defaults are shared by every room that adds it. A new scene does
not need a room, and adding it creates a room link, not a copy. Remove or reorder
links under **Settings → Scenes** without changing the catalogue or other rooms.
On upgrade, existing links and their Home Assistant entity IDs are retained.
Room-specific settings or photos from older releases become reusable catalogue
variants rather than overwriting the original scene.

Catalogue editing supports a brightness override, brightness mode and dynamic
speed where the scene type supports them. Services using a saved-scene ID use
those settings unless the service call supplies its own values. In `keep` mode,
the saved brightness override is retained but not applied.
Pinned card scene lists retain their configured order.
The timer's **Automation** section, effect controls and dynamic scene controls
offer copy buttons for Home Assistant action YAML. Copying uses the selected target and
settings without starting the action. On playable multi-colour gallery and room
tiles, the Play settings menu lets you set speed and brightness for one run or
copy those settings as YAML without changing the saved scene.
Custom-scene assignments use numbered slots: slot 1 applies to the first light
in the room's configured order, slot 2 to the second, and so on. Holes, off
lights in “Already on” mode, unavailable lights, and per-activation exclusions
do not shift the assignments. Extra slots are ignored in smaller rooms; lights
without a slot use the scene palette. Room light order and spatial distribution
remain room settings. Smart shuffle is always used for dynamic palettes.

**All** is the first room choice. Add catalogue scenes to it for whole-home
shortcuts. Scenes, effects, and light controls only affect lights already on
in Home Assistant rooms; they never switch on an off light. Custom slots start
at slot 1 in each room. The Lights section shows one row per room, with its on
count, brightness, and an off button. Unassigned lights are not part of All.

The catalogue migration seeds `.storage/scene_library.catalogue` on first load
and leaves the previous `.storage/scene_library` untouched for rollback.
Static palettes use each distinct colour when enough available colour-capable
lights are selected. White-ambiance lights translate their assigned colours to
white temperatures and do not count toward that capacity.

```yaml
action: scene_library.activate
target:
  area_id: living_room
data:
  scene: cities-tokyo
  dynamic: true
  speed: 3
  brightness_mode: keep
```

Other services: `play`, `stop`, `effect`, `light_timer`, `save_scene`,
`delete_scene`, `daylight_apply`, `daylight_change_settings`, `daylight_routine`,
`set_manual_control`, `import_pack`, `export_pack`. Packs and user photos stay
local; pack imports require an administrator. Uploads accept bounded single-frame
WebP and are served through authenticated/signed routes.

## Images and licences

The catalogue uses licensed Commons photographs where available and original
palette/kelvin fallbacks otherwise. Photo collection is incomplete and is
resumable after API rate limits. See [ATTRIBUTION.md](../ATTRIBUTION.md) for attribution
and `tools/review/state.json` for the current review state.

The image tool requests Commons' standard 500 px rendition. It downloads the
API's exact `thumburl` from `thumb.wikimedia.org` or `upload.wikimedia.org`,
never the original file. If Commons returns a larger standard rendition up to
960 px, the tool scales it down locally before cropping.

```text
pip install -r tools/requirements.txt pytest
python -m pytest tools
python tools/fetch_thumbnails.py --contact maintainer@example.com --limit 40
python tools/image_guard.py
```

The tool only downloads Commons' scaled `thumburl` renditions. It rejects
unknown, NC, ND and GFDL-only licences and defaults to rejecting BY-SA. It
uses one request at a time with at least two seconds between requests by
default, batches up to 50 titles per Imageinfo request, and honours `Retry-After`.
It skips already-bundled pairs and records provenance and the bundled thumbnail's
SHA-256 in `tools/.thumb_cache/manifest.json`. Use `--only id1,id2` to choose
specific scenes; use `--refresh` only to replace existing pairs deliberately.
The **Fetch scene images** workflow can resume the job and opens a separate review PR.
Review the contact sheet before
accepting photographs: automated title filtering is not a people/logo detector.
The Savanna Sunset photo is CC BY-SA 4.0 and was fetched with the explicit
`--allow-sa` option; its attribution is included in `ATTRIBUTION.md`.

## Development

```text
pip install -r requirements-test.txt -r tools/requirements.txt
python -m pytest
npm --prefix frontend ci
npm --prefix frontend test
npm --prefix frontend run build
npm --prefix frontend run docs
python tools/image_guard.py
```

HA-native tests require Linux. Pure tests can run on Windows with pytest plugin
autoload disabled and `-p pytest_asyncio.plugin`; that does not count as a live
HA integration test. CI runs HA tests, image checks, frontend tests/build,
hassfest and HACS validation. Generated frontend bundles are committed for HACS.

For an isolated browser preview, run `python tools/preview.py` and open
`http://127.0.0.1:8124`. This loopback-only fixture uses fabricated lights and
placeholder icons; it never contacts a Home Assistant installation. Its results
do not establish device compatibility or live-dashboard acceptance.

The gallery includes featured/seasonal/recipe rows, mood/style filters, counted
saved badges and multi-room adds. The main catalogue grid virtualizes its rows
as you scroll; the featured rows remain separate. Room settings include a
keyboard/drag spatial plan; light sheets
include a keyboard colour wheel, recent colours and effect variants. Photo
thumbnails use signed URLs, and saved scenes support changing their image.
The room card honours configured tab order/position, playback scope, light
inclusion/exclusion, light tap/hold actions, and the effect list, variants and
basic effect-control visibility. The gallery honours search, preview, add and
multi-room add visibility options.
Scene Library expands group members exposed by Home Assistant, including Hue
groups that report members as sets. Unreadable member lists are skipped, with
at most one warning per group per integration load. Scene Library never sends
commands directly to a group. For an area target, each member must be assigned
to one of the selected Home Assistant areas, even if the group itself is in that
area. A light's own area overrides its device's area. Saved scenes can only be
activated for their saved target; catalogue scenes can be used in any room.
Dashboard cards with an explicit area use that area or stay unavailable; they
never fall back to another room. In any card editor, use the Room dropdown to
choose a Home Assistant area. The Layout section still has the advanced target
picker for zones, floors and labels.
To start in a particular room but allow switching from the card, set
`allow_target_switching: true` and `target_switcher_style: dropdown`. The chosen
area is a temporary selection, not a change to the saved default.
Area controls in the Scenes panel and dashboard cards show the Home Assistant
area icon and name at the same size, with a default icon for areas without one.
In Home Assistant Sections, cards grow with their content by default. If an
existing card has a fixed height, set its Layout height to Auto or remove its
`grid_options.rows` override.
Custom and photo creation can be enabled independently; disabling photo or
per-light effect controls preserves existing saved photos and effects. The
timer section in full, room and chips views shows what will happen at expiry.
Choose a preset to fill the duration or enter 0.01 to 1440 minutes. Then choose
**Start timer** or **Replace timer** to schedule it and see the expected end time.
**Copy action YAML** never starts a timer. Flash pulses only lights already on
at expiry without changing their colour. The scene end action requires a scene
selection. Read-only cards can display timer status but cannot schedule a timer. Daylight profile writes still
require an administrator, regardless of the card's `allow_settings` value.
By default, non-administrators do not see administrator-only settings.
Setting `access.hide_admin_settings_for_non_admins` to `false` shows a notice
instead of the restricted controls; it does not grant access.
Daylight settings, card-editor choices, effect variants, migration warnings,
Home Assistant action names, descriptions, selectors, device/entity names and
saved-scene aliases have English and Dutch labels. Scene Library validation
errors for profile edits, room controls and photo uploads use English or Dutch.
Photo upload errors follow the user's frontend language, falling back to the
Home Assistant system language.

Remaining implementation work includes comprehensive card-option rendering,
picker and gesture behaviour.
The unchecked acceptance items below remain release blockers, not completed
milestone claims.

Daylight preserves the upstream option vocabulary and implements reference
default curves, anchored slots, intensity, sleep, routines, lux caps and an
isolated reversible turn-on handler boundary. For sunset-anchored time slots,
an administrator must confirm the displayed Home Assistant home location and
save the profile. Coordinates stay in Home Assistant and are not saved in the
profile. If the home location is unavailable, sunset anchors are skipped and
fixed slots remain active; sun-based curves require a home location. With
`detect_non_ha_changes` enabled, Daylight periodically refreshes lights that are
already on and checks their reported state for manual changes. Leave it off
for lights that already report physical changes to Home Assistant. Scheduled
Daylight updates send only the brightness and colour changes the light still
needs, allowing for one brightness step or one mired of rounding. The
**Skip redundant commands** setting also skips exact duplicates on demand.
The Daylight behavior comparison is complete for this release. Sampled default
solar position, brightness and Kelvin matched Adaptive Lighting across spring
DST, both hemispheres, midnight sun and polar night. This does not imply
equivalence for every configuration or device.
Transitions and offsets use elapsed time across daylight saving changes. When
both sunrise and sunset are fixed, an early-morning sunset can end the previous
day's light period. Administrators can add, edit and remove fixed and sunset-relative
slots in Daylight curve settings. Drag a fixed-time handle around the dial and
release to update the preview, or select a handle to open a time input and choose
Apply. Save persists the profile.
The editor keeps two distinct fixed times or a fixed slot at midnight
so the curve still works without sunset data. Manual control honours `take_over_control` and
`detect_non_ha_changes`; `pause_changed` pauses brightness and colour
independently while retaining Daylight ownership. Autoreset resumes only while
that ownership remains current. Explicit brightness and colour in recorded
turn-on calls are preserved on the initial adaptation; `adapt_only_on_bare_turn_on`
also holds the specified attributes under manual control. Matching depends on the
light integration retaining the service context in state updates. With non-HA
change detection enabled, small untracked brightness, native Kelvin and native
RGB reports are compared with the relevant command sent successfully by the
current Daylight owner. RGB comparison applies only to lights that advertise
native RGB and stay in RGB mode. Explicit manual changes and reports without a
reliable baseline retain their existing behavior. Upstream refresh/recheck and
other colour-mode thresholds are not implemented.
`return_after_scene: never` holds recorded at scene turn-off survive restart;
live ownership and manual pauses are not restored. See [NOTICE](../NOTICE) for Adaptive Lighting
attribution. A failed profile update is logged and emits a
`scene_library_daylight_error` event without stopping updates for other profiles.
For ownership safety, light groups are always expanded into individual lights,
even when a migrated Daylight profile sets `expand_light_groups` to `false`.
This option is preserved but direct group-command parity is not implemented.
When you save a confirmed time-slot profile with `auto_adjust_sunset` off,
sunset-anchored slots keep that day's local sunset time even after a restart.
Turn the option back on to follow sunset daily. Without a Home Assistant
location, sunset anchors are still skipped. Existing profiles are not changed
on startup; save the profile to capture a frozen time.
External changes are inferred from reported states and service context, not
Adaptive Lighting's command history and significant-change checks.
Wake Up currently supports the specified `sun` source: it ramps from the
profile's sleep settings to the selected Daylight curve over the configured
duration. The selected curve may be sun-based or timeslots. Wind Down ramps
from each light's reported brightness and colour to the profile's sleep
settings; if those live values are unavailable, it uses the profile's maximum
brightness and colour temperature as its starting point. Wind Down does not
require a Home Assistant location, and then follows its `lights_off` setting.
Other wake-up sources are rejected because the specification does not define
them.

The admin Settings migration screen detects Adaptive Lighting entries, previews
the imported curve, journals original settings, can explicitly disable (never
delete) the old entry, and can adopt old switch entity IDs with rollback.
**Import starts disabled unless you explicitly choose to disable the original.**
It requires acknowledgement of the unverified parity warnings. Automatic
automation/script rewriting is intentionally not enabled while service parity
is incomplete; automations and scripts must be reviewed manually. Imports for
the same target cannot overlap: roll back the previous import first. Repeating a
completed rollback has no effect. Coexistence skips Daylight commands for lights
still configured in an enabled Adaptive Lighting entry.

## Manual acceptance checklist

Checked items passed on a live Home Assistant Core 2026.2.3 instance with
synthetic lights. This is not physical-device or Daylight parity validation.
Unchecked items are deliberately **not claimed as verified**.

- [ ] Mixed colour, ambiance, brightness and on/off lights produce correct output.
- [ ] Candle/Fireplace are irregular on Hue-via-HA, Z2M and WLED without rate errors.
- [ ] A scene takes over within one interval; Daylight returns on next turn-on.
- [ ] Dynamic and Daylight never both command a light (inspect diagnostics).
- [ ] Every F1–F31 function is reachable through complete-card pictures/icons.
- [ ] Each of the six presets is buildable entirely through the visual editor.
- [ ] All seven cards look native beside Mushroom in light and dark themes.
- [x] Twenty cards share one Scene Library subscription on a live HA dashboard.
- [x] Read-only mode hides editing, deletion, upload and settings and blocks control actions.
- [x] English and Dutch Assist text commands activate a saved scene on a synthetic light.
- [x] Adaptive Lighting migration is closed for delivery. Further migration
  parity testing is out of scope; import and rollback retain the caveats above.

On 0.1.11, clicking a fixed-time Daylight dial handle or pressing Enter opened
its editor in Edge without writing a profile. Mouse drag and touch gestures
were subsequently confirmed by the operator on a live installation.

## Card options

Generated from `frontend/src/card-schema.ts`; run `npm --prefix frontend run docs`
after changing the schema. `0` is the editor representation of auto rows/columns.

<!-- card-options:start -->
| Option | Default | Editor | Label EN / NL |
|---|---|---|---|
| `target` | `{}` | target | Target / Doel |
| `allow_target_switching` | `false` | toggle | Allow switching from the default room / Wisselen vanaf de standaardkamer toestaan |
| `show_target_switcher` | `"auto"` | select | Target switcher / Kamerkeuze |
| `target_switcher_style` | `"pills"` | select | Switcher style / Keuzestijl |
| `view` | `"full"` | select | View / Weergave |
| `layout` | `"default"` | select | Layout / Indeling |
| `fill_container` | `false` | toggle | Fill container / Container vullen |
| `density` | `"comfortable"` | select | Density / Dichtheid |
| `side_by_side` | `false` | toggle | Side by side / Naast elkaar |
| `header.show` | `true` | toggle | Show header / Kop tonen |
| `header.name` | `""` | text | Name / Naam |
| `header.icon` | `""` | text | Icon / Pictogram |
| `header.icon_type` | `"icon"` | select | Icon type / Pictogramtype |
| `header.icon_color` | `"auto"` | text | Icon colour / Pictogramkleur |
| `header.primary_info` | `"name"` | select | Primary information / Hoofdinformatie |
| `header.secondary_info` | `"scene_state"` | select | Secondary information / Extra informatie |
| `header.background` | `"none"` | select | Background / Achtergrond |
| `header.show_power` | `true` | toggle | Power / Aan/uit |
| `header.show_play` | `true` | toggle | Play / Afspelen |
| `header.show_daylight_button` | `true` | toggle | Daylight / Daglicht |
| `header.show_brightness` | `true` | toggle | Brightness / Helderheid |
| `header.tap_action` | `{"action":"scene-library","sl_action":"open-panel"}` | action | Tap action / Tikactie |
| `header.hold_action` | `{"action":"more-info"}` | action | Hold action / Vasthoudactie |
| `header.double_tap_action` | `{"action":"scene-library","sl_action":"toggle-daylight"}` | action | Double tap / Dubbele tik |
| `chips.show` | `true` | toggle | Show chips / Chips tonen |
| `chips.alignment` | `"start"` | select | Alignment / Uitlijning |
| `chips.items` | `["mode","now_playing"]` | list | Chips / Chips |
| `chips.action.label` | `""` | text | Action chip label / Label actiechip |
| `chips.action.icon` | `""` | text | Action chip icon / Pictogram actiechip |
| `chips.action.tap_action` | `{"action":"none"}` | action | Action chip tap action / Tikactie actiechip |
| `chips.template.content` | `""` | textarea | Template chip (admin only, on demand) / Sjabloonchip (alleen beheerders, op aanvraag) |
| `tabs.show` | `true` | toggle | Show tabs / Tabbladen tonen |
| `tabs.style` | `"icons"` | select | Tab style / Tabbladstijl |
| `tabs.position` | `"top"` | select | Tab position / Tabbladpositie |
| `tabs.default` | `"scenes"` | select | Default tab / Starttabblad |
| `tabs.items` | `["scenes","daylight","effects","gallery","create","lights"]` | list | Tabs / Tabbladen |
| `scenes.source` | `"my_scenes"` | select | Scene source / Scenebron |
| `scenes.pinned` | `[]` | scene | Pinned scenes / Vastgezette scènes |
| `scenes.show_daylight_tile` | `true` | toggle | Daylight tile / Daglichttegel |
| `scenes.show_recipes` | `true` | toggle | Recipes / Lichtrecepten |
| `scenes.show_add_tile` | `true` | toggle | Add tile / Toevoegtegel |
| `scenes.show_names` | `true` | toggle | Names / Namen |
| `scenes.show_play_overlay` | `true` | toggle | Play overlay / Afspeelknop |
| `scenes.show_favourite_badge` | `true` | toggle | Favourite badge / Favorietenbadge |
| `scenes.tile_style` | `"mushroom"` | select | Tile style / Tegelstijl |
| `scenes.tile_size` | `"small"` | select | Tile size / Tegelgrootte |
| `scenes.columns` | `4` | number | Columns (0 = auto) / Kolommen (0 = automatisch) |
| `scenes.rows` | `2` | number | Rows (0 = auto) / Rijen (0 = automatisch) |
| `scenes.tap_action` | `"activate"` | select | Tap action / Tikactie |
| `scenes.hold_action` | `"edit"` | select | Hold action / Vasthoudactie |
| `scenes.double_tap_action` | `"play"` | select | Double tap / Dubbele tik |
| `daylight.dial_size` | `"medium"` | select | Dial size / Wijzerplaatgrootte |
| `daylight.show_sleep` | `true` | toggle | Sleep / Slapen |
| `daylight.show_intensity` | `true` | toggle | Intensity / Intensiteit |
| `daylight.show_routines` | `true` | toggle | Routines / Routines |
| `daylight.show_resume` | `true` | toggle | Resume / Hervatten |
| `daylight.show_curve_source` | `true` | toggle | Curve source / Curvebron |
| `daylight.allow_settings` | `"admin"` | select | Settings access / Instellingentoegang |
| `effects.items` | `[]` | list | Effects (empty = all) / Effecten (leeg = alle) |
| `effects.show_variants` | `true` | toggle | Variants / Varianten |
| `effects.show_base_colour` | `true` | toggle | Base colour / Basiskleur |
| `effects.show_speed` | `true` | toggle | Speed / Snelheid |
| `effects.show_brightness` | `true` | toggle | Brightness / Helderheid |
| `gallery.rows` | `["for_this_room","in_season","favourites","moods","occasions","styles","categories"]` | list | Gallery rows / Galerijrijen |
| `gallery.categories` | `[]` | list | Categories (empty = all) / Categorieën (leeg = alle) |
| `gallery.show_search` | `true` | toggle | Search / Zoeken |
| `gallery.allow_add` | `true` | toggle | Add scenes / Scènes toevoegen |
| `gallery.allow_multi_room_add` | `true` | toggle | Multiple rooms / Meerdere kamers |
| `gallery.allow_preview` | `true` | toggle | Preview / Voorbeeld |
| `create.allow_custom` | `true` | toggle | Custom scenes / Eigen scènes |
| `create.allow_photo` | `true` | toggle | Photo scenes / Fotoscènes |
| `create.allow_effects_per_light` | `true` | toggle | Per-light effects / Effecten per lamp |
| `lights.show` | `true` | toggle | Show lights / Lampen tonen |
| `lights.style` | `"mushroom"` | select | Light style / Lampstijl |
| `lights.include` | `[]` | list | Include lights / Lampen opnemen |
| `lights.exclude` | `[]` | list | Exclude lights / Lampen uitsluiten |
| `lights.show_owner_badge` | `true` | toggle | Owner badge / Eigenaarsbadge |
| `lights.show_capability_badge` | `true` | toggle | Capability badge / Mogelijkhedenbadge |
| `lights.show_recent_colours` | `true` | toggle | Recent colours / Recente kleuren |
| `lights.tap_action` | `"toggle"` | select | Light tap / Lamptik |
| `lights.hold_action` | `"light-sheet"` | select | Light hold / Lamp vasthouden |
| `controls.show` | `true` | toggle | Show controls / Bediening tonen |
| `controls.collapsible_controls` | `true` | toggle | Collapsible controls / Inklapbare bediening |
| `controls.items` | `["brightness","color_temp","color","speed"]` | list | Controls / Bediening |
| `controls.slider_style` | `"mushroom"` | select | Slider style / Schuifregelaarstijl |
| `now_playing.scope` | `"target"` | select | Playback scope / Afspeelbereik |
| `now_playing.show_stop` | `true` | toggle | Stop button / Stopknop |
| `timer.show_button` | `true` | toggle | Timer button / Timerknop |
| `timer.presets` | `[5,15,30,60]` | list | Timer minutes / Timerminuten |
| `timer.end_action` | `"flash"` | select | Timer end action / Timereindactie |
| `timer.colour` | `"#ffaa66"` | colour | Timer end colour / Timereindkleur |
| `appearance.theme_tokens` | `"auto"` | select | Theme tokens / Themawaarden |
| `appearance.corner_radius` | `"theme"` | text | Corner radius / Hoekstraal |
| `appearance.shape` | `"circle"` | select | Shape / Vorm |
| `appearance.animate` | `true` | toggle | Animation / Animatie |
| `appearance.image_quality` | `"thumb"` | select | Image quality / Beeldkwaliteit |
| `access.hide_admin_settings_for_non_admins` | `true` | toggle | Hide admin settings / Beheerinstellingen verbergen |
| `access.read_only` | `false` | toggle | Read only / Alleen lezen |
| `scene` | `""` | scene | Scene / Scene |
| `show_play` | `true` | toggle | Play button / Afspeelknop |
| `dynamic` | `false` | toggle | Dynamic / Dynamisch |
| `speed` | `3` | number | Speed / Snelheid |
| `brightness` | `100` | number | Brightness / Helderheid |
| `brightness_mode` | `"scene"` | select | Brightness mode / Helderheidsmodus |
| `tile_style` | `"mushroom"` | select | Scene tile / Scenetegel |
| `show_header` | `true` | toggle | Show header / Kop tonen |
| `show_lights` | `true` | toggle | Show lights / Lampen tonen |
<!-- card-options:end -->

`appearance.image_quality` selects the preferred image for scene tiles in room, standalone scene, and gallery cards: `thumb` (default) or `card` for the larger image. Tiles fall back to the other available size, then the scene artwork. Gallery detail images keep their larger-image preference.

Set `appearance.animate: false` to disable button transitions and press effects in the card and its sheets. The card respects the system reduced-motion preference regardless of this setting. This option does not change light or scene playback.

Dashboard cards default to a compact Mushroom-style header, scene tiles, light buttons, and controls. The visual editor shows the same defaults as the card preview. Owner and capability badges are available only in the Cards and Avatars light styles, not on Mushroom light controls. Mushroom scene grids wrap to fewer columns when the card is narrow. Explicit styles in YAML still take precedence, and the Scenes sidebar keeps its gallery styling.

`appearance.theme_tokens: ha` ignores Mushroom tokens and uses Home Assistant's theme tokens where available, then Scene Library defaults. `auto` (default) and `mushroom` both prefer Mushroom tokens when the theme supplies them, with the same fallbacks and no Mushroom dependency. An explicit `appearance.corner_radius` (for example, `16px`) takes precedence in all three modes.

Add **Action** to the chip list to configure one action chip in the visual editor. Its label, icon, and tap action are stored under `chips.action`, while `chips.items` remains a list of strings. In read-only cards it shows the label and icon without running the action.

The **Random scene** action defaults to the current room's saved scenes. Choose **Favourites** to include favourited catalogue scenes, or **Category** to pick from that catalogue category. Saved scenes from another room are never selected.

Scene tiles, room buttons and effects wrap onto new rows when space is limited.
The Effects card defaults to a compact wrapping strip; **Grid** gives the effects evenly sized columns.

Add **Template** for one chip that displays plain text. Its template is stored in `chips.template.content`. Home Assistant's administrator-only REST API runs only when an administrator selects **Render template** on a writable card. Select it again to refresh; opening the dashboard, editing the template, and entity changes never run it automatically. Read-only cards and non-administrators see a status instead of a render button. The chip adds no WebSocket subscription.
