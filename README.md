# streetsmith

Give it a street that exists. Get it as a Roblox model, with buildings you can walk up to.

![Piotrkowska street in Łódź, built by streetsmith](docs/images/street.jpg)

Piotrkowska in Łódź, straight from the exported model. Drawn in Blender, not in Roblox.

## Install

```
/plugin marketplace add kinetixia/streetsmith
/plugin install streetsmith@streetsmith
```

Then ask Claude Code for a street, for example "build Piotrkowska in Łódź for Roblox". Node 20 or newer is needed.

## What is real and what is not

| Part | Where it comes from |
| --- | --- |
| Building outlines | open map |
| Number of floors | open map, where someone recorded it |
| Street lamps, benches, bins | open map |
| House numbers | open map, where known |
| Shop signs | the kind of shop the map lists there, never a brand |
| Colours, windows, balconies, decoration | a guess, until you add a card |

A card describes one real building: colour, windows, balconies, gate. Claude writes it from what you say or from pictures with an open licence. In the test street 37 of 41 buildings had a real floor count and 1 had a real colour.

## Without Claude Code

```
node dist/streetsmith.mjs fetch --at 51.7680,19.4567 --radius 120
node dist/streetsmith.mjs build --street Piotrkowska
```

In Roblox Studio right-click Workspace, choose Insert from File and pick the file from `.streetsmith/`. Everything is made of ordinary parts, so you can edit each window.

## Not done yet

- Not tested in real Roblox Studio. The file was read back by an independent Roblox file reader with no unknown properties.
- It is heavy. About 230 m each way of a dense street came to 42,751 parts, which may be too much for phones.
- Ground is flat. Walls that curve, courtyards and holes in buildings are simplified.

## Map credit

© OpenStreetMap contributors, Overture Maps Foundation. Show this to players, for example in your game description. More in [NOTICE.md](NOTICE.md).

[Polski](docs/START-PL.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md) · [MIT license](LICENSE)
