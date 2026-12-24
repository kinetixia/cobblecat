// Ground, roads, kerbs, rails, lawns and the small objects that repeat.
import { WIDTH, dist, inside, toSegment } from './layout.mjs'
import clip from 'polygon-clipping'
import { Mesh, Side, tube, darker } from './mesh.mjs'
import { dice } from './cards.mjs'
import { pieces } from './terrain.mjs'

// The two sides of a line with a given width. Corners are joined, so nothing overlaps.
export function ribbon(line, half) {
  const L = [], R = []
  line.forEach((p, i) => {
    const a = line[i - 1], b = line[i + 1], dir = (x, y) => { const l = dist(x, y) || 1; return [(y[0] - x[0]) / l, (y[1] - x[1]) / l] }
    const d0 = a ? dir(a, p) : dir(p, b), d1 = b ? dir(p, b) : d0, m = [-(d0[1] + d1[1]), d0[0] + d1[0]], l = Math.hypot(...m) || 1, n = [m[0] / l, m[1] / l], k = half / Math.max(0.5, n[0] * -d0[1] + n[1] * d0[0])
    L.push([p[0] + n[0] * k, p[1] + n[1] * k]); R.push([p[0] - n[0] * k, p[1] - n[1] * k])
  })
  return [L, R]
}
const even = line => { const out = [line[0]]; for (let i = 1; i < line.length; i++) { const a = out.at(-1), b = line[i], L = dist(a, b), n = Math.max(1, Math.ceil(L / 3)); if (L < 0.05) continue; for (let q = 1; q <= n; q++) out.push([a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n]) } return out }
const SURFACE = { pedestrian: ['stone', '#77726b'], living_street: ['stone', '#726e68'] }

// All the drawn ground, cut into square tiles so that Studio can load and hide it piece by piece.
const TILE = 96, CELL = 4
export function ground(l, box) {
  const g = l.ground, tiles = new Map(), ok = p => p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3], on = (p, z) => [p[0], p[1], g.road(p) + z], up = p => [p[0], p[1], g.walk(p)]
  const at = p => { const k = `${Math.floor((p[0] - box[0]) / TILE)}_${Math.floor((p[1] - box[1]) / TILE)}`; if (!tiles.has(k)) tiles.set(k, new Mesh()); return tiles.get(k) }
  const roads = l.roads.map((r, i) => ({ ...r, i, half: WIDTH[r.class] / 2, line: even(r.line) })).filter(r => r.line.length > 1)
  const near = r => r.line.some(ok), drawn = roads.filter(near), inRoad = (p, skip) => drawn.some(r => r.i !== skip && r.line.some((q, i) => i && toSegment(p, r.line[i - 1], q) < r.half - 0.1))
  drawn.forEach(r => {
    const [L, R] = ribbon(r.line, r.half), [kind, c] = SURFACE[r.class] ?? ['asphalt', '#4c4d50'], z = 0.01 + (r.i % 6) * 0.003, n = r.line.length
    const [KL, KR] = ribbon(r.line, r.half + 0.16), d = dice(`road${r.i}`)
    for (let i = 1; i < n; i++) {
      if (!ok(r.line[i - 1]) || !ok(r.line[i])) continue
      const M0 = r.line[i - 1], M1 = r.line[i], s = d.range(0.93, 1.05), m = at(M0)
      // darker by the kerb, where water and dust collect
      m.face(kind, [on(R[i - 1], z), on(R[i], z), on(M1, z + 0.03), on(M0, z + 0.03)], c, [0.72, 0.72, s, s]); m.face(kind, [on(M0, z + 0.03), on(M1, z + 0.03), on(L[i], z), on(L[i - 1], z)], c, [s, s, 0.72, 0.72])
      for (const [A, B, flip] of [[L, KL, false], [R, KR, true]]) {
        const a = A[i - 1], b = A[i], e = B[i - 1], f = B[i]
        if (inRoad(a, r.i) || inRoad(b, r.i)) continue
        const put = (q, k) => m.face('kerb', flip ? [...q].reverse() : q, '#8f8c86', k), lift = p => { const [x, y, h] = up(p); return [x, y, h + 0.004] }
        put([lift(a), lift(b), lift(f), lift(e)], 1); put([on(a, 0), on(b, 0), lift(b), lift(a)], 0.7)
      }
    }
  })
  for (const line of l.rails) for (const o of [-0.72, 0.72]) {
    const e = even(line), [, C] = ribbon(e, o), [A] = ribbon(C, 0.035), [, B] = ribbon(C, 0.035)
    for (let i = 1; i < C.length; i++) if (ok(C[i - 1]) && ok(C[i])) at(C[i]).face('metal', [on(B[i - 1], 0.06), on(B[i], 0.06), on(A[i], 0.06), on(A[i - 1], 0.06)], '#6d6f71')
  }
  for (const c of l.crossings) {
    let best
    for (const r of drawn) if (r.class !== 'pedestrian') for (let i = 1; i < r.line.length; i++) { const q = toSegment(c.at, r.line[i - 1], r.line[i]); if (q < 3 && (!best || q < best.q)) best = { q, r, a: r.line[i - 1], b: r.line[i] } }
    if (!best || !ok(c.at)) continue
    const L = dist(best.a, best.b), t = [(best.b[0] - best.a[0]) / L, (best.b[1] - best.a[1]) / L], out = [t[1], -t[0]]
    for (let d = -best.r.half + 0.4; d < best.r.half - 0.5; d += 1) { const p = (u, v) => on([c.at[0] + t[0] * u + out[0] * v, c.at[1] + t[1] * u + out[1] * v], 0.055); at(c.at).face('paint', [p(-1.7, d + 0.5), p(1.7, d + 0.5), p(1.7, d), p(-1.7, d)], '#d9d7d0', 0.95) }
  }
  // Pavement and grass fill everything else. Cells that touch a kerb or a lawn are cut along it.
  const quads = drawn.flatMap(r => { const [L, R] = ribbon(r.line, r.half + 0.16); return r.line.slice(1).map((_, i) => [[R[i], R[i + 1], L[i + 1], L[i], R[i]]]) }).filter(q => q[0].some(ok)), lawns = l.lawns.map(g => [[...g.ring, g.ring[0]], ...g.holes.map(h => [...h, h[0]])])
  const bound = q => { const x = q[0].map(p => p[0]), y = q[0].map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] }, roadBoxes = quads.map(bound), lawnBoxes = lawns.map(bound), hit = (list, boxes, c) => list.filter((_, i) => boxes[i][0] < c[2] && boxes[i][2] > c[0] && boxes[i][1] < c[3] && boxes[i][3] > c[1])
  const houses = l.buildings.map(b => ({ b, box: bound([b.ring]) }))
  const draw = (m, kind, poly, color) => m.flat(kind, poly[0].slice(0, -1), poly.slice(1).map(h => h.slice(0, -1)), g.walk, color)
  for (let x = box[0]; x < box[2]; x += CELL) for (let y = box[1]; y < box[3]; y += CELL) {
    const c = [x, y, Math.min(x + CELL, box[2]), Math.min(y + CELL, box[3])], corners = [[c[0], c[1]], [c[2], c[1]], [c[2], c[3]], [c[0], c[3]]], mid = [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2]
    // Nobody sees the ground under a house.
    if (houses.some(({ b, box: h }) => h[0] < c[0] && h[2] > c[2] && h[1] < c[1] && h[3] > c[3] && [...corners, mid].every(p => inside(p, b.ring) && !b.holes.some(q => inside(p, q))) && ![b.ring, ...b.holes].some(r => r.some(p => p[0] > c[0] && p[0] < c[2] && p[1] > c[1] && p[1] < c[3])))) continue
    const m = at(mid), R = hit(quads, roadBoxes, c), G = hit(lawns, lawnBoxes, c), square = [[...corners, corners[0]]], s = dice(`${Math.round(x)},${Math.round(y)}`).range(0.95, 1.04), color = darker('#a09b92', s)
    if (!R.length && !G.length) { m.face('pavement', [corners[0], corners[1], corners[2]].map(up), color); m.face('pavement', [corners[0], corners[2], corners[3]].map(up), color); continue }
    const rest = R.length ? clip.difference(square, ...R) : [square]
    if (!rest.length) continue
    for (const p of G.length ? clip.difference(rest, ...G) : rest) draw(m, 'pavement', p, color)
    if (G.length) for (const p of clip.intersection(rest, clip.union(...G))) draw(m, 'grass', p, darker('#5d7a3a', s))
  }
  return tiles
}
// What feet and wheels really touch: plain blocks, tilted to follow the ground. Every row is
// the middle of the top face, its size, its turn and how much it climbs along x and along z.
export function footing(l, box) {
  const g = l.ground, roads = [], tiles = [], ok = p => p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3]
  const slab = ([a, b], width) => { const L = dist(a, b); return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], size: [Math.hypot(L, b[2] - a[2]) + 0.04, width], turn: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, climb: [(b[2] - a[2]) / L, 0] } }
  for (const r of l.roads) {
    const line = even(r.line), half = WIDTH[r.class] / 2
    if (line.length < 2) continue
    for (const p of pieces(line.map(p => [...p, g.road(p) + 0.03]), (a, b) => ok(a) && ok(b))) roads.push({ ...slab(p, half * 2), stone: r.class in SURFACE })
    for (const [off, width] of [[0.9, 1.76], [2.9, 2.3]]) for (const side of ribbon(line, half + off)) for (const p of pieces(side.map(p => [...p, g.walk(p)]), (a, b) => ok(a) && ok(b) && g.edge(a) > off - 0.2 && g.edge(b) > off - 0.2)) tiles.push(slab(p, width))
  }
  const houses = l.buildings.map(b => ({ b, x: b.ring.map(p => p[0]), y: b.ring.map(p => p[1]) })).map(({ b, x, y }) => ({ b, box: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] }))
  const tile = (x, y, w, d) => {
    if (x >= box[2] || y >= box[3]) return
    const X = Math.min(x + w, box[2]), Y = Math.min(y + d, box[3]), a = (x + X) / 2, b = (y + Y) / 2, reach = Math.hypot(X - x, Y - y) / 2, e = g.edge([a, b]), split = () => { const h = w / 2; for (const [i, j] of [[0, 0], [h, 0], [0, h], [h, h]]) tile(x + i, y + j, h, h) }
    if (e < -reach) return
    const pts = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) pts.push([x + ((X - x) * i) / 4, y + ((Y - y) * j) / 4])
    if (houses.some(({ b, box: h }) => h[0] < x && h[2] > X && h[1] < y && h[3] > Y && pts.every(p => inside(p, b.ring) && !b.holes.some(q => inside(p, q))))) return
    if (w > 4 && (w > 16 || e < reach)) return split()
    // Next to a road the tile lies as low as the road. The strips along the kerb cover it.
    const f = e < reach ? p => g.road(p) - 0.02 : g.walk, z = pts.map(f), mean = z.reduce((s, q) => s + q) / 25, sx = pts.reduce((s, p, i) => s + (p[0] - a) * (z[i] - mean), 0) / pts.reduce((s, p) => s + (p[0] - a) ** 2, 0), sy = pts.reduce((s, p, i) => s + (p[1] - b) * (z[i] - mean), 0) / pts.reduce((s, p) => s + (p[1] - b) ** 2, 0)
    if (w > 4 && pts.some((p, i) => Math.abs(mean + sx * (p[0] - a) + sy * (p[1] - b) - z[i]) > (e > 8 ? (w > 8 ? 0.15 : 0.25) : 0.08))) return split()
    tiles.push({ at: [a, b, mean], size: [(X - x) * Math.hypot(1, sx) + 0.02, (Y - y) * Math.hypot(1, sy) + 0.02], turn: 0, climb: [sx, -sy] })
  }
  for (let x = box[0]; x < box[2]; x += 32) for (let y = box[1]; y < box[3]; y += 32) tile(x, y, 32, 32)
  return { roads, tiles }
}
// Each object is made once and copied in Studio, so a hundred lamps cost one lamp of memory.
// Plain blocks that players and cars hit: width, height, depth in metres.
export const BODY = { lamp: [0.26, 5, 0.26], bench: [1.8, 0.95, 0.56], bin: [0.45, 0.95, 0.45], bollard: [0.18, 0.98, 0.18], tree0: [0.4, 2.5, 0.4], tree1: [0.4, 2.8, 0.4], tree2: [0.4, 3.1, 0.4] }
export function kit({ far = false } = {}) {
  const out = {}, make = (name, f) => { const m = new Mesh(), F = new Side(m, { a: [0, 0], t: [1, 0], out: [0, -1] }); f(m, F); out[name] = m }, I = '#26292c', o = [0, 0]
  make('lamp', m => {
    tube(m, 'metal', I, o, 0.19, 0.17, 0, 0.18, 8); tube(m, 'metal', I, o, 0.17, 0.12, 0.18, 0.3); tube(m, 'metal', I, o, 0.115, 0.1, 0.3, 0.95); tube(m, 'metal', I, o, 0.13, 0.05, 0.95, 1.1); tube(m, 'metal', I, o, 0.05, 0.038, 1.1, 4.1, 8)
    tube(m, 'metal', I, o, 0.04, 0.16, 4.1, 4.25); tube(m, 'metal', I, o, 0.0, 0.16, 4.24, 4.25); tube(m, 'light', '#ffeecb', o, 0.13, 0.19, 4.25, 4.75, 6); tube(m, 'metal', I, o, 0.25, 0.09, 4.75, 4.95, 6); tube(m, 'metal', I, o, 0.09, 0, 4.95, 5.12, 6)
  })
  make('bench', (m, F) => {
    const W = '#7a5232'
    for (let q = 0; q < 4; q++) F.box('wood', darker(W, [1, 0.94, 1.05, 0.97][q]), -0.9, 0.9, -0.25 + q * 0.13, -0.14 + q * 0.13, 0.43, 0.47, 'flrtk'); for (let q = 0; q < 3; q++) F.box('wood', darker(W, [0.96, 1.04, 1][q]), -0.9, 0.9, -0.31, -0.28, 0.56 + q * 0.13, 0.66 + q * 0.13, 'flrtbk')
    for (const u of [-0.72, 0.67]) { F.box('metal', I, u, u + 0.05, 0.18, 0.23, 0, 0.43, 'flrk'); F.box('metal', I, u, u + 0.05, -0.34, -0.29, 0, 0.95, 'flrkt'); F.box('metal', I, u, u + 0.05, -0.29, 0.23, 0.38, 0.43, 'lrb') }
  })
  make('bin', m => { tube(m, 'metal', I, o, 0.2, 0.23, 0.08, 0.85, 10); tube(m, 'metal', I, o, 0.25, 0.25, 0.85, 0.9, 10); tube(m, 'metal', '#17191b', o, 0.25, 0, 0.9, 0.96, 10) })
  make('bollard', m => { tube(m, 'metal', I, o, 0.085, 0.075, 0, 0.8); tube(m, 'metal', I, o, 0.095, 0.095, 0.8, 0.86); tube(m, 'metal', I, o, 0.075, 0, 0.86, 0.98) })
  for (const v of [0, 1, 2]) make(`tree${v}`, m => {
    const r = dice(`tree${v}`), B = '#5a4a3a', H = 2.4 + v * 0.3
    tube(m, 'wood', B, o, 0.2, 0.15, 0, 0.5, 7, false, 0.7, 0.9); tube(m, 'wood', B, o, 0.15, 0.11, 0.5, H, 7)
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + r.next(), e = [Math.cos(a) * 1.1, Math.sin(a) * 1.1, H + 1.3 + r.next()]; for (let q = 0; q < 3; q++) { const x = (2 * Math.PI * q) / 3, y = (2 * Math.PI * (q + 1)) / 3; m.face('wood', [[0.09 * Math.cos(x), 0.09 * Math.sin(x), H - 0.15], [0.09 * Math.cos(y), 0.09 * Math.sin(y), H - 0.15], e], B, 0.8) } }
    // crown: many small leaf cards on a few uneven balls, bright on top and dark inside
    const balls = [[0, 0, H + 2, 1.5], ...Array.from({ length: 7 }, (_, i) => { const a = i * 0.9 + r.next() * 0.5; return [Math.cos(a) * r.range(0.8, 1.35), Math.sin(a) * r.range(0.8, 1.35), H + r.range(0.9, 2.9), r.range(0.8, 1.15)] })], G = ['#4b6a2c', '#557633', '#3f5c27', '#64803a']
    for (const [x, y, z, R] of balls) {
      // a dark rough core, so nobody sees through the crown
      const ring = (i, j) => { const p = Math.PI * (j / 5), q = (2 * Math.PI * (i % 7)) / 7 + x, k = R * ((far ? 0.92 : 0.72) + 0.12 * Math.sin(5 * q + 3 * p + y)); return [x + k * Math.sin(p) * Math.cos(q), y + k * Math.sin(p) * Math.sin(q), z + 0.85 * k * Math.cos(p)] }
      for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const q = [ring(i, j + 1), ring(i + 1, j + 1), ...(j ? [ring(i + 1, j)] : []), ring(i, j)], t = (far ? 0.65 : 0.3) + 0.4 * (1 - j / 5); m.face('leaf', j < 4 ? q : [q[0], q[2], q[3]], far ? '#4b6a2c' : '#3a5324', t) }
      if (far) continue
      for (let i = 0, n = Math.round(R * 150); i < n; i++) {
        const w = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + r.next() * 0.4, q = Math.sqrt(1 - w * w), N = [q * Math.cos(a), q * Math.sin(a), w], k = R * r.range(0.82, 1.1), c = [x + N[0] * k, y + N[1] * k, z + N[2] * k * 0.85]
        const tilt = [N[0] + r.range(-0.7, 0.7), N[1] + r.range(-0.7, 0.7), N[2] + r.range(-0.3, 0.7)], l = Math.hypot(...tilt), T = tilt.map(e => e / l), turn = r.next() * Math.PI, U0 = Math.abs(T[2]) > 0.9 ? [1, 0, 0] : [-T[1], T[0], 0], ul = Math.hypot(...U0), u0 = U0.map(e => e / ul), v0 = [T[1] * u0[2] - T[2] * u0[1], T[2] * u0[0] - T[0] * u0[2], T[0] * u0[1] - T[1] * u0[0]], u = u0.map((e, j) => e * Math.cos(turn) + v0[j] * Math.sin(turn)), v = v0.map((e, j) => e * Math.cos(turn) - u0[j] * Math.sin(turn)), s = r.range(0.1, 0.17)
        const at = (e, f) => c.map((h, j) => h + u[j] * e * s + v[j] * f * s), tone = 0.5 + 0.5 * Math.max(0, Math.min(1, (c[2] - H) / 3.4)) + r.range(-0.1, 0.12)
        m.face('leaf', [at(-1.4, 0), at(-0.1, -0.62), at(1.4, 0), at(0.1, 0.62)], r.pick(G), tone)
      }
    }
  })
  return out
}
// Where the copies go: kind, east, north, height, turn in degrees, size.
export function placements(l, box, buildings) {
  const kind = { street_lamp: 'lamp', bench: 'bench', waste_basket: 'bin', bollard: 'bollard' }, out = []
  const put = (k, p, turn, size) => { if (p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3] && !buildings.some(b => inside(p, b.ring))) out.push([k, p[0], p[1], l.ground.edge(p) < 0 ? l.ground.road(p) + 0.02 : l.ground.walk(p), turn, size]) }
  for (const o of l.objects) {
    let best = Infinity, turn = 0
    for (const r of l.roads) r.line.forEach((q, i) => { const p = r.line[i - 1], d = p ? toSegment(o.at, p, q) : Infinity; if (d < best) { best = d; const side = (q[0] - p[0]) * (o.at[1] - p[1]) - (q[1] - p[1]) * (o.at[0] - p[0]) > 0 ? 0 : 180; turn = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + side } })
    put(kind[o.kind], o.at, turn, 1)
  }
  l.trees.forEach((t, i) => { const r = dice(`t${i}`); put(`tree${Math.floor(r.next() * 3)}`, t.at, r.next() * 360, t.height ? Math.max(0.5, Math.min(3, t.height / 6.2)) : r.range(0.85, 1.35)) })
  return out
}
