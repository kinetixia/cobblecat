// One building: walls with real openings, trims, roofs. Five kinds of building share the same small set of shapes.
import { frontFirst } from './layout.mjs'
import { inside } from './layout.mjs'
import { dice } from './cards.mjs'
import { Mesh, Side, tube, darker } from './mesh.mjs'
import { WINDOWS, cellAt, shopCell, markCell } from './paint.mjs'
import { balusters, crown, lunette } from './ornament.mjs'

const DEP = 0.24, IRON = '#25272a', STONE = '#6a6763'
// The room behind a window: a cell of the painted sheet, some with a lamp on.
const pane = r => { const lit = r.next() < 0.13, n = lit ? WINDOWS.dark + Math.floor(r.next() * WINDOWS.lit) : Math.floor(r.next() * WINDOWS.dark); return { group: lit ? 'lit' : 'window', cell: cellAt(WINDOWS, n) } }
const ramp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t))

// Top of an opening: a straight line, or an arch that rises by `rise`.
function top(a, b, z, rise) {
  if (rise < 0.03) return [[a, z], [b, z]]
  const n = rise > 0.3 ? 8 : 5, w = (b - a) / 2, R = (w * w + rise * rise) / (2 * rise), c = (a + b) / 2, h = Math.asin(Math.min(1, w / R)), full = rise >= w - 0.01
  return Array.from({ length: n + 1 }, (_, i) => { const q = full ? Math.PI / 2 * (1 - (2 * i) / n) : h * (1 - (2 * i) / n); return [c - (full ? w : R) * Math.sin(q), z - rise + (full ? w * Math.cos(q) : R * Math.cos(q) - (R - rise))] })
}
const inset = (line, a, b, w) => { const c = (a + b) / 2, k = (b - a - 2 * w) / (b - a); return line.map(([u, z]) => [c + (u - c) * k, z - w]) }

// Cuts one hole: inner sides, frame and glass. The wall around it is made by the caller.
function opening(F, o, look, r, { bars = 'cross', glass, dep = DEP, clear = false } = {}) {
  const { a, b, z0 } = o, line = o.line, zs = line[0][1], p = (u, d, z) => F.at(u, d, z), face = (g, q, c, s) => F.m.face(g, q, c, s), wall = o.color
  face('wall', [p(a, 0, z0), p(a, -dep, z0), p(a, -dep, zs), p(a, 0, zs)], wall, [0.9, 0.55, 0.5, 0.85]); face('wall', [p(b, -dep, z0), p(b, 0, z0), p(b, 0, zs), p(b, -dep, zs)], wall, [0.55, 0.9, 0.85, 0.5])
  for (let i = 1; i < line.length; i++) { const [u, y] = line[i - 1], [v, z] = line[i]; face('wall', [p(u, -dep, y), p(v, -dep, z), p(v, 0, z), p(u, 0, y)], wall, [0.42, 0.42, 0.7, 0.7]) }
  face('wall', [p(a, 0, z0), p(b, 0, z0), p(b, -dep, z0), p(a, -dep, z0)], look.trim, [0.95, 0.95, 0.7, 0.7])
  const w = 0.07, fr = look.frame, d = -dep + 0.04, inn = inset(line, a, b, w), q = (u, z) => p(u, d, z)
  face('trim', [q(a, z0), q(a + w, z0 + w), inn[0].length && q(...inn[0]), q(...line[0])], fr, [0.85, 0.85, 0.75, 0.6]); face('trim', [q(b - w, z0 + w), q(b, z0), q(...line.at(-1)), q(...inn.at(-1))], fr, [0.85, 0.85, 0.6, 0.75])
  face('trim', [q(a, z0), q(b, z0), q(b - w, z0 + w), q(a + w, z0 + w)], fr, 0.9)
  for (let i = 1; i < line.length; i++) face('trim', [q(...inn[i - 1]), q(...inn[i]), q(...line[i]), q(...line[i - 1])], fr, 0.6)
  const gd = d - 0.025, zt = inn[0][1], lo = r.range(0.8, 1.1), flat = [[a + w, z0 + w], [b - w, z0 + w], ...[...inn].reverse()],
    // the glass reaches under the frame, or a slanted look slips in between the two
    pts = [[a + 0.015, z0 + 0.015], [b - 0.015, z0 + 0.015], ...inset(line, a, b, 0.015).reverse()].map(([u, z]) => p(u, gd, z))
  if (clear) face('pane', pts, '#ffffff')
  else if (glass) face('glass', pts, glass, [lo, lo, ...inn.map(() => lo * 0.7)])
  else { const { group, cell: [l, t, e, s] } = pane(r), hi = Math.max(...inn.map(k => k[1])); F.m.face(group, pts, '#ffffff', [lo, lo, ...inn.map(() => lo * 0.75)], flat.map(([u, z]) => [l + ((u - a - w) / (b - a - 2 * w)) * (e - l), s + ((z - z0 - w) / (hi - z0 - w)) * (t - s)])) }
  const bar = (u0, u1, y0, y1) => F.box('trim', fr, u0, u1, d - 0.02, d + 0.02, y0, y1, 'f', 0.88), c = (a + b) / 2, crown = Math.max(...inn.map(k => k[1]))
  if (bars === 'cross' || bars === 'half') { bar(c - 0.035, c + 0.035, z0 + w, crown); if (bars === 'cross') { const t = z0 + (zt - z0) * 0.72; bar(a + w, c - 0.035, t - 0.03, t + 0.03); bar(c + 0.035, b - w, t - 0.03, t + 0.03) } }
  else if (bars === 'side') { const u = a + (b - a) * 0.36; bar(u - 0.035, u + 0.035, z0 + w, zt) }
}
// The same hole for walls that nobody studies up close, at a third of the cost.
function simple(F, o, look, r) {
  const { a, b, z0 } = o, z1 = o.line[0][1], d = -0.14, p = (u, e, z) => F.at(u, e, z), c = (a + b) / 2
  F.m.face('wall', [p(a, 0, z0), p(a, d, z0), p(a, d, z1), p(a, 0, z1)], o.color, 0.65); F.m.face('wall', [p(b, d, z0), p(b, 0, z0), p(b, 0, z1), p(b, d, z1)], o.color, 0.65); F.m.face('wall', [p(a, d, z1), p(b, d, z1), p(b, 0, z1), p(a, 0, z1)], o.color, 0.5); F.m.face('trim', [p(a, 0, z0), p(b, 0, z0), p(b, d, z0), p(a, d, z0)], look.trim, 0.85)
  F.wall('trim', look.frame, a, b, z0, z1, { d, s0: 0.85, s1: 0.65 })
  const { group, cell: [l, t, e, s] } = pane(r), m = (l + e) / 2; F.card(group, '#ffffff', a + 0.08, c - 0.04, z0 + 0.08, z1 - 0.08, [l, t, m, s], { d: d + 0.03, s1: 0.75 }); F.card(group, '#ffffff', c + 0.04, b - 0.08, z0 + 0.08, z1 - 0.08, [m, t, e, s], { d: d + 0.03, s1: 0.75 })
}
// Wall between a and b above an opening up to z, following its arch.
function above(F, o, z, s1) { for (let i = 1; i < o.line.length; i++) { const [u, y] = o.line[i - 1], [v, x] = o.line[i]; if (z - Math.min(x, y) > 0.004) F.m.face('wall', [F.at(u, 0, y), F.at(v, 0, x), F.at(v, 0, z), F.at(u, 0, z)], o.color, [1, 1, s1, s1]) } }
function surround(F, o, c, t, d) {
  const { a, b, z0, line } = o, zs = line[0][1]
  F.box('trim', c, a - t, a, 0, d, z0, zs, 'flr'); F.box('trim', c, b, b + t, 0, d, z0, zs, 'flr')
  const m = (a + b) / 2, k = (b - a + 2 * t) / (b - a), out = line.length === 2 ? [[a - t, line[0][1] + t], [b + t, line[1][1] + t]] : line.map(([u, z]) => [m + (u - m) * k, z + t * (0.25 + 0.75 * Math.min(1, (z - zs) / 0.2))])
  for (let i = 1; i < line.length; i++) {
    const A = line[i - 1], B = line[i], C = out[i], D = out[i - 1]
    F.m.face('trim', [F.at(A[0], d, A[1]), F.at(B[0], d, B[1]), F.at(C[0], d, C[1]), F.at(D[0], d, D[1])], c, 1); F.m.face('trim', [F.at(D[0], d, D[1]), F.at(C[0], d, C[1]), F.at(C[0], 0, C[1]), F.at(D[0], 0, D[1])], c, 0.85)
  }
  if (line.length === 2) { F.m.face('trim', [F.at(a - t, d, zs), F.at(a, d, zs), F.at(a - t, d, zs + t)], c, 1); F.m.face('trim', [F.at(b, d, zs), F.at(b + t, d, zs), F.at(b + t, d, zs + t)], c, 1) }
}
function railing(F, u0, u1, d, z, h = 1, solid = null) {
  if (solid) { F.box('trim', solid, u0, u1, d - 0.05, d, z, z + h, 'fkt'); for (const u of [u0, u1 - 0.05]) F.box('trim', solid, u, u + 0.05, 0, d, z, z + h, 'lrt'); return }
  const n = Math.max(2, Math.round((u1 - u0) / 0.17)), k = 0.011
  const post = (u, e) => { F.box('trim', IRON, u - k, u + k, e - k, e + k, z, z + h, 'flr') }
  for (let i = 0; i <= n; i++) post(u0 + 0.02 + ((u1 - u0 - 0.04) * i) / n, d - 0.02)
  F.box('trim', IRON, u0, u1, d - 0.05, d + 0.01, z + h, z + h + 0.05, 'flrtk'); F.box('trim', IRON, u0, u1, d - 0.03, d - 0.01, z + 0.1, z + 0.13, 'ft')
  for (const u of [u0, u1]) { const m = Math.max(1, Math.round(d / 0.2)); for (let i = 1; i < m; i++) post(u, (d * i) / m); F.box('trim', IRON, u - 0.03, u + 0.03, 0, d, z + h, z + h + 0.05, 'lrt') }
}
function balcony(F, look, a, b, z, low, stone) {
  const u0 = a - 0.42, u1 = b + 0.42
  F.box('trim', look.trim, u0, u1, 0, 0.95, z - 0.12, z + 0.02)
  for (const u of [a - 0.2, b + 0.06]) { const h = low ? 0.16 : 0.42, p = (x, d, y) => F.at(x, d, y), c = look.trim; for (const [v, s] of [[u, 1], [u + 0.14, 0]]) F.m.face('trim', s ? [p(v, 0, z - 0.12 - h), p(v, 0.62, z - 0.12), p(v, 0, z - 0.12)] : [p(v, 0, z - 0.12 - h), p(v, 0, z - 0.12), p(v, 0.62, z - 0.12)], c, 0.75); F.m.face('trim', [p(u, 0, z - 0.12 - h), p(u + 0.14, 0, z - 0.12 - h), p(u + 0.14, 0.62, z - 0.12), p(u, 0.62, z - 0.12)], c, 0.7) }
  if (stone) { balusters(F, look.trim, u0, u1, 0.95, z + 0.02, 0.95); for (const u of [u0, u1 - 0.14]) F.box('trim', look.trim, u, u + 0.14, 0, 0.7, z + 0.02, z + 0.97, 'lrt') } else railing(F, u0, u1, 0.93, z + 0.02)
}
// Stone steps down to the pavement when the door is higher than the ground in front of it.
function steps(F, u0, u1) {
  const drop = -F.below((u0 + u1) / 2), n = Math.ceil(drop / 0.17)
  if (drop > 0.07) F.stairs?.push({ a: F.at((u0 + u1) / 2, 0, 0), b: F.at((u0 + u1) / 2, n * 0.3, -drop), wide: u1 - u0 })
  if (drop > 0.07) for (let i = 0; i < n; i++) F.box('wall', '#8a867f', u0, u1, 0, (n - i) * 0.3, -drop - 0.1, (-drop * i) / n, 'flrt', 0.95)
}
export const heightOf = s => s.groundHeight + s.floorHeight * (s.floors - 1)

// Plain strip of wall, darker near the ground and under the eaves, optionally cut into stone courses.
function pier(F, c, u0, u1, z0, z1, H, { courses = 0, s = 1 } = {}) {
  const tone = z => s * ramp(0.68, 1, z / 1.1) * ramp(0.8, 1, (H - z) / 0.9), cuts = [z0, ...[1.1, H - 0.9].filter(z => z > z0 + 0.05 && z < z1 - 0.05), z1]
  if (!courses) { for (let i = 1; i < cuts.length; i++) F.wall('wall', c, u0, u1, cuts[i - 1], cuts[i], { s0: tone(cuts[i - 1]), s1: tone(cuts[i]) }); return }
  const n = Math.max(1, Math.round((z1 - z0) / courses)), h = (z1 - z0) / n
  for (let i = 0; i < n; i++) { const y = z0 + i * h; F.wall('wall', c, u0, u1, y, y + h - 0.035, { s0: tone(y), s1: tone(y + h) }); F.wall('wall', c, u0, u1, y + h - 0.035, y + h, { s0: 0.5 * tone(y), s1: 0.62 * tone(y) }) }
}
// Where bay i starts. Some bays are wider than the others.
function bays(L, s) {
  if (s.divisions?.length === s.bays + 1) return i => L * s.divisions[Math.max(0, Math.min(s.bays, i))]
  const w = Array.from({ length: s.bays }, (_, i) => s.wide?.find(b => b[0] === i)?.[1] ?? 1), k = L / w.reduce((a, b) => a + b, 0), x = [0]
  for (const v of w) x.push(x.at(-1) + v * k)
  return i => x[Math.max(0, Math.min(s.bays, i))]
}
// A middle part of the front can have its own colour.
function piers(F, c, u0, u1, z0, z1, H, o) {
  const t = o?.tint
  if (!t || t.u1 <= u0 || t.u0 >= u1) return pier(F, c, u0, u1, z0, z1, H, o)
  const a = Math.max(u0, t.u0), b = Math.min(u1, t.u1)
  if (a - u0 > 0.002) pier(F, c, u0, a, z0, z1, H, o); pier(F, t.color, a, b, z0, z1, H, o); if (u1 - b > 0.002) pier(F, c, b, u1, z0, z1, H, o)
}
function row(F, L, holes, c, z0, z1, H, o = {}) {
  F.holes?.push(...holes)
  let u = 0
  for (const h of holes) { piers(F, c, u, h.a, z0, z1, H, o); u = h.b; if (h.z0 > z0 + 0.004) { const sill = h.sill !== false, m = Math.max(z0, h.z0 - 0.7); if (m > z0 + 0.05) pier(F, h.color, h.a, h.b, z0, m, H); F.wall('wall', h.color, h.a, h.b, m, h.z0, { s0: ramp(0.68, 0.98, m / 1.1), s1: sill ? 0.76 : 0.95 }) } const eave = H - 0.9, most = Math.max(...h.line.map(q => q[1])); if (z1 > eave + 0.05 && eave > most + 0.05) { above(F, h, eave, 1); F.wall('wall', h.color, h.a, h.b, eave, z1, { s1: ramp(0.8, 1, (H - z1) / 0.9) }) } else above(F, h, z1, ramp(0.8, 1, (H - z1) / 0.9)) }
  piers(F, c, u, L, z0, z1, H, o)
}
// On a slope the pavement can lie higher than the ground floor. Doors move up with it, and what would be buried is left out.
const HIGH = 1.3
function dry(F, holes) {
  const left = holes.flatMap(h => {
    const mid = F.below((h.a + h.b) / 2), up = Math.max(F.below(h.a), mid, F.below(h.b)), door = h.z0 < 0.2, low = door ? up : up + 0.15, top = h.line[0][1]
    // Nobody climbs a dozen steps from the street into a shop: high above the ground there is no door.
    if (door && mid < -HIGH) return []
    if (low <= h.z0 + (door ? 0.03 : 0)) return [h]
    return top - low < (door ? 1.95 : 0.7) ? [] : [{ ...h, z0: low, }]
  })
  // A shop whose door is gone shows only its window.
  return left.map(h => (h.door0 && !left.some(o => o.door && o.a === h.door0.a) ? { ...h, span: null, door0: null, closed: true } : h))
}
const hole = (a, b, z0, z1, rise, color, more) => ({ a, b, z0, line: top(a, b, z1, rise), color, ...more })

// The room of a shop: painted walls and floor, and a few real things right behind the glass.
function shopRoom(F, h, room, r) {
  let { a, b } = h, deep = Math.max(0.9, Math.min(2.6, (F.deep ?? 3) - 0.5))
  // Two shops that meet at the corner of a house would stand in each other. The last metre of both is closed by a panel.
  const shut = (u, v) => F.wall('trim', '#4a4640', u, v, Math.min(h.z0, 0.05), h.line[0][1] + 0.25, { d: -0.26, s0: 0.7, s1: 0.9 })
  if (F.corner?.[0] && a < 1) { deep = 0.92; shut(a, Math.min(b, 1)); a = 1 }
  if (F.corner?.[1] && b > F.L - 1) { deep = 0.92; shut(Math.max(a, F.L - 1), b); b = F.L - 1 }
  // In a narrow house, or at a corner that is not square, the room is less deep and stops before it would come out of the next wall.
  if (F.holds) {
    const fits = (u, d) => F.holds(u, d), row = d => { let x = a, y = b; while (x < y && !(fits(x, 0.3) && fits(x, d))) x += 0.1; while (y > x && !(fits(y, 0.3) && fits(y, d))) y -= 0.1; return [x, y] }
    let best = null; for (const d of [deep, 1.8, 1.3, 0.92, 0.6]) if (d <= deep) { const [x, y] = row(d); if (!best || y - x > (best.y - best.x) * 1.15 + 0.1) best = { x, y, d } }
    if (best.x > a + 0.01) shut(a, best.x); if (best.y < b - 0.01) shut(Math.max(best.x, best.y), b); a = best.x; b = best.y; deep = best.d
  }
  if (b - a < 0.4) { if (b > a) shut(a, b); return }
  const { z0 } = h, zt = h.line[0][1], f = Math.min(z0, 0.05), top = zt + 0.25, d1 = -deep, p = (u, d, z) => F.at(u, d, z), [l, t, e, s] = shopCell(room), g = (q, k, uv) => F.m.face('shop', q, '#ffffff', k, uv), flip = r.next() < 0.5, [x0, x1] = flip ? [e, l] : [l, e], wide = Math.min(1, (b - a) / 4.5), d0 = -0.2, m0 = x0 + (x1 - x0) * r.range(0, 1 - wide), m1 = m0 + (x1 - x0) * wide, q = (x1 - x0) * 0.3
  g([p(a, d1, f), p(b, d1, f), p(b, d1, top), p(a, d1, top)], [0.8, 0.8, 1, 1], [[m0, s], [m1, s], [m1, t], [m0, t]])
  g([p(a, d0, f), p(a, d1, f), p(a, d1, top), p(a, d0, top)], [0.6, 0.75, 0.9, 0.7], [[x0 + q, s], [x0, s], [x0, t], [x0 + q, t]]); g([p(b, d1, f), p(b, d0, f), p(b, d0, top), p(b, d1, top)], [0.75, 0.6, 0.7, 0.9], [[x1, s], [x1 - q, s], [x1 - q, t], [x1, t]])
  const floor = s - (s - t) * 0.04; g([p(a, d0, f), p(b, d0, f), p(b, d1, f), p(a, d1, f)], [0.8, 0.8, 0.9, 0.9], [[l, floor], [e, floor], [e, floor], [l, floor]]); g([p(a, d1, top), p(b, d1, top), p(b, d0, top), p(a, d0, top)], 0.85, [[x0, t + (s - t) * 0.07], [x1, t + (s - t) * 0.07], [x1, t], [x0, t]])
  const y = Math.max(z0, 0.3), c = r.pick(['#8c7a62', '#d6d0c4', '#4a4540']); F.box('trim', c, a + 0.06, b - 0.06, -0.85, -0.27, f, y, 'fkt', 0.8)
  const at = u => p(u, -0.56, 0), tone = r.pick(['#33363d', '#7a4a3c', '#c8bda8', '#3c5a56', '#a88a5a'])
  for (let u = a + 0.45; u < b - 0.3; u += room === 'clothes' ? r.range(0.75, 1) : r.range(0.32, 0.6)) {
    const o = at(u)
    if (room === 'clothes') { const w = r.pick(['#2c3038', '#8a5a48', '#c9c0b0', '#4a6258', tone]); tube(F.m, 'trim', '#ddd6c8', o, 0.05, 0.06, y, y + 0.75, 6); tube(F.m, 'trim', darker(w, 0.7), o, 0.15, 0.13, y + 0.42, y + 0.85, 8); tube(F.m, 'trim', w, o, 0.12, 0.19, y + 0.85, y + 1.32, 8); tube(F.m, 'trim', w, o, 0.19, 0.05, y + 1.32, y + 1.42, 8); tube(F.m, 'trim', '#ddd6c8', o, 0.05, 0.09, y + 1.42, y + 1.56, 7); tube(F.m, 'trim', '#ddd6c8', o, 0.09, 0.03, y + 1.56, y + 1.68, 7) }
    else if (['tables', 'cafe', 'flowers'].includes(room)) { if (r.next() < 0.6) { tube(F.m, 'trim', r.pick(['#8a4a30', '#d3ccbd', '#4a5256']), o, 0.08, 0.12, y, y + 0.2, 8, true); for (let i = 0; i < 9; i++) { const x = i * 2.4, k = r.range(0.1, 0.24), v = [o[0] + Math.cos(x) * k, o[1] + Math.sin(x) * k, y + r.range(0.32, 0.62)], n = [Math.sin(x) * 0.05, -Math.cos(x) * 0.05]; for (const w of [1, -1]) F.m.face('trim', [[o[0] - n[0] * w, o[1] - n[1] * w, y + 0.2], [o[0] + n[0] * w, o[1] + n[1] * w, y + 0.2], v], room === 'flowers' && i % 2 ? r.pick(['#c23b4e', '#e3b23c', '#d9d2c4']) : '#4a6a34', 0.9) } } }
    else { const w = r.range(0.1, 0.2), k = r.range(0.15, 0.42); F.box('trim', r.pick(['#a63c2e', '#d0a63a', '#3d6a8c', '#dcd6c8', '#4c7a44', '#22384f', tone]), u - w, u + w, -0.7, -0.44, y, y + k, 'flrt'); if (r.next() < 0.5) F.box('trim', '#e6e0d2', u - w * 0.6, u + w * 0.6, -0.66, -0.48, y + k, y + k + 0.16, 'flrt') }
  }
}
function shopFront(F, look, h, r, signs) {
  // the door of the shop, with a step if the pavement is lower
  if (h.door) { opening(F, { ...h, z0: h.z0 + 0.02 }, { ...look, frame: look.shopFrame }, r, { bars: 'none', dep: 0.3, clear: true }); steps(F, h.a, h.b); const u = h.hinge ? h.a + 0.2 : h.b - 0.24; F.box('trim', '#9a9c9d', u, u + 0.04, -0.24, -0.19, h.z0 + 0.95, h.z0 + 1.35, 'flrt'); return }
  opening(F, h, { ...look, frame: look.shopFrame }, r, { bars: h.b - h.a > 1.9 ? 'side' : 'none', dep: 0.2, clear: true })
  const zt = h.line[0][1], sign = signs.shift(), text = sign?.text, board = r.pick(['#1f2528', '#21352c', '#4f2023', '#1d2c3f', '#3c342b', '#b9ae94'])
  const room = sign?.room ?? r.pick(['plain', 'clothes', 'food', 'office', 'books']), span = h.span ?? h, dr = h.door0 ?? { a: h.a, b: h.b }; if (!h.closed) F.doors.push({ kind: 'shop', u: (dr.a + dr.b) / 2, room, category: sign?.category ?? null })
  shopRoom(F, { ...h, a: span.a, b: span.b }, room, r)
  F.box('trim', board, span.a - 0.05, span.b + 0.05, 0, 0.09, zt + 0.1, zt + 0.6)
  if (text) F.texts.push({ text, at: F.at((span.a + span.b) / 2, 0.1, zt + 0.35), t: F.t, n: F.n, w: span.b - span.a, h: 0.42, dark: board === '#b9ae94' })
  if (r.next() < 0.28) { const c = r.pick(['#5f2022', '#2b4436', '#a89c7f', '#2d3e55']); if (zt - 0.62 - F.below((h.a + h.b) / 2) < 2) return; F.slope('trim', c, h.a, h.b, [1.15, zt - 0.42], [0.02, zt + 0.08], 0.02); F.box('trim', c, h.a, h.b, 1.13, 1.15, zt - 0.62, zt - 0.42, 'fk') }
}
// A shop front of one opening becomes a door and a window when there is room for both.
function shopHoles(a, b, z1, color, left) {
  if (b - a < 2.3) return [hole(a, b, 0.45, z1, 0, color, { kind: 'shop', sill: false })]
  const door = left ? { a, b: a + 1.05 } : { a: b - 1.05, b }, win = left ? { a: a + 1.25, b } : { a, b: b - 1.25 }, D = hole(door.a, door.b, 0, z1, 0, color, { kind: 'shop', door: true, hinge: left, sill: false }), W = hole(win.a, win.b, 0.45, z1, 0, color, { kind: 'shop', sill: false, span: { a, b }, door0: door })
  return left ? [D, W] : [W, D]
}
function gateway(F, s, look, h, number) {
  F.doors.push({ kind: 'gate', u: (h.a + h.b) / 2 })
  const d = -0.42, { a, b, line } = h, zs = line[0][1], c = (a + b) / 2, g = h.z0, p = (u, e, z) => F.at(u, e, z)
  F.m.face('wall', [p(a, 0, g), p(a, d, g), p(a, d, zs), p(a, 0, zs)], h.color, [0.65, 0.4, 0.45, 0.8]); F.m.face('wall', [p(b, d, g), p(b, 0, g), p(b, 0, zs), p(b, d, zs)], h.color, [0.4, 0.65, 0.8, 0.45])
  for (let i = 1; i < line.length; i++) { const [u, y] = line[i - 1], [v, z] = line[i]; F.m.face('wall', [p(u, d, y), p(v, d, z), p(v, 0, z), p(u, 0, y)], h.color, [0.35, 0.35, 0.65, 0.65]) }
  F.m.face('trim', [p(a, d, g), p(b, d, g), ...[...line].reverse().map(([u, z]) => p(u, d, z))], s.door, [0.6, 0.6, ...line.map(() => 0.55)])
  const y = zs - 0.55, dark = darker(s.door, 0.72)
  for (const [u0, u1] of [[a + 0.08, c - 0.04], [c + 0.04, b - 0.08]]) {
    F.box('trim', s.door, u0, u1, d, d + 0.05, g + 0.06, y, 'flrt', 0.95)
    for (const [z0, z1] of [[g + 0.2, g + 0.85], [g + 0.98, y - 0.12]]) { F.wall('trim', dark, u0 + 0.12, u1 - 0.12, z0, z1, { d: d + 0.058, s0: 0.8, s1: 0.6 }); F.box('trim', s.door, u0 + 0.19, u1 - 0.19, d + 0.05, d + 0.08, z0 + 0.07, z1 - 0.07, 'flrtb') }
  }
  F.box('trim', s.door, a, b, d, d + 0.08, y, y + 0.08, 'ftb'); F.box('trim', '#8b7a4b', c + 0.09, c + 0.12, d + 0.05, d + 0.11, g + 1, g + 1.18, 'flr')
  const fan = line.map(([u, z]) => [c + (u - c) * 0.86, y + 0.1 + (z - y - 0.1) * 0.86]); F.m.face('glass', [p(c + (a - c) * 0.86, d + 0.012, y + 0.12), p(c + (b - c) * 0.86, d + 0.012, y + 0.12), ...fan.reverse().map(([u, z]) => p(u, d + 0.012, z))], '#20282d', 0.9)
  F.wall('wall', STONE, a, b, g, g + 0.05, { d: d + 0.02 })
  if (s.surround) { surround(F, h, s.trim, 0.18, 0.09); const k = Math.max(...line.map(q => q[1])); F.box('trim', s.trim, c - 0.13, c + 0.13, 0, 0.17, k - 0.06, k + 0.34) }
  if (number) { const u = b + 0.3; F.box('trim', '#1c3c74', u, u + 0.34, 0, 0.02, 2.15, 2.43); F.texts.push({ text: number, at: F.at(u + 0.17, 0.03, 2.29), t: F.t, n: F.n, w: 0.3, h: 0.22 }) }
}
function cornice(F, L, s, H, l = 0, rr = 0) {
  const c = s.trim, lit = s.ornament > 0
  if (!lit) { F.box('trim', c, -l, L + rr, 0, 0.16, H - 0.14, H + 0.04); return }
  F.box('trim', c, 0, L, 0, 0.1, H - 0.5, H - 0.4, 'fbt'); F.box('trim', c, -l, L + rr, 0, 0.32, H - 0.18, H - 0.09, 'flrb'); F.box('trim', c, -l, L + rr, 0, 0.46, H - 0.09, H + 0.04)
  const step = s.ornament > 1 ? 0.46 : 0.8; for (let u = 0.18; u < L - 0.2; u += step) F.box('trim', c, u, u + 0.15, 0, 0.27, H - 0.36, H - 0.18, 'flrb')
}
function quoins(F, L, s, z0, z1) { let i = 0; for (let z = z0; z < z1 - 0.3; z += 0.4, i++) { const w = i % 2 ? 0.34 : 0.52; F.box('trim', s.trim, 0, w, 0, 0.035, z, z + 0.36, 'frtb'); F.box('trim', s.trim, L - w, L, 0, 0.035, z, z + 0.36, 'fltb') } }
const pipe = (F, u, z0, z1) => { F.box('trim', '#6f7376', u, u + 0.1, 0.05, 0.15, z0, z1, 'flr'); for (const z of [1.9, 5.2, 8.5]) if (z < z1) F.box('trim', '#5d6164', u - 0.02, u + 0.12, 0, 0.17, z, z + 0.05, 'flrtb') }

// A bay window that hangs on the front: square, with slanted sides, or round.
function oriel(F, o, s, { u0, u1, z0, z1, fh }, r) {
  const D = o.depth ?? 0.95, m = (u0 + u1) / 2, w = (u1 - u0) / 2, c = o.wall ?? s.accent ?? s.wall, t = s.trim, k = Math.min(D * 0.8, w * 0.5)
  const foot = o.shape === 'round' ? Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); return [m + w * Math.cos(a), D * Math.sin(a)] }) : o.shape === 'square' ? [[u0, 0], [u0, D], [u1, D], [u1, 0]] : [[u0, 0], [u0 + k, D], [u1 - k, D], [u1, 0]]
  const ring = (e, z) => foot.map(([u, d]) => F.at(m + (u - m) * e, d * e, z)), look = { trim: t, frame: s.frame }, floors = Math.max(1, Math.round((z1 - z0) / fh)), h = (z1 - z0) / floors, top = o.roof ?? (o.shape === 'round' ? '#4d5a5c' : s.roofColor)
  for (let i = 1; i < foot.length; i++) {
    const A = F.at(...foot[i - 1], 0), B = F.at(...foot[i], 0), W = Math.hypot(B[0] - A[0], B[1] - A[1]), T = [(B[0] - A[0]) / W, (B[1] - A[1]) / W], G = new Side(F.m, { a: A, t: T, out: [T[1], -T[0]] })
    for (let f = 0; f < floors; f++) {
      const z = z0 + f * h, e = o.glass ? 0.07 : Math.max(0.16, W * 0.16), lo = o.glass ? 0.35 : 0.8, hi = h - (o.glass ? 0.2 : 0.45)
      if (W < 0.5) { pier(G, c, 0, W, z, z + h, 99); continue }
      const q = hole(e, W - e, z + lo, z + hi, 0, c, { sill: false }); row(G, W, [q], c, z, z + h, 99); opening(G, q, look, r, { dep: 0.12, bars: W > 1.4 ? 'cross' : W > 0.8 ? 'half' : 'none', ...(o.glass && { glass: '#3c5a52' }) })
      if (!o.glass) { G.box('trim', t, 0, W, 0, 0.06, z + lo - 0.1, z + lo - 0.02, 'fbt'); if (W > 1) G.box('trim', s.accent ?? t, e, W - e, 0, 0.035, z + 0.2, z + lo - 0.2, 'flrtb') }
    }
    for (const [z, y, d] of [[z0 - 0.04, z0 + 0.12, 0.08], ...Array.from({ length: floors - 1 }, (_, f) => [z0 + (f + 1) * h - 0.07, z0 + (f + 1) * h + 0.05, 0.05]), [z1 - 0.16, z1 + 0.02, 0.14]]) G.box('trim', t, 0, W, 0, d, z, y, 'ftb')
  }
  // the console under it, and its own small roof
  for (const [e, z, f, y, g, color] of [[0.35, z0 - Math.min(1, D), 1, z0, 'trim', t], [1.1, z1, 0.35, z1 + 0.55, 'roof', top]]) { const a = ring(e, z), b = ring(f, y); for (let i = 1; i < a.length; i++) F.m.face(g, [a[i - 1], a[i], b[i], b[i - 1]], color, g === 'trim' ? [0.55, 0.55, 0.75, 0.75] : 0.95) }
  F.m.face('roof', ring(0.35, z1 + 0.55), top); F.m.face('trim', ring(0.35, z0 - Math.min(1, D)).reverse(), t, 0.5)
}
function tenement(F, L, s, r, signs, number) {
  const { bays: n, groundHeight: gh, floorHeight: fh, floors, windowWidth: ww, windowHeight: wh } = s, X = bays(L, s), bw = L / n, H = heightOf(s), balc = new Set(s.balconies.map(b => b.join())), look = { trim: s.trim, frame: s.frame, shopFrame: s.shopFrame ?? '#202225' }, accent = s.accent ?? s.trim, round = f => Array.isArray(s.arches) && s.arches.includes(f), part = k => ({ u0: X(Math.min(n - 1, k.bay)), u1: X(k.bay + (k.bays ?? 1)) }), mid = s.centre && { ...part(s.centre), color: s.centre.wall ?? s.wall }, bay = s.oriel && { ...part(s.oriel), from: Math.min(floors - 1, s.oriel.from ?? 1), to: Math.min(floors - 1, s.oriel.to ?? floors - 1) }, courses = s.ornament > 0 && !s.shops ? 0.42 : s.ornament > 1 ? 0.42 : 0
  const holes = []
  for (let i = 0; i < n;) {
    const gate = i === s.gate, wide = !gate && s.shops && i + 1 < n && i + 1 !== s.gate && bw < 3.4 ? 2 : 1, u0 = X(i), u1 = X(i + wide), c = (u0 + u1) / 2
    if (gate) { const w = Math.min(2.7, (u1 - u0) * 0.86) / 2, z = Math.min(gh - 0.55, 3.7); holes.push(hole(c - w, c + w, 0, z, round(0) ? w : s.arches === true ? Math.min(w, 0.9) : 0.25, s.ground, { kind: 'gate' })) }
    else if (s.shops) holes.push(...shopHoles(u0 + 0.3, u1 - 0.3, gh - 0.95, s.ground, i % 2 === 0))
    else { const w = Math.min(ww, bw * 0.8) / 2; holes.push(hole(c - w, c + w, 1.1, Math.min(gh - 0.55, 1.1 + wh), round(0) ? w : s.arches === true ? 0.2 : 0, s.ground, { kind: 'window' })) }
    i += wide
  }
  holes.splice(0, holes.length, ...dry(F, holes))
  row(F, L, holes, s.ground, 0, floors > 1 ? gh : H, floors > 1 ? 99 : H, { courses })
  for (const h of holes) {
    if (h.kind === 'gate') { gateway(F, s, look, h, number); steps(F, h.a, h.b) }
    else if (h.kind === 'shop') shopFront(F, look, h, r, signs)
    else { opening(F, h, look, r); F.box('trim', s.trim, h.a - 0.1, h.b + 0.1, 0, 0.1, h.z0 - 0.09, h.z0); if (s.ornament > 1) { const c = (h.a + h.b) / 2, z = Math.max(...h.line.map(q => q[1])); F.box('trim', s.trim, c - 0.11, c + 0.11, 0, 0.07, z - 0.02, z + 0.3) } }
  }
  let u = 0; for (const h of [...holes.filter(h => h.kind === 'gate'), { a: L + 0.0 }]) { F.box('wall', STONE, u, h.a - (h.b ? 0.2 : 0), 0, 0.06, 0, 0.4, 'flrt', 0.8); u = h.b + 0.2 }
  if (floors > 1) {
    F.box('trim', s.trim, 0, L, 0, 0.15, gh - 0.16, gh); if (s.ornament) F.box('trim', s.trim, 0, L, 0, 0.07, gh - 0.28, gh - 0.16, 'flrb')
    for (let f = 1; f < floors; f++) {
      const z = gh + fh * (f - 1), last = f === floors - 1, line = []
      for (let i = 0; i < n; i++) { const c = (X(i) + X(i + 1)) / 2, door = balc.has(`${f},${i}`), y = Math.min(z + 0.8 + wh, z + fh - 0.32); line.push(hole(c - ww / 2, c + ww / 2, door ? z + 0.04 : z + 0.8, y, round(f) ? ww / 2 : s.arches === true && (last || f === 1) ? 0.22 : 0, mid && c > mid.u0 && c < mid.u1 ? mid.color : s.wall, { door, i })) }
      if (bay && f >= bay.from && f <= bay.to) for (let i = line.length - 1; i >= 0; i--) if (line[i].b > bay.u0 && line[i].a < bay.u1) line.splice(i, 1)
      row(F, L, line, s.wall, z, z + fh, H, { tint: mid })
      for (const h of line) {
        opening(F, h, look, r)
        const { a, b, i } = h, zt = h.line[0][1], hi = Math.max(...h.line.map(q => q[1])), c = (a + b) / 2, t = 0.13
        if (h.door) balcony(F, look, a, b, z + 0.02, f === 1, s.rail === 'stone')
        else { F.box('trim', s.trim, a - 0.15, b + 0.15, 0, 0.13, h.z0 - 0.09, h.z0); if (s.frieze || (s.ornament > 1 && f === 1)) F.box('trim', accent, a, b, 0, 0.03, z + 0.18, h.z0 - 0.2, 'flrtb'); if (s.frieze) F.box('trim', accent, c - 0.14, c + 0.14, 0.03, 0.08, z + 0.24, h.z0 - 0.26, 'flrtb', 1.04) }
        if (s.surround) {
          surround(F, h, s.trim, t, 0.055)
          if (s.heads !== 'none' && s.ornament && hi + 0.42 < z + fh && (f === 1 || (s.ornament > 1 && !last))) {
            F.box('trim', s.trim, a - t - 0.06, b + t + 0.06, 0, 0.18, hi + 0.26, hi + 0.33); F.box('trim', s.trim, a - t, b + t, 0, 0.1, hi + 0.2, hi + 0.26, 'flrb')
            for (const q of [a - t, b + t - 0.11]) F.box('trim', s.trim, q, q + 0.11, 0, 0.11, hi - 0.02, hi + 0.2, 'flr')
            const up = Math.min(0.42, z + fh - hi - 0.38), all = s.heads === 'pointed' || (!s.heads && s.ornament > 1 && (i % 2 === 0 || n < 5))
            if (f === 1 && up > 0.18) { if (s.heads === 'round') lunette(F, s.trim, a - t - 0.1, b + t + 0.1, 0.24, hi + 0.33, up); else if (all) F.gable('trim', s.trim, a - t - 0.1, b + t + 0.1, 0, 0.24, hi + 0.33, up) }
          } else if (s.ornament) F.box('trim', s.trim, c - 0.08, c + 0.08, 0, 0.09, zt + (h.line.length > 2 ? 0.12 : -0.01), Math.min(hi + 0.26, z + fh))
        }
      }
      if (!last && s.ornament) F.box('trim', s.trim, 0, L, 0, 0.07, z + fh - 0.08, z + fh)
    }
    // Stripes of another colour run between the windows.
    if (s.bands) for (let f = 1; f < floors; f++) for (const k of [0.3, 0.62]) { const z = gh + fh * (f - 1) + fh * k; let u = 0; for (const h of [...F.holes.filter(h => h.i !== undefined && h.z0 < z && h.line[0][1] > z), ...(bay && f >= bay.from && f <= bay.to ? [{ a: bay.u0, b: bay.u1 }] : []), { a: L + 0.2 }].sort((p, q) => p.a - q.a)) { F.box('trim', accent, u, h.a - 0.2, 0, 0.012, z, z + 0.16, 'f'); u = h.b + 0.2 } }
    if (mid) for (const u of [mid.u0, mid.u1]) { const a = Math.max(0, Math.min(L - 0.36, u - 0.18)); F.box('trim', s.trim, a, a + 0.36, 0, 0.1, gh, H - 0.5, 'flr'); F.box('trim', s.trim, a - 0.05, a + 0.41, 0, 0.15, H - 0.78, H - 0.5, 'flrb') }
    if (bay) { const z0 = gh + fh * (bay.from - 1), z1 = Math.min(gh + fh * bay.to, H - 0.55); F.holes.push({ a: bay.u0, b: bay.u1, z0, line: [[bay.u0, z1], [bay.u1, z1]], sill: false }); oriel(F, s.oriel, s, { u0: bay.u0 + 0.12, u1: bay.u1 - 0.12, z0, z1, fh }, r) }
    if (s.frieze) { const z0 = Math.max(...F.holes.filter(h => h.i !== undefined).map(h => Math.max(...h.line.map(q => q[1])))) + 0.2; if (H - 0.52 - z0 > 0.12) { F.box('trim', accent, 0, L, 0, 0.03, z0, H - 0.52, 'fbt'); for (let i = 0; i <= n; i++) { const u = Math.max(0.05, Math.min(L - 0.45, X(i) - 0.2)); F.box('trim', s.trim, u, u + 0.4, 0, 0.09, z0, H - 0.52, 'flrb') } } }
    if (s.ornament > 1 && L > 8) quoins(F, L, s, gh + 0.05, H - 0.55)
  }
  cornice(F, L, s, H); pipe(F, L - 0.22, 0.1, H - 0.18); attic(F, L, s, H)
}
// Everything that stands above the cornice.
function attic(F, L, s, H, far = false) {
  const X = bays(L, s), k = s.crown, u0 = k && X(Math.min(s.bays - 1, k.bay)), u1 = k && X(k.bay + (k.bays ?? 1))
  if (s.balustrade) for (const [a, b] of k ? [[0, u0], [u1, L]] : [[0, L]]) if (b - a > 0.7) { if (far) F.box('trim', s.trim, a, b, 0.05, 0.3, H + 0.04, H + 0.84, 'flrtk'); else balusters(F, s.trim, a, b, 0.32, H + 0.04) }
  if (k) crown(F, k, { u0, u1, z: H + 0.04, wall: s.wall, trim: s.accent ?? s.trim, far })
}
// Post-war block: concrete panels with joints, wide windows, loggias, stair entrances.
function panel(F, L, s, r, signs, number) {
  const { floors, floorHeight: fh, groundHeight: gh } = s, n = Math.max(1, Math.round(L / 3)), bw = L / n, H = heightOf(s), look = { trim: s.trim, frame: s.frame }, loggia = i => L > 9 && i % 4 === 1, entry = i => L > 9 && i % 8 === 3, accent = s.ground
  for (let f = 0; f < floors; f++) {
    const z = f ? gh + fh * (f - 1) : 0, h = f ? fh : gh, line = []
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * bw
      if (!f && entry(i)) line.push(hole(c - 0.8, c + 0.8, 0, 2.3, 0, s.wall, { kind: 'entry' }))
      else if (f && loggia(i)) line.push(hole(c - 1.1, c + 1.1, z + 0.02, z + 2.25, 0, s.wall, { kind: 'loggia', sill: false }))
      else { const w = Math.min(entry(i) ? 0.45 : s.windowWidth / 2, bw * 0.42); line.push(hole(c - w, c + w, z + 0.88, z + 0.88 + Math.min(s.windowHeight, h - 1.2), 0, s.wall, {})) }
    }
    if (!f) line.splice(0, line.length, ...dry(F, line))
    row(F, L, line, s.wall, z, z + h, H)
    for (const q of line) {
      if (q.kind === 'entry') { F.doors.push({ kind: 'door', u: (q.a + q.b) / 2 }); steps(F, q.a - 0.2, q.b + 0.2); opening(F, q, { ...look, frame: s.door }, r, { bars: 'half', glass: '#2b3338' }); F.box('trim', s.trim, q.a - 0.5, q.b + 0.5, 0, 1.4, 2.55, 2.7); if (number) F.texts.push({ text: number, at: F.at(q.b + 0.4, 0.01, 2.1), t: F.t, n: F.n, w: 0.4, h: 0.3, dark: true }) }
      else { opening(F, q, look, r, { bars: q.kind ? 'side' : 'half' }); if (q.kind) { F.box('trim', s.trim, q.a - 0.1, q.b + 0.1, 0, 1.05, z - 0.1, z + 0.02); railing(F, q.a - 0.1, q.b + 0.1, 1.05, z + 0.02, 1, r.next() < 0.85 ? accent : darker(accent, 0.8)) } else F.box('trim', '#8d9092', q.a - 0.05, q.b + 0.05, 0, 0.06, q.z0 - 0.04, q.z0, 'fltb') }
    }
    if (f) F.wall('wall', s.wall, 0, L, z - 0.018, z + 0.018, { d: 0.004, s0: 0.45, s1: 0.55 })
  }
  for (let i = 1; i < n; i++) F.wall('wall', s.wall, i * bw - 0.015, i * bw + 0.015, 0.3, H - 0.1, { d: 0.004, s0: 0.5, s1: 0.5 })
  F.box('wall', STONE, 0, L, 0, 0.04, 0, 0.35, 'fltr', 0.85); F.box('trim', '#7b7f82', 0, L, 0, 0.08, H - 0.05, H + 0.12)
}
// Glass bays between slim columns.
function modern(F, L, s, r, signs, number) {
  const { floors, floorHeight: fh, groundHeight: gh } = s, n = Math.max(1, Math.round(L / 3.2)), bw = L / n, H = heightOf(s), look = { trim: s.trim, frame: s.frame, shopFrame: '#1d2023' }
  for (let f = 0; f < floors; f++) {
    const z = f ? gh + fh * (f - 1) : 0, h = f ? fh : gh, line = [], m = i => (f ? 0.2 : i === Math.floor(n / 2) ? 0.5 : 0.2)
    for (let i = 0; i < n; i++) line.push(...(f ? [hole(i * bw + m(i), (i + 1) * bw - m(i), z + 0.55, z + h - 0.3, 0, s.wall, { sill: false })] : shopHoles(i * bw + m(i), (i + 1) * bw - m(i), h - 0.95, s.wall, i % 2 === 0)))
    if (!f) line.splice(0, line.length, ...dry(F, line))
    row(F, L, line, s.wall, z, z + h, H)
    for (const q of line) if (f) { opening(F, q, look, r, { bars: 'half', dep: 0.3 }); F.box('trim', s.trim, q.a, q.b, 0, 0.05, q.z0 - 0.05, q.z0, 'ftb') } else shopFront(F, look, q, r, signs)
    if (f) F.box('trim', s.trim, 0, L, 0, 0.06, z - 0.12, z + 0.08)
  }
  if (number) F.texts.push({ text: number, at: F.at(0.6, 0.02, 2.3), t: F.t, n: F.n, w: 0.4, h: 0.3 })
  F.box('trim', s.trim, 0, L, 0, 0.1, H - 0.08, H + 0.18)
}
function cottage(F, L, s, r, signs, number) {
  const n = Math.max(1, Math.round(L / 3.1)), bw = L / n, H = heightOf(s), door = Math.floor(n / 2), look = { trim: s.trim, frame: s.frame }
  for (let f = 0; f < s.floors; f++) {
    const z = f ? s.groundHeight + s.floorHeight * (f - 1) : 0, h = f ? s.floorHeight : s.groundHeight, line = []
    for (let i = 0; i < n; i++) { const c = (i + 0.5) * bw, d = !f && i === door, w = d ? 0.52 : Math.min(s.windowWidth / 2, bw * 0.4); line.push(hole(c - w, c + w, d ? 0.16 : z + 0.95, d ? 2.3 : z + 0.95 + Math.min(1.4, h - 1.3), 0, s.wall, { d })) }
    if (!f) line.splice(0, line.length, ...dry(F, line))
    row(F, L, line, s.wall, z, z + h, H)
    for (const q of line) { if (q.d) { F.doors.push({ kind: 'door', u: (q.a + q.b) / 2 }); steps(F, q.a - 0.3, q.b + 0.3); opening(F, q, { ...look, frame: s.door }, r, { bars: 'none', glass: darker(s.door, 0.8) }); if (-F.below((q.a + q.b) / 2) <= 0.07) { F.box('wall', STONE, q.a - 0.3, q.b + 0.3, 0, 0.9, -0.1, 0.15); F.stairs.push({ a: F.at((q.a + q.b) / 2, 0, 0.15), b: F.at((q.a + q.b) / 2, 0.9, 0.15), wide: q.b - q.a + 0.6 }) } F.slope('roof', s.roofColor, q.a - 0.4, q.b + 0.4, [1.1, 2.45], [0, 2.85], 0.06); if (number) F.texts.push({ text: number, at: F.at(q.b + 0.35, 0.01, 1.8), t: F.t, n: F.n, w: 0.35, h: 0.28, dark: true }) } else { opening(F, q, look, r, { bars: 'half' }); F.box('trim', s.trim, q.a - 0.08, q.b + 0.08, 0, 0.12, q.z0 - 0.06, q.z0); surround(F, q, s.trim, 0.09, 0.03) } }
  }
  F.box('wall', STONE, 0, L, 0, 0.04, 0, 0.35, 'flrt', 0.85); F.box('trim', '#5f6366', -0.3, L + 0.3, 0.32, 0.44, H - 0.06, H + 0.04, 'flrb')
}
function shed(F, L, s, r) {
  const H = heightOf(s), n = Math.max(1, Math.floor(L / 3.2)), bw = L / n, line = []
  if (L > 3) for (let i = 0; i < n; i++) { const c = (i + 0.5) * bw; line.push(hole(c - 1.2, c + 1.2, 0, Math.min(2.4, H - 0.3), 0, s.wall, {})) }
  line.splice(0, line.length, ...dry(F, line)); row(F, L, line, s.wall, 0, H, H)
  for (const q of line) { F.doors.push({ kind: 'door', u: (q.a + q.b) / 2 }); const p = (u, z) => F.at(u, -0.12, z), z = q.line[0][1]; F.m.face('trim', [p(q.a, q.z0), p(q.b, q.z0), p(q.b, z), p(q.a, z)], s.door, [0.7, 0.7, 0.95, 0.95]); for (let y = q.z0 + 0.5; y < z - 0.2; y += 0.5) F.wall('trim', s.door, q.a, q.b, y, y + 0.03, { d: -0.115, s0: 0.5, s1: 0.5 }); for (const u of [q.a, q.b]) F.m.face('wall', u === q.a ? [F.at(u, 0, q.z0), F.at(u, -0.12, q.z0), F.at(u, -0.12, z), F.at(u, 0, z)] : [F.at(u, -0.12, q.z0), F.at(u, 0, q.z0), F.at(u, 0, z), F.at(u, -0.12, z)], s.wall, 0.6) }
  F.box('trim', s.trim, 0, L, 0, 0.12, H - 0.1, H + 0.06)
}
// Courtyard and side walls: same openings, no ornament.
function plain(F, L, s, r) {
  const H = heightOf(s), n = Math.max(1, Math.floor(L / 3.4)), bw = L / n, w = Math.min(1.1, s.windowWidth, L * 0.5) / 2, look = { trim: s.trim, frame: s.frame }
  for (let f = 0; f < s.floors; f++) {
    const z = f ? s.groundHeight + s.floorHeight * (f - 1) : 0, h = f ? s.floorHeight : s.groundHeight, line = []
    for (let i = 0; i < n; i++) { const c = (i + 0.5) * bw; line.push(hole(c - w, c + w, z + 0.95, z + 0.95 + Math.min(1.5, h - 1.3), 0, s.wall, {})) }
    if (!f) line.splice(0, line.length, ...dry(F, line))
    row(F, L, line, s.wall, z, z + h, H)
    for (const q of line) simple(F, q, look, r)
  }
  F.box('trim', s.trim, 0, L, 0, 0.12, H - 0.08, H + 0.04, 'flrb')
}
// Houses behind the street, and any house seen from far away: flat windows on plain walls, a tenth of the triangles.
function distant(F, L, s, r) {
  const H = heightOf(s), shop = s.shops && F.street, n = Math.max(1, Math.min(60, F.street ? Math.round((s.bays * L) / F.front) : Math.floor(L / 3.2))), bw = L / n, w = Math.min(1.1, s.windowWidth, bw * 0.7) / 2, h = Math.min(1.9, s.windowHeight), gh = s.floors > 1 ? s.groundHeight : H
  if (F.street) { pier(F, s.ground, 0, L, 0, gh, 99); if (gh < H) pier(F, s.wall, 0, L, gh, H, H) } else pier(F, s.wall, 0, L, 0, H, H)
  for (let f = 0; f < s.floors; f++) for (let i = 0; i < n; i++) {
    const z = (f ? s.groundHeight + s.floorHeight * (f - 1) : 0) + (F.street ? 0.8 : 0.95), c = (i + 0.5) * bw
    if (!f && F.below(c) > z - 0.05) continue
    if (!f && shop) { const [l, t, e, v] = shopCell(r.pick(['plain', 'clothes', 'food', 'office'])), k = (e - l) * 0.55, x = l + (e - l - k) * r.next(); F.card('shop', '#ffffff', c - bw / 2 + 0.25, c + bw / 2 - 0.25, 0.45, gh - 0.95, [x, t, x + k, v], { d: 0.04, s0: 0.5, s1: 0.4 }); continue }
    F.wall('trim', F.street && s.surround ? s.trim : s.frame, c - w - 0.1, c + w + 0.1, z - 0.1, z + h + 0.1, { d: 0.02, s0: 0.95, s1: 0.85 }); const q = pane(r); F.card(q.group, '#ffffff', c - w, c + w, z, z + h, q.cell, { d: 0.04, s1: 0.75 })
  }
  F.box('trim', s.trim, 0, L, 0, F.street && s.ornament ? 0.4 : 0.12, H - 0.12, H + 0.04, 'flrb')
  if (F.main) attic(F, L, s, H, true)
}
function depthOf(b, e) {
  const p = [e.a[0] + (e.t[0] * e.L) / 2 - e.out[0] * 0.2, e.a[1] + (e.t[1] * e.L) / 2 - e.out[1] * 0.2]
  let d = 0
  while (d < 40 && inside([p[0] - e.out[0] * d, p[1] - e.out[1] * d], b.ring)) d += 0.25
  return d
}
function roof(F, b, L, s, r, depth) {
  const H = heightOf(s), flat = s.roof === 'flat' || L < 4
  F.m.flat('cap', b.ring, b.holes, H + 0.04, flat ? '#4b4c4f' : '#63676a')
  if (flat) {
    for (const e of [...b.edges, ...b.inner]) { const G = new Side(F.m, e); G.box('trim', s.trim, 0, e.L, -0.22, 0, H + 0.04, H + 0.42, 'fkt') }
    for (let q = 0, k = L > 9 ? 1 + Math.floor(r.next() * 3) : 0; q < k; q++) { const u = 1.5 + r.next() * (L - 4), d = -Math.min(depth - 2, 2 + r.next() * 5); if (d < -1.5) { F.box('cap', '#7c7f80', u, u + 1.1, d - 0.8, d, H + 0.04, H + 1 + r.next(), 'flrtk'); F.box('trim', '#8a8e90', u + 1.8, u + 2, d - 0.2, d, H + 0.04, H + 1.5, 'flrtk') } }
    return
  }
  const gable = depth < 17, run = gable ? depth / 2 : 4.2, h = gable ? Math.min(4.6, run * 0.66) : 2.6, over = s.style === 'house' ? 0.45 : 0.5, side = s.style === 'house' ? 0.35 : 0.04, z = H + 0.05, fall = (h / run) * over, c = s.roofColor, back = gable ? depth : 2 * run
  F.slope('roof', c, -side, L + side, [over, z - (s.style === 'house' ? fall : 0)], [-run, H + h], 0.12)
  F.slope('roof', c, -side, L + side, [-back - 0.35, z - (s.style === 'house' ? fall : 0)], [-run, H + h], 0.12, true)
  const p = (u, d, q) => F.at(u, d, q), end = [-back, H]
  for (const u of [0, L]) { const q = [p(u, 0, H), p(u, -run, H + h - 0.1), p(u, ...end)]; F.m.face('wall', u ? [q[0], q[2], q[1]] : [q[0], q[1], q[2]], s.wall, [0.85, 0.95, 0.85]) }
  F.box('roof', darker(c, 0.85), -side, L + side, -run - 0.13, -run + 0.13, H + h - 0.06, H + h + 0.09, 'flrtk')
  if (s.dormers && L > 9 && run > 3) { const n = Math.floor(L / 5); for (let i = 0; i < n; i++) {
    const m = ((i + 0.5) * L) / n, d1 = -0.9, y = H + 0.05 + (h * 0.9) / run + 0.05, k = 0.62, end = -run * 0.85, q = hole(m - 0.4, m + 0.4, y + 0.2, y + 1.15, 0, s.wall, {}), G = new Side(F.m, { a: p(0, d1, 0), t: F.t, out: F.n })
    G.wall('wall', s.wall, m - k, q.a, y - 0.3, y + 1.3); G.wall('wall', s.wall, q.b, m + k, y - 0.3, y + 1.3); G.wall('wall', s.wall, q.a, q.b, y - 0.3, q.z0); G.wall('wall', s.wall, q.a, q.b, y + 1.15, y + 1.3); opening(G, q, { trim: s.trim, frame: s.frame }, r, { bars: 'half', dep: 0.1 })
    F.box('wall', s.wall, m - k, m + k, end, d1, y - 0.3, y + 1.3, 'lr', 0.85); F.gable('roof', c, m - k - 0.12, m + k + 0.12, end - 0.4, d1 + 0.18, y + 1.3, 0.48)
  } }
  for (let q = 0, k = 1 + Math.floor(r.next() * 2); q < k; q++) { const u = 0.8 + r.next() * Math.max(0.1, L - 2.6), t = H + h + 0.9 + r.next() * 0.5; F.box('wall', '#74443a', u, u + 0.9, -run - 1, -run - 0.4, H + h * 0.5, t, 'flrk', 0.9); F.box('trim', '#77736d', u - 0.07, u + 0.97, -run - 1.07, -run - 0.33, t, t + 0.1, 'flrtkb'); for (const v of [0.12, 0.52]) F.box('trim', '#8a4b3a', u + v, u + v + 0.24, -run - 0.82, -run - 0.58, t + 0.1, t + 0.42, 'flrtk') }
}
// What years, rain and people do to a wall. Marks keep clear of windows and doors.
function weather(F, L, s, r, front) {
  const wear = s.condition ?? 1, H = heightOf(s), D = 0.007, free = (a, b, z0, z1) => a > 0.05 && b < L - 0.05 && z0 >= 0 && z1 < H && !F.holes.some(h => h.a < b && h.b > a && h.z0 < z1 && Math.max(...h.line.map(q => q[1])) > z0), put = (kind, a, b, z0, z1, k = 1) => F.card('mark', '#ffffff', a, b, z0, z1, markCell(kind, r), { d: D, s0: k, s1: k })
  if (!wear || !F.holes.length) return
  for (const h of F.holes) if (h.z0 > 1 && h.sill !== false && r.next() < 0.3 + 0.3 * wear) { const l = r.range(0.45, 0.7) * wear, z = h.z0 - 0.08; put('streak', h.a - 0.12, h.b + 0.12, Math.max(0.05, z - l - 0.3), z) }
  const n = Math.max(1, Math.round(L / 2.2)), w = L / n, h = 0.35 + 0.35 * wear
  for (let i = 0; i < n; i++) if (free(Math.max(0.06, i * w), Math.min(L - 0.06, (i + 1) * w), 0.01, h)) put('splash', i * w, (i + 1) * w, 0.005, h)
  for (let i = 0; i < Math.ceil((L * s.floors * wear) / 22); i++) { const k = r.next() < 0.45 ? 'damp' : r.next() < 0.5 ? 'crack' : 'bare', q = k === 'damp' ? r.range(0.9, 2) : r.range(0.5, 1.1), u = r.range(0.2, Math.max(0.3, L - q - 0.2)), z = r.next() < 0.6 ? r.range(0.05, 1.4) : r.range(0.3, H - q - 0.8); if ((k !== 'bare' || (wear > 1 && s.wallMaterial === 'plaster')) && free(u, u + q, z, z + q)) put(k, u, u + q, z, z + q) }
  for (let i = 0, k = front ? 0.12 * wear : 0.35 * wear; i < Math.ceil(L / 8); i++) if (r.next() < k) { const post = front && r.next() < 0.5, q = post ? 1.1 : r.range(1.1, 1.9), z = post ? 1 : r.range(0.5, 0.9), u = r.range(0.1, Math.max(0.2, L - q - 0.1)); if (free(u, u + q, z, z + q * (post ? 1 : 0.7))) put(post ? 'posters' : 'tag', u, u + q, z, z + q * (post ? 1 : 0.7)) }
}
const KIND = { tenement, panel, modern, house: cottage, shed }
// `below` gives the height of the ground at a point, measured from the ground floor of this house.
export function house(b, s, { signs = [], number = null, below = () => 0, far = b.far } = {}) {
  const m = new Mesh(), texts = [], doors = [], stairs = [], r = dice(`${b.id}/parts`), fronts = b.edges.filter(e => e.street !== null).sort(frontFirst), main = fronts[0], H = heightOf(s)
  const side = e => { const F = new Side(m, e); F.texts = texts; F.stairs = stairs; F.holes = []; F.doors = []; F.deep = 3; F.below = u => below([e.a[0] + e.t[0] * u + e.out[0] * 0.15, e.a[1] + e.t[1] * u + e.out[1] * 0.15]); return F }
  // Is this point of the house, counted along and behind a wall, well inside it?
  const within = F => (u, d) => { const p = F.at(u, -d, 0); return [[0.08, 0], [-0.08, 0], [0, 0.08], [0, -0.08]].every(([x, y]) => { const q = [p[0] + x, p[1] + y]; return inside(q, b.ring) && !b.holes.some(h => inside(q, h)) }) }
  const open = []
  for (const e of b.edges) {
    if (far) { const F = side(e); F.street = e.street !== null && !b.far; F.front = main?.L ?? e.L; F.main = e === main && !b.far; if ((F.street || e.free > 2.5) && e.L > 2) distant(F, e.L, s, r); else pier(F, s.wall, 0, e.L, 0, H + 0.04, H); continue }
    const F = side(e), around = ['house', 'panel'].includes(s.style) && e.free > 2.5 && e.L > 3
    const facade = x => x === main || (x.street !== null && x.L >= 1.8), at = b.edges.indexOf(e), next = [b.edges.at(at - 1), b.edges[(at + 1) % b.edges.length]]
    F.L = e.L; F.corner = next.map(facade); F.holds = within(F)
    if (e === main || around || (e.street !== null && e.L >= 1.8)) {
      const q = e === main ? s : { ...s, bays: Math.max(1, Math.round((s.bays * e.L) / (main?.L ?? e.L))), gate: -1, balconies: [], oriel: null, crown: null, centre: null, shops: s.shops && e.street !== null }
      q.windowWidth = Math.min(s.windowWidth, (e.L / q.bays) * 0.8); if (e !== main) q.wide = null; F.deep = depthOf(b, e)
      KIND[s.style](F, e.L, q, r, e === main ? [...signs] : [], e === main ? number : null); for (const d of F.doors) doors.push({ ...d, at: F.at(d.u, 0, Math.max(0, F.below(d.u))), n: F.n }); open.push([e, F]); weather(F, e.L, q, dice(`${b.id}/wear${b.edges.indexOf(e)}`), true)
    } else if (e.free > 3 && e.L > 2.4 && s.style !== 'shed') { plain(F, e.L, s, r); open.push([e, F]); weather(F, e.L, s, dice(`${b.id}/wear${b.edges.indexOf(e)}`), false) }
    else pier(F, s.wall, 0, e.L, 0, H + 0.04, H)
  }
  for (const e of b.inner) (e.L > 2.4 && e.free > 3 && !far ? (F => { plain(F, e.L, s, r); open.push([e, F]) })(side(e)) : pier(side(e), s.wall, 0, e.L, 0, H + 0.04, H))
  // A plain wall behind every wall with openings. Should a hair be missing between two pieces in front, this shows and not the street behind.
  if (!far) for (const [e, F] of open) {
    const D = 0.5, fits = u => { const p = F.at(u, -D, 0); return inside(p, b.ring) && !b.holes.some(h => inside(p, h)) }, ends = [0.02, 0.3, 0.6, 1].filter(u => u < e.L / 2), u0 = ends.find(fits), u1 = ends.map(u => e.L - u).find(fits)
    if (u0 === undefined || u1 === undefined || !fits(e.L / 2)) continue
    const first = F.holes.filter(h => h.z0 < 1.6).sort((p, q) => p.a - q.a), top = Math.min(H, Math.max(0, ...first.map(h => Math.max(...h.line.map(q => q[1])))) + 0.3), c = darker(s.wall, 0.45)
    F.wall('wall', c, u0, u1, top, H + 0.03, { d: -D })
    let u = u0; for (const h of [...first, { a: u1 }]) { F.wall('wall', c, u, Math.min(u1, h.a - 0.02), -0.2, top, { d: -0.1 }); u = Math.max(u, (h.b ?? 0) + 0.02) }
  }
  // On a slope the walls go down until they meet the ground.
  for (const e of [...b.edges, ...b.inner]) {
    const F = side(e), n = Math.ceil(e.L / 4)
    for (let i = 0; i < n; i++) { const u = (e.L * i) / n, v = (e.L * (i + 1)) / n, y = F.below(u), z = F.below(v); if (Math.min(y, z) < 0.06) m.face('wall', [F.at(u, 0.01, Math.min(0, y) - 0.25), F.at(v, 0.01, Math.min(0, z) - 0.25), F.at(v, 0.01, 0.02), F.at(u, 0.01, 0.02)], STONE, [0.7, 0.7, 0.95, 0.95]) }
  }
  const e = (s.roof==='pitched' && b.ridgeEdge!=null ? b.edges[b.ridgeEdge] : null) ?? main ?? [...b.edges].sort((x, y) => y.L - x.L)[0]
  roof(side(e), b, e.L, far ? { ...s, dormers: false } : s, dice(`${b.id}/roof`), depthOf(b, e))
  // A house in the background needs no separate trims.
  if (far) m.merge('trim', 'wall')
  return { mesh: m, texts, doors, stairs, height: H }
}
