---
name: street
description: "Build a real street or city block for Roblox, a browser game (three.js, JS) or another engine from open map data, with detailed facades and real ground heights. Use for a map of a real place, a city in Roblox, realistic buildings, mapa miasta, gra w przeglądarce, Godot, Unity, ulica w Roblox, teren, wysokości, budynki jak w prawdziwym mieście."
---

# Build a real street

Command: `node "${CLAUDE_PLUGIN_ROOT}/dist/streetsmith.mjs"`. Run it in the user's project folder. It writes only to `.streetsmith/`.

1. Settle the city and the street. Find the latitude and longitude of its middle. If you are not sure of the place, look it up.
2. `fetch --at <lat>,<lon> --radius 200`. It downloads the map and the real ground heights in under a minute. The largest radius is 600, and 280 covers a long street. If it says that there are no heights, tell the user that the ground will be flat.
3. `list --street "<name>"` shows each building that faces the street, what the map knows and what is guessed.
4. Write cards for the buildings that matter most (below). Then build for the engine the project uses. Look at the project first: a Rojo project or Luau files mean Roblox, `three` in `package.json` or a plain web page means the browser, `project.godot`, `Assets/` or `.uproject` mean another engine. Ask only if nothing shows it.

| Target | Command | Then |
| --- | --- | --- |
| Roblox | `build --street "<name>"` | steps 5 and 6 |
| Browser | `build --street "<name>" --for web` | "Browser games" below |
| Other | `build --street "<name>" --for engine` | "Other engines" below |

5. Tell the user the three steps in Roblox Studio: Import 3D with the `.glb` (Scale Unit: Studs, Merge Meshes: off), then right-click Workspace, Insert from File with `-data.rbxmx`, then paste `setup.luau` into the Command Bar. If a Studio tool is connected, run the script with it and check the place with a screenshot.
6. Recommend StreamingEnabled in Workspace. Distant houses become light only with it and in a published place.

Always say how many buildings have real data and how much is a guess. The command prints both. Never call a guessed facade accurate.

## Browser games

The files are in `.streetsmith/web/`. Copy the three `.glb` files and `city.js` into the project (they need `three`, tested with 0.188.0), never `walk.js`, which is only the ready page. `view` serves that page on this computer.

```js
const city = await loadCity('/map/Glowna.glb', { renderer, scene, camera, hour: 15 })
city.update() // every frame, after moving the camera
```

- Turn on `renderer.shadowMap.enabled`, use `ACESFilmicToneMapping` with exposure near 0.62. The scene needs no other lights.
- Start the player at `city.start`, facing `city.look`. Use `city.groundAt(x, z)` for height and surface and `city.pushOut(point, radius)` for walls, or give `city.solids` to a physics engine as fixed boxes: `box` is the full size, `position` and `rotation` belong to its middle.
- `city.props` are the lamps, benches, bins and trees. Move `prop.object`, then call `city.sync()`.
- For phones pass `detail: 45, shadow: 2048`.
- Look at the result yourself in a browser before you say that it works.
- For Babylon.js, PlayCanvas or a renderer of your own, load the `.glb` files directly. They use KHR_mesh_quantization and KHR_texture_transform. If the renderer lacks those, build with `--for engine`.

## Other engines

The files are in `.streetsmith/engine/`: metres, y up. The main file has the street, `-far` has simple versions of the same groups for the distance (never show both at once), `-solid` has nodes without a mesh. Make a fixed box collider for each of them from `extras.box`, and choose friction from `extras.surface`. Objects that can fall are the nodes with `extras.tag` equal to `SmithProp`, their box is at `extras.boxCenter`.

## Cards: how a real building looks

The map has outlines and floors but almost never colours or facades. A card in `.streetsmith/cards.json` adds the real look. Write that file with the Write or Edit tool, not with a shell command, so the change can be undone. Keys are building ids from `list`:

```json
{ "<id>": { "source": "description from the user, 2026-12", "floors": 4, "wall": "#c9b98f", "bays": 7, "gate": 3, "shops": true, "balconies": [[1, 3]], "ornament": 2 } }
```

`source` is required. `bays` counts windows across one floor. `gate` is the bay with the entrance, counted from 0 on the left as seen from the street, or -1. `balconies` lists `[floor, bay]`, where floor 1 is the first above the ground. Other fields: `wallMaterial` (plaster, brick, concrete, stone), `ground`, `trim`, `frame`, `door`, `roofColor` (hex colours), `roof` (pitched, flat), `style` (tenement, panel, modern, house, shed), `arches` (round window tops), `windowWidth`, `windowHeight`, `floorHeight`, `groundHeight` (metres), `surround`, `dormers`. Leave out what you do not know.

Allowed sources: what the user tells you, their own pictures, and open pictures whose licence allows it, such as Mapillary or Wikimedia Commons. Note the link and licence in `source`. Aerial pictures show roofs only.

Never take data from Google Street View, Google Maps or Google Earth, not even by looking and describing. Their rules forbid it.

## Before publishing the game

The credit is: © OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn. It must be visible to players, for example in the game description. Signs name a kind of shop, never a brand. Do not add real logos.

## For other scripts in a Roblox game

The setup script tags what it makes: `SmithRoad`, `SmithGround`, `SmithBuilding`, `SmithProp` (with the attribute `Kind`). Road and pavement blocks are tilted to the slope and have the real material, so wheels can read it. The model has the attribute `SeaLevel`, the height above the sea at y = 0. One metre is 1 / 0.28 studs.
