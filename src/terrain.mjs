// The shape of the ground. Everything that stands on it asks here how high it is.
import { WIDTH, dist, toSegment } from './layout.mjs'

const smooth = t => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x) }
function blur(v, w, h, sigma) {
  const r = Math.ceil(sigma * 2.5), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma))), sum = k.reduce((a, b) => a + b), t = new Float32Array(v.length), out = new Float32Array(v.length), at = (q, n) => (q < 0 ? 0 : q >= n ? n - 1 : q)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * v[y * w + at(x + i, w)]; t[y * w + x] = s / sum }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * t[at(y + i, h) * w + x]; out[y * w + x] = s / sum }
  return out
}
// Cars, bins and stalls leave small bumps in laser data. The middle value of nine neighbours removes them and keeps real edges.
function median(v, w, h, r) {
  const out = new Float32Array(v.length), near = new Float32Array(9)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let n = 0; for (const j of [-r, 0, r]) for (const i of [-r, 0, r]) near[n++] = v[Math.max(0, Math.min(h - 1, y + j)) * w + Math.max(0, Math.min(w - 1, x + i))]; near.sort(); out[y * w + x] = near[4] }
  return out
}
const FLAT = { sea: 0, natural: () => 0, soft: () => 0 }
const known = new WeakMap() // smoothing a big area takes seconds, so it is done once
export function surface(map) {
  const g = map.height
  if (!g) return FLAT
  if (!known.has(g)) known.set(g, smoothed(g))
  return known.get(g)
}
function smoothed(g) {
  const raw = Buffer.from(g.cm, 'base64'), cm = new Uint16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), m = Float32Array.from(cm, q => q / 100)
  // Below zoom 13 the source is a satellite model that also sees roofs, so only its broad shape is used.
  const coarse = g.zoom < 13, first = coarse ? m : median(m, g.w, g.h, Math.round(2 / g.step)), fine = blur(first, g.w, g.h, (coarse ? 14 : 1.2) / g.step), wide = blur(fine, g.w, g.h, (coarse ? 6 : 3) / g.step)
  const pick = v => ([x, y]) => {
    const a = Math.max(0, Math.min(g.w - 1.001, (x - g.x0) / g.step)), b = Math.max(0, Math.min(g.h - 1.001, (y - g.y0) / g.step)), i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, o = j * g.w + i
    return (v[o] * (1 - p) + v[o + 1] * p) * (1 - q) + (v[o + g.w] * (1 - p) + v[o + g.w + 1] * p) * q
  }
  return { sea: g.base, natural: pick(fine), soft: pick(wide) }
}
// Streets are level from side to side and follow a smooth line along, as real ones are built.
// The ground next to them bends to meet them. `road` and `walk` give the height of the road and of the pavement.
export function terrain(map, roads) {
  const s = surface(map), CELL = 16, REACH = 9, grid = new Map()
  for (const r of roads) for (let i = 1; i < r.line.length; i++) {
    const a = r.line[i - 1], b = r.line[i], half = (r.width ?? WIDTH[r.class]) / 2, m = half + REACH, seg = { a, b, half, foot: r.class === 'pedestrian', flush: r.look?.kerb === false }
    for (let x = Math.floor((Math.min(a[0], b[0]) - m) / CELL); x <= Math.floor((Math.max(a[0], b[0]) + m) / CELL); x++) for (let y = Math.floor((Math.min(a[1], b[1]) - m) / CELL); y <= Math.floor((Math.max(a[1], b[1]) + m) / CELL); y++) { const k = `${x},${y}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(seg) }
  }
  const segments = p => grid.get(`${Math.floor(p[0] / CELL)},${Math.floor(p[1] / CELL)}`) ?? []
  // Distance to the edge of the nearest road, negative on the road.
  const edge = p => { let d = REACH; for (const q of segments(p)) { const x = toSegment(p, q.a, q.b) - q.half; if (x < d) d = x } return d }
  const low = s === FLAT ? 0 : null
  let shift = low ?? s.soft([0, 0])
  const road = p => {
    let sum = 0, total = 0, most = 0
    for (const q of segments(p)) {
      const d = [q.b[0] - q.a[0], q.b[1] - q.a[1]], l = d[0] ** 2 + d[1] ** 2, t = l ? Math.max(0, Math.min(1, ((p[0] - q.a[0]) * d[0] + (p[1] - q.a[1]) * d[1]) / l)) : 0, c = [q.a[0] + d[0] * t, q.a[1] + d[1] * t], away = dist(p, c)
      const w = 1 - smooth((away - q.half) / 6)
      if (w <= 0) continue
      const k = w / (0.3 + away) ** 2 // the closest line decides, others fade in at a junction
      sum += k * s.soft(c); total += k; most = Math.max(most, w)
    }
    const n = most < 1 ? s.natural(p) : 0
    return (total ? (sum / total) * most + n * (1 - most) : n) - shift
  }
  // A kerb is 11 cm, next to a pedestrian street only 3 cm, and a street without kerbs is level with its sides.
  const raise = p => { let car = 40, foot = 40; for (const q of segments(p)) { const x = toSegment(p, q.a, q.b) - q.half; if (q.flush && x < 12) return 0.011; if (q.foot) foot = Math.min(foot, x); else car = Math.min(car, x) } return 0.03 + 0.08 * smooth((foot - car + 3) / 6) }
  return { real: s !== FLAT, zero: s.sea + shift, edge, road, raise, walk: p => road(p) + raise(p) }
}
// Adds a point wherever a line crosses the borders of the sectors.
export function crossings(line, size) {
  if (!size) return line
  const out = [line[0]]
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], at = []
    for (const k of [0, 1]) for (let c = Math.floor(Math.min(a[k], b[k]) / size) + 1; c * size < Math.max(a[k], b[k]); c++) at.push((c * size - a[k]) / (b[k] - a[k]))
    for (const t of at.sort((x, y) => x - y)) if (t > 1e-4 && t < 1 - 1e-4) out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    out.push(b)
  }
  return out
}
// Splits a line into straight, evenly sloped pieces. Each piece keeps within 20 cm sideways and 2.5 cm up or down.
// With a sector size no piece reaches from one sector into the next, so each belongs to exactly one.
export function pieces(points, ok = () => true, size = 0) {
  const out = [], sector = (p, q) => `${Math.floor((p[0] + q[0]) / 2 / size)},${Math.floor((p[1] + q[1]) / 2 / size)}`
  let a = 0
  const fits = (i, j) => { const A = points[i], B = points[j], L = dist(A, B) || 1; for (let q = i + 1; q < j; q++) { const P = points[q], t = dist(A, P) / L; if (toSegment(P, A, B) > 0.2 || Math.abs(A[2] + (B[2] - A[2]) * t - P[2]) > 0.025) return false } return true }
  for (let i = 1; i < points.length; i++) {
    if (!ok(points[i - 1], points[i])) { if (i - 1 > a) out.push([points[a], points[i - 1]]); a = i; continue }
    if (!fits(a, i) || (size && i - 1 > a && sector(points[a], points[a + 1]) !== sector(points[i - 1], points[i]))) { out.push([points[a], points[i - 1]]); a = i - 1 }
  }
  if (a < points.length - 1) out.push([points[a], points.at(-1)])
  return out
}
