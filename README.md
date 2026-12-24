# streetsmith

Give it a street that exists. Get it as a map for Roblox, a browser game or another engine, with buildings you can walk up to and the real slope of the ground.

![Piotrkowska street in Łódź, built by streetsmith](docs/images/street.jpg)

Piotrkowska in Łódź, a screenshot from the browser version.

![Głęboka street in Cieszyn, on its real slope](docs/images/hill.jpg)

Głęboka in Cieszyn drops 12 m along the street, so the model does too. Also from the browser.

## Install

```
/plugin marketplace add kinetixia/streetsmith
/plugin install streetsmith@streetsmith
```

Then ask Claude Code for a street, for example "build Piotrkowska in Łódź for Roblox" or "for my three.js game". Node 20 or newer is needed.

## What is real and what is not

| Part | Where it comes from |
| --- | --- |
| Ground height | open height models, in Poland measured by laser every metre |
| Building outlines | open map |
| Number of floors | open map, where someone recorded it |
| Side streets, crossings, rails, lawns, trees | open map |
| Street lamps, benches, bins | open map |
| House numbers | open map, where known |
| Shop signs | the kind of shop the map lists there, never a brand |
| Colours, windows, balconies, decoration | a guess, until you add a card |

A card describes one real building: colour, windows, balconies, gate. Claude writes it from what you say or from pictures with an open licence.

## Into Roblox Studio

| Step | What to do |
| --- | --- |
| 1 | Import 3D, pick the `.glb`, Scale Unit: Studs, Merge Meshes: off |
| 2 | Right-click Workspace, Insert from File, pick `-data.rbxmx` |
| 3 | Paste `setup.luau` into the Command Bar, press Enter |

The script sets materials, daylight and simple collision, and puts everything in one model. It leaves nothing running in the game.

## Into a browser game

```
node dist/streetsmith.mjs build --street Piotrkowska --for web
node dist/streetsmith.mjs view
```

The second command opens the street, and you can walk it at once, also on a phone. In your own three.js game:

```js
import { loadCity } from './city.js'
const city = await loadCity('Piotrkowska.glb', { renderer, scene, camera, hour: 15 })
// every frame
city.update()
```

| You get | What it does |
| --- | --- |
| `city.update()` | shadows, distant houses, sky around the camera |
| `city.groundAt(x, z)` | height and surface under a point |
| `city.pushOut(point, radius)` | keeps a player out of walls |
| `city.solids` | all collision boxes, for Rapier, cannon-es or another physics engine |
| `city.props` | every lamp, bench and tree, each can be moved |
| `city.setHour(18)` | moves the sun to where it stands in that city |

## Into another engine

`build --for engine` writes plain `.glb` files in metres, with textures inside, for Godot, Unity, Unreal or Blender. The `-solid` file holds nodes with a collision box and a surface name in `extras`, the `-far` file holds simple houses for the distance.

## Why it is light

| Same part of Piotrkowska | 0.1 | 0.2 |
| --- | --- | --- |
| Buildings | 62 | 193 |
| Visible pieces | 42,751 | about 1,060 |
| Largest mesh | none, all parts | under 20,000 triangles |

- Each house is a few meshes. Colours and soft shadows are stored in them, so there are no textures to load.
- Lamps, benches and trees are copies of one object each.
- Players and cars touch invisible blocks, never the detailed meshes.
- The ground is cut into squares, and houses can turn into Roblox's own distant models. That needs StreamingEnabled and a published place.

## Without Claude Code

```
node dist/streetsmith.mjs fetch --at 51.768,19.4568 --radius 280
node dist/streetsmith.mjs build --street Piotrkowska
```

The files land in `.streetsmith/`.

## Not done yet

- The browser version was run in Chromium: about 150 to 220 draw calls and 170,000 to 270,000 triangles per frame at street level. Frame rate on a real graphics card or phone is not measured.
- The engine version passed the official glTF validator. It was not opened in Godot, Unity or Unreal.
- Not tested in real Roblox Studio. The setup script ran in a simulated Studio, the `.glb` passed the official glTF validator with no errors, and an independent Roblox file reader accepted the data file.
- Bridges, tunnels, stairs and rivers are not built. Outside the good height data, a rougher 30 m model is used.

## Map credit

© OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn. Show this to players, for example in your game description. More in [NOTICE.md](NOTICE.md).

[Polski](docs/START-PL.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md) · [MIT license](LICENSE)
