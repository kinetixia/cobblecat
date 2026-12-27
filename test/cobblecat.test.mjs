import test from 'node:test'
import assert from 'node:assert/strict'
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
import { important, missing, tasks } from '../src/research.mjs'
import { utm, square, roofs, changes, drawing, outlines } from '../src/air.mjs'
import { match, view, smaller } from '../src/photos.mjs'
import { png, picture } from '../src/paint.mjs'
import { install, study, plainName } from '../src/install.mjs'
import { at, rect, point, map, hill, read, get, near, done, top, FULL } from './street.mjs'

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
test('textures repeat without a seam', () => { const { tone, bumps } = surface('brick'); assert.equal(tone.readUInt16BE(0), 0xffd8); assert.equal(bumps.readUInt16BE(0), 0xffd8); assert.ok(tone.length + bumps.length < 400_000) })
test('the page server shows only its own folder', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'cobblecat-')); await assert.rejects(serve(dir, 0), /build --for web/)
  writeFileSync(join(dir, 'index.html'), 'hi'); writeFileSync(join(dir, 'secret.json'), '{}')
  const url = await serve(dir, 0)
  assert.equal(await (await fetch(url)).text(), 'hi'); for (const p of ['secret.json', '..%2f..%2fetc%2fpasswd', '%2e%2e/x.js', '%zz']) assert.equal((await fetch(url + p)).status, 404)
  rmSync(dir, { recursive: true })
})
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

test('what somebody saw on a front can be described: gables, clocks, bay windows, stone rails', () => {
  checkCard(FULL)
  for (const bad of [{ crown: { shape: 'dome' } }, { crown: { bay: 1, shape: 'onion' } }, { oriel: { bay: 1, colour: '#ffffff' } }, { wide: [[1, 9]] }, { arches: ['1'] }, { heads: 'oval' }]) assert.throws(() => checkCard({ ...bad, source: 'x' }), /check/)
  const build = card => { const l = plan(map(), { street: 'Próbna', cards: { a: { floors: 4, source: 'test', ...card } } }), b = l.buildings.find(b => b.id === 'a'); return { ...house(b, b.style), low: house(b, b.style, { far: true }) } }
  for (const shape of ['pointed', 'round', 'stepped', 'scroll', 'dome']) for (const oriel of ['square', 'slanted', 'round']) {
    const h = build({ ...FULL, crown: { ...FULL.crown, shape }, oriel: { ...FULL.oriel, shape: oriel, glass: oriel === 'round' } })
    for (const m of [h.mesh, h.low.mesh]) { assert.ok(top(m) > h.height + 7.9, `${shape}: ${top(m)}`); for (const g of Object.values(m.groups)) { assert.ok(g.pos.every(Number.isFinite)); for (let i = 0; i < g.nor.length; i += 3) assert.ok(Math.abs(Math.hypot(g.nor[i], g.nor[i + 1], g.nor[i + 2]) - 1) < 1e-3) } }
  }
})
test('with straighten enabled a front with shallow steps is one front, a deep corner stays', () => {
  const m = map(), ring = [[-20, 8], [-13, 8], [-13, 7.4], [-7, 7.4], [-7, 8], [0, 8], [0, 20], [-20, 20], [-20, 8]], front = r => { m.building[0].geometry.coordinates = [r.map(p => at(...p))]; return layout(m, { street: 'Próbna', straighten: true }).buildings.find(b => b.id === 'a').edges.filter(e => e.main) }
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
    writeFileSync(join(web,'room.js'),'room')
    await install(web,game,{say(){}})
    assert.equal(readFileSync(join(game,'src/cobblecat/room.js'),'utf8'),'room')
    assert.match(text, /0\.170\.0 works/); assert.match(text, /© Somebody/); assert.equal(readFileSync(join(game, 'package.json'), 'utf8'), pkg)
    writeFileSync(join(game, 'package.json'), JSON.stringify({ dependencies: { three: '0.140.0' } })); assert.equal((await study(game)).revision, 140); said.length = 0; await install(web, game, { say: t => said.push(t) }); assert.match(said.join(), /ask the user before you update/)
    await assert.rejects(install(web, dir, { say() {} }), /does not look like a browser game/); await assert.rejects(install(join(dir, 'nothing'), game, { say() {} }), /No web version yet/)
  } finally { rmSync(dir, { recursive: true }) }
})
test('the main street decides which side of a corner house is its front', () => {
  const m = map(); m.segment.push({ id: 'side', class: 'residential', names: { primary: 'ulica Boczna' }, geometry: { type: 'LineString', coordinates: [at(-26, -60), at(-26, 60)] } })
  const front = o => { const b = get(plan(m, o), 'a'); return b.edges.reduce((x, y) => ((y.first ?? 0) > (x.first ?? 0) ? y : x)) }
  const one = front({ prefer: 'Boczna' }), two = front({ cards: { a: { source: 't', faces: 'Próbna' } } }); assert.ok(one.first > 0); assert.ok(two.first > 0); assert.notDeepEqual(one.a, two.a)
})
