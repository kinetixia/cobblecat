import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { plan, build, STUDS } from '../src/build.mjs'
import { clean, area, layout } from '../src/layout.mjs'
import { style, checkCard } from '../src/cards.mjs'
import { cover, building } from '../src/facade.mjs'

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
test('a roof covers exactly the outline', () => {
  const ring = [[0, 0], [12, 0], [12, 5], [6, 5], [6, 11], [0, 11]], parts = []
  cover(parts, 'Roof', { material: 'Metal', color: '#000000' }, ring, 10, 0.3)
  assert.ok(Math.abs(parts.reduce((s, p) => s + (p.size[1] * p.size[2]) / 2, 0) - area(ring)) < 1e-6)
})
test('windows leave a hole in the wall and stay inside it', () => {
  const l = plan(map(), { cards: { a: { bays: 5, balconies: [], source: 'test' } } }), a = get(l, 'a'), parts = building(a, a.style)
  const walls = parts.filter(p => ['Wall', 'Pier'].includes(p.name) && Math.abs(p.at[1] - (a.ring.reduce((m, p) => Math.min(m, p[1]), Infinity) + 0.175)) < 0.01)
  const glass = parts.filter(p => p.name === 'Glass' && p.back[1] < -0.9 && p.at[1] < walls[0].at[1] + 0.2)
  assert.ok(glass.length > 40)
  for (const g of glass) for (const w of walls) assert.ok(Math.abs(g.at[0] - w.at[0]) > (g.size[0] + w.size[0]) / 2 - 1e-6 || Math.abs(g.at[2] - w.at[2]) > (g.size[1] + w.size[1]) / 2 - 1e-6 || g.at[1] < w.at[1] - 0.17)
})
test('parts have right-handed axes and legal sizes', () => {
  for (const b of plan(map()).buildings) for (const p of building(b, b.style)) {
    const [r, u, k] = [p.right, p.up, p.back], c = [r[1] * u[2] - r[2] * u[1], r[2] * u[0] - r[0] * u[2], r[0] * u[1] - r[1] * u[0]]
    c.forEach((q, i) => assert.ok(Math.abs(q - k[i]) < 1e-6, p.name)); for (const s of p.size) assert.ok(s > 0.001 && s * STUDS < 2048, p.name)
  }
})
test('the model carries credit, real shop kinds and house numbers, and escapes text', () => {
  const m = map(); m.address[0].number = '7<&"'
  const x = build(plan(m), { name: 'A & <B>' }).xml
  assert.match(x, /PIEKARNIA/); assert.ok(!x.includes('>BANK<')); assert.match(x, /7&lt;&amp;&quot;/); assert.match(x, /A &amp; &lt;B&gt;/)
  assert.ok(x.includes(Buffer.from('© OpenStreetMap contributors').toString('base64').slice(4, 20)) || Buffer.from(x.match(/AttributesSerialize">([^<]+)/)[1], 'base64').toString().includes('OpenStreetMap contributors'))
  assert.equal((x.match(/<Item /g) ?? []).length, (x.match(/<\/Item>/g) ?? []).length)
})
test('the packed command works without node_modules', () => {
  const dir = mkdtempSync(join(tmpdir(), 'streetsmith-'))
  try {
    const cli = new URL('../dist/streetsmith.mjs', import.meta.url).pathname, run = (...a) => execFileSync(process.execPath, [cli, ...a, '--dir', dir], { encoding: 'utf8', cwd: dir })
    writeFileSync(join(dir, 'map.json'), JSON.stringify(map()))
    assert.equal(run('list').trim().split('\n').length, 2)
    assert.match(run('build', '--name', '../x y'), /3 buildings/); assert.match(readFileSync(join(dir, '-x-y.rbxmx'), 'utf8'), /^<roblox version="4">/)
    const bad = spawnSync(process.execPath, [cli, 'fetch', '--at', 'x', '--dir', dir], { encoding: 'utf8' }); assert.equal(bad.status, 1); assert.match(bad.stderr, /--at/)
  } finally { rmSync(dir, { recursive: true }) }
})
