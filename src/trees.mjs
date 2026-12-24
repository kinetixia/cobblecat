// The branches of a tree in winter. In summer the leaves hide them, so the browser version draws one or the other.
import { dice } from './cards.mjs'

const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const BARK = ['#4a4038', '#423a34', '#4f453b']

export function branches(m, name, H, far) {
  const r = dice(`${name}/branches`), color = BARK[Math.floor(r.next() * 3)], most = far ? 3 : 5
  const limb = (a, b, r0, r1, sides, shade) => {
    const d = unit(add(b, a, -1)), u = unit(cross(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), v = cross(d, u), ring = (c, k) => Array.from({ length: sides }, (_, i) => { const t = (i * 6.28318) / sides; return add(add(c, u, Math.cos(t) * k), v, Math.sin(t) * k) }), A = ring(a, r0), B = ring(b, r1)
    if (sides < 3) return m.face('twig', [add(a, u, -r0), add(a, u, r0), b], color, shade)
    for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; m.face('twig', [A[i], A[j], B[j], B[i]], color, shade) }
  }
  // Every branch bends a little on its way, then splits. Thin ones reach for the light.
  const grow = (from, dir, long, thick, depth) => {
    const last = depth === most, parts = depth < 2 ? 3 : last ? 1 : 2; let p = from, d = dir, w = thick
    for (let i = 0; i < parts; i++) {
      d = unit(add(d, [r.range(-0.2, 0.2), r.range(-0.2, 0.2), 0.1 + r.range(-0.08, 0.1)])); const q = add(p, d, long / parts), end = last ? 0.003 : thick * (1 - (0.4 * (i + 1)) / parts)
      limb(p, q, w, end, last ? 2 : [6, 5, 4, 3, 3][depth], 0.72 + 0.28 * Math.min(1, (depth + 1) / 3)); p = q; w = end
      // side shoots along the way
      if (depth && !last && i < parts - 1) split(p, d, long, w, depth, far ? 0 : 1)
    }
    if (!last) split(p, d, long, w, depth, depth ? (far ? 4 : 3) : 5)
  }
  const split = (p, d, long, w, depth, n) => {
    const u = unit(cross(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), v = cross(d, u), turn = r.next() * 6.28
    for (let i = 0; i < n; i++) { const t = turn + (i * 6.28318) / Math.max(1, n) + r.range(-0.4, 0.4), open = depth ? r.range(0.4, 0.85) : r.range(0.35, 0.65), side = add(add([0, 0, 0], u, Math.cos(t)), v, Math.sin(t)); grow(p, unit(add(add([0, 0, 0], d, Math.cos(open)), side, Math.sin(open))), long * r.range(0.62, 0.86) * (depth ? 0.95 : 1), w * (depth ? 0.68 : 0.62), depth + 1) }
  }
  grow([0, 0, H - 0.5], [r.range(-0.08, 0.08), r.range(-0.08, 0.08), 1], 1.5, 0.12, 0)
}
