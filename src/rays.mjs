// Finds what a line of sight meets among a million triangles. Coordinates are those of the map: east, north, up.
import { Mesh } from './mesh.mjs'

export class Scene {
  // take(kind) says which surfaces count. Every part keeps its mesh, so a repair knows what to change.
  constructor(parts, take = () => true) {
    this.parts = parts; let n = 0
    const lists = parts.map(({ mesh, move }, part) => Object.entries(mesh.groups).filter(([k]) => take(k)).map(([kind, g]) => { n += g.idx.length / 3; return { kind, g, part, move } })).flat()
    this.p = new Float32Array(n * 9); this.group = new Uint32Array(n); this.index = new Uint32Array(n); this.lists = lists; this.count = n
    let t = 0
    lists.forEach(({ g, move }, q) => { for (let i = 0; i < g.idx.length; i += 3, t++) { this.group[t] = q; this.index[t] = i; for (let k = 0; k < 3; k++) { const o = g.idx[i + k] * 3, c = move ? move(g.pos[o], g.pos[o + 1], g.pos[o + 2]) : [g.pos[o], g.pos[o + 1], g.pos[o + 2]]; this.p.set(c, t * 9 + k * 3) } } })
    this.build()
  }
  build() {
    const n = this.count, P = this.p, lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), mid = new Float32Array(n * 3), order = this.order = Uint32Array.from({ length: n }, (_, i) => i)
    for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const a = P[t * 9 + k], b = P[t * 9 + 3 + k], c = P[t * 9 + 6 + k]; lo[t * 3 + k] = Math.min(a, b, c); hi[t * 3 + k] = Math.max(a, b, c); mid[t * 3 + k] = (lo[t * 3 + k] + hi[t * 3 + k]) / 2 }
    const box = this.box = new Float32Array(Math.max(1, n) * 12), a = this.a = new Uint32Array(Math.max(1, n) * 2), b = this.b = new Uint32Array(Math.max(1, n) * 2); let used = 1
    const BINS = 12, stack = [[0, 0, n]]
    while (stack.length) {
      const [node, from, to] = stack.pop(), B = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity], C = [...B]
      for (let i = from; i < to; i++) { const t = order[i] * 3; for (let k = 0; k < 3; k++) { if (lo[t + k] < B[k]) B[k] = lo[t + k]; if (hi[t + k] > B[k + 3]) B[k + 3] = hi[t + k]; if (mid[t + k] < C[k]) C[k] = mid[t + k]; if (mid[t + k] > C[k + 3]) C[k + 3] = mid[t + k] } }
      box.set(B, node * 6)
      const axis = [0, 1, 2].reduce((m, k) => (C[k + 3] - C[k] > C[m + 3] - C[m] ? k : m), 0), wide = C[axis + 3] - C[axis]
      if (to - from <= 4 || !(wide > 1e-6)) { a[node] = from; b[node] = 0x80000000 | (to - from); continue }
      // Cut where the two halves have the least surface for the number of triangles they hold.
      const bins = Array.from({ length: BINS }, () => [0, Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]), bin = t => Math.min(BINS - 1, Math.floor(((mid[t * 3 + axis] - C[axis]) / wide) * BINS))
      for (let i = from; i < to; i++) { const t = order[i], q = bins[bin(t)]; q[0]++; for (let k = 0; k < 3; k++) { if (lo[t * 3 + k] < q[k + 1]) q[k + 1] = lo[t * 3 + k]; if (hi[t * 3 + k] > q[k + 4]) q[k + 4] = hi[t * 3 + k] } }
      const sweep = list => { const s = [0, Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; return list.map(q => { s[0] += q[0]; for (let k = 1; k < 4; k++) { s[k] = Math.min(s[k], q[k]); s[k + 3] = Math.max(s[k + 3], q[k + 3]) } const [x, y, z] = [s[4] - s[1], s[5] - s[2], s[6] - s[3]]; return s[0] ? s[0] * (x * y + y * z + z * x) : 0 }) }
      const left = sweep(bins), right = sweep([...bins].reverse()).reverse(); let best = 0; for (let i = 1; i < BINS - 1; i++) if (left[i] + right[i + 1] < left[best] + right[best + 1]) best = i
      let i = from, j = to - 1; while (i <= j) { if (bin(order[i]) <= best) i++; else { const t = order[i]; order[i] = order[j]; order[j--] = t } }
      if (i === from || i === to) i = (from + to) >> 1
      a[node] = used; b[node] = 0; stack.push([used, from, i], [used + 1, i, to]); used += 2
    }
  }
  // The first triangle on the way. back: whether its reverse side is seen. seen(t) can let a surface pass.
  hit(o, d, far = Infinity, from = 0) {
    const { box, a, b, order, p } = this, inv = [1 / d[0], 1 / d[1], 1 / d[2]], stack = [0]; let best = -1, near = far, turn = 0
    if (!this.count) return null
    const enter = q => { let x = from, y = near; for (let k = 0; k < 3; k++) { const u = (box[q * 6 + k] - o[k]) * inv[k], v = (box[q * 6 + k + 3] - o[k]) * inv[k]; if (u < v) { if (u > x) x = u; if (v < y) y = v } else { if (v > x) x = v; if (u < y) y = u } } return x <= y * 1.000001 ? x : Infinity }
    while (stack.length) {
      const q = stack.pop(); if (enter(q) === Infinity) continue
      if (b[q] >>> 31) {
        const n = b[q] & 0x7fffffff
        for (let i = a[q]; i < a[q] + n; i++) {
          const t = order[i], k = t * 9, ax = p[k], ay = p[k + 1], az = p[k + 2], ux = p[k + 3] - ax, uy = p[k + 4] - ay, uz = p[k + 5] - az, vx = p[k + 6] - ax, vy = p[k + 7] - ay, vz = p[k + 8] - az
          const hx = d[1] * vz - d[2] * vy, hy = d[2] * vx - d[0] * vz, hz = d[0] * vy - d[1] * vx, det = ux * hx + uy * hy + uz * hz
          if (Math.abs(det) < 1e-12) continue
          const f = 1 / det, sx = o[0] - ax, sy = o[1] - ay, sz = o[2] - az, u = f * (sx * hx + sy * hy + sz * hz); if (u < -1e-6 || u > 1.000001) continue
          const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = f * (d[0] * qx + d[1] * qy + d[2] * qz); if (v < -1e-6 || u + v > 1.000001) continue
          const s = f * (vx * qx + vy * qy + vz * qz); if (s > from && s < near) { near = s; best = t; turn = det }
        }
      } else { const l = a[q], x = enter(l), y = enter(l + 1); if (x < y) { if (y < Infinity) stack.push(l + 1); stack.push(l) } else { if (x < Infinity) stack.push(l); if (y < Infinity) stack.push(l + 1) } }
    }
    return best < 0 ? null : { t: near, tri: best, back: turn < 0 }
  }
  // Is anything drawn within r of this point?
  close(c, r, test) {
    if (!this.count) return false
    const { box, a, b, order } = this, stack = [0]
    while (stack.length) {
      const q = stack.pop(); let s = 0; for (let k = 0; k < 3; k++) { const v = Math.max(box[q * 6 + k] - c[k], 0, c[k] - box[q * 6 + k + 3]); s += v * v }
      if (s > r * r) continue
      if (b[q] >>> 31) { const n = b[q] & 0x7fffffff; for (let i = a[q]; i < a[q] + n; i++) if (away(this.p, order[i] * 9, c) <= r && (!test || test(order[i]))) return true } else stack.push(a[q], a[q] + 1)
    }
    return false
  }
  kind(t) { return this.lists[this.group[t]].kind }
  part(t) { return this.parts[this.lists[this.group[t]].part] }
  corners(t) { return [0, 3, 6].map(k => [this.p[t * 9 + k], this.p[t * 9 + k + 1], this.p[t * 9 + k + 2]]) }
  normal(t) { const [a, b, c] = this.corners(t), u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(q => q / l) }
}
// The map and the few surfaces that were added to it since. Building the big one takes seconds, so it is done once.
export class Drawn {
  constructor(parts, take) { this.main = new Scene(parts, take); this.take = take; this.news = []; this.more = null }
  get count() { return this.main.count + (this.more?.count ?? 0) }
  // A face that belongs to a part from now on. It counts after the next call of update().
  add(part, make) { const mesh = new Mesh(); make(mesh); make(part.mesh); this.news.push({ mesh, as: part }) }
  update() { this.more = this.news.length ? new Scene(this.news, this.take) : null }
  hit(o, d, far = Infinity, from = 0) {
    for (let k = 0; k < 20; k++) {
      const a = this.main.hit(o, d, far, from), b = this.more?.hit(o, d, a ? a.t : far, from), h = b ? { ...b, tri: b.tri + this.main.count } : a
      if (!h || !this.part(h.tri).gone) return h
      from = h.t + 1e-4
    }
    return null
  }
  close(c, r, test) { const n = this.main.count; return this.main.close(c, r, test) || !!this.more?.close(c, r, test && (t => test(t + n))) }
  of(t) { return t < this.main.count ? [this.main, t] : [this.more, t - this.main.count] }
  kind(t) { const [s, i] = this.of(t); return s.kind(i) }
  part(t) { const [s, i] = this.of(t), p = s.part(i); return p.as ?? p }
  corners(t) { const [s, i] = this.of(t); return s.corners(i) }
  normal(t) { const [s, i] = this.of(t); return s.normal(i) }
  // The points of a triangle in its mesh.
  source(t) { const [s, i] = this.of(t); return { g: s.lists[s.group[i]].g, at: s.index[i], news: s !== this.main } }
}
// Distance from a point to a triangle.
function away(p, k, c) {
  const a = [p[k], p[k + 1], p[k + 2]], b = [p[k + 3], p[k + 4], p[k + 5]], d = [p[k + 6], p[k + 7], p[k + 8]], sub = (x, y) => [x[0] - y[0], x[1] - y[1], x[2] - y[2]], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], u = sub(b, a), v = sub(d, a), w = sub(c, a)
  const uu = dot(u, u), uv = dot(u, v), vv = dot(v, v), wu = dot(w, u), wv = dot(w, v), D = uu * vv - uv * uv
  if (D > 1e-12) { const s = (vv * wu - uv * wv) / D, t = (uu * wv - uv * wu) / D; if (s >= 0 && t >= 0 && s + t <= 1) return Math.hypot(w[0] - s * u[0] - t * v[0], w[1] - s * u[1] - t * v[1], w[2] - s * u[2] - t * v[2]) }
  let m = Infinity; for (const [x, y] of [[a, b], [b, d], [d, a]]) { const e = sub(y, x), q = sub(c, x), t = Math.max(0, Math.min(1, dot(q, e) / (dot(e, e) || 1))); m = Math.min(m, Math.hypot(q[0] - t * e[0], q[1] - t * e[1], q[2] - t * e[2])) }
  return m
}
// The solid boxes of the map, for the same questions. Boxes come as they are saved: y up, turned by a quaternion.
export class Solids {
  constructor(cell = 8) { this.cell = cell; this.grid = new Map() }
  add(s, owner) {
    const [x, y, z, w] = s.rotation, axis = v => { const t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; const q = [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]]; return [q[0], -q[2], q[1]] }
    const b = { s, owner, floor: s.tag === 'ground' || s.tag === 'road', c: [s.position[0], -s.position[2], s.position[1]], ax: [axis([1, 0, 0]), axis([0, 1, 0]), axis([0, 0, 1])], h: s.box.map(v => v / 2) }
    if (s.tag === 'prop') b.c = b.c.map((v, k) => v + b.ax[1][k] * b.h[1])
    const e = [0, 1].map(k => b.h.reduce((q, h, i) => q + h * Math.abs(b.ax[i][k]), 0)); b.cells = []
    for (let i = Math.floor((b.c[0] - e[0]) / this.cell); i <= Math.floor((b.c[0] + e[0]) / this.cell); i++) for (let j = Math.floor((b.c[1] - e[1]) / this.cell); j <= Math.floor((b.c[1] + e[1]) / this.cell); j++) { const k = `${i},${j}`; if (!this.grid.has(k)) this.grid.set(k, new Set()); this.grid.get(k).add(b); b.cells.push(k) }
    return b
  }
  drop(b) { for (const k of b.cells) this.grid.get(k).delete(b) }
  /** The boxes at a point, and those that may lie up to r metres beside it. */
  near(p, r) { const out = new Set(), [x0, x1, y0, y1] = [p[0] - r, p[0] + r, p[1] - r, p[1] + r].map(v => Math.floor(v / this.cell)); for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (const b of this.grid.get(`${x},${y}`) ?? []) out.add(b); return [...out] }
  at(p) { return this.grid.get(`${Math.floor(p[0] / this.cell)},${Math.floor(p[1] / this.cell)}`) ?? [] }
  // The first box on the way. test(box) chooses which ones count.
  hit(o, d, far, test = () => true) {
    const seen = new Set(), step = this.cell / 3, flat = Math.hypot(d[0], d[1]); let best = null, t = far
    for (let k = 0; k <= far + step; k += step) { if (best && k * flat > t * flat + this.cell * 1.5) break; for (const b of this.at([o[0] + d[0] * k, o[1] + d[1] * k])) { if (seen.has(b)) continue; seen.add(b); if (!test(b)) continue; const q = enter(b, o, d); if (q !== null && q < t) { t = q; best = b } } if (flat < 1e-6) break }
    return best && { t, box: best }
  }
}
export function enter(b, o, d) {
  let near = 0, far = Infinity
  for (let i = 0; i < 3; i++) {
    const x = b.ax[i], p = (o[0] - b.c[0]) * x[0] + (o[1] - b.c[1]) * x[1] + (o[2] - b.c[2]) * x[2], v = d[0] * x[0] + d[1] * x[1] + d[2] * x[2]
    if (Math.abs(v) < 1e-9) { if (Math.abs(p) > b.h[i]) return null; continue }
    const t = (-b.h[i] - p) / v, u = (b.h[i] - p) / v; near = Math.max(near, Math.min(t, u)); far = Math.min(far, Math.max(t, u))
  }
  return near <= far ? near : null
}
