---
name: street
description: "Build a real street or city block as a Roblox model from open map data, with detailed facades and real ground heights. Use for a map of a real place, a city in Roblox, realistic buildings, mapa miasta, ulica w Roblox, teren, wysokości, budynki jak w prawdziwym mieście."
---

# Build a real street

Command: `node "${CLAUDE_PLUGIN_ROOT}/dist/streetsmith.mjs"`. Run it in the user's project folder. It writes only to `.streetsmith/`.

1. Settle the city and the street. Find the latitude and longitude of its middle. If you are not sure of the place, look it up.
2. `fetch --at <lat>,<lon> --radius 200`. It downloads the map and the real ground heights in under a minute. The largest radius is 600, and 280 covers a long street. If it says that there are no heights, tell the user that the ground will be flat.
3. `list --street "<name>"` shows each building that faces the street, what the map knows and what is guessed.
4. Write cards for the buildings that matter most (below), then `build --street "<name>"`. It writes `<name>.glb`, `<name>-data.rbxmx` and `setup.luau`.
5. Tell the user the three steps in Roblox Studio: Import 3D with the `.glb` (Scale Unit: Studs, Merge Meshes: off), then right-click Workspace, Insert from File with `-data.rbxmx`, then paste `setup.luau` into the Command Bar. If a Studio tool is connected, run the script with it and check the place with a screenshot.
6. Recommend StreamingEnabled in Workspace. Distant houses become light only with it and in a published place.

Always say how many buildings have real data and how much is a guess. The command prints both. Never call a guessed facade accurate.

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

## For other scripts in the game

The setup script tags what it makes: `SmithRoad`, `SmithGround`, `SmithBuilding`, `SmithProp` (with the attribute `Kind`). Road and pavement blocks are tilted to the slope and have the real material, so wheels can read it. The model has the attribute `SeaLevel`, the height above the sea at y = 0. One metre is 1 / 0.28 studs.
