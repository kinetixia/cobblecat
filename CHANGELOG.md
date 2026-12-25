# Changelog

## 0.8.0

- The patrol: `build` now walks through every finished map at eye level. It looks for gaps in walls, holes in the ground, flickering surfaces, invisible walls, walls without collision, ground that is not where feet are, misplaced objects and blocked doors, repairs them by rule and walks again. `patrol.json` lists what it found and what is still open. `--no-patrol` turns it off.
- Every house is closed on the inside, so no slit shows the sky.
- Collision follows crooked houses, courtyards, steps, fences, walls and hedges.
- No more doors high above a slope or under the ground, no shop rooms sticking out of narrow houses.
- Roads and their collision reach the edge of the map and of every sector. Bent ground no longer shows cracks.
- With ferret a new sector has the right materials from its first frame. `city.sync()` without an argument and `city.dispose()` work with an opened world, and `city.off` is new.

## 0.7.0

- `build --sectors`: a whole district in pieces of 64 m, so that a game keeps only what is near the player. Tried on 1.9 x 1.9 km of Łódź with 3667 buildings.
- `loadCity` also takes a world opened with `openWorld` from ferret and gives it sky, sun, rain, wet streets, lamps and places. The loader comes with ferret 0.2.
- `fetch` covers up to 2 km around the middle, with a much smaller file.
- `install` copies such a world into a game too.
- A card can say which street a corner house `faces`.
- Nearly touching pavements no longer stop a build.

## 0.6.1

- `city.start` is always on a street near the middle of the map, also without `--street`.

## 0.6.0

- A wet winter evening: low clouds, rain, streets that reflect the scene, bare trees, glowing lamps and windows. `weather`, `day` and `setWeather` control it, `DUSK_RAIN` is a ready setting.
- `film.js`: glow, drops on a windscreen, blur while driving, grain and colours.
- `install` puts a map into an existing three.js game. Works from three.js 0.160.
- Web files are about half the size (meshopt).
- Road works with a lit arrow and blinking beacons, and other single objects from `edits.json`.
- Lines on roads for cars, and lamp posts where the map knows of hardly any.
- New for games: `placesNear`, `blocked`, `sync(prop)`, `light: false`, `moving`. Works with kimpact, ruckus and ferret.
- Winter days are no longer too dark, and the back of parked cars is closed.

## 0.5.0

- Fronts can be described the way people know them: gables with a clock or a spire, corner towers, bay windows, stone rails, round and pointed window heads, a second colour, a middle part.
- A street can have its own card: paving with a band in the middle, no kerbs, tall lamps with two arms, flower baskets, strings of lights.
- A front with shallow steps in the map is now one front. Before, one house could fall into three narrow ones.
- `photos` takes light copies of pictures from Wikimedia Commons.
- Smoother plaster, and no gaps next to kerbs where a drive joins the street.

## 0.4.0

- New name: cobblecat, before streetsmith. The work folder is `.cobblecat`.
- Roblox is gone. cobblecat builds for the browser and for other engines.
- Street level looks much better: rooms behind shop windows, curtains and lit windows, wear on walls, shop doors, deep roofs, parked cars, signs, cafés, hydrants, fences, service roads, reflections, a real night with working lamps.
- `look` gets satellite pictures, now and from the time of the map, and shows what changed. Aerial photos where a country gives them away.
- `photos` gets open street pictures and cuts out a view of each house.
- `research` lists what to look up on the internet. `build` waits for the answers.
- `edits.json` removes houses that are gone and adds new ones.
- `-places.json` says what stands where and which door leads in.
- Tags are now `road`, `ground`, `building` and `prop`.

## 0.3.0

- `build --for web`: light `.glb` files with own textures, `city.js` for three.js and a page to walk the street. `view` opens it.
- `build --for engine`: plain `.glb` files for Godot, Unity, Unreal and Blender.
- Houses far away switch to a version with about a seventh of the triangles. Lamps, benches and trees are drawn in one go.
- Collision comes as a separate file of boxes with the kind of surface, for any physics engine.

## 0.2.0

- Real ground heights. Streets, pavements, houses, lamps and trees follow the slope. Doors above the pavement get steps.
- Buildings are light meshes with colours and shading stored in them, instead of hundreds of parts each. Windows are real openings. New kinds of buildings: panel blocks, modern, houses, sheds, courtyards.
- Kerbs, crossings, tram rails, lawns, trees, side streets, and plain houses behind the asked street.
- A setup script for Studio sets materials, light, simple collision and distant loading. Import takes three steps now.
- Cards know `style` and `arches`.
- Maps downloaded with 0.1.0 have no heights. Run `fetch` again.

## 0.1.0

First version. Downloads one area of the open map, builds detailed buildings and writes a Roblox model. Cards add the real look of a building.
