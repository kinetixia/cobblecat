# streetsmith

Give it a street that exists. Get it as a Roblox model, with buildings you can walk up to and the real slope of the ground.

![Piotrkowska street in Łódź, built by streetsmith](docs/images/street.jpg)

Piotrkowska in Łódź, straight from the exported model. Drawn in Blender, not in Roblox.

![Głęboka street in Cieszyn, on its real slope](docs/images/hill.jpg)

Głęboka in Cieszyn drops 12 m along the street, so the model does too.

## Install

```
/plugin marketplace add kinetixia/streetsmith
/plugin install streetsmith@streetsmith
```

Then ask Claude Code for a street, for example "build Piotrkowska in Łódź for Roblox". Node 20 or newer is needed.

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

- Not tested in real Roblox Studio. The setup script ran in a simulated Studio, the `.glb` passed the official glTF validator with no errors, and an independent Roblox file reader accepted the data file.
- Frame rate on phones is not measured.
- Bridges, tunnels, stairs and rivers are not built. Outside the good height data, a rougher 30 m model is used.

## Map credit

© OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn. Show this to players, for example in your game description. More in [NOTICE.md](NOTICE.md).

[Polski](docs/START-PL.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md) · [MIT license](LICENSE)
