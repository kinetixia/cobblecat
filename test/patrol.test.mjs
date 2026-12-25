import test from 'node:test'
import assert from 'node:assert/strict'
import { plan } from '../src/plan.mjs'
import { ground, placements } from '../src/street.mjs'
import { raise, slabs, tend } from '../src/gltf.mjs'
import { PROBLEMS, summary, together } from '../src/patrol.mjs'
import { Mesh } from '../src/mesh.mjs'
import { Scene } from '../src/rays.mjs'
import { walker } from '../web/city.js'
import { map, hill, byId } from './street.mjs'

const BOX = [-60, -60, 60, 60]
// A finished street, ready for the patrol. `spoil` breaks something in it first.
function street(m, spoil = () => {}) {
  const l = plan(m), houses = l.buildings.map(b => raise(b, l, 'pl')), floor = ground(l, BOX), tiles = slabs(l, BOX), s = { l, houses, floor, tiles, places: placements(l, BOX, l.buildings, {}) }
  spoil(s); const cell = p => p.map((v, k) => Math.floor((v - BOX[k]) / 64)).join('_'), out = tend(l, BOX, { houses, ground: floor, cell, tiles, places: s.places })
  return { ...s, ...out, walk: walker([...tiles, ...houses.flatMap(h => h.solids)]) }
}
const block = (at, size, tag = 'building') => ({ name: tag, tag, surface: 'Concrete', position: at, rotation: [0, 0, 0, 1], box: size }), open = r => r.left.map(q => q.what)

test('a sound street is left with nothing open, flat or on a hill', () => {
  for (const m of [map(), hill()]) { const { report } = street(m); assert.deepEqual(report.left, []); assert.ok(report.looks > 50_000); assert.equal(report.problems.hole.found + report.problems.ghost.found <= 8, true, JSON.stringify(report.problems)) }
})
test('an invisible wall in the street is taken away, one that is drawn stays', () => {
  const { report, walk } = street(map(), s => byHouse(s, 'a').solids.push(block([10, 1.5, 0], [4, 3, 0.4])))
  assert.ok(report.problems.ghost.repaired >= 1); assert.deepEqual(open(report), [])
  assert.equal(walk.blocked({ x: 10, y: 1.6, z: 3 }, { x: 10, y: 1.6, z: -3 }), 1); assert.ok(walk.blocked({ x: -10, y: 1.6, z: 0 }, { x: -10, y: 1.6, z: -20 }) < 0.5)
})
const byHouse = (s, id) => s.houses.find(h => h.b === byId(s.l, id))
test('a house that nothing stops you from walking into gets its walls back', () => {
  const { report, walk } = street(map(), s => { const h = byHouse(s, 'a'); h.solids.splice(0, h.solids.length, ...h.solids.filter(q => q.tag !== 'building')) })
  assert.ok(report.problems.open.repaired > 0); let free = 0
  for (let x = -19; x < -1; x += 0.5) if (walk.blocked({ x, y: 1.2, z: -4 }, { x, y: 1.2, z: -11 }) === 1) free++
  assert.ok(free <= 2, `${free} of 36 lines go through`)
})
test('ground that is not where feet are is put right', () => {
  const at = [30, 30], over = t => Math.abs(t.position[0] - at[0]) < t.box[0] / 2 && Math.abs(t.position[2] + at[1]) < t.box[2] / 2
  for (const by of [1, -0.6]) { const { report, walk, l } = street(map(), s => { for (const t of s.tiles.filter(over)) t.position[1] += by }); assert.ok(report.problems.floor.repaired > 0); assert.ok(Math.abs(walk.groundAt(at[0], -at[1]).y - l.ground.walk(at)) < 0.12, `moved by ${by}`) }
  const { walk } = street(map(), s => { s.tiles.splice(0, s.tiles.length, ...s.tiles.filter(t => t.tag !== 'road')) }); assert.ok(walk.groundAt(0, 0))
})
test('a hole in the ground is closed', () => {
  const cut = m => { for (const g of Object.values(m.groups)) { const keep = []; for (let i = 0; i < g.idx.length; i += 3) { const p = [0, 1].map(k => [0, 1, 2].reduce((s, j) => s + g.pos[g.idx[i + j] * 3 + k], 0) / 3); if (Math.hypot(p[0] - 30, p[1] + 30) > 3) keep.push(g.idx[i], g.idx[i + 1], g.idx[i + 2]) } g.idx = keep } }
  const s = street(map(), s => { for (const m of s.floor.values()) cut(m) }); assert.ok(s.report.problems.hole.repaired > 0)
  const all = new Scene([...s.floor.values()].map(mesh => ({ mesh }))); let miss = 0; for (let x = 28; x <= 32; x += 0.5) for (let y = -32; y <= -28; y += 0.5) if (!all.hit([x, y, 1.65], [0, 0, -1], 5)) miss++
  assert.equal(miss, 0)
})
test('a lamp inside a house goes, one that floats comes down', () => {
  const s = street(map(), s => { const lamp = s.places.find(p => /^lamp/.test(p[0])); s.places.push(Object.assign([...lamp], { 1: -10, 2: 14 }), Object.assign([...lamp], { 1: 40, 2: 30, 3: 2 })) })
  assert.ok(!s.places.some(p => p[1] === -10 && p[2] === 14)); const p = s.places.find(p => p[1] === 40 && p[2] === 30); assert.ok(Math.abs(p[3] - s.l.ground.walk([40, 30])) < 0.15, String(p[3])); assert.equal(s.report.problems.object.repaired, 2)
})
test('no house can be looked into through a slit', () => {
  const s = street(map(), s => { const g = Object.values(byHouse(s, 'a').near.groups).sort((x, y) => y.idx.length - x.idx.length)[0]; g.idx = g.idx.filter((_, i) => Math.floor(i / 3) % 4) }), h = byHouse(s, 'a'), all = new Scene([{ mesh: h.near }]); let miss = 0
  for (let x = -19.5; x < -0.5; x += 0.25) for (let z = 0.5; z < 9; z += 0.25) if (!all.hit([x, 0, z], [0, 1, 0], 9.5)) miss++
  assert.equal(miss, 0)
})
test('the patrol finds the same on the same map, and reports add up', () => {
  const [a, b] = [street(hill()).report, street(hill()).report]; assert.deepEqual(a, b); const t = together([a, b]); assert.equal(t.looks, a.looks * 2); assert.deepEqual(Object.keys(t.problems), Object.keys(PROBLEMS))
  const text = summary({ ...a, left: [{ what: 'x', at: [0, 0, 0] }] }, 'patrol.json'); assert.match(text, /Still open: 1, listed in patrol\.json/)
})
test('rays meet what is there and nothing else', () => {
  const m = new Mesh(); m.face('wall', [[0, 5, 0], [4, 5, 0], [4, 5, 3], [0, 5, 3]], '#ffffff'); const s = new Scene([{ mesh: m }])
  assert.ok(Math.abs(s.hit([2, 0, 1], [0, 1, 0], 20).t - 5) < 1e-4); assert.equal(s.hit([5, 0, 1], [0, 1, 0], 20), null); assert.equal(s.hit([2, 0, 1], [0, 1, 0], 4), null); assert.notEqual(s.hit([2, 0, 1], [0, 1, 0], 20).back, s.hit([2, 9, 1], [0, -1, 0], 20).back); assert.ok(s.close([2, 4.8, 1], 0.3)); assert.ok(!s.close([2, 4, 1], 0.3))
})
