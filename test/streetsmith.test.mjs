import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { plan, build, dataFile } from '../src/build.mjs'
import { clean, area, layout, inside } from '../src/layout.mjs'
import { style, checkCard } from '../src/cards.mjs'
import { house, heightOf } from '../src/house.mjs'
import { footing } from '../src/street.mjs'
import { tileId, directory } from '../src/pmtiles.mjs'
import { Glb } from '../src/glb.mjs'
import { Mesh } from '../src/mesh.mjs'

// An invented street that runs east, with a row of houses to the north and one behind them.
const at = (x, y) => [x / (111320 * Math.cos((50 * Math.PI) / 180)), 50 + y / 111250]
const rect = (id, x, y, w, d, more = {}) => ({ id, geometry: { type: 'Polygon', coordinates: [[at(x, y), at(x + w, y), at(x + w, y + d), at(x, y + d), at(x, y)]] }, ...more })
const point = (x, y, more) => ({ geometry: { type: 'Point', coordinates: at(x, y) }, ...more })
const map = () => ({
  release: 'test', box: [...at(-100, -100), ...at(100, 100)],
  building: [rect('a', -20, 8, 20, 12, { num_floors: 4, facade_color: '#aabbcc' }), rect('b', 0, 8, 18, 12), rect('back', -20, 30, 20, 10, { num_floors: 2 }), rect('under', 30, 8, 9, 9, { is_underground: true })],
  segment: [{ id: 's', class: 'residential', names: { primary: 'ulica Próbna' }, geometry: { type: 'LineString', coordinates: [at(-60, 0), at(0, 0), at(60, 0)] } }],
  infrastructure: [point(-5, 5, { id: 'l', class: 'street_lamp' }), point(5, 5, { id: 'g', class: 'gate' })],
  place: [point(-10, 9, { id: 'p', basic_category: 'bakery', confidence: 0.9 }), point(5, 9, { id: 'q', basic_category: 'bank_or_credit_union', confidence: 0.9, operating_status: 'permanently_closed' })],
  address: [point(-10, 9, { id: 'n', street: 'Próbna', number: '7' })]
})
// The same place on a hill: 8 m up from west to east every 100 m, with a mound behind the houses.
const hill = (f = (x, y) => 200 + 0.08 * x + 3 * Math.exp(-((x - 10) ** 2 + (y - 40) ** 2) / 80)) => {
  const w = 301, v = Array.from({ length: w * w }, (_, i) => f((i % w) - 150, Math.floor(i / w) - 150)), base = Math.min(...v)
  return { ...map(), height: { x0: -150, y0: -150, step: 1, w, h: w, base, zoom: 16, cm: Buffer.from(Uint16Array.from(v, q => Math.round((q - base) * 100)).buffer).toString('base64') } }
}
const read = glb => { const n = glb.readUInt32LE(12), json = JSON.parse(glb.toString('utf8', 20, 20 + n)), bin = glb.subarray(28 + n); return { json, get: i => { const a = json.accessors[i], v = json.bufferViews[a.bufferView], T = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType]; return new T(bin.buffer.slice(bin.byteOffset + v.byteOffset, bin.byteOffset + v.byteOffset + v.byteLength)) } } }
const get = (l, id) => l.buildings.find(b => b.id === id)

test('only the wall that sees the street faces it', () => {
  const l = layout(map())
  assert.equal(l.buildings.length, 3)
  for (const id of ['a', 'b']) { const f = get(l, id).edges.filter(e => e.street !== null); assert.equal(f.length, 1); assert.ok(f[0].out[1] < -0.99); assert.equal(f[0].street, 'ulica Próbna') }
  assert.equal(get(l, 'back').street, false)
})
test('an unknown street name lists the ones that exist', () => assert.throws(() => layout(map(), { street: 'Nowa' }), /ulica Próbna/))
test('outlines lose points on a straight line and run one way', () => {
  const r = clean([[0, 0], [0, 10], [10, 10], [10, 0], [5, 0], [0, 0]])
  assert.equal(r.length, 4); assert.equal(area(r), 100)
})
test('the map wins over a guess and a card over the map', () => {
  const l = plan(map(), { cards: { a: { wall: '#112233', source: 'photo' } } }), a = get(l, 'a').style
  assert.equal(a.floors, 4); assert.equal(a.origin.floors, 'map'); assert.equal(a.wall, '#112233'); assert.equal(a.origin.wall, 'card'); assert.equal(a.origin.trim, 'guess'); assert.equal(get(l, 'b').style.origin.floors, 'guess')
})
test('a card with a wrong value, an unknown field or no source is refused', () => {
  for (const c of [{ wall: 'red', source: 'x' }, { floors: 0, source: 'x' }, { colour: '#111111', source: 'x' }, { constructor: 1, source: 'x' }, { floors: 3 }]) assert.throws(() => checkCard(c, 'a'))
  assert.ok(checkCard({ floors: 3, balconies: [[1, 2]], source: 'photo' }))
})
test('the same building always looks the same', () => assert.deepEqual(style({ id: 'x' }), style({ id: 'x' })))
test('windows leave a real hole in the wall', () => {
  const l = plan(map(), { cards: { a: { bays: 5, balconies: [], style: 'tenement', shops: false, source: 'test' } } }), b = get(l, 'a'), { groups } = house(b, b.style).mesh, y0 = Math.min(...b.ring.map(p => p[1]))
  const tri = g => Array.from({ length: g.idx.length / 3 }, (_, i) => [0, 1, 2].map(k => g.pos.slice(g.idx[i * 3 + k] * 3, g.idx[i * 3 + k] * 3 + 3))), wall = tri(groups.wall).filter(t => t.every(p => Math.abs(p[1] - y0) < 1e-6)).map(t => t.map(p => [p[0], p[2]]))
  const glass = tri(groups.glass).filter(t => t.every(p => p[1] > y0 && p[1] < y0 + 0.5)).map(t => [0, 2].map(k => (t[0][k] + t[1][k] + t[2][k]) / 3))
  assert.ok(glass.length > 30)
  for (const p of glass) assert.ok(!wall.some(t => inside(p, t)))
  assert.ok(wall.some(t => inside([-19.8, 2], t)))
})
for (const kind of ['tenement', 'panel', 'modern', 'house', 'shed']) test(`${kind}: the outside wall has no gaps and nothing floats above the roof line`, () => {
  const l = plan(map(), { cards: { a: { style: kind, source: 'test' } } }), b = get(l, 'a'), { groups } = house(b, b.style).mesh, H = heightOf(b.style)
  // Looking straight at any point of the front, something must be there.
  const tris = Object.values(groups).flatMap(g => Array.from({ length: g.idx.length / 3 }, (_, i) => [0, 1, 2].map(k => { const o = g.idx[i * 3 + k] * 3; return [g.pos[o], g.pos[o + 2], g.pos[o + 1]] }))).filter(t => t.every(p => p[2] < 9))
  for (let x = -19.93; x < 0; x += 0.61) for (let z = 0.03; z < H - 0.02; z += 0.37) assert.ok(tris.some(t => inside([x, z], t)), `${x.toFixed(2)} ${z.toFixed(2)}`)
  assert.ok(Math.max(...Object.values(groups).flatMap(g => g.pos.filter((_, i) => i % 3 === 2))) < H + 8)
})
test('meshes fit Roblox limits, face outwards and hold valid numbers', () => {
  const { json, get } = read(build(plan(hill())).glb)
  for (const m of json.meshes) {
    const p = m.primitives[0], P = get(p.attributes.POSITION), N = get(p.attributes.NORMAL), I = get(p.indices), n = json.accessors[p.indices].count
    assert.ok(n / 3 <= 20_000, m.name); assert.equal(P.length, N.length)
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [I[i], I[i + 1], I[i + 2]].map(k => { assert.ok(k * 3 + 2 < P.length); return P.subarray(k * 3, k * 3 + 3) }), u = [0, 1, 2].map(k => b[k] - a[k]), v = [0, 1, 2].map(k => c[k] - a[k]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...x)
      if (l > 1e-3) assert.ok((x[0] * N[I[i] * 3] + x[1] * N[I[i] * 3 + 1] + x[2] * N[I[i] * 3 + 2]) / l > 0.5, m.name)
    }
  }
})
test('a big group is split below the limit', () => {
  const m = new Mesh(), g = new Glb(1)
  for (let i = 0; i < 12_000; i++) m.face('wall', [[i, 0, 0], [i + 1, 0, 0], [i + 1, 0, 1], [i, 0, 1]], '#808080')
  assert.equal(g.add('x_wall', m.groups.wall).length, 2); assert.equal(g.triangles, 24_000)
})
test('streets follow the hill, stay level across and carry the pavement', () => {
  const g = plan(hill()).ground
  assert.ok(Math.abs(g.road([40, 0]) - g.road([-40, 0]) - 6.4) < 0.05)
  assert.ok(Math.abs(g.road([10, 2.8]) - g.road([10, -2.8])) < 0.01)
  assert.ok(Math.abs(g.walk([10, 3.2]) - g.road([10, 3.2]) - 0.11) < 0.005)
  assert.ok(Math.abs(g.walk([10, 45]) + g.zero - (200 + 0.8 + 3 * Math.exp(-25 / 80)) - 0.11) < 0.15)
})
test('houses on a slope stand on the ground: no gap under any wall, no buried front', () => {
  const l = plan(hill())
  for (const b of l.buildings) {
    const { groups } = house(b, b.style, { below: p => l.ground.walk(p) - b.base }).mesh
    for (const e of b.edges) for (let u = 0.3; u < e.L; u += 1.7) {
      const p = [e.a[0] + e.t[0] * u, e.a[1] + e.t[1] * u], low = Math.min(...Object.values(groups).flatMap(g => { const z = []; for (let i = 0; i < g.idx.length; i += 3) { const t = [0, 1, 2].map(k => g.pos.slice(g.idx[i + k] * 3, g.idx[i + k] * 3 + 3)), w = t.map(q => (q[0] - e.a[0]) * e.t[0] + (q[1] - e.a[1]) * e.t[1]); if (Math.min(...w) <= u && Math.max(...w) >= u && t.every(q => Math.abs((q[0] - e.a[0]) * e.out[0] + (q[1] - e.a[1]) * e.out[1]) < 0.1)) z.push(...t.map(q => q[2])) } return z }))
      assert.ok(b.base + low <= l.ground.walk(p) + 0.02, b.id)
      if (e.street !== null) assert.ok(l.ground.walk(p) - b.base < 0.62, b.id)
    }
  }
})
test('the ground that carries players has no holes and lies where it is drawn', () => {
  const l = plan(hill()), box = [-60, -30, 60, 55], f = footing(l, box), all = [...f.roads, ...f.tiles]
  for (let x = -55; x < 55; x += 1.3) for (let y = -28; y < 53; y += 1.3) {
    const p = [x, y]
    if (l.buildings.some(b => inside(p, b.ring))) continue
    let top = -Infinity
    for (const s of all) { const a = (s.turn * Math.PI) / 180, d = [x - s.at[0], y - s.at[1]], u = d[0] * Math.cos(a) + d[1] * Math.sin(a), v = -(-d[0] * Math.sin(a) + d[1] * Math.cos(a)); if (Math.abs(u) <= s.size[0] / 2 + 0.01 && Math.abs(v) <= s.size[1] / 2 + 0.01) top = Math.max(top, s.at[2] + s.climb[0] * u + s.climb[1] * v) }
    const e = l.ground.edge(p), want = e < 0 ? l.ground.road(p) : l.ground.walk(p)
    assert.ok(Math.abs(top - want) < (e > 8 ? 0.3 : e < -0.2 || e > 0.3 ? 0.16 : 0.2), `${x.toFixed(1)} ${y.toFixed(1)} is off by ${(top - want).toFixed(2)}`)
  }
})
test('without heights the ground is flat', () => { const g = plan(map()).ground; assert.equal(g.real, false); assert.equal(g.road([5, 5]), 0) })
test('houses behind the street are drawn with little detail', () => {
  const m = map(); m.building.push(rect('west', -58, 8, 20, 12), rect('far', -50, 62, 20, 12, { num_floors: 4 }), rect('north', -20, 78, 20, 12), rect('end', 20, 8, 20, 90))
  const l = plan(m, { street: 'Próbna' }), count = b => Object.values(house(b, b.style).mesh.groups).reduce((s, g) => s + g.triangles, 0)
  assert.equal(get(l, 'far').far, true); assert.ok(count(get(l, 'far')) * 5 < count(get(l, 'a')))
})
test('the data file is plain values with credit, real shop kinds and escaped text', () => {
  const m = hill(); m.address[0].number = '7<&"'
  const out = build(plan(m), { name: 'A & <B>' }), x = dataFile(out.data), back = JSON.parse([...x.matchAll(/<string name="Value">([^<]*)</g)].map(q => q[1]).join('').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))
  assert.deepEqual(back, JSON.parse(JSON.stringify(out.data))); assert.match(x, /A &amp; &lt;B&gt;/); assert.ok(!/class="(Local|Module)?Script"/.test(x))
  assert.match(back.credit, /OpenStreetMap/); assert.match(back.credit, /Mapterhorn/); assert.ok(back.signs.some(q => q[0] === 'PIEKARNIA')); assert.ok(!back.signs.some(q => q[0] === 'BANK')); assert.ok(back.signs.some(q => q[0] === '7<&"'))
  const setup = readFileSync(new URL('../studio/setup.luau', import.meta.url), 'utf8'), kinds = new Set([...back.buildings.flatMap(b => b.parts), ...back.street, ...Object.values(back.kit).flat()].map(q => q[1]))
  for (const k of kinds) assert.match(setup, new RegExp(`\\b${k} = \\{`))
  const names = new Set(read(out.glb).json.nodes.map(n => n.name)); assert.deepEqual(new Set(Object.keys(back.mid)), names)
})
test('height tiles are found in the packed file', () => {
  assert.deepEqual([[0, 0, 0], [1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0], [2, 0, 0]].map(t => tileId(...t)), [0, 1, 2, 3, 4, 5])
  assert.deepEqual(directory(Uint8Array.from([2, 5, 200, 1, 1, 3, 10, 20, 1, 0])), [{ id: 5, run: 1, length: 10, offset: 0 }, { id: 205, run: 3, length: 20, offset: 10 }])
})
test('the packed command works without node_modules', () => {
  const dir = mkdtempSync(join(tmpdir(), 'streetsmith-'))
  try {
    const cli = new URL('../dist/streetsmith.mjs', import.meta.url).pathname, run = (...a) => execFileSync(process.execPath, [cli, ...a, '--dir', dir], { encoding: 'utf8', cwd: dir })
    writeFileSync(join(dir, 'map.json'), JSON.stringify(map()))
    assert.equal(run('list').trim().split('\n').length, 2)
    assert.match(run('build', '--name', '../x y'), /3 buildings/); assert.equal(readFileSync(join(dir, '-x-y.glb')).toString('latin1', 0, 4), 'glTF'); assert.match(readFileSync(join(dir, '-x-y-data.rbxmx'), 'utf8'), /^<roblox version="4">/); assert.match(readFileSync(join(dir, 'setup.luau'), 'utf8'), /StreetsmithData/)
    const bad = spawnSync(process.execPath, [cli, 'fetch', '--at', 'x', '--dir', dir], { encoding: 'utf8' }); assert.equal(bad.status, 1); assert.match(bad.stderr, /--at/)
  } finally { rmSync(dir, { recursive: true }) }
})
