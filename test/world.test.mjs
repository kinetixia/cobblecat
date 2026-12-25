import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, existsSync, mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { plan } from '../src/plan.mjs'
import { placements } from '../src/street.mjs'
import { install } from '../src/install.mjs'
import { SIZE, blocks, block, cutter, idOf } from '../src/world.mjs'
import { town } from '../src/town.mjs'
import { walker } from '../web/city.js'
import { at, facts, hill, near, point, read, sectorsOf } from './street.mjs'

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
  const S = SIZE, o = { check: false }, big = sectorsOf(m, [-S, -S, S, S], o), left = sectorsOf(m, [-S, -S, 0, S], o), right = sectorsOf(m, [0, -S, S, S], o)
  for (const [id, f] of [...left, ...right]) { const g = big.get(id); assert.deepEqual(facts(f), facts(g), id); assert.ok(f.near.body.equals(g.near.body), `near ${id}`); assert.ok(f.far.body.equals(g.far.body), `far ${id}`) }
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
test('a road has ground under it up to the edge of the town', () => {
  const m = hill(); m.segment[0].geometry.coordinates = [[-140, 3], [-20, 0], [140, -4]].map(p => at(...p))
  const l = plan(m), S = SIZE, w = walker([...sectorsOf(m, [-S, -S, S, S]).values()].flatMap(f => facts(f).solids)), line = l.roads[0].line; let n = 0
  for (let x = -63.5; x < 63.5; x += 0.5) { const i = line.findIndex((p, i) => i && p[0] >= x), [a, b] = [line[i - 1], line[i]], y = a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); assert.equal(w.groundAt(x, -y)?.tag, 'road', `${x}`); n++ }
  assert.ok(n > 200)
})
test('after the patrol two blocks still meet: no step and no gap along their border', () => {
  const m = hill(), S = SIZE, solids = [...sectorsOf(m, [-S, -S, 0, S]).values(), ...sectorsOf(m, [0, -S, S, S]).values()].flatMap(f => facts(f).solids), w = walker(solids)
  for (let y = -58; y < 58; y += 1) { const [a, b] = [-0.15, 0.15].map(x => w.groundAt(x, -y)); assert.ok(a && b, `no ground at ${y}`); assert.ok(Math.abs(a.y - b.y) < 0.2, `step of ${(a.y - b.y).toFixed(2)} at ${y}`) }
})
