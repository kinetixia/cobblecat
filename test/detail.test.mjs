import test from 'node:test'
import assert from 'node:assert/strict'
import { layout } from '../src/layout.mjs'
import { style, checkCard } from '../src/cards.mjs'
import { search } from '../src/photos.mjs'
import { map } from './street.mjs'
test('measured facade divisions and road rules are preserved', () => {
  const m = map()
  Object.assign(m.segment[0], {
    width_rules: [{ width: 7.6 }],
    speed_limits: [{ max_speed: { value: 20, unit: 'mph' } }],
    road_surface: [{ value: 'paved' }],
  })
  const l = layout(m)
  assert.equal(l.longitude, 0)
  assert.equal(l.roads[0].width, 7.6)
  assert.ok(Math.abs(l.roads[0].speedKph - 32.187) < 0.001)
  const card = checkCard({ divisions: [0, 0.16, 0.4, 0.57, 1], source: 'survey' })
  assert.equal(style(l.buildings[0], card, 21).bays, 4)
  assert.throws(() => checkCard({ divisions: [0, 0.5, 0.4, 1], source: 'survey' }))
})
test('Panoramax pages are deduplicated and pagination stays on the provider', async () => {
  let count = 0
  const f = (id) => ({
    id,
    properties: { license: 'CC0' },
    geometry: { type: 'Point', coordinates: [1, 2] },
    assets: { sd: { href: 'https://example.org/img' } },
  })
  const list = await search(
    [1, 2, 3, 4],
    (x) => x,
    async () => ({
      json: async () => ({
        features: [f(1), f(++count)],
        links: [{ rel: 'next', href: count === 1 ? '?page=2' : 'https://example.org/' }],
      }),
    })
  )
  assert.equal(count, 2)
  assert.equal(list.length, 2)
})

test('large indexed layers preserve source order and retrieve lamps on roads crossing the block', async () => {
  const { cutter } = await import('../src/world.mjs')
  const { at, point, rect } = await import('./street.mjs')
  const m = map()
  m.segment[0].geometry.coordinates = [at(-200, 0), at(200, 0)]
  m.building = Array.from({ length: 300 }, (_, i) => rect('house' + i, ((i * 71) % 300) - 150, 8, 2, 6))
  m.infrastructure = Array.from({ length: 300 }, (_, i) => point(i - 150, 4, { id: i, class: 'street_lamp' }))
  const area = cutter(m)([-10, -10, 10, 10])
  assert.deepEqual(
    area.building.map((b) => b.id),
    m.building
      .filter((_, i) => {
        const x = ((i * 71) % 300) - 150
        return x >= -76 && x <= 74
      })
      .map((b) => b.id)
  )
  assert.equal(area.infrastructure.length, 300)
  assert.equal(new Set(area.infrastructure.map((p) => p.id)).size, 300)
})
test('shop, bank and apartment entrances draw the interior in a single batch', async () => {
  const { room } = await import('../web/room.js')
  for (const kind of ['shop', 'bank', 'home']) {
    const r = room({ kind, area: 64 })
    assert.equal(r.scene.children.filter((c) => c.isMesh).length, 1)
    assert.ok(r.canMove(r.start.x, r.start.z))
    assert.ok(!r.canMove(5, 0))
    if (kind === 'home') assert.ok(r.height(0, -2) > 0)
    r.dispose()
  }
})
test('a packed world installs without unpacked sectors and exposes room support', async (t) => {
  const { mkdtemp, mkdir, writeFile, readFile, rm } = await import('node:fs/promises')
  const { join } = await import('node:path')
  const { tmpdir } = await import('node:os')
  const { install } = await import('../src/install.mjs')
  const dir = await mkdtemp(join(tmpdir(), 'packed-map-')),
    web = join(dir, 'web'),
    game = join(dir, 'game')
  t.after(() => rm(dir, { recursive: true }))
  await mkdir(join(web, 'world'), { recursive: true })
  await mkdir(join(game, 'src'), { recursive: true })
  await writeFile(join(game, 'package.json'), '{"dependencies":{"vite":"*","three":"0.188.0"}}')
  for (const f of ['city.js', 'mood.js', 'film.js', 'room.js']) await writeFile(join(web, f), f)
  const file = '0'.repeat(24) + '.pack'
  await writeFile(join(web, 'world', file), 'xyz')
  await writeFile(
    join(web, 'world/world.json'),
    JSON.stringify({ info: { name: 'Próbna' }, sectors: [], archive: { file, bytes: 3 } })
  )
  const result = await install(web, game, { say() {} })
  assert.equal(await readFile(join(game, 'public/cobblecat/probna', file), 'utf8'), 'xyz')
  assert.equal(await readFile(join(result.code, 'room.js'), 'utf8'), 'room.js')
})
