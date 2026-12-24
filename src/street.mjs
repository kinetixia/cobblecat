// Ground, roads, kerbs, rails, lawns and the small objects that repeat.
import { branches } from './trees.mjs'
import { WIDTH, dist, inside, toSegment } from './layout.mjs'
import clip from 'polygon-clipping'
import { Mesh, Side, tube, darker } from './mesh.mjs'
import { dice } from './cards.mjs'
import { pieces } from './terrain.mjs'
import { THINGS, things } from './things.mjs'
import { markCell } from './paint.mjs'

// Two edges that nearly touch can confuse the cutting. Then it is done again with points moved by less than a millimetre.
function cut(op, first, ...rest) {
  const all = [first, ...rest], near = k => all.map(function move(c, i) { return typeof c === 'number' ? Math.round(c * k) / k : c.map(move) })
  for (const k of [0, 1024, 731, 397]) try { return clip[op](...(k ? near(k) : all)) } catch { /* try the next one */ }
  return op === 'intersection' ? [] : typeof first[0][0][0] === 'number' ? [first] : first
}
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

// All the drawn ground, cut into square tiles so that a game can load and hide it piece by piece.
const LINES = ['tertiary', 'secondary', 'primary', 'trunk'], TILE = 96, CELL = 4
export function ground(l, box, { tile = TILE, from = box } = {}) {
  const g = l.ground, tiles = new Map(), ok = p => p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3], on = (p, z) => [p[0], p[1], g.road(p) + z], up = p => [p[0], p[1], g.walk(p)]
  const at = p => { const k = `${Math.floor((p[0] - from[0]) / tile)}_${Math.floor((p[1] - from[1]) / tile)}`; if (!tiles.has(k)) tiles.set(k, new Mesh()); return tiles.get(k) }
  const roads = [...l.roads, ...l.drives].map((r, i) => ({ ...r, i, layer: Math.floor(dice(`road${r.id}`).next() * 6), half: WIDTH[r.class] / 2, line: even(r.line) })).filter(r => r.line.length > 1)
  const near = r => r.line.some(ok), drawn = roads.filter(near), inRoad = (p, skip) => drawn.some(r => r.i !== skip && r.line.some((q, i) => i && toSegment(p, r.line[i - 1], q) < r.half - 0.1))
  const crossed = (p, skip) => drawn.some(r => r.i !== skip && r.class !== 'service' && r.line.some((q, i) => i && toSegment(p, r.line[i - 1], q) < r.half + 1.5))
  const drives = p => drawn.some(r => r.class === 'service' && r.line.some((q, i) => i && toSegment(p, r.line[i - 1], q) < r.half + 0.3))
  drawn.forEach(r => {
    const look = r.look ?? {}, [L, R] = ribbon(r.line, r.half), joins = r.class === 'service' && drawn.some(o => o.look?.kerb === false && [r.line[0], r.line.at(-1)].some(p => o.line.some((q, i) => i && toSegment(p, o.line[i - 1], q) < o.half + 6))), [kind, own] = joins ? ['stone', '#75726d'] : SURFACE[r.class] ?? ['asphalt', r.class === 'service' ? '#5a5a5a' : '#4c4d50'], c = look.road ?? own, z = (r.class === 'service' ? 0.002 : 0.01) + r.layer * 0.003, n = r.line.length
    const [KL, KR] = ribbon(r.line, r.half + 0.16), d = dice(`road${r.id}`)
    for (let i = 1; i < n; i++) {
      if (!ok(r.line[i - 1]) || !ok(r.line[i])) continue
      const M0 = r.line[i - 1], M1 = r.line[i], s = d.range(0.93, 1.05), m = at(M0)
      // darker by the kerb, where water and dust collect
      if (look.strip) {
        // a band in the middle, plain slabs on both sides
        const k = Math.min(r.half - 0.2, look.strip / 2) / r.half, at = (p, q) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], [r0, r1, l0, l1] = [at(M0, R[i - 1]), at(M1, R[i]), at(M0, L[i - 1]), at(M1, L[i])], slabs = look.slabs ?? '#b1ada5', y = z + 0.03 * (1 - k)
        m.face(kind, [on(r0, y), on(r1, y), on(M1, z + 0.03), on(M0, z + 0.03)], c, [s * 0.93, s * 0.93, s, s]); m.face(kind, [on(M0, z + 0.03), on(M1, z + 0.03), on(l1, y), on(l0, y)], c, [s, s, s * 0.93, s * 0.93])
        m.face('pavement', [on(R[i - 1], z), on(R[i], z), on(r1, y), on(r0, y)], slabs, s); m.face('pavement', [on(l0, y), on(l1, y), on(L[i], z), on(L[i - 1], z)], slabs, s)
      } else { m.face(kind, [on(R[i - 1], z), on(R[i], z), on(M1, z + 0.03), on(M0, z + 0.03)], c, [0.72, 0.72, s, s]); m.face(kind, [on(M0, z + 0.03), on(M1, z + 0.03), on(L[i], z), on(L[i - 1], z)], c, [s, s, 0.72, 0.72]) }
      if (r.class === 'service') continue // yards and drives have no kerb
      const lie = (kind, v, half, long, along = 0.5) => { const t = [M1[0] - M0[0], M1[1] - M0[1]], l = Math.hypot(...t) || 1, u = t.map(q => q / l), c = [M0[0] + t[0] * along - u[1] * v, M0[1] + t[1] * along + u[0] * v], [x0, y0, x1, y1] = markCell(kind, d), p = (a, b) => on([c[0] + u[0] * a - u[1] * b, c[1] + u[1] * a + u[0] * b], z + 0.03 * Math.max(0, 1 - Math.abs(v) / r.half) + 0.014); m.face('mark', [p(-long, -half), p(long, -half), p(long, half), p(-long, half)], '#ffffff', 1, [[x0, y1], [x1, y1], [x1, y0], [x0, y0]]) }
      if (i % 11 === 4) lie('manhole', d.range(-0.8, 0.8), 0.34, 0.34); if (i % 9 === 2) for (const q of [1, -1]) lie('drain', q * (r.half - 0.24), 0.2, 0.3); if (d.next() < 0.16) { const k = d.range(0.4, 0.9); lie('stain', d.range(-r.half + 1, r.half - 1), k, k * d.range(0.8, 1.6)) }
      if (kind === 'asphalt' && d.next() < 0.07) lie('patch', d.range(-r.half + 1.2, r.half - 1.2), d.range(0.4, 0.9), d.range(0.6, 1.2)); if (d.next() < 0.1) lie('leaves', (d.next() < 0.5 ? 1 : -1) * (r.half - 0.45), 0.4, 0.5)
      // Lane lines: dashes in the middle, thin lines along the edge of big roads. None where roads meet or people cross.
      const mid = [(M0[0] + M1[0]) / 2, (M0[1] + M1[1]) / 2], free = LINES.includes(r.class) && kind === 'asphalt' && !crossed(mid, r.i) && !l.crossings.some(c => dist(c.at, mid) < 5)
      const stripe = (v, w) => { const k = (p, q, e) => { const f = e / r.half; return on([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], z + 0.03 * (1 - f) + 0.008) }, [E0, E1] = v < 0 ? [R[i - 1], R[i]] : [L[i - 1], L[i]], a = Math.abs(v); const q = [k(M0, E0, a + w), k(M1, E1, a + w), k(M1, E1, a - w), k(M0, E0, a - w)]; m.face('paint', v < 0 ? q : q.reverse(), '#c9c8c2', 0.9) }
      if (free && i % 3 === 0) stripe(0.061, 0.06); if (free && r.half > 4) for (const s of [1, -1]) stripe(s * (r.half - 0.35), 0.06)
      for (const [A, B, flip] of [[L, KL, false], [R, KR, true]]) {
        const a = A[i - 1], b = A[i], e = B[i - 1], f = B[i]
        const dip = drives(a) || drives(b)
        const under = inRoad(a, r.i) || inRoad(b, r.i) // where another road joins there is no kerb, only a level strip
        const put = (q, k) => m.face('kerb', flip ? [...q].reverse() : q, '#8f8c86', k), lift = p => { const [x, y, h] = up(p); return [x, y, dip ? Math.min(g.road(p) + 0.03, h + 0.004) : h + 0.004] }
        if (under) { put([on(a, 0), on(b, 0), on(f, 0), on(e, 0)], 0.85); continue }
        put([lift(a), lift(b), lift(f), lift(e)], 1); put([on(a, 0), on(b, 0), lift(b), lift(a)], 0.7)
      }
    }
  })
  // Strings of small lights from one side of the street to the other, tied to its lamps.
  for (const r of drawn.filter(r => r.look?.lights)) {
    const near = l.objects.filter(o => o.kind === 'street_lamp' && ok(o.at)).map(o => { let q = { d: Infinity }; r.line.forEach((p, i) => { const a = r.line[i - 1]; if (!a) return; const d = toSegment(o.at, a, p); if (d < q.d) q = { d, i, side: Math.sign((p[0] - a[0]) * (o.at[1] - a[1]) - (p[1] - a[1]) * (o.at[0] - a[0])) } }); return { p: o.at, ...q } }).filter(o => o.d < r.half + 7), used = new Set()
    for (const a of near.filter(o => o.side > 0).sort((x, y) => x.i - y.i)) {
      const b = near.filter(o => o.side < 0 && !used.has(o)).sort((x, y) => dist(x.p, a.p) - dist(y.p, a.p))[0]
      if (!b || dist(a.p, b.p) > 26) continue
      used.add(b)
      const n = 16, z = [a.p, b.p].map(p => g.walk(p) + 6), m = at(a.p), P = t => [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t, z[0] + (z[1] - z[0]) * t - 0.9 * 4 * t * (1 - t)]
      for (let i = 1; i <= n; i++) { const A = P((i - 1) / n), B = P(i / n), up = (p, h) => [p[0], p[1], p[2] + h]; m.face('metal', [A, B, up(B, 0.018), up(A, 0.018)], '#1d1e20'); m.face('metal', [B, A, up(A, 0.018), up(B, 0.018)], '#1d1e20'); if (i < n) { tube(m, 'metal', '#1d1e20', B, 0.022, 0.022, B[2] - 0.12, B[2], 4); tube(m, 'light', '#ffeecb', B, 0.012, 0.05, B[2] - 0.22, B[2] - 0.12, 5) } }
    }
  }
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
  for (const { kind, line } of l.barriers) {
    const e = even(line), [h, w, c] = { fence: [1.5, 0.02, '#2e3436'], wall: [2, 0.12, '#a79c8a'], retaining_wall: [1.1, 0.15, '#8f897e'], hedge: [1.3, 0.35, '#46622c'] }[kind]
    for (let i = 1; i < e.length; i++) {
      const [a, b] = [e[i - 1], e[i]], L = dist(a, b), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], z = Math.min(g.walk(a), g.walk(b)), F = new Side(at(a), { a, t, out: [t[1], -t[0]] })
      if (!ok(a) || !ok(b) || l.buildings.some(q => inside([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q.ring))) continue
      if (kind === 'fence') { F.box('metal', c, 0, 0.05, -0.025, 0.025, z, z + h + 0.05, 'flrkt'); for (const q of [0.15, h - 0.1]) F.box('metal', c, 0, L, -0.015, 0.015, z + q, z + q + 0.035, 'fkt'); for (let u = 0.17; u < L; u += 0.17) F.box('metal', c, u, u + 0.016, -0.008, 0.008, z + 0.05, z + h, 'fk') } else { F.box(kind === 'hedge' ? 'grass' : 'wall', c, 0, L, -w, w, z - 0.3, z + h, 'fkt' + (i === 1 ? 'l' : '') + (i === e.length - 1 ? 'r' : '')); if (kind === 'wall') F.box('trim', '#8d8780', 0, L, -w - 0.04, w + 0.04, z + h, z + h + 0.06, 'fkt') }
    }
  }
  // Pavement and grass fill everything else. Cells that touch a kerb or a lawn are cut along it.
  const quads = drawn.flatMap(r => { const [L, R] = ribbon(r.line, r.half + (r.class === 'service' ? 0 : 0.16)); return r.line.slice(1).map((_, i) => [[R[i], R[i + 1], L[i + 1], L[i], R[i]]]) }).filter(q => q[0].some(ok)), lawns = l.lawns.map(g => [[...g.ring, g.ring[0]], ...g.holes.map(h => [...h, h[0]])])
  const bound = q => { const x = q[0].map(p => p[0]), y = q[0].map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] }, roadBoxes = quads.map(bound), lawnBoxes = lawns.map(bound), hit = (list, boxes, c) => list.filter((_, i) => boxes[i][0] < c[2] && boxes[i][2] > c[0] && boxes[i][1] < c[3] && boxes[i][3] > c[1])
  const houses = l.buildings.map(b => ({ b, box: bound([b.ring]) }))
  const draw = (m, kind, poly, color) => m.flat(kind, poly[0].slice(0, -1), poly.slice(1).map(h => h.slice(0, -1)), g.walk, color)
  for (let x = box[0]; x < box[2]; x += CELL) for (let y = box[1]; y < box[3]; y += CELL) {
    const c = [x, y, Math.min(x + CELL, box[2]), Math.min(y + CELL, box[3])], corners = [[c[0], c[1]], [c[2], c[1]], [c[2], c[3]], [c[0], c[3]]], mid = [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2]
    // Nobody sees the ground under a house.
    if (houses.some(({ b, box: h }) => h[0] < c[0] && h[2] > c[2] && h[1] < c[1] && h[3] > c[3] && [...corners, mid].every(p => inside(p, b.ring) && !b.holes.some(q => inside(p, q))) && ![b.ring, ...b.holes].some(r => r.some(p => p[0] > c[0] && p[0] < c[2] && p[1] > c[1] && p[1] < c[3])))) continue
    const m = at(mid), R = hit(quads, roadBoxes, c), G = hit(lawns, lawnBoxes, c), square = [[...corners, corners[0]]], s = dice(`${Math.round(x)},${Math.round(y)}`).range(0.95, 1.04), color = darker('#a09b92', s)
    if (!R.length && !G.length) { m.face('pavement', [corners[0], corners[1], corners[2]].map(up), color); m.face('pavement', [corners[0], corners[2], corners[3]].map(up), color); continue }
    const rest = R.length ? cut('difference', square, ...R) : [square]
    if (!rest.length) continue
    for (const p of G.length ? cut('difference', rest, ...G) : rest) draw(m, 'pavement', p, color)
    if (G.length) for (const p of cut('intersection', rest, cut('union', ...G))) draw(m, 'grass', p, darker('#5d7a3a', s))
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
// Each object is made once and copied, so a hundred lamps cost one lamp of memory.
// Plain blocks that players and cars hit: width, height, depth in metres.
export const BODY = { lamp: [0.26, 5, 0.26], lamp_double: [0.36, 6.4, 0.36], lamp_basket: [0.36, 6.4, 0.36], lamp_road: [0.2, 8, 0.2], bench: [1.8, 0.95, 0.56], bin: [0.45, 0.95, 0.45], bollard: [0.18, 0.98, 0.18], tree0: [0.4, 2.5, 0.4], tree1: [0.4, 2.8, 0.4], tree2: [0.4, 3.1, 0.4], ...Object.fromEntries(Object.entries(THINGS).map(([k, t]) => [k, t.body])) }
export function kit({ far = false, names = Object.keys(THINGS) } = {}) {
  const out = things(names, far), make = (name, f) => { const m = new Mesh(), F = new Side(m, { a: [0, 0], t: [1, 0], out: [0, -1] }); f(m, F); out[name] = m }, I = '#26292c', o = [0, 0]
  make('lamp', m => {
    tube(m, 'metal', I, o, 0.19, 0.17, 0, 0.18, 8); tube(m, 'metal', I, o, 0.17, 0.12, 0.18, 0.3); tube(m, 'metal', I, o, 0.115, 0.1, 0.3, 0.95); tube(m, 'metal', I, o, 0.13, 0.05, 0.95, 1.1); tube(m, 'metal', I, o, 0.05, 0.038, 1.1, 4.1, 8)
    tube(m, 'metal', I, o, 0.04, 0.16, 4.1, 4.25); tube(m, 'metal', I, o, 0.0, 0.16, 4.24, 4.25); tube(m, 'light', '#ffeecb', o, 0.13, 0.19, 4.25, 4.75, 6); tube(m, 'metal', I, o, 0.25, 0.09, 4.75, 4.95, 6); tube(m, 'metal', I, o, 0.09, 0, 4.95, 5.12, 6)
  })
  // The plain mast of a road with cars. Its arm reaches over the lane.
  make('lamp_road', (m, F) => { const G = '#8d9194'; tube(m, 'metal', G, o, 0.1, 0.09, 0, 1.1, far ? 6 : 10); tube(m, 'metal', G, o, 0.075, 0.045, 1.1, 8, far ? 5 : 8, true); F.box('metal', G, -0.03, 0.03, 0, 1.5, 7.94, 8, 'flrtb'); F.box('metal', '#6b6f73', -0.13, 0.13, 1.3, 2, 7.92, 8.02, 'flrtbk'); F.box('light', '#ffe2b0', -0.1, 0.1, 1.36, 1.94, 7.9, 7.92, 'flrbk') })
  // A tall mast with two arms and hanging lamps, the kind that stands on old main streets.
  for (const [name, green] of [['lamp_double', false], ['lamp_basket', true]]) make(name, m => {
    tube(m, 'metal', I, o, 0.27, 0.25, 0, 0.12, 10); tube(m, 'metal', I, o, 0.22, 0.17, 0.12, 0.55, 10); tube(m, 'metal', I, o, 0.17, 0.14, 0.55, 1.15, 10); tube(m, 'metal', I, o, 0.18, 0.18, 1.15, 1.25, 10); tube(m, 'metal', I, o, 0.18, 0.08, 1.25, 1.42, 10); tube(m, 'metal', I, o, 0.075, 0.055, 1.42, 6.1, 8); tube(m, 'metal', I, o, 0.1, 0.1, 4.55, 4.7, 8); tube(m, 'metal', I, o, 0.1, 0.05, 6.1, 6.25, 8); tube(m, 'metal', I, o, 0.05, 0.005, 6.25, 6.6, 6)
    for (const s of [1, -1]) {
      const bend = Array.from({ length: far ? 4 : 8 }, (_, i) => { const t = i / (far ? 3 : 7); return [s * 1.05 * Math.sin((t * Math.PI) / 2), 4.62 + 0.75 * (1 - Math.cos((t * Math.PI) / 2)) * 1.05] }), k = 0.028
      const arm = q => { for (let i = 1; i < q.length; i++) { const [a, y] = q[i - 1], [b, z] = q[i], n = [y - z, b - a], l = Math.hypot(...n), u = (n[0] / l) * k, v = (n[1] / l) * k, P = (x, d, h) => [x, d, h], ring = (x, h) => [P(x - u, 0, h - v), P(x, -k, h), P(x + u, 0, h + v), P(x, k, h)], A = ring(a, y), B = ring(b, z); for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; m.face('metal', s > 0 ? [A[e], A[f], B[f], B[e]] : [A[f], A[e], B[e], B[f]], I) } } }
      arm(bend); arm([[0, 5.75], [s * 0.62, 5.58], [s * 1.05, 5.41]])
      const h = [s * 1.05, 0]; tube(m, 'metal', I, h, 0.03, 0.03, 5.2, 5.45, 6); tube(m, 'metal', I, h, 0.13, 0.05, 5.08, 5.22, 10); tube(m, 'metal', I, h, 0.31, 0.13, 4.92, 5.08, 12); tube(m, 'metal', I, h, 0.29, 0.31, 4.88, 4.92, 12); tube(m, 'light', '#ffeecb', h, 0.05, 0.24, 4.68, 4.88, 10)
      m.face('light', Array.from({ length: 8 }, (_, i) => [h[0] + 0.05 * Math.cos((-Math.PI * i) / 4), h[1] + 0.05 * Math.sin((-Math.PI * i) / 4), 4.68]), '#ffeecb')
    }
    if (!green) return
    const r = dice('basket'); tube(m, 'metal', '#2e2c28', o, 0.2, 0.42, 3.2, 3.5, 10)
    for (let i = 0, n = far ? 40 : 260; i < n; i++) { const w = 1 - (1.45 * (i + 0.5)) / n, a = i * 2.39996, q = Math.sqrt(1 - w * w), k = 0.55 * r.range(0.85, 1.12), c = [q * Math.cos(a) * k, q * Math.sin(a) * k, 3.55 + w * 0.42], s = far ? 0.16 : r.range(0.05, 0.085), t = r.next() * 6.3, u = [-Math.sin(a) * Math.cos(t), Math.cos(a) * Math.cos(t), Math.sin(t)], v = [Math.sin(a) * Math.sin(t), -Math.cos(a) * Math.sin(t), Math.cos(t)], at = (e, f) => c.map((h, j) => h + u[j] * e * s + v[j] * f * s); m.face('leaf', [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], r.next() < 0.38 ? r.pick(['#c2496a', '#d8d0d6', '#a53a78']) : r.pick(['#4b6a2c', '#5f7f38', '#3f5c27']), 0.65 + 0.3 * w + r.range(-0.1, 0.1)) }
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
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + r.next(), e = [Math.cos(a) * 1.1, Math.sin(a) * 1.1, H + 1.3 + r.next()]; for (let q = 0; q < 3; q++) { const x = (2 * Math.PI * q) / 3, y = (2 * Math.PI * (q + 1)) / 3; m.face('leaf', [[0.09 * Math.cos(x), 0.09 * Math.sin(x), H - 0.15], [0.09 * Math.cos(y), 0.09 * Math.sin(y), H - 0.15], e], B, 0.8) } }
    branches(m, `tree${v}`, H, far)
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
export function placements(l, box, buildings, { cars = 0.45 } = {}) {
  const kind = { street_lamp: 'lamp', bench: 'bench', waste_basket: 'bin', bollard: 'bollard', traffic_signals: 'signal', bus_stop: 'shelter', bicycle_parking: 'rack', fire_hydrant: 'hydrant' }, out = []
  const put = (k, p, turn, size) => { if (p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3] && !buildings.some(b => inside(p, b.ring))) out.push([k, p[0], p[1], l.ground.edge(p) < 0 ? l.ground.road(p) + 0.02 : l.ground.walk(p), turn, size]) }
  for (const o of l.objects) {
    let best = Infinity, turn = 0, look = {}
    for (const r of l.roads) r.line.forEach((q, i) => { const p = r.line[i - 1], d = p ? toSegment(o.at, p, q) : Infinity; if (d < best) { best = d; look = r.look ?? {}; const side = (q[0] - p[0]) * (o.at[1] - p[1]) - (q[1] - p[1]) * (o.at[0] - p[0]) > 0 ? 0 : 180; turn = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + side } })
    // a pole that the map puts in the middle of the road stands at its side
    if (['signal', 'shelter', 'hydrant'].includes(kind[o.kind]) && l.ground.edge(o.at) < (o.kind === 'bus_stop' ? 1.2 : 0.4)) { const a = ((turn - 90) * Math.PI) / 180, k = (o.kind === 'bus_stop' ? 1.2 : 0.4) - l.ground.edge(o.at); put(kind[o.kind], [o.at[0] - Math.cos(a) * k, o.at[1] - Math.sin(a) * k], turn, 1); continue }
    put(o.kind === 'street_lamp' && look.lamp === 'double' ? (look.baskets ? 'lamp_basket' : 'lamp_double') : kind[o.kind], o.at, turn, 1)
  }
  const clear = (p, r) => !out.some(q => Math.hypot(q[1] - p[0], q[2] - p[1]) < r) && !buildings.some(b => inside(p, b.ring)), kerb = (a, b, u, v) => { const L = dist(a, b), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return [a[0] + t[0] * u - t[1] * v, a[1] + t[1] * u + t[0] * v] }, angle = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
  // Street signs stand where they mean something: at crossings, and along streets with cars.
  for (const c of l.crossings) { let q; for (const r of l.roads) if (r.class !== 'pedestrian') r.line.forEach((p, i) => { const a = r.line[i - 1], d = a ? toSegment(c.at, a, p) : 9; if (d < 3 && (!q || d < q.d)) q = { d, a, b: p, half: WIDTH[r.class] / 2 } }); if (q) for (const s of [1, -1]) { const L = dist(q.a, q.b), t = [(q.b[0] - q.a[0]) / L, (q.b[1] - q.a[1]) / L], p = [c.at[0] + s * (t[1] * (q.half + 0.45) - t[0] * 2.1), c.at[1] + s * (-t[0] * (q.half + 0.45) - t[1] * 2.1)]; if (clear(p, 1.5)) put('sign_walk', p, angle(q.a, q.b) + (s > 0 ? -90 : 90), 1) } }
  // Parked cars: in a row at the kerb, with gaps, never on a crossing, a junction or a walking street.
  l.roads.forEach((r, k) => {
    const d = dice(`cars${r.id}`), half = WIDTH[r.class] / 2
    if (!cars || ['pedestrian', 'secondary', 'primary', 'trunk'].includes(r.class)) return
    const line = even(r.line), long = line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0), at = u => { for (let i = 1; i < line.length; i++) { const q = dist(line[i - 1], line[i]); if (u <= q || i === line.length - 1) return [line[i - 1], line[i], u]; u -= q } }; let step = 0
    for (const s of r.class === 'living_street' ? [d.next() < 0.5 ? 1 : -1] : [1, -1]) for (let u = 9, slot = 0; u < long - 9; u += 5.4 + step, slot++) {
      const d = dice(`cars${r.id}/${s}/${slot}`); step = d.next()
      const [a, b, v] = at(u), p = kerb(a, b, v, s * (half - 0.72)), other = l.roads.some((o, q) => q !== k && o.line.some((w, i) => i && toSegment(p, o.line[i - 1], w) < WIDTH[o.class] / 2 + 4))
      if (d.next() > cars * (r.class === 'living_street' ? 0.6 : 1) || other || l.crossings.some(c => dist(c.at, p) < 7) || l.drives.some(o => o.line.some((w, i) => i && toSegment(p, o.line[i - 1], w) < 4)) || !clear(p, 2.6)) continue
      put(`car${Math.floor(d.next() * 6)}`, p, angle(a, b) + (s > 0 ? 180 : 0) + d.range(-1.2, 1.2), 1)
      if (d.next() < 0.08) put(d.next() < 0.5 ? 'sign_park' : 'sign_no', kerb(a, b, v + 2.8, s * (half + 0.4)), angle(a, b) + (s > 0 ? 90 : -90), 1)
    }
  })
  // Roads for cars get masts where the map knows of hardly any lamps.
  for (const r of l.roads) {
    if (!['residential', 'unclassified', ...LINES].includes(r.class) || r.look?.lamp) continue
    const line = even(r.line), long = line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0), known = l.objects.filter(q => q.kind === 'street_lamp' && line.some((w, i) => i && toSegment(q.at, line[i - 1], w) < 12)).length, half = WIDTH[r.class] / 2
    if (known > long / 80) continue
    let u = 0, next = 12, s = 1
    for (let i = 1; i < line.length; i++) { u += dist(line[i - 1], line[i]); if (u < next) continue; const p = kerb(line[i - 1], line[i], 0, s * (half + 0.55)); if (l.ground.edge(p) > 0.35 && clear(p, 1) && !out.some(q => q[0].startsWith('lamp') && Math.hypot(q[1] - p[0], q[2] - p[1]) < 20)) { put('lamp_road', p, angle(line[i - 1], line[i]) + (s > 0 ? 0 : 180), 1); next = u + 28; if (half > 3.4) s = -s } }
  }
  // Tables outside places to eat, flower boxes by doors, a cabinet here and there: only where people can still pass.
  for (const b of buildings) if (!b.far) for (const e of b.edges.filter(e => e.main && e.L > 6)) {
    const d = dice(`${b.id}/front`), eat = b.kinds?.some(k => /restaurant|cafe|coffee|bar$|eatery|pub/.test(k ?? '')), at = (u, v) => [e.a[0] + e.t[0] * u + e.out[0] * v, e.a[1] + e.t[1] * u + e.out[1] * v], face = (Math.atan2(e.t[1], e.t[0]) * 180) / Math.PI, room = (u, v) => l.ground.edge(at(u, v))
    if (eat && d.next() < 0.6) for (let u = d.range(1.8, Math.max(2, e.L - 6)), n = 0, k = `cafe${Math.floor(d.next() * 4)}`; n < 3 && u < e.L - 1.6; u += d.range(3, 3.5), n++) if (room(u, 2.3) > 1.2 && clear(at(u, 2.3), 1.9)) put(k, at(u, d.range(2.1, 2.5)), d.range(0, 360), 1)
    if (d.next() < 0.3 && room(0.9, 0.5) > 1.4 && clear(at(0.9, 0.45), 1)) put('planter', at(0.9, 0.45), face, 1)
    if (d.next() < 0.14 && room(e.L - 0.8, 0.3) > 1.2 && clear(at(e.L - 0.8, 0.3), 1)) put('cabinet', at(e.L - 0.8, 0.3), face, 1)
  }
  for (const o of l.extra ?? []) put(o.kind, o.at, o.towards ? (Math.atan2(o.towards[1] - o.at[1], o.towards[0] - o.at[0]) * 180) / Math.PI + (o.kind.startsWith('car') ? 0 : 90) : 0, 1)
  l.trees.forEach(t => { const r = dice(`t${t.at.map(Math.round)}`); put(`tree${Math.floor(r.next() * 3)}`, t.at, r.next() * 360, t.height ? Math.max(0.5, Math.min(3, t.height / 6.2)) : r.range(0.85, 1.35)) })
  return out
}
