// Invented streets and a reader for the files, shared by the tests.
import assert from 'node:assert/strict'
import { important } from '../src/research.mjs'
import { block, cutter, prepare } from '../src/world.mjs'

// An invented street that runs east, with a row of houses to the north and one behind them.
export const at = (x, y) => [x / (111320 * Math.cos((50 * Math.PI) / 180)), 50 + y / 111250]
export const rect = (id, x, y, w, d, more = {}) => ({ id, geometry: { type: 'Polygon', coordinates: [[at(x, y), at(x + w, y), at(x + w, y + d), at(x, y + d), at(x, y)]] }, ...more })
export const point = (x, y, more) => ({ geometry: { type: 'Point', coordinates: at(x, y) }, ...more })
export const map = () => ({
  release: 'test', box: [...at(-100, -100), ...at(100, 100)],
  building: [rect('a', -20, 8, 20, 12, { num_floors: 4, facade_color: '#aabbcc' }), rect('b', 0, 8, 18, 12), rect('back', -20, 30, 20, 10, { num_floors: 2 }), rect('under', 30, 8, 9, 9, { is_underground: true })],
  segment: [{ id: 's', class: 'residential', names: { primary: 'ulica Próbna' }, geometry: { type: 'LineString', coordinates: [at(-60, 0), at(0, 0), at(60, 0)] } }],
  infrastructure: [point(-5, 5, { id: 'l', class: 'street_lamp' }), point(5, 5, { id: 'g', class: 'gate' })],
  place: [point(-10, 9, { id: 'p', basic_category: 'bakery', confidence: 0.9 }), point(5, 9, { id: 'q', basic_category: 'bank_or_credit_union', confidence: 0.9, operating_status: 'permanently_closed' })],
  address: [point(-10, 9, { id: 'n', street: 'Próbna', number: '7' })]
})
// The same place on a hill: 8 m up from west to east every 100 m, with a mound behind the houses.
export const hill = (f = (x, y) => 200 + 0.08 * x + 3 * Math.exp(-((x - 10) ** 2 + (y - 40) ** 2) / 80)) => {
  const w = 301, v = Array.from({ length: w * w }, (_, i) => f((i % w) - 150, Math.floor(i / w) - 150)), base = Math.min(...v)
  return { ...map(), height: { x0: -150, y0: -150, step: 1, w, h: w, base, zoom: 16, cm: Buffer.from(Uint16Array.from(v, q => Math.round((q - base) * 100)).buffer).toString('base64') } }
}
export const read = glb => { const n = glb.readUInt32LE(12), json = JSON.parse(glb.toString('utf8', 20, 20 + n)), bin = glb.subarray(28 + n); return { json, get: i => { const a = json.accessors[i], v = json.bufferViews[a.bufferView], T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType]; return new T(bin.buffer.slice(bin.byteOffset + v.byteOffset, bin.byteOffset + v.byteOffset + v.byteLength)) } } }
export const get = (l, id) => l.buildings.find(b => b.id === id)

export const near = (a, b, e, m) => assert.ok(Math.abs(a - b) < e, `${m ?? ''} ${a} is not ${b}`)
export const byId = (l, id) => l.buildings.find(b => b.id === id)
export const done = (l, now) => ({ street: { queries: ['a', 'b', 'c'], sources: ['https://example.org/x'], note: 'nothing changed', date: new Date(now).toISOString().slice(0, 10) }, buildings: Object.fromEntries(important(l).map(b => [b.id, { queries: ['a'], found: false }])) })
export const top = m => Math.max(...Object.values(m.groups).flatMap(g => g.pos.filter((_, i) => i % 3 === 2)))
export const FULL = { accent: '#aa5544', shopFrame: '#222222', heads: 'round', rail: 'stone', frieze: true, bands: true, balustrade: true, arches: [0, 1], bays: 7, gate: 3, floors: 4, balconies: [[1, 0], [2, 6]], wide: [[3, 1.6]], centre: { bay: 3, bays: 1, wall: '#ccaa88' }, crown: { bay: 2, bays: 3, shape: 'scroll', height: 5, clock: true, spire: 3 }, oriel: { bay: 3, from: 1, to: 2, shape: 'round', glass: true }, source: 'test' }
export const sectorsOf = (m, box, o) => new Map(block(cutter(prepare(m, o).map), box, o).files.map(f => [f.id, f])), facts = f => JSON.parse(f.data)
