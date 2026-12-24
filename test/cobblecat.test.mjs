import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, existsSync, mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import jpeg from 'jpeg-js'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { plan } from '../src/plan.mjs'
import { clean, area, layout, inside } from '../src/layout.mjs'
import { style, checkCard } from '../src/cards.mjs'
import { house, heightOf } from '../src/house.mjs'
import { footing, placements } from '../src/street.mjs'
import { tileId, directory } from '../src/pmtiles.mjs'
import { city } from '../src/gltf.mjs'
import { surface } from '../src/textures.mjs'
import { serve } from '../src/serve.mjs'
import { places } from '../src/places.mjs'
import { important, missing, tasks } from '../src/research.mjs'
import { utm, square, roofs, changes, drawing, outlines } from '../src/air.mjs'
import { match, view, smaller } from '../src/photos.mjs'
import { png, picture } from '../src/paint.mjs'
import { install, study, plainName } from '../src/install.mjs'
import { SIZE, blocks, block, cutter, prepare, idOf } from '../src/world.mjs'
import { town } from '../src/town.mjs'
import { walker } from '../web/city.js'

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
  const glass = tri(groups.window).filter(t => t.every(p => p[1] > y0 && p[1] < y0 + 0.5)).map(t => [0, 2].map(k => (t[0][k] + t[1][k] + t[2][k]) / 3))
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
test('meshes face outwards and hold valid numbers', () => {
  const { json, get } = read(city(plan(hill()), { light: false }).main)
  for (const m of json.meshes) {
    const p = m.primitives[0], P = get(p.attributes.POSITION), N = get(p.attributes.NORMAL), I = get(p.indices), n = json.accessors[p.indices].count
    assert.equal(P.length, N.length)
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [I[i], I[i + 1], I[i + 2]].map(k => { assert.ok(k * 3 + 2 < P.length); return P.subarray(k * 3, k * 3 + 3) }), u = [0, 1, 2].map(k => b[k] - a[k]), v = [0, 1, 2].map(k => c[k] - a[k]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...x)
      if (l > 1e-3) assert.ok((x[0] * N[I[i] * 3] + x[1] * N[I[i] * 3 + 1] + x[2] * N[I[i] * 3 + 2]) / l > 0.5, m.name)
    }
  }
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
test('height tiles are found in the packed file', () => {
  assert.deepEqual([[0, 0, 0], [1, 0, 0], [1, 0, 1], [1, 1, 1], [1, 1, 0], [2, 0, 0]].map(t => tileId(...t)), [0, 1, 2, 3, 4, 5])
  assert.deepEqual(directory(Uint8Array.from([2, 5, 200, 1, 1, 3, 10, 20, 1, 0])), [{ id: 5, run: 1, length: 10, offset: 0 }, { id: 205, run: 3, length: 20, offset: 10 }])
})
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) < e, `${m ?? ''} ${a} is not ${b}`)
for (const light of [true, false]) test(`the ${light ? 'browser' : 'engine'} file is in metres, in place and refers to real data`, () => {
  const l = plan(hill()), out = city(l, { light }), { json, get } = read(out.main), b = byId(l, 'a')
  for (const m of json.meshes) for (const p of m.primitives) { const n = json.accessors[p.attributes.POSITION].count; for (const a of Object.values(p.attributes)) assert.equal(json.accessors[a].count, n); const v = json.accessors[p.indices], w = json.bufferViews[v.bufferView]; assert.ok(w.byteOffset + v.count * (v.componentType === 5125 ? 4 : 2) <= json.buffers[0].byteLength); assert.ok(json.materials[p.material]) }
  assert.equal(!!json.extensionsRequired, light)
  // the highest point of every wall mesh lies above the houses, the lowest near the ground
  const walls = json.nodes.filter(n => /^near_.*_(wall|brick)$/.test(n.name)); assert.ok(walls.length)
  for (const n of walls) { const a = json.accessors[json.meshes[n.mesh].primitives[0].attributes.POSITION], k = light ? n.scale[1] / 32767 : 1; assert.ok(n.translation[1] + a.max[1] * k < 40 && n.translation[1] + a.min[1] * k > -12) }
  for (const m of json.materials.filter(m => m.normalTexture)) assert.ok(json.images[json.textures[m.normalTexture.index].source].mimeType === 'image/jpeg')
  assert.match(json.scenes[0].extras.credit, /Mapterhorn/); assert.ok(b.base)
  assert.ok(out.stats.far * 3 < out.stats.triangles)
})
const byId = (l, id) => l.buildings.find(b => b.id === id)
test('collision for browsers: the ground is where it is drawn, houses push back, objects can be tipped over', () => {
  const l = plan(hill()), out = city(l), solids = read(out.solid).json.nodes.map(o => ({ ...o.extras, position: o.translation, rotation: o.rotation })), w = walker(solids), b = byId(l, 'a')
  for (const [x, y] of [[-28, 0], [0, 1], [25, -2.5], [10, 6], [-25, 5]]) { const g = w.groundAt(x, -y), e = l.ground.edge([x, y]); near(g.y, e < 0 ? l.ground.road([x, y]) + 0.03 : l.ground.walk([x, y]), 0.12, `${x},${y}`); assert.equal(g.tag, e < 0 ? 'road' : 'ground'); assert.equal(g.surface, e < 0 ? 'Asphalt' : 'Pavement') }
  assert.equal(w.groundAt(500, 500), null)
  const p = w.pushOut({ x: -10, z: -8.2 }, 0.35); near(p.z, -7.65, 0.05); near(p.x, -10, 0.01)
  const lamp = read(out.main).json.nodes.filter(n => n.extras?.tag === 'prop' && n.extras.kind === 'lamp' && Math.abs(n.translation[0] + 5) < 0.1 && Math.abs(n.translation[2] + 5) < 0.1); assert.equal(lamp.length, 1); near(lamp[0].translation[1], l.ground.walk([-5, 5]), 0.01); assert.equal(lamp[0].extras.boxCenter[1] * 2, lamp[0].extras.box[1])
  assert.ok(b)
  assert.equal(w.blocked({ x: -10, y: w.groundAt(-10, 0).y + 1.6, z: 0 }, { x: 20, y: w.groundAt(20, 0).y + 1.6, z: 0 }), 1)
  const hit = w.blocked({ x: -10, y: w.groundAt(-10, 0).y + 1.6, z: 0 }, { x: -10, y: w.groundAt(-10, 0).y + 1.6, z: -20 }); assert.ok(hit > 0.3 && hit < 0.45, `wall at ${hit}`)
})
test('textures repeat without a seam', () => { const { tone, bumps } = surface('brick'); assert.equal(tone.readUInt16BE(0), 0xffd8); assert.equal(bumps.readUInt16BE(0), 0xffd8); assert.ok(tone.length + bumps.length < 400_000) })
test('the page server shows only its own folder', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cobblecat-')); await assert.rejects(serve(dir, 0), /build --for web/)
  writeFileSync(join(dir, 'index.html'), 'hi'); writeFileSync(join(dir, 'secret.json'), '{}')
  const url = await serve(dir, 0)
  assert.equal(await (await fetch(url)).text(), 'hi'); for (const p of ['secret.json', '..%2f..%2fetc%2fpasswd', '%2e%2e/x.js', '%zz']) assert.equal((await fetch(url + p)).status, 404)
  rmSync(dir, { recursive: true })
})
test('the packed command works without node_modules', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cobblecat-'))
  try {
    const cli = new URL('../dist/cobblecat.mjs', import.meta.url).pathname, run = (...a) => execFileSync(process.execPath, [cli, ...a, '--dir', dir], { encoding: 'utf8', cwd: dir })
    writeFileSync(join(dir, 'map.json'), JSON.stringify(map()))
    assert.equal(run('list').trim().split('\n').length, 2)
    assert.match(run('build', '--name', '../x y', '--for', 'engine'), /3 buildings/); assert.equal(readFileSync(join(dir, 'engine', '-x-y.glb')).toString('latin1', 0, 4), 'glTF'); assert.equal(JSON.parse(readFileSync(join(dir, 'engine', '-x-y-places.json'))).format, 'cobblecat-places')
    assert.match(run('build', '--for', 'web', '--name', 'A"<b>'), /collision boxes/); const page = readFileSync(join(dir, 'web', 'index.html'), 'utf8'); assert.ok(!page.includes('<b>')); assert.match(page, /data-city="A-b-\.glb"/); assert.match(readFileSync(join(dir, 'web', 'city.js'), 'utf8'), /loadCity/)
    const early = spawnSync(process.execPath, [cli, 'build', '--street', 'Próbna', '--dir', dir], { encoding: 'utf8' }); assert.equal(early.status, 1); assert.match(early.stderr, /has not been looked up/); assert.match(run('build', '--street', 'Próbna', '--draft'), /collision boxes/)
    const bad = spawnSync(process.execPath, [cli, 'fetch', '--at', 'x', '--dir', dir], { encoding: 'utf8' }); assert.equal(bad.status, 1); assert.match(bad.stderr, /--at/)
  } finally { rmSync(dir, { recursive: true }) }
})

const done = (l, now) => ({ street: { queries: ['a', 'b', 'c'], sources: ['https://example.org/x'], note: 'nothing changed', date: new Date(now).toISOString().slice(0, 10) }, buildings: Object.fromEntries(important(l).map(b => [b.id, { queries: ['a'], found: false }])) })
test('a street counts as looked up only with searches, a source, a note and a fresh date', () => {
  const now = Date.parse('2026-12-24'), l = plan({ ...map(), release: '2026-12-16.0' }, { street: 'Próbna' }), ok = done(l, now)
  assert.equal(missing(l, null, { now }).length, 1); assert.deepEqual(missing(l, ok, { now }), [])
  for (const [k, v] of [['queries', ['a', ' ', 'b']], ['sources', ['javascript:1']], ['note', ''], ['date', '2024-01-01'], ['date', 'x']]) assert.equal(missing(l, { ...ok, street: { ...ok.street, [k]: v } }, { now }).length, 1, k)
  assert.equal(missing(l, { ...ok, buildings: {} }, { now }).length, important(l).length)
  assert.equal(missing(l, { ...ok, buildings: { ...ok.buildings, a: { queries: ['x'] } } }, { now }).length, 1)
  assert.ok(tasks(l, { street: 'Próbna', town: 'Miasto' }).buildings.find(b => b.id === 'a').queries.some(q => q.includes('Próbna Miasto 7')))
})
test('corrections remove and add houses, and must say how it is known', () => {
  const l = plan(map(), { edits: { remove: { b: 'gone on the picture of 2026' }, add: [{ ring: [[2, 8], [16, 8], [16, 20], [2, 20]], floors: 6, source: 'https://example.org' }] } })
  assert.ok(!get(l, 'b')); const n = l.buildings.find(b => b.id.startsWith('new-')); near(area(n.ring), 168, 1); assert.equal(n.style.floors, 6); assert.ok(n.street)
  for (const e of [{ remove: { b: '' } }, { remove: { zz: 'x' } }, { add: [{ ring: [[0, 0], [1, 1]], source: 'x' }] }, { add: [{ ring: [[0, 0], [9, 0], [9, 9]] }] }]) assert.throws(() => plan(map(), { edits: e }), /edits.json/)
})
test('the list of places leads to doors that exist', () => {
  const l = plan(hill()); city(l); const w = places(l, 'x'), shop = w.places.find(p => p.kind === 'bakery'), home = w.places.find(p => p.id === 'a/home')
  assert.equal(shop.building, 'a'); assert.equal(shop.source, 'map'); assert.equal(home.address, 'ulica Próbna 7'); assert.ok(!w.places.some(p => p.kind === 'bank')); assert.ok(w.places.every(p => ['map', 'web', 'guess'].includes(p.source)))
  for (const e of w.places.filter(p => ['a', 'b'].includes(p.building)).flatMap(p => p.entrances)) { near(e.at[2], -8, 0.6); near(e.facing[1], 1, 0.02); const up = e.at[1] - l.ground.walk([e.at[0], -e.at[2]]); assert.ok(up > -0.62 && up < 1.8, `door ${up}`) }
  assert.ok(w.roads.length === 1 && w.roads[0].line.length > 1)
})
test('positions on satellite pictures: zone, square and metres', () => {
  assert.deepEqual(square([19.4568, 51.768]), [34, 'U', 'CC']); assert.deepEqual(square([18.63, 49.75]), [34, 'U', 'CA'])
  const p = utm([21, 52]); near(p.x, 500000, 0.01); near(p.y, 5760814, 400); assert.ok(utm([151.2, -33.87]).y > 6e6)
})
test('only a real difference between two pictures is reported', () => {
  const w = 20, h = 20, px = (hit) => Uint8Array.from({ length: w * h * 3 }, (_, i) => { const n = Math.floor(i / 3), x = n % w, y = Math.floor(n / w); return hit && x > 4 && x < 9 && y > 4 && y < 9 ? 230 : 90 + ((n * 7) % 5) }), at = (u, v) => [u * 200, v * 200]
  assert.deepEqual(changes({ now: { px: px(false), w, h }, then: { px: px(false), w, h } }, at), [])
  const c = changes({ now: { px: px(true), w, h }, then: { px: px(false), w, h } }, at); assert.equal(c.length, 1); near(c[0].at[0], 70, 6); assert.deepEqual(changes({ now: { px: px(true), w, h }, then: null }, at), [])
})
test('roof colours come from the middle of the roof, and the drawing is a real PNG', () => {
  const l = plan(map()), w = 200, h = 200, pixel = q => [q[0] + 100, 100 - q[1]], px = new Uint8Array(w * h * 3).fill(60), a = get(l, 'a')
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside([x - 99.5, 99.5 - y], a.ring)) px.set([200, 90, 60], (y * w + x) * 3)
  const c = roofs({ px, w, h }, l.buildings, pixel).a.match(/[0-9a-f]{2}/g).map(v => parseInt(v, 16)); assert.ok(c[0] > c[1] * 1.8 && c[1] > c[2])
  l.extent = [-100, -100, 100, 100]; const d = drawing({ px, w, h }, l, { up: 2, grid: 50, pixel, list: l.buildings.slice(0, 2) }); assert.equal(d.toString('latin1', 1, 4), 'PNG'); assert.equal(d.readUInt32BE(16), 400)
  assert.equal(png({ px: new Uint8Array(16), W: 2, H: 2 }).readUInt32BE(20), 2); for (const n of ['windows', 'shops', 'marks']) assert.ok(picture(n).data.length > 5000)
})
test('the outline file for Google Earth is safe text in the right place', () => {
  const m = map(); m.building[0].names = { primary: 'A & <B>' }; m.address = []
  const k = outlines(plan(m)); assert.match(k, /A &amp; &lt;B&gt;/); const [lon, lat] = k.match(/<coordinates>([-\d.]+),([-\d.]+)/).slice(1).map(Number); near(lat, 50, 0.002); near(lon, 0, 0.002); assert.equal(k.match(/<Placemark>/g).length, 3)
})
test('a street picture is matched to the house in front of the camera', () => {
  const l = plan(map()), shot = (id, x, y, facing, round = false) => ({ id, at: [x, y], facing, round, fov: 65, date: '2025-01-01' })
  assert.deepEqual(match(l, [shot('n', -10, -6, 0), shot('s', -10, -6, 180), shot('none', -10, -6, null), shot('behind', -10, 26, 180)]).map(m => [m.building, m.picture.id]), [['a', 'n']])
  assert.deepEqual(new Set(match(l, [shot('r', 0, -6, 200, true)]).map(m => m.building)), new Set(['a', 'b']))
})
test('a view cut from a round picture looks the right way', () => {
  const width = 360, height = 180, data = new Uint8Array(width * height * 4).fill(255); for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) data.set([Math.abs(x - 270) < 12 ? 255 : 0, 0, 0], (y * width + x) * 4)
  const mid = to => { const d = jpeg.decode(view({ width, height, data }, to, 0, 70, 80, 80), { useTArray: true }); return d.data[(40 * 80 + 40) * 4] }
  assert.ok(mid(90) > 200); assert.ok(mid(0) < 60); assert.ok(mid(270) < 60)
})

const top = m => Math.max(...Object.values(m.groups).flatMap(g => g.pos.filter((_, i) => i % 3 === 2)))
const FULL = { accent: '#aa5544', shopFrame: '#222222', heads: 'round', rail: 'stone', frieze: true, bands: true, balustrade: true, arches: [0, 1], bays: 7, gate: 3, floors: 4, balconies: [[1, 0], [2, 6]], wide: [[3, 1.6]], centre: { bay: 3, bays: 1, wall: '#ccaa88' }, crown: { bay: 2, bays: 3, shape: 'scroll', height: 5, clock: true, spire: 3 }, oriel: { bay: 3, from: 1, to: 2, shape: 'round', glass: true }, source: 'test' }
test('what somebody saw on a front can be described: gables, clocks, bay windows, stone rails', () => {
  checkCard(FULL)
  for (const bad of [{ crown: { shape: 'dome' } }, { crown: { bay: 1, shape: 'onion' } }, { oriel: { bay: 1, colour: '#ffffff' } }, { wide: [[1, 9]] }, { arches: ['1'] }, { heads: 'oval' }]) assert.throws(() => checkCard({ ...bad, source: 'x' }), /check/)
  const build = card => { const l = plan(map(), { street: 'Próbna', cards: { a: { floors: 4, source: 'test', ...card } } }), b = l.buildings.find(b => b.id === 'a'); return { ...house(b, b.style), low: house(b, b.style, { far: true }) } }
  for (const shape of ['pointed', 'round', 'stepped', 'scroll', 'dome']) for (const oriel of ['square', 'slanted', 'round']) {
    const h = build({ ...FULL, crown: { ...FULL.crown, shape }, oriel: { ...FULL.oriel, shape: oriel, glass: oriel === 'round' } })
    for (const m of [h.mesh, h.low.mesh]) { assert.ok(top(m) > h.height + 7.9, `${shape}: ${top(m)}`); for (const g of Object.values(m.groups)) { assert.ok(g.pos.every(Number.isFinite)); for (let i = 0; i < g.nor.length; i += 3) assert.ok(Math.abs(Math.hypot(g.nor[i], g.nor[i + 1], g.nor[i + 2]) - 1) < 1e-3) } }
  }
})
test('a front with shallow steps is one front, a deep corner stays', () => {
  const m = map(), ring = [[-20, 8], [-13, 8], [-13, 7.4], [-7, 7.4], [-7, 8], [0, 8], [0, 20], [-20, 20], [-20, 8]], front = r => { m.building[0].geometry.coordinates = [r.map(p => at(...p))]; return layout(m, { street: 'Próbna' }).buildings.find(b => b.id === 'a').edges.filter(e => e.main) }
  const one = front(ring); assert.equal(one.length, 1); assert.ok(Math.abs(one[0].L - 20) < 0.05)
  assert.equal(front(ring.map(([x, y]) => [x, y === 7.4 ? 5 : y])).length, 3)
})
test('a card for a street sets its lamps and paving, and a wrong name is refused', () => {
  const card = { lamp: 'double', baskets: true, strip: 4, kerb: false, lights: true, source: 'test' }, l = plan(map(), { street: 'Próbna', cards: { 'street:Próbna': card } }), box = [-90, -40, 90, 40]
  assert.deepEqual(placements(l, box, l.buildings, { cars: 0 }).filter(p => p[0].startsWith('lamp')).map(p => p[0]), ['lamp_basket'])
  assert.ok(l.ground.walk([0, 5]) - l.ground.road([0, 5]) < 0.02)
  assert.throws(() => plan(map(), { street: 'Próbna', cards: { 'street:Nowa': card } }), /no such street/); assert.throws(() => checkCard({ lamp: 'neon', source: 'x' }, 'street:x'), /lamp/)
})
test('pictures from Commons are taken in a light size', () => {
  assert.equal(smaller('https://upload.wikimedia.org/wikipedia/commons/a/ab/X_1.jpg?utm=1', 4000), 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/X_1.jpg/960px-X_1.jpg')
  assert.equal(smaller('https://upload.wikimedia.org/wikipedia/commons/a/ab/X_1.jpg', 800), 'https://upload.wikimedia.org/wikipedia/commons/a/ab/X_1.jpg')
})

test('objects from edits.json stand where they were put, and a wrong one is refused', () => {
  const l = plan(map(), { edits: { objects: [{ kind: 'arrow', at: [10, -2], towards: [-1, 0] }, { kind: 'beacon', at: [12, -2] }] } }), nodes = read(city(l).main).json.nodes.filter(n => n.extras?.tag === 'prop')
  for (const [kind, x] of [['arrow', 10], ['beacon', 12]]) assert.ok(nodes.some(n => n.name.includes(kind) && Math.abs(n.translation[0] - x) < 0.1 && Math.abs(n.translation[2] - 2) < 0.1), kind)
  assert.throws(() => plan(map(), { edits: { objects: [{ kind: 'dragon', at: [0, 0] }] } }), /kind must be one of/); assert.throws(() => plan(map(), { edits: { objects: [{ kind: 'cone', at: [0] }] } }), /at must be/)
})
test('a street without lamps in the map gets some, trees have branches for winter', () => {
  const m = map(); m.infrastructure = []; m.land = [point(-30, 5, { id: 't', class: 'tree' })]
  const main = read(city(plan(m)).main).json, props = main.nodes.filter(n => n.extras?.tag === 'prop')
  assert.ok(props.filter(n => n.extras.kind === 'lamp').length >= 2); assert.ok(props.some(n => n.extras.kind === 'tree')); for (const k of ['twig', 'leaf']) assert.ok(main.materials.some(x => x.name === k), k)
})
test('browser files are packed, files for engines are not', () => {
  const l = plan(map()), web = city(l, { light: true }), engine = city(l, { light: false }), a = read(web.main).json, b = read(engine.main).json
  assert.ok(a.extensionsRequired.includes('EXT_meshopt_compression')); assert.ok(!(b.extensionsUsed ?? []).includes('EXT_meshopt_compression')); assert.ok(web.main.length < engine.main.length)
})
test('the start lies on the street inside the map, also when a road runs far out of it', () => {
  const m = map(); m.segment[0].geometry.coordinates = [at(-60, 0), at(900, 0)]
  const { start, look } = read(city(plan(m)).main).json.scenes[0].extras ?? read(city(plan(m)).main).json.asset.extras; assert.ok(Math.abs(start[0]) < 60 && Math.abs(start[2]) < 1, String(start)); near(Math.hypot(look[0] - start[0], look[2] - start[2]), 4, 0.05)
})
test('install puts a map into a browser game without touching its files', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cobblecat-')), web = join(dir, 'web'), game = join(dir, 'game')
  try {
    mkdirSync(web); mkdirSync(join(game, 'src'), { recursive: true }); const pkg = JSON.stringify({ dependencies: { three: '^0.170.0' }, devDependencies: { vite: '*' } }), said = []
    for (const f of ['Łódź-Główna.glb', 'Łódź-Główna-far.glb', 'Łódź-Główna-solid.glb', 'city.js', 'mood.js', 'film.js']) writeFileSync(join(web, f), f)
    writeFileSync(join(web, 'Łódź-Główna-places.json'), '{"credit":"© Somebody"}'); writeFileSync(join(game, 'package.json'), pkg); assert.equal(plainName('Łódź-Główna'), 'lodz-glowna')
    const r = await install(web, game, { say: t => said.push(t) }), text = said.join('\n')
    assert.equal(r.url, '/cobblecat/lodz-glowna.glb'); for (const f of ['public/cobblecat/lodz-glowna.glb', 'public/cobblecat/lodz-glowna-places.json', 'src/cobblecat/mood.js']) assert.ok(existsSync(join(game, f)), f)
    assert.match(text, /0\.170\.0 works/); assert.match(text, /© Somebody/); assert.equal(readFileSync(join(game, 'package.json'), 'utf8'), pkg)
    writeFileSync(join(game, 'package.json'), JSON.stringify({ dependencies: { three: '0.140.0' } })); assert.equal((await study(game)).revision, 140); said.length = 0; await install(web, game, { say: t => said.push(t) }); assert.match(said.join(), /ask the user before you update/)
    await assert.rejects(install(web, dir, { say() {} }), /does not look like a browser game/); await assert.rejects(install(join(dir, 'nothing'), game, { say() {} }), /No web version yet/)
  } finally { rmSync(dir, { recursive: true }) }
})
const sectorsOf = (m, box, o) => new Map(block(cutter(prepare(m, o).map), box, o).files.map(f => [f.id, f])), facts = f => JSON.parse(f.data)
test('a town cut into sectors keeps every house and object once', () => {
  const m = hill(), { list, whole } = blocks(m); m.land = [point(-30, 5, { id: 't', class: 'tree' }), point(62, 9, { id: 'u', class: 'tree' })]
  assert.deepEqual(whole, [-128, -128, 128, 128].map(v => (v / 128) * SIZE * Math.floor((100 + SIZE / 4) / SIZE)))
  const all = list.flatMap(b => block(cutter(m), b).files), whole1 = placements(plan(m), whole, plan(m).buildings).length
  assert.equal(new Set(all.map(f => f.id)).size, all.length); assert.equal(all.reduce((n, f) => n + f.houses, 0), 3)
  const props = all.flatMap(f => facts(f).props.map(p => ({ f: f.id, p }))); assert.equal(props.length, whole1); assert.equal(new Set(props.map(q => q.p.position.join())).size, props.length)
  for (const { f, p } of props) assert.equal(idOf([p.position[0], -p.position[2]]), f)
})
test('neighbouring sectors look the same no matter which block built them', () => {
  const m = hill(); m.land = [point(-30, 5, { id: 't', class: 'tree' })]
  const S = SIZE, big = sectorsOf(m, [-S, -S, S, S]), left = sectorsOf(m, [-S, -S, 0, S]), right = sectorsOf(m, [0, -S, S, S])
  for (const [id, f] of [...left, ...right]) { const g = big.get(id); assert.deepEqual(facts(f), facts(g), id); assert.ok(f.near.body.equals(g.near.body), `near ${id}`); assert.ok(f.far.body.equals(g.far.body), `far ${id}`) }
})
test('the main street decides which side of a corner house is its front', () => {
  const m = map(); m.segment.push({ id: 'side', class: 'residential', names: { primary: 'ulica Boczna' }, geometry: { type: 'LineString', coordinates: [at(-26, -60), at(-26, 60)] } })
  const front = o => { const b = get(plan(m, o), 'a'); return b.edges.reduce((x, y) => ((y.first ?? 0) > (x.first ?? 0) ? y : x)) }
  const one = front({ prefer: 'Boczna' }), two = front({ cards: { a: { source: 't', faces: 'Próbna' } } }); assert.ok(one.first > 0); assert.ok(two.first > 0); assert.notDeepEqual(one.a, two.a)
})
test('a sector world on disk has the layout ferret reads, and install copies it', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cobblecat-')), web = join(dir, 'web'), game = join(dir, 'game')
  try {
    const r = await town(hill(), join(web, 'world'), { name: 'Próbna', cards: {}, roofs: {}, prefer: 'Próbna', lang: 'pl', cars: 0.5, threads: 1 }), w = JSON.parse(readFileSync(join(web, 'world/world.json'), 'utf8'))
    assert.equal(w.format, 'sectors'); assert.equal(w.size, SIZE); assert.deepEqual(w.levels, ['near', 'far']); assert.equal(w.sectors.length, r.sectors); assert.ok(w.info.credit && w.info.start && w.info.look); assert.equal(r.buildings, 3)
    for (const s of w.sectors) for (const k of ['near', 'far', 'data']) assert.equal(readFileSync(join(web, 'world', s[k].file)).length, s[k].bytes)
    const kit = readFileSync(join(web, 'world/kit.glb')), k = read(kit).json, roots = new Map(k.scenes[0].nodes.map(i => [k.nodes[i].name, k.nodes[i]])); assert.equal(kit.length, w.kitBytes)
    for (const s of w.sectors) for (const level of ['near', 'far']) { const j = read(readFileSync(join(web, 'world', s[level].file))).json; assert.equal((j.images ?? []).length, 0); for (const q of j.materials ?? []) assert.ok(roots.has(`look:${q.name}`), q.name) }
    for (const s of w.sectors) for (const p of JSON.parse(readFileSync(join(web, 'world', s.data.file))).props) { assert.ok(roots.get(p.shape)?.extras.size > 0, p.shape); assert.ok(p.extras.box, p.shape) }
    mkdirSync(join(game, 'src'), { recursive: true }); writeFileSync(join(game, 'package.json'), '{"dependencies":{"three":"0.188.0","vite":"*"}}'); for (const f of ['city.js', 'mood.js', 'film.js']) writeFileSync(join(web, f), f)
    const said = [], i = await install(web, game, { say: t => said.push(t) }); assert.equal(i.url, '/cobblecat/probna/world.json'); assert.match(said.join(), /openWorld/); assert.ok(existsSync(join(game, 'public/cobblecat/probna', w.sectors[0].near.file)))
  } finally { rmSync(dir, { recursive: true }) }
})
