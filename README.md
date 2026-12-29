<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/banner-still.webp">
    <img src="docs/images/banner.webp" width="100%" alt="A neon sign on a dark tenement above wet cobbles. A blue cat lights up first, then the letters of cobblecat one after another, and all of it shines back from the street. The cat flicks its tail">
  </picture>
</p>

<h1 align="center">A real street, ready to walk in your game</h1>

Give it a street that exists. Get it as a map for a browser game or another engine, with buildings you can walk up to, rooms behind the shop windows and the real slope of the ground.

<p align="center">
  <a href="#install"><strong>Install</strong></a> &nbsp;&nbsp;
  <a href="#new">New</a> &nbsp;&nbsp;
  <a href="#how-it-works">How it works</a> &nbsp;&nbsp;
  <a href="#not-done-yet">Not done yet</a> &nbsp;&nbsp;
  <a href="PRIVACY.md">Privacy</a> &nbsp;&nbsp;
  <a href="docs/START-PL.md" lang="pl">Po&nbsp;polsku</a>
</p>

![Piotrkowska street in Łódź, built by cobblecat](docs/images/street.jpg)

Piotrkowska in Łódź, a screenshot from the browser version.

![Piotrkowska 84 and 86, described from open pictures](docs/images/front.jpg)

Numbers 84 and 86, described from open pictures. 21 buildings on this street were made this way, the others are still guessed.

![The same street on a wet winter evening](docs/images/dusk.jpg)

The same street on a December afternoon in the rain. Wet stone reflects the real scene, the lamps glow, the trees are bare.

![A street with road works, seen from a car](docs/images/drive.jpg)

By the tower blocks a few streets away, through a windscreen. The road works were added for the scene.

![Głęboka street in Cieszyn, on its real slope](docs/images/hill.jpg)

Głęboka in Cieszyn drops 12 m along the street, so the model does too.

## Install

```
/plugin marketplace add kinetixia/cobblecat
/plugin install cobblecat@cobblecat
```

Then ask Claude Code for a street, for example "build Piotrkowska in Łódź for my three.js game". Node 20 or newer is needed.

## New

| What | In short |
| --- | --- |
| Real entrances | A mapped door wins over a guessed one, with room checked in front of it |
| Roofs from the air | Roof colours and slopes are read from open aerial pictures of Poland, France or Spain, or from your own |
| Faster on phones | Walls out of view are not drawn, and grass costs one draw per ring |
| Rain and rooms | A wet windscreen with a wiper, and rooms behind shop, bank and flat doors |

## How it works

| Step | What happens |
| --- | --- |
| `fetch` | downloads the open map and the ground heights |
| `look` | gets pictures from above, draws the map on them and marks what changed since the map was made |
| `photos` | gets open pictures taken in the street and cuts out a view of each house |
| `research` | lists what to look up on the internet about the street and its best known houses |
| `build` | writes the model, then walks through it and repairs what does not fit. Refuses while the research is missing, unless you ask for a draft |
| `install` | copies the finished map into your three.js game and shows the lines to add |
| `view` | opens the street on your computer, so you can walk it, also on a phone |

Claude Code goes through the steps itself. The commands are there if you want them.

## It checks its own work

A generated map tends to have slits in walls, floating benches and walls that stop you although nothing is there. So before a map is saved, cobblecat walks through it. It stands in hundreds of places at eye level, looks around, bumps into things and compares what is drawn with what stops a body. What does not fit is repaired by rule, on any map, then it walks again.

| It looks for | What it does |
| --- | --- |
| Gaps in walls, holes in the ground | closes them |
| Surfaces that flicker | moves the hidden one back |
| Invisible walls | cuts the collision box to what is drawn |
| Walls you can walk through | adds the missing box |
| Feet above or below the ground | fits the ground boxes to the slope |
| Objects in walls or in the air | takes them away or puts them down |
| Blocked doors | clears the way |

Piotrkowska measured by a separate test, 1500 places and 357,840 looks and moves:

| Found on Piotrkowska | 0.7 | 0.8 |
| --- | --- | --- |
| Looks that fell through the ground | 479 | 2 |
| Looks at the back of a surface | 329 | 23 |
| Moves through a wall | 4681 | 24 |
| Invisible walls at buildings | 428 | 0 |
| Doors under the ground | 44 | 0 |

`build` prints what it repaired. What it could not repair is listed with its position in `patrol.json`. On very steep ground a few spots stay open: 12 in a hillside district of Porto with 620 houses.

## What is real and what is not

| Part | Where it comes from |
| --- | --- |
| Ground height | open height models, in Poland measured by laser every metre |
| Building outlines | open map, corrected from pictures and research |
| Number of floors | open map, where someone recorded it |
| Side streets, crossings, rails, lawns, trees | open map |
| Street lamps, benches, bins, fences | open map |
| House numbers | open map, where known |
| Shop signs | the kind of shop the map lists there, never a brand |
| Colours, windows, balconies | pictures and research, else a guess |
| Rooms behind windows, parked cars, wear on walls | invented |

## Into a browser game

```
node dist/cobblecat.mjs build --street Piotrkowska
node dist/cobblecat.mjs install ../my-game
```

It needs three.js 0.160 or newer and prints what to add:

```js
import { loadCity, DUSK_RAIN } from './cobblecat/city.js'
const city = await loadCity('/cobblecat/piotrkowska.glb', { renderer, scene, camera, hour: 15.9, day: 357, weather: DUSK_RAIN })
// every frame
city.update(dt)
```

Leave out `weather` and `day` for a dry summer day.

| You get | What it does |
| --- | --- |
| `city.update(dt)` | shadows, distant houses, rain and reflections around the camera |
| `city.groundAt(x, z)` | height and surface under a point |
| `city.pushOut(point, radius)` | keeps a player out of walls |
| `city.solids` | all collision boxes, for Rapier, cannon-es or another physics engine |
| `city.props` | every lamp, bench, tree and parked car, each can be moved |
| `city.placesNear(point, 10)` | shops, homes and doors around a point |
| `city.blocked(from, to)` | how far a camera can go back before it hits a wall |
| `city.setHour(21)` | moves the sun. After sunset the windows and lamps are lit |
| `city.setWeather(...)` | clouds, rain and wet streets, from none to a lot |
| `filmLook(...)` in `film.js` | glow, drops on the windscreen, motion blur and film colours |

It fits together with [kimpact](https://github.com/kinetixia/kimpact) for physics, [getaway](https://github.com/kinetixia/getaway) for what happens in the streets and [fpsfit](https://github.com/kinetixia/fpsfit) for speed.

## A whole district

`build --sectors` cuts a large area into pieces of 64 m, each with a close and a distant version. The game keeps only what is around the player. [fpsfit](https://github.com/kinetixia/fpsfit) 0.2 or newer loads the pieces, cobblecat adds the sky, the rain and the lamps.

| Centre of Łódź, 1.9 x 1.9 km | |
| --- | --- |
| Buildings | 3656 |
| Sectors | 900 |
| All files | 512 MB |
| Close sectors within 110 m of the start | 6 MB, 288,000 triangles |
| Distant sectors up to 600 m | 29 MB, 1,044,000 triangles |
| Time to build on 4 cores | 5 minutes, with the patrol |
| Left open by the patrol | 20 of 8,634 finds |

## Into another engine

`build --for engine` writes plain `.glb` files in metres, with textures inside, for Godot, Unity, Unreal or Blender. The `-solid` file holds nodes with a collision box and a surface name in `extras`, the `-far` file holds simple houses for the distance.

## What stands where

Next to the model there is `-places.json`: every shop, bank, restaurant and home with its kind, its building and the door you enter by, plus streets, car parks and yards. A game can use it to decide what may happen at a place.

## Why it is light

| Same part of Piotrkowska | Close | Distance |
| --- | --- | --- |
| Buildings | 192 | 192 |
| Triangles | 906,000 | 99,000 |

- At street level Chromium drew 190 to 410 pieces and 240,000 to 490,000 triangles per frame.
- Lamps, trees and cars are copies of one object each.
- Players and cars touch invisible boxes, never the detailed meshes.

## Without Claude Code

```
node dist/cobblecat.mjs fetch --at 51.768,19.4568 --radius 280
node dist/cobblecat.mjs build --street Piotrkowska --draft
```

The files land in `.cobblecat/`. Behind a proxy, set `NODE_USE_ENV_PROXY=1`.

## Not done yet

- Frame rate on a real graphics card or phone is not measured. Reflections on wet streets draw the scene a second time, so switch them off (`reflect: 0`) where it is slow.
- The model passed the official glTF validator with no errors. It was not opened in Godot, Unity or Unreal.
- Polish aerial photos (GUGiK) are written in, but the server refused our test machine, so that part has not been seen working. Satellite pictures work and show 10 m per point, enough for a new building, not for a window.
- Wikimedia Commons sends its pictures slowly to a busy address and may answer "too many requests". Then run `photos` again later.
- Real fronts are simplified. Sculptures and fine plasterwork are left out, and all upper floors of a house have the same height.
- Bridges, tunnels, stairs and rivers are not built.

## Map credit

© OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn. Show this to players, for example in your game description. More in [NOTICE.md](NOTICE.md).

[Polski](docs/START-PL.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md) · [MIT license](LICENSE)

## More from Kinetixia

| Project | What it does |
| --- | --- |
| [kimpact](https://github.com/kinetixia/kimpact) | Physics of cars, people and things |
| [fpsfit](https://github.com/kinetixia/fpsfit) | Makes games run faster |
| [getaway](https://github.com/kinetixia/getaway) | Robberies, police and traffic |
| [npcbit](https://github.com/kinetixia/npcbit) | Residents who talk and remember |
| [bugrook](https://github.com/kinetixia/bugrook) | Finds bugs and security holes |
| [playermind](https://github.com/kinetixia/playermind) | Where Roblox players get stuck |
| [looplynx](https://github.com/kinetixia/looplynx) | Why a Roblox game stutters |
| [backtrack](https://github.com/kinetixia/backtrack) | Undoes one thing Claude did |
| [stunttux](https://github.com/kinetixia/stunttux) | Tries Linux changes on a copy first |
| [tungral](https://github.com/kinetixia/tungral) | Hardening for Debian |

<details>
<summary><strong>Technical notes</strong></summary>

### Local checks

With Node.js 24, run `npm ci`, then `npm run lint`, `npm run types` and `npm test`. Run `npm run format` to apply Prettier to source and test files. The checks workflow is manual only.

The declarations in `types/` mirror `web/`. Copy the matching declaration files alongside the JavaScript modules in a TypeScript game. Run `npm run types` after changing the web API.

### Street details

The exporter keeps the longitude and latitude of the projection origin, reads building parts, road rules and surface data, and follows paged Panoramax results. A building card can include measured bay boundaries, for example `"divisions": [0, 0.18, 0.43, 0.75, 1]`. Supply a source on the card. The numbers are normalized distances along the front, from left to right. This option takes precedence over bays and wide.

Run `node bench/district.mjs` for a reproducible synthetic comparison of block selection, including index construction and equality checks. This benchmark excludes mesh generation.

In filmLook the wipe option sets cycles per second, damage controls windscreen cracks and lite skips bloom and uses lower precision render targets. The room helper builds a local shop, bank or apartment entrance as a single instanced batch. It exposes canMove, height, start and dispose.

### Aerial survey and mobile drawing

Run `cobblecat look` on a fetched area to try the GUGiK services in Poland, IGN France BD ORTHO or IGN España PNOA. Coverage and reuse terms depend on the provider. For another service pass `--wms <https-url> --layer <layer>`. For local aerial or satellite imagery, `cobblecat look --ortho block.jpg` skips network access. Supply a north-up JPEG cropped to the exact map bounds, at most 4000 × 4000 pixels. Check the overlay in air.png before building.

The survey samples inside mapped footprints, excludes courtyards, rejects dark or green cover and skips images coarser than 0.8 m per pixel. Sentinel-2 is for landscape change detection. The usual roofs.json still holds colours. The additional roof-survey.json records the source, coverage and optional ridge direction for simple rectangular roofs. A consistent central contrast on just one axis can orient a pitched roof. This is an estimate. Use cards or edits for verified roofs, entrances and facades. Survey photos stay outside the game.

For static GLB maps pass `packets: true` to `loadCity`. For a streamed town import `packetize` from city.js and pass the function to fpsfit's `openWorld` alongside the shared bugrook `frame` object. Eligible static opaque meshes use a dynamic visible index range. Shared geometry, skinned characters and shadow casters keep their normal path. An optional occlusion callback receives local bounds and the camera. Transform the bounds before testing against world-space blockers.

### Measured outlines and streaming

Keep map coordinates in metres. By default the planner retains shallow facade offsets and only removes points within 1 cm of a straight segment. Pass `straighten: true` to the JS planner to simplify stepped street fronts. Explicit edits and cards take priority. `cobblecat sources` distinguishes imagery providers from view-only sites. Check the rights and credit for each dataset before shipping. Roof colour and ridge direction inferred from imagery are estimates. Entrances require a survey or a local correction for certainty.

From `city.js`, use `entranceIndex` for approaches, `facadeView` for camera-facing walls and conservative opaque occlusion, and `grassPatch`, `grassRing`, `faceGrass` for one instanced draw per visible ring. Keep collision polygons independent of visibility. `plantCrops` and `plantNature` accept the host's terrain and placement functions.

### Surveyed entrances

The selector returned by `entranceIndex(pavements)` accepts `choose(ring, oldFace, { entrances: [[x,z]], tolerance: 0.8, blocked, clear })`. Pass points for that building in the footprint's local XZ frame, in metres. A valid mapped point wins over path inference. The returned `face` and `along` locate the door on that oriented wall. Keep `source` with the result to distinguish mapped points from estimates. A negative face has no usable placement.

</details>
