# Light Scene Library

<img src="custom_components/scene_library/brand/icon.png" width="72" alt="Light Scene Library icon">

**Give your lights a little range.** Turn any room into a sunset, run a gentle
Daylight curve, or send the living room to space with Cosmos. One dashboard
card. No Hue Bridge, cloud account, or ritual involving YAML.

- **Scenes and effects:** Browse the sidebar gallery, build your own looks,
  and save the ones you want in each room. Play dynamic scenes when you want
  motion; tap once for a still look.
- **Daylight:** Follow the sun or your own time slots, with sleep and manual
  controls. Try it on your lights before replacing another lighting controller.
- **One card:** Pick a room, switch sections on or off, and control each light
  with brightness, temperature, or colour where the bulb supports it. The
  Mushroom-inspired controls don't require Mushroom.

![An anonymized room view from a real Home Assistant setup](docs/images/ha-room-example.png)

![A real Home Assistant gallery from an earlier build](docs/images/ha-scene-library-gallery.png)

### Get it running

1. In **HACS → Custom repositories**, add
   [`snfx-johaver/light-scene-library`](https://github.com/snfx-johaver/light-scene-library)
   as an **Integration**. Install it and restart Home Assistant.
2. In **Settings → Devices & services → Add integration**, choose **Light Scene Library**.
3. Open **Scenes** in the sidebar, or add **Light Scene Library** in the dashboard
   card picker. The integration loads the card automatically.

Existing cards still work. For a new dashboard, use `custom:scene-library-card`
and set up **Sections**, **Appearance**, **Controls**, and **Interactions** in the
visual editor. See the [full guide](docs/GUIDE.md) for automations and advanced
options. [Photo attribution](ATTRIBUTION.md) · [MIT licence](LICENSE)
