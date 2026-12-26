import { cutter, blocks } from '../src/world.mjs'
import { projector } from '../src/layout.mjs'
import assert from 'node:assert/strict'

// Measure block selection only. Neither GLB generation nor drawing is part of the timer.
const P = projector([19, 52]),
  area = 4000
const map = { box: [...P.back([-area, -area]), ...P.back([area, area])], infrastructure: [] }
let seed = 17
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
for (let id = 0; id < 60000; id++) {
  const at = P.back([(2 * random() - 1) * area, (2 * random() - 1) * area])
  map.infrastructure.push({ id, class: 'bench', geometry: { type: 'Point', coordinates: at } })
}
const boxes = blocks(map).list
function scan() {
  const rows = map.infrastructure.map((row) => ({ row, at: P(row.geometry.coordinates) }))
  return ([x, y, u, v]) => ({
    infrastructure: rows
      .filter(({ at: p }) => p[0] >= x - 64 && p[0] <= u + 64 && p[1] >= y - 64 && p[1] <= v + 64)
      .map((q) => q.row),
  })
}
function measure(make) {
  const t = performance.now(),
    query = make(map),
    start = performance.now()
  const ids = boxes.map((box) => query(box).infrastructure.map((q) => q.id))
  const end = performance.now()
  return { ids, build: start - t, queries: end - start, total: end - t }
}
const scanResults = [],
  indexed = []
for (let i = 0; i < 5; i++) {
  const a = measure(scan),
    b = measure(cutter)
  assert.deepEqual(b.ids, a.ids)
  scanResults.push(a.total)
  indexed.push(b.total)
}
const median = (list) => list.sort((a, b) => a - b)[2]
console.log({
  points: map.infrastructure.length,
  blocks: boxes.length,
  scanMs: median(scanResults),
  indexMs: median(indexed),
})
