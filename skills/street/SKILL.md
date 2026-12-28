---
name: street
description: "Build a real street or city block for a browser game (three.js, JS) or another engine from open map data, satellite pictures and internet research, with detailed facades, shop interiors and real ground heights. Use for a map of a real place, realistic buildings, mapa miasta, gra w przeglądarce, Godot, Unity, Unreal, ulica, teren, wysokości, budynki jak w prawdziwym mieście."
---

# Build a real street

Command: `node "${CLAUDE_PLUGIN_ROOT}/dist/cobblecat.mjs"`. Run it in the user's project folder. It writes only to `.cobblecat/`. Behind a proxy set `NODE_USE_ENV_PROXY=1`.

Open maps are often years old and almost never know what a facade looks like. So the map is only the start: look from above, look at pictures, search the internet, then build.

1. Settle the city and the street. Find the latitude and longitude of its middle. If you are not sure of the place, look it up.
2. `fetch --at <lat>,<lon> --radius 200`. 280 covers a long street. The largest radius is 2000, for a whole district ("A whole district" below). If it says that there are no heights, tell the user that the ground will be flat.
3. `look --street "<name>"`, then open the pictures it names with the Read tool. Yellow outlines with numbers are the houses of the street, in the order of the printed list. Look for houses without an outline and outlines without a house. The list "Looks different than in ..." names places in metres [east, north] that changed. Write corrections to `.cobblecat/edits.json` (below).
4. `photos --street "<name>"`, then open the pictures it names. Write a card for every house you can recognise. A camera can be off by some metres and degrees, so check a house against its neighbours, its number or its signs before you believe the file name.
5. `research --street "<name>" --town "<town>"` prints the searches to make. Make them with WebSearch, open the good pages, and write `.cobblecat/research.json` (below). `build` refuses until it is complete. Never write a search you did not make or a page you did not open.
6. Write cards for the houses that matter most (below).
7. Build for what the project uses. `three` in `package.json` or a plain web page means the browser, `project.godot`, `Assets/` or `.uproject` mean another engine. Ask only if nothing shows it.

| Target | Command | Then |
| --- | --- | --- |
| Browser | `build --street "<name>"`, then `install <game folder>` | "Browser games" below |
| Other | `build --street "<name>" --for engine` | "Other engines" below |

8. Read the last lines of `build`. The patrol walks through the finished map at eye level, repairs gaps, holes, invisible walls, missing collision, wrong ground, misplaced objects and blocked doors, and walks again. What it could not repair is in `.cobblecat/patrol.json`: `left` has the problem and `at` as [x, y up, z] in the model. Tell the user how many are left. If a house causes them, its card or outline is often wrong: correct that and build again. Never patch the finished `.glb` by hand, the next build would lose it.
9. Look at the result yourself: open the page from `view` in a browser, stand on the pavement and compare it with the pictures. Fix what differs, then build again.

`--no-patrol` saves more than half of the build time while you try things out. Never deliver a map built with it. `--draft` skips the research check. Use it only when the user wants something quick, and say that it is a draft. `--cars 0` leaves out parked cars.

Always say how many buildings have real data and how much is a guess. The command prints both. Never call a guessed facade accurate.

## What you found out: research.json

```json
{ "street": { "date": "2026-12-24", "queries": ["...", "...", "..."], "sources": ["https://..."], "note": "What changed on the street in the last years" },
  "buildings": { "<id>": { "queries": ["..."], "sources": ["https://..."], "note": "yellow, renovated in 2024" }, "<other id>": { "queries": ["..."], "found": false } } }
```

The street needs three searches, one page and a note, not older than a year. The houses it asks for need a search each, with a page or `"found": false`.

## Corrections to the map: edits.json

```json
{ "remove": { "<id>": "gone on the satellite picture of 2026-07-30" },
  "add": [{ "ring": [[12, 40], [30, 40], [30, 55], [12, 55]], "floors": 5, "source": "https://..." }],
  "objects": [{ "kind": "arrow", "at": [4, 60], "towards": [0, -1] }, { "kind": "beacon", "at": [5, 52] }] }
```

Points are [east, north] in metres, as on the grid of the pictures. A satellite point is 10 m wide, so a new house from it is only a rough block: say so. `objects` puts single things on the street, also invented ones for a scene: road works (`beacon`, `cone`, `arrow`), `lamp`, `signal`, `bench`, `bin`, `bollard`, `planter`, `hydrant`, `rack`, `shelter`, `tree0` to `tree2`, `car0` to `car5`. `towards` is the direction they face.

## Browser games

`install <game folder>` copies the web version into a three.js project and prints the lines to add. Without a folder it uses the current one. It writes models to `public/cobblecat/` (or `static/`) and `city.js`, `mood.js`, `film.js` next to the game's own code, never changes other files, and says when three.js is missing or too old (0.160 is the oldest that works, 0.177 or newer adds light that houses throw on each other). Run it again after every new build. `view` serves a ready page on this computer, its `walk.js` never belongs in a game.

```js
import { loadCity, DUSK_RAIN } from './cobblecat/city.js'
const city = await loadCity('/cobblecat/glowna.glb', { renderer, scene, camera, moving: true, hour: 15.9, day: 357, weather: DUSK_RAIN })
city.update(dt) // every frame, after moving the camera and before drawing
```

| Option | Meaning |
| --- | --- |
| `hour`, `day` | local sun time and day of the year, for the real height of the sun there. From mid-November to early April the trees are bare, `season` overrides it |
| `weather` | `{ wet, rain, cloud }`, each 0 to 1. `DUSK_RAIN` is a wet winter evening under low clouds. Later: `city.setWeather`, `city.setHour` |
| `moving` | true when things in the scene move, so their shadows and reflections follow |
| `light: false` | the game keeps its own sun, sky and fog |
| `detail`, `shadow`, `mirror`, `reflect`, `lamps` | less work per frame. For phones: `detail: 45, shadow: 2048, mirror: false, reflect: 0, lamps: 3` |

- Turn on `renderer.shadowMap.enabled` and use `ACESFilmicToneMapping`, exposure near 0.62 by day and 0.95 at dusk. The scene needs no other lights.
- Start the player at `city.start`, facing `city.look`. Use `city.groundAt(x, z)` for height and surface and `city.pushOut(point, radius)` for walls, or give `city.solids` to a physics engine as fixed boxes: `box` is the full size, `position` and `rotation` belong to its middle.
- A camera behind the player: `city.blocked(from, to)` gives 0 to 1, how far along the line the first wall is. 1 means free.
- `city.props` are the lamps, benches, bins, trees and parked cars. Move `prop.object`, then call `city.sync(prop)`.
- `city.placesNear(point, radius)` lists shops, homes and so on, nearest first, with their doors.
- Leaving the level: `city.dispose()`.
- For Babylon.js, PlayCanvas or a renderer of your own build with `--for engine`: the web files use EXT_meshopt_compression, KHR_mesh_quantization and KHR_texture_transform.
- Look at the result yourself in a browser before you say that it works.

### The look of a dashcam film

A dark wet evening comes from `DUSK_RAIN` with `hour: 15.9, day: 357` in Poland. `film.js` adds what a camera adds: glow around lights, drops on the windscreen, blur while driving, grain and colours. It replaces `renderer.render`:

```js
import { filmLook } from './cobblecat/film.js'
const film = filmLook({ renderer, scene, camera, drops: 0.8 }) // drops only inside a car
film.render(dt)
```

Use it only if the game has no post-processing of its own, otherwise the picture is graded twice. To try both on the ready page add `?mood=dusk&drops=0.8` to its address. A game drawn live gets close to a film, never identical: say so if the user shows one as the goal.

### With the other plugins

| Plugin | How |
| --- | --- |
| kimpact | `play.city(city)` makes the map solid, lamps break off, wet streets have less grip. It adds no sky or glow of its own here |
| ruckus | `addRuckus(THREE, { ..., city })` reads what stands where. With kimpact as well use `play.city(city, { cars: false })` |
| ferret | `openWorld` loads the sectors of a big map around the player, see "A whole district" |

## A whole district

Above a radius of about 400 one file gets too heavy for a browser. Then build sectors:

1. `fetch --at <lat>,<lon> --radius 1000`.
2. Do steps 3 to 6 for the street that matters most. The rest of the district stays a guess: say so.
3. `build --sectors --street "<name>" --name <name>`, then `install <game folder>`.

It writes `world/` with a `near` and a `far` model and a data file for every 64 m, and `kit.glb` with all pictures and small objects. 1.9 x 1.9 km of Łódź is 512 MB on the server and takes 5 minutes to build, a player loads a small part of it. Tell the user the size before you put it into their git repository.

The sectors are loaded and unloaded by `openWorld` from the ferret plugin, 0.2 or newer. `loadCity` then takes that world instead of an address:

```js
const world = await openWorld('/cobblecat/lodz/world.json', { scene, camera, renderer })
const city = await loadCity(world, { renderer, scene, camera, hour: 15.9, day: 357, weather: DUSK_RAIN })
world.update(dt); city.update(dt) // every frame, in this order
```

`city` has the same names as for one street. `city.props`, `city.solids` and `city.placesNear` know only what is loaded now. `places.json` lists the places of the whole district.

## Other engines

The files are in `.cobblecat/engine/`: metres, y up. The main file has the street, `-far` has simple versions of the same groups for the distance (never show both at once), `-solid` has nodes without a mesh. Make a fixed box collider for each of them from `extras.box`, and choose friction from `extras.surface`. Objects that can fall are the nodes with `extras.tag` equal to `prop`, their box is at `extras.boxCenter`.

## Cards: how a real building looks

The map has outlines and floors but almost never colours or facades. A card in `.cobblecat/cards.json` adds the real look. Write that file with the Write or Edit tool, not with a shell command, so the change can be undone. Keys are building ids from `list`:

```json
{ "<id>": { "source": "description from the user, 2026-12", "floors": 4, "wall": "#c9b98f", "bays": 7, "gate": 3, "shops": true, "balconies": [[1, 3]], "ornament": 2 } }
```

`source` is required. `bays` counts windows across one floor. `gate` is the bay with the entrance, counted from 0 on the left as seen from the street, or -1. `balconies` lists `[floor, bay]`, where floor 1 is the first above the ground. Other fields: `wallMaterial` (plaster, brick, concrete, stone), `ground`, `trim`, `frame`, `door`, `roofColor` (hex colours), `roof` (pitched, flat), `style` (tenement, panel, modern, house, shed), `arches` (round window tops), `faces` (name of the street the front looks at, for corner houses), `windowWidth`, `windowHeight`, `floorHeight`, `groundHeight` (metres), `surround`, `dormers`, `condition` (0 renovated, 1 normal, 2 neglected). Leave out what you do not know.

Old houses are recognised by a few big things, so look for these in every picture and write down only what is really there:

| Field | Meaning |
| --- | --- |
| `accent`, `shopFrame` | second colour of the front, colour of shop window frames |
| `arches` | `true` for slightly curved tops, or a list of floors with round tops, 0 is the ground floor |
| `heads` | above the windows of the first floor: `none`, `flat`, `pointed`, `round` |
| `frieze`, `bands`, `balustrade` | ornament under the eaves and windows, coloured stripes, stone rail on the roof |
| `rail` | balconies with `iron` or `stone` rails |
| `wide` | bays wider or narrower than the rest: `[[3, 1.5]]` |
| `centre` | `{ "bay": 3, "bays": 1, "wall": "#e3bfa4" }`, a middle part between two pilasters |
| `crown` | gable on the roof line: `bay`, `bays`, `height`, `shape` (`pointed`, `round`, `stepped`, `scroll`, or `dome` for a corner tower), `clock`, `spire` (metres), `wall`, `roof` |
| `oriel` | bay window: `bay`, `bays`, `from` and `to` floor, `shape` (`square`, `slanted`, `round`), `glass`, `depth`, `wall`, `roof` |

Check which house a picture shows by its number plate, its neighbours and the side of the street. North is on the left when you look east. The number of floors in a picture wins over the map, which sometimes counts a house in the yard.

A street has a card too, with the key `street:` and its name. `lamp` (`lantern`, `double`), `baskets` (flowers on the lamps), `strip` (width in metres of the darker band in the middle), `road` and `slabs` (colours), `kerb` (`false` when the street is level with its sides), `lights` (strings of bulbs across the street):

```json
{ "street:Piotrkowska": { "source": "link, author, licence", "lamp": "double", "baskets": true, "strip": 5.2, "kerb": false, "lights": true } }
```

Allowed sources: what the user tells you, their own pictures, pages found by the research, and pictures with an open licence, such as Panoramax, Mapillary or Wikimedia Commons. Put the link, the author and the licence in `source`. `photos/index.json` has them. Do not copy a picture into the game: it is there to be looked at.

Never take data from Google Street View, Google Maps or Google Earth, not even by looking and describing. Their rules forbid it. `look` writes `outlines.kml` with our own outlines, which the user can open in Google Earth to see for themselves where the map is old. What they then tell you still needs another source.

## What stands where

`<name>-places.json` lists every place with `kind` (shop, bank, restaurant, home and so on), `building`, `entrances` (position and direction, on doors that are really drawn) and `source`: `map`, or `guess` for a shop front that was made up. It also has `roads` and `areas`. Positions fit the model: metres, y up. Use it for game rules that depend on the place.

## Before publishing the game

The credit is: © OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn. It must be visible to players, for example in the game description. Signs name a kind of shop, never a brand. Do not add real logos.

## For other scripts

Nodes carry `extras.tag`: `road`, `ground`, `building` or `prop` (with `kind`). Road and pavement boxes are tilted to the slope and name their surface, so wheels can read it. Fences, walls and hedges are `building` boxes named `fence`, `wall`, `retaining_wall` or `hedge`. Steps are walked on as a slope: a tilted `ground` box.

## Door placement across maps

When licensed source data identifies entrances, attach each point to its own footprint before calling entranceIndex. Supply local XZ metres via the entrances option and a tolerance based on measured alignment. Keep shared walls blocked, check outside clearance and use the returned along fraction for both the mesh and collision opening. Retain the source field for audits. Test a reversed ring and a second building with no point evidence. Avoid inferring precise entrances from imagery alone.
