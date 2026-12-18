# Scene Library

Local scene gallery, dynamic palettes, light effects and Daylight for Home Assistant.
No Hue Bridge, cloud account, API key or runtime Python dependencies.

**Development preview, not a finished Adaptive Lighting replacement.** The full
specification is [docs/SPEC.md](docs/SPEC.md). The implementation includes all 218
catalogue entries and seven card registrations, but feature reachability, all
card-option behaviours, visual parity, migration and hardware parity are not yet
certified. Do not remove an existing lighting controller based on this preview.

## Install with HACS

1. In Home Assistant, open **HACS → three-dot menu → Custom repositories**.
2. Add `https://github.com/snfx-johaver/home-assistant-lightsadvanced`, category **Integration**.
3. Find **Scene Library**, download the `main` branch development preview, and restart Home Assistant.
4. Open **Settings → Devices & services → Add integration → Scene Library**.
5. Open **Scenes** in the sidebar. Dashboard card resources load automatically.
6. In a dashboard's visual editor, add any **Scene Library** card.

There is no tagged release yet. To install without HACS, copy
`custom_components/scene_library` from `main` into
`/config/custom_components/scene_library`, restart Home Assistant, and continue
from step 4. The integration code is [MIT-licensed](LICENSE); bundled photos
have their own licences listed in [CREDITS.md](CREDITS.md).

The integration is local and compatible with HA OS, Supervised, Container and
Core. It requires Home Assistant 2025.4 or newer; development tests target
2026.2.3. Physical device compatibility still needs the checks below.

## Cards

`custom:scene-library-card`, `custom:scene-library-room-card`,
`custom:scene-library-scene-card`, `custom:scene-library-daylight-card`,
`custom:scene-library-effect-card`, `custom:scene-library-chips-card`,
`custom:scene-library-gallery-card`.

All share one websocket subscription per HA connection and a schema-driven
visual editor, English/Dutch field labels, six presets, legacy config migration
and unknown-key warnings. Advanced options are exposed in the editor; not all
are consumed by the current renderer yet. The registered views share components
and Mushroom-compatible CSS tokens without depending on Mushroom.

The standalone scene card shows one configured tile and can show a separate
Play button for supported scenes. Home-wide recent scenes appear in the room,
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

Saved-scene editing supports a brightness override, brightness mode and dynamic
speed where the scene type supports them. Services using a saved-scene ID use
those settings unless the service call supplies its own values. In `keep` mode,
the saved brightness override is retained but not applied.
In the saved-scene editor, moving a scene or confirming deletion takes effect
immediately; copying an action uses the saved scene, not unsaved edits. Pinned
card scene lists retain their configured order.
The timer presets, effect controls and dynamic scene controls also offer copy
buttons for Home Assistant action YAML. Copying uses the selected target and
settings without starting the action. On playable multi-colour gallery and room
tiles, the Play settings menu lets you set speed and brightness for one run or
copy those settings as YAML without changing the saved scene.
Custom-scene assignments can be added from the current target or removed in
the editor; at least one is required. Unassigned target lights continue to use
the scene palette rather than being excluded from playback.
For scenes with position-aware spread, the editor also exposes the existing
room-wide spatial setting, saved separately from the scene. Light positions are
configured in room settings. Smart shuffle is always used for dynamic palettes.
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
resumable after API rate limits. See [CREDITS.md](CREDITS.md) for attribution
and `tools/review/state.json` for the current review state.

Commons may return a 960-pixel CDN rendition for a request specifying 640
pixels. The image tool accepts only scaled renditions up to 960 pixels, then
downscales them to 640 pixels before scoring and encoding the bundled sizes.

```text
pip install -r tools/requirements.txt pytest
python -m pytest tools
python tools/scene_images.py --contact snfx-johaver@users.noreply.github.com
python tools/image_guard.py
```

The tool only downloads Commons' scaled `thumburl` renditions. It rejects
unknown, NC, ND and GFDL-only licences and defaults to rejecting BY-SA. It
honours request spacing (5 seconds by default; `--request-interval` can lower
it to no faster than 1 request/second), Retry-After, dimensions and byte budgets,
and persists progress after each scene. The **Fetch scene images** workflow can resume the
same job and opens a separate review PR. Review the contact sheet before
accepting photographs: automated title filtering is not a people/logo detector.
The Savanna Sunset photo is CC BY-SA 4.0 and was fetched with the explicit
`--allow-sa` option; its attribution is included in `CREDITS.md`.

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
commands directly to a group.
Custom and photo creation can be enabled independently; disabling photo or
per-light effect controls preserves existing saved photos and effects. The
timer button in full, room and chips views replaces the current timer for the
target. Choose a preset or enter a custom duration from 0.01 to 1440 minutes;
Start and Copy use the selected duration. The scene end action requires a scene
selection. Read-only cards can display timer status but cannot schedule a timer. Daylight profile writes still
require an administrator, regardless of the card's `allow_settings` value.
By default, non-administrators do not see administrator-only settings.
Setting `access.hide_admin_settings_for_non_admins` to `false` shows a notice
instead of the restricted controls; it does not grant access.
Daylight settings, card-editor choices, effect variants, migration warnings,
Home Assistant action names, descriptions, selectors, device/entity names and
saved-scene aliases have English and Dutch labels. Some backend error strings
remain English.

Remaining implementation work includes comprehensive card-option rendering,
remaining backend error translations and polished picker/gesture behaviour.
The unchecked acceptance items below remain release blockers, not completed
milestone claims.

Daylight preserves the upstream option vocabulary and implements reference
default curves, anchored slots, intensity, sleep, routines, lux caps and an
isolated reversible turn-on handler boundary. For sunset-anchored time slots,
an administrator must confirm the displayed Home Assistant home location and
save the profile. Coordinates stay in Home Assistant and are not saved in the
profile. If the home location is unavailable, sunset anchors are skipped and
fixed slots remain active; sun-based curves require a home location. Full parity, remaining
compatibility options and polar/DST edge cases require
additional validation. Sampled default solar position, brightness and Kelvin
matched Adaptive Lighting across spring DST, both hemispheres, midnight sun and
polar night; this does not establish parity for non-default profiles.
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
live ownership and manual pauses are not restored. See [NOTICE](NOTICE) for Adaptive Lighting
attribution. A failed profile update is logged and emits a
`scene_library_daylight_error` event without stopping updates for other profiles.
For ownership safety, light groups are always expanded into individual lights,
even when a migrated Daylight profile sets `expand_light_groups` to `false`.
This option is preserved but direct group-command parity is not implemented.
Disabling `auto_adjust_sunset` does not yet freeze sunset-anchored slots.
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
- [ ] Adaptive Lighting migrates without behaviour change; rollback restores it.

On 0.1.11, clicking a fixed-time Daylight dial handle or pressing Enter opened
its editor in Edge without writing a profile. Actual drag and touch behavior
remain unverified in a live browser.

## Card options

Generated from `frontend/src/card-schema.ts`; run `npm --prefix frontend run docs`
after changing the schema. `0` is the editor representation of auto rows/columns.

<!-- card-options:start -->
| Option | Default | Editor | Label EN / NL |
|---|---|---|---|
| `target` | `{}` | target | Target / Doel |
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
| `header.icon_type` | `"photo"` | select | Icon type / Pictogramtype |
| `header.icon_color` | `"auto"` | text | Icon colour / Pictogramkleur |
| `header.primary_info` | `"name"` | select | Primary information / Hoofdinformatie |
| `header.secondary_info` | `"scene_state"` | select | Secondary information / Extra informatie |
| `header.background` | `"gradient"` | select | Background / Achtergrond |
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
| `scenes.tile_style` | `"round"` | select | Tile style / Tegelstijl |
| `scenes.tile_size` | `"medium"` | select | Tile size / Tegelgrootte |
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
| `gallery.rows` | `["for_this_room","in_season","fan_favourites","recipes","moods","categories"]` | list | Gallery rows / Galerijrijen |
| `gallery.categories` | `[]` | list | Categories (empty = all) / Categorieën (leeg = alle) |
| `gallery.show_search` | `true` | toggle | Search / Zoeken |
| `gallery.allow_add` | `true` | toggle | Add scenes / Scènes toevoegen |
| `gallery.allow_multi_room_add` | `true` | toggle | Multiple rooms / Meerdere kamers |
| `gallery.allow_preview` | `true` | toggle | Preview / Voorbeeld |
| `create.allow_custom` | `true` | toggle | Custom scenes / Eigen scènes |
| `create.allow_photo` | `true` | toggle | Photo scenes / Fotoscènes |
| `create.allow_effects_per_light` | `true` | toggle | Per-light effects / Effecten per lamp |
| `lights.show` | `true` | toggle | Show lights / Lampen tonen |
| `lights.style` | `"cards"` | select | Light style / Lampstijl |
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
| `controls.slider_style` | `"pill"` | select | Slider style / Schuifregelaarstijl |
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
| `appearance.show_credits_link` | `true` | toggle | Credits link / Bronvermelding |
| `access.hide_admin_settings_for_non_admins` | `true` | toggle | Hide admin settings / Beheerinstellingen verbergen |
| `access.read_only` | `false` | toggle | Read only / Alleen lezen |
| `scene` | `""` | scene | Scene / Scene |
| `show_play` | `true` | toggle | Play button / Afspeelknop |
| `dynamic` | `false` | toggle | Dynamic / Dynamisch |
| `speed` | `3` | number | Speed / Snelheid |
| `brightness` | `100` | number | Brightness / Helderheid |
| `brightness_mode` | `"scene"` | select | Brightness mode / Helderheidsmodus |
| `tile_style` | `"round"` | select | Scene tile / Scenetegel |
| `show_header` | `true` | toggle | Show header / Kop tonen |
| `show_lights` | `true` | toggle | Show lights / Lampen tonen |
<!-- card-options:end -->

`appearance.image_quality` selects the preferred image for scene tiles in room, standalone scene, and gallery cards: `thumb` (default) or `card` for the larger image. Tiles fall back to the other available size, then the scene artwork. Gallery detail images keep their larger-image preference.

Set `appearance.animate: false` to disable button transitions and press effects in the card and its sheets. The card respects the system reduced-motion preference regardless of this setting. This option does not change light or scene playback.

`appearance.theme_tokens: ha` ignores Mushroom tokens and uses Home Assistant's theme tokens where available, then Scene Library defaults. `auto` (default) and `mushroom` both prefer Mushroom tokens when the theme supplies them, with the same fallbacks and no Mushroom dependency. An explicit `appearance.corner_radius` (for example, `16px`) takes precedence in all three modes.

Add **Action** to the chip list to configure one action chip in the visual editor. Its label, icon, and tap action are stored under `chips.action`, while `chips.items` remains a list of strings. In read-only cards it shows the label and icon without running the action.

Add **Template** for one chip that displays plain text. Its template is stored in `chips.template.content`. Home Assistant's administrator-only REST API runs only when an administrator selects **Render template** on a writable card. Select it again to refresh; opening the dashboard, editing the template, and entity changes never run it automatically. Read-only cards and non-administrators see a status instead of a render button. The chip adds no WebSocket subscription.
