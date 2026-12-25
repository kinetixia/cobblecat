import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { plan } from '../src/plan.mjs'
import { city } from '../src/gltf.mjs'
import { places } from '../src/places.mjs'
import { walker } from '../web/city.js'
import { at, point, map, hill, read, get, near, byId } from './street.mjs'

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

test('the list of places leads to doors that exist', () => {
  const l = plan(hill()); city(l); const w = places(l, 'x'), shop = w.places.find(p => p.kind === 'bakery'), home = w.places.find(p => p.id === 'a/home')
  assert.equal(shop.building, 'a'); assert.equal(shop.source, 'map'); assert.equal(home.address, 'ulica Próbna 7'); assert.ok(!w.places.some(p => p.kind === 'bank')); assert.ok(w.places.every(p => ['map', 'web', 'guess'].includes(p.source)))
  for (const e of w.places.filter(p => ['a', 'b'].includes(p.building)).flatMap(p => p.entrances)) { near(e.at[2], -8, 0.6); near(e.facing[1], 1, 0.02); const up = e.at[1] - l.ground.walk([e.at[0], -e.at[2]]); assert.ok(up > -0.62 && up < 1.8, `door ${up}`) }
  assert.ok(w.roads.length === 1 && w.roads[0].line.length > 1)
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
