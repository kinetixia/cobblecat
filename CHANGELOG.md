# Changelog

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
