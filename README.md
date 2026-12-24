<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/banner-still.webp">
    <img src="docs/images/banner.webp" width="100%" alt="The word cobblecat built as a row of old town houses, with a grey cat sitting on the last one. The houses sink back into a map, the cat walks along the cobbles, and the houses grow out of the map again behind it">
  </picture>
</p>

<h1 align="center">A real street, ready to walk in your game</h1>

Give it a street that exists. Get it as a map for a browser game or another engine, with buildings you can walk up to, rooms behind the shop windows and the real slope of the ground.

<p align="center">
  <a href="#install"><strong>Install</strong></a> &nbsp;&nbsp;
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

## How it works

| Step | What happens |
| --- | --- |
| `fetch` | downloads the open map and the ground heights |
| `look` | gets pictures from above, draws the map on them and marks what changed since the map was made |
| `photos` | gets open pictures taken in the street and cuts out a view of each house |
| `research` | lists what to look up on the internet about the street and its best known houses |
| `build` | writes the model. Refuses while the research is missing, unless you ask for a draft |
| `install` | copies the finished map into your three.js game and shows the lines to add |
| `view` | opens the street on your computer, so you can walk it, also on a phone |

Claude Code goes through the steps itself. The commands are there if you want them.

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

It fits together with [kimpact](https://github.com/kinetixia/kimpact) for physics, [ruckus](https://github.com/kinetixia/ruckus) for what happens in the streets and [ferret](https://github.com/kinetixia/ferret) for speed.

## A whole district

`build --sectors` cuts a large area into pieces of 64 m, each with a close and a distant version. The game keeps only what is around the player. [ferret](https://github.com/kinetixia/ferret) 0.2 or newer loads the pieces, cobblecat adds the sky, the rain and the lamps.

| Centre of Łódź, 1.9 x 1.9 km | |
| --- | --- |
| Buildings | 3667 |
| Sectors | 900 |
| All files | 443 MB |
| Close sectors within 110 m of the start | 5 MB, 258,000 triangles |
| Distant sectors up to 600 m | 25 MB, 836,000 triangles |
| Time to build on 4 cores | 80 seconds |

## Into another engine

`build --for engine` writes plain `.glb` files in metres, with textures inside, for Godot, Unity, Unreal or Blender. The `-solid` file holds nodes with a collision box and a surface name in `extras`, the `-far` file holds simple houses for the distance.

## What stands where

Next to the model there is `-places.json`: every shop, bank, restaurant and home with its kind, its building and the door you enter by, plus streets, car parks and yards. A game can use it to decide what may happen at a place.

## Why it is light

| Same part of Piotrkowska | Close | Distance |
| --- | --- | --- |
| Buildings | 193 | 193 |
| Triangles | 775,000 | 97,000 |

- At street level Chromium drew 190 to 380 pieces and 240,000 to 430,000 triangles per frame.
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
- Sectors were looked at in Chromium with a simple test loader, not yet with the real one from ferret.
- Bridges, tunnels, stairs and rivers are not built.

## Map credit

© OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn. Show this to players, for example in your game description. More in [NOTICE.md](NOTICE.md).

[Polski](docs/START-PL.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md) · [MIT license](LICENSE)
