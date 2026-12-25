// Collects flat faces into a few meshes. Units are metres, z is up. Faces nobody can see are never made.
import earcut from 'earcut'

const lin = Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
const cache = new Map()
export function rgb(hex) { let c = cache.get(hex); if (!c) cache.set(hex, c = [1, 3, 5].map(i => lin[parseInt(hex.slice(i, i + 2), 16)])); return c }
export const darker = (h, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')

class Buffer3 {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.idx = []; this.uv = [] }
  get triangles() { return this.idx.length / 3 }
}
function append(b, a) {
  const n = b.pos.length / 3
  for (const k of ['pos', 'nor', 'col', 'uv']) for (const v of a[k]) b[k].push(v)
  for (const i of a.idx) b.idx.push(i + n)
}
export class Mesh {
  constructor() { this.groups = {} }
  merge(from, to) { if (!this.groups[from]) return; append((this.groups[to] ??= new Buffer3()), this.groups[from]); delete this.groups[from] }
  join(other) { for (const [k, g] of Object.entries(other.groups)) append((this.groups[k] ??= new Buffer3()), g) }
  lift(z) { for (const g of Object.values(this.groups)) for (let i = 2; i < g.pos.length; i += 3) g.pos[i] += z }
  // uv gives every point a place in a painted picture. Without it the surface is laid over the wall by size.
  face(group, points, color, shade = 1, uv = null) {
    // Counter-clockwise when seen from outside. shade is one number or one per point.
    const g = (this.groups[group] ??= new Buffer3()), n = g.pos.length / 3, c = rgb(color)
    let nx = 0, ny = 0, nz = 0
    for (let i = 0; i < points.length; i++) { const a = points[i], b = points[(i + 1) % points.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]) }
    const l = Math.hypot(nx, ny, nz)
    if (l < 1e-7) return
    points.forEach((p, i) => { const s = typeof shade === 'number' ? shade : shade[i]; g.pos.push(p[0], p[1], p[2]); g.nor.push(nx / l, ny / l, nz / l); g.col.push(Math.min(1, c[0] * s), Math.min(1, c[1] * s), Math.min(1, c[2] * s)) })
    if (uv) for (const q of uv) g.uv.push(q[0], q[1])
    for (let i = 2; i < points.length; i++) g.idx.push(n, n + i - 1, n + i)
  }
  // A rounded skin over rows of points. Neighbouring faces share their light, so it looks smooth.
  // Points run counter-clockwise when seen from outside: along a row first, then to the next row.
  skin(group, rows, color, shade = () => 1) {
    const g = (this.groups[group] ??= new Buffer3()), n = g.pos.length / 3, w = rows[0].length, c = rgb(color), N = rows.map(r => r.map(() => [0, 0, 0])), tri = []
    for (let j = 1; j < rows.length; j++) for (let i = 1; i < w; i++) for (const t of [[[j - 1, i - 1], [j - 1, i], [j, i]], [[j - 1, i - 1], [j, i], [j, i - 1]]]) {
      const [a, b, d] = t.map(([y, x]) => rows[y][x]), u = [0, 1, 2].map(k => b[k] - a[k]), v = [0, 1, 2].map(k => d[k] - a[k]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
      if (Math.hypot(...x) < 1e-9) continue
      for (const [y, q] of t) for (let k = 0; k < 3; k++) N[y][q][k] += x[k]
      tri.push(...t.map(([y, q]) => n + y * w + q))
    }
    rows.forEach((r, j) => r.forEach((p, i) => { const l = Math.hypot(...N[j][i]) || 1, s = shade(p, j, i); g.pos.push(...p); g.nor.push(...N[j][i].map(v => v / l)); g.col.push(...c.map(v => Math.min(1, v * s))) }))
    g.idx.push(...tri)
  }
  // Any flat outline, with holes, lying on height z.
  flat(group, ring, holes, z, color, shade = 1, down = false) {
    const all = [ring, ...holes], pts = all.flat(), at = []
    let k = 0
    for (const h of all) { if (k) at.push(k); k += h.length }
    const t = earcut(pts.flat(), at)
    for (let i = 0; i < t.length; i += 3) {
      let [a, b, c] = [pts[t[i]], pts[t[i + 1]], pts[t[i + 2]]]
      if (((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0) !== down) [b, c] = [c, b]
      this.face(group, [a, b, c].map(p => [p[0], p[1], typeof z === 'function' ? z(p) : z]), color, shade)
    }
  }
}
export class Side {
  constructor(mesh, edge) { this.m = mesh; this.o = edge.a; this.t = edge.t; this.n = edge.out }
  at(u, d, z) { return [this.o[0] + this.t[0] * u + this.n[0] * d, this.o[1] + this.t[1] * u + this.n[1] * d, z] }
  // A flat piece facing out. s0 is its brightness at the bottom, s1 at the top.
  wall(g, c, u0, u1, z0, z1, { d = 0, s0 = 1, s1 = 1 } = {}) { if (u1 - u0 > 0.002 && z1 - z0 > 0.002) this.m.face(g, [this.at(u0, d, z0), this.at(u1, d, z0), this.at(u1, d, z1), this.at(u0, d, z1)], c, [s0, s0, s1, s1]) }
  // The same with a cell [left, top, right, bottom] of a painted picture on it.
  card(g, c, u0, u1, z0, z1, [l, t, r, b], { d = 0, s0 = 1, s1 = 1 } = {}) { this.m.face(g, [this.at(u0, d, z0), this.at(u1, d, z0), this.at(u1, d, z1), this.at(u0, d, z1)], c, [s0, s0, s1, s1], [[l, b], [r, b], [r, t], [l, t]]) }
  // A block stuck to something: only the listed faces. f front, l left, r right, t top, b bottom, k back.
  box(g, c, u0, u1, d0, d1, z0, z1, faces = 'flrtb', k = 1) {
    if (u1 - u0 < 0.002 || z1 - z0 < 0.002 || d1 - d0 < 0.002) return
    const p = (u, d, z) => this.at(u, d, z), F = (q, s) => this.m.face(g, q, c, s)
    for (const f of faces) {
      if (f === 'f') F([p(u0, d1, z0), p(u1, d1, z0), p(u1, d1, z1), p(u0, d1, z1)], [0.94 * k, 0.94 * k, k, k])
      if (f === 'k') F([p(u1, d0, z0), p(u0, d0, z0), p(u0, d0, z1), p(u1, d0, z1)], 0.9 * k)
      if (f === 'l') F([p(u0, d0, z0), p(u0, d1, z0), p(u0, d1, z1), p(u0, d0, z1)], [0.72 * k, 0.92 * k, 0.95 * k, 0.75 * k])
      if (f === 'r') F([p(u1, d1, z0), p(u1, d0, z0), p(u1, d0, z1), p(u1, d1, z1)], [0.92 * k, 0.72 * k, 0.75 * k, 0.95 * k])
      if (f === 't') F([p(u0, d1, z1), p(u1, d1, z1), p(u1, d0, z1), p(u0, d0, z1)], [0.96 * k, 0.96 * k, 0.78 * k, 0.78 * k])
      if (f === 'b') F([p(u0, d0, z0), p(u1, d0, z0), p(u1, d1, z0), p(u0, d1, z0)], [0.5 * k, 0.5 * k, 0.75 * k, 0.75 * k])
    }
  }
  gable(g, c, u0, u1, d0, d1, z, h) {
    const m = (u0 + u1) / 2, p = (u, d, q) => this.at(u, d, q)
    this.m.face(g, [p(u0, d1, z), p(u1, d1, z), p(m, d1, z + h)], c); this.m.face(g, [p(u0, d0, z), p(u0, d1, z), p(m, d1, z + h), p(m, d0, z + h)], c, 0.95); this.m.face(g, [p(u1, d1, z), p(u1, d0, z), p(m, d0, z + h), p(m, d1, z + h)], c, 0.95); this.m.face(g, [p(u0, d0, z), p(u1, d0, z), p(u1, d1, z), p(u0, d1, z)], c, 0.5)
  }
  // A sloped sheet from the line (d0,z0) up to (d1,z1), with its lower edge visible.
  slope(g, c, u0, u1, [d0, z0], [d1, z1], thick, back = false) {
    const p = (u, d, z) => this.at(u, d, z), q = back ? [p(u1, d0, z0), p(u0, d0, z0), p(u0, d1, z1), p(u1, d1, z1)] : [p(u0, d0, z0), p(u1, d0, z0), p(u1, d1, z1), p(u0, d1, z1)]
    this.m.face(g, q, c, [0.9, 0.9, 1, 1])
    if (!thick) return
    this.m.face(g, back ? [p(u1, d0, z0 - thick), p(u0, d0, z0 - thick), p(u0, d0, z0), p(u1, d0, z0)] : [p(u0, d0, z0 - thick), p(u1, d0, z0 - thick), p(u1, d0, z0), p(u0, d0, z0)], c, 0.7)
    this.m.face(g, back ? [p(u0, d0, z0 - thick), p(u1, d0, z0 - thick), p(u1, d1, z1 - thick), p(u0, d1, z1 - thick)] : [p(u1, d0, z0 - thick), p(u0, d0, z0 - thick), p(u0, d1, z1 - thick), p(u1, d1, z1 - thick)], c, 0.45)
    for (const u of [u0, u1]) this.m.face(g, (u === u0) !== back ? [p(u, d1, z1 - thick), p(u, d0, z0 - thick), p(u, d0, z0), p(u, d1, z1)] : [p(u, d0, z0 - thick), p(u, d1, z1 - thick), p(u, d1, z1), p(u, d0, z0)], c, 0.8)
  }
}
export function tube(m, g, c, [x, y], r0, r1, z0, z1, n = 8, cap = false, s0 = 1, s1 = 1) {
  const p = (r, i, z) => { const a = (2 * Math.PI * i) / n; return [x + r * Math.cos(a), y + r * Math.sin(a), z] }
  for (let i = 0; i < n; i++) m.face(g, r1 < 0.002 ? [p(r0, i, z0), p(r0, i + 1, z0), [x, y, z1]] : r0 < 0.002 ? [[x, y, z0], p(r1, i + 1, z1), p(r1, i, z1)] : [p(r0, i, z0), p(r0, i + 1, z0), p(r1, i + 1, z1), p(r1, i, z1)], c, r1 < 0.002 ? [s0, s0, s1] : r0 < 0.002 ? [s0, s1, s1] : [s0, s0, s1, s1])
  if (cap) m.face(g, Array.from({ length: n }, (_, i) => p(r1, i, z1)), c, s1)
}
