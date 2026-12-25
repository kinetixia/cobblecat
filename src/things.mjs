// Things that make a street look used: cars, signs, café tables, racks, shelters. Each one is made once and copied.
import { Mesh, Side, tube, darker } from './mesh.mjs'
import { dice } from './cards.mjs'

const o = [0, 0], I = '#26292c', side = m => new Side(m, { a: [0, 0], t: [1, 0], out: [0, -1] })
// Shapes of three cars, in metres: length, half width, bonnet, belt line, roof, where the glass starts and ends.
const CARS = [
  { long: 4.15, half: 0.88, hood: 0.94, belt: 0.98, roof: 1.47, front: 0.98, a: 0.32, b: -1.55, back: -1.98, tail: 1.0, wheel: 0.315, axle: [1.28, -1.28] },
  { long: 4.68, half: 0.91, hood: 0.92, belt: 0.97, roof: 1.45, front: 1.0, a: 0.3, b: -1.05, back: -1.75, tail: 1.03, wheel: 0.33, axle: [1.42, -1.38] },
  { long: 4.9, half: 0.95, hood: 1.16, belt: 1.2, roof: 1.92, front: 1.42, a: 0.86, b: -2.28, back: -2.42, tail: 1.2, wheel: 0.34, axle: [1.55, -1.5] }
]
const PAINT = ['#7d8286', '#1d2023', '#b9bcbd', '#5a1f22', '#22364f', '#d8d8d4']
const mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t))
function car(m, c, paint, far) {
  const e = c.long / 2, F = side(m), top = x => (x > c.front ? mix(c.hood, c.hood - 0.2, ((x - c.front) / (e - c.front)) ** 2.2) : x < c.back ? mix(c.tail, c.tail - 0.08, (c.back - x) / (e + c.back)) : c.belt), half = x => c.half * (1 - 0.13 * Math.max(0, (Math.abs(x) - e + 0.75) / 0.75) ** 2), low = x => 0.2 + 0.12 * Math.max(0, (Math.abs(x) - e + 0.6) / 0.6)
  const n = far ? 6 : 18, rows = Array.from({ length: n + 1 }, (_, i) => { const x = -e + (c.long * i) / n, w = half(x), t = top(x), b = low(x); return [[x, -w * 0.9, b], [x, -w, b + 0.16], [x, -w * 1.005, (b + t) / 2 + 0.05], [x, -w * 0.985, t - 0.1], [x, -w * 0.93, t - 0.02], [x, -w * 0.6, t + 0.025], [x, 0, t + 0.035], [x, w * 0.6, t + 0.025], [x, w * 0.93, t - 0.02], [x, w * 0.985, t - 0.1], [x, w * 1.005, (b + t) / 2 + 0.05], [x, w, b + 0.16], [x, w * 0.9, b]] })
  // rows run from the rear to the front, points from the right side over the top to the left
  m.skin('carpaint', rows.map(r => [...r].reverse()), paint, p => mix(0.55, 1, (p[2] - 0.2) / 0.45))
  for (const [r, f] of [[rows[0], 0], [rows.at(-1), 1]]) { const q = f ? [...r].reverse() : r; m.face('carpaint', q, paint, q.map(p => mix(0.55, 0.95, (p[2] - 0.2) / 0.45))) }
  // The dark underside and the treads, seen from behind and in a wet road.
  F.box('carpaint', '#0a0b0c', -e + 0.4, e - 0.4, -c.half * 0.8, c.half * 0.8, 0.14, 0.42, 'flrb')
  for (const x of c.axle) for (const s of [1, -1]) { const k = far ? 6 : 12, r = c.wheel, P = (i, y) => [x + r * Math.cos((6.2832 * i) / k), s * y, r + r * Math.sin((6.2832 * i) / k)], a = c.half - 0.01, b = c.half - 0.24; for (let i = 0; i < k; i++) { const q = [P(i, a), P(i, b), P(i + 1, b), P(i + 1, a)]; m.face('cloth', s > 0 ? q : q.reverse(), '#131417') } }
  // cabin: side panels painted, panes laid on them, then the two screens and the roof
  const w0 = c.half * 0.93, w1 = c.half * 0.74, z0 = c.belt - 0.03, z1 = c.roof - 0.05, S = (x, z, s) => [x, s * mix(w0, w1, (z - z0) / (z1 - z0)), z]
  const roof = Array.from({ length: far ? 2 : 5 }, (_, i, k = far ? 1 : 4) => { const x = mix(c.b, c.a, i / k), d = Math.abs(i / k - 0.5) * 2, z = z1 + 0.05 - 0.035 * d * d; return [[x, w1, z1], [x, w1 * 0.86, z - 0.005], [x, 0, z + 0.02], [x, -w1 * 0.86, z - 0.005], [x, -w1, z1]] })
  m.skin('carpaint', roof, paint); m.face('carpaint', roof.at(-1), paint, 0.9); m.face('carpaint', [...roof[0]].reverse(), paint, 0.9)
  const G = '#14181b', D = '#1a1c1e'
  for (const s of [1, -1]) {
    const q = (pts, g, col, k, out = 0) => { const P = pts.map(([x, z]) => { const p = S(x, z, s); return [p[0], p[1] + s * out, p[2] + out * 0.3] }); m.face(g, s > 0 ? [...P].reverse() : P, col, k) }
    q([[c.back, z0], [c.front, z0], [c.a, z1], [c.b, z1]], 'carpaint', paint, 0.92)
    const y0 = z0 + 0.06, y1 = z1 - 0.045, L = (x, z) => mix(c.front, c.a, (z - z0) / (z1 - z0)) - x, R = (x, z) => mix(c.back, c.b, (z - z0) / (z1 - z0)) + x, mid = (c.a + c.b) / 2 + 0.12
    q([[mid + 0.04, y0], [L(0.16, y0), y0], [L(0.1, y1), y1], [mid + 0.04, y1]], 'glass', G, [0.8, 0.8, 1.2, 1.2], 0.008)
    if (c !== CARS[2]) q([[R(0.3, y0), y0], [mid - 0.04, y0], [mid - 0.04, y1], [R(0.16, y1), y1]], 'glass', G, [0.8, 0.8, 1.2, 1.2], 0.008)
    for (const x of c.axle) {
      const r = c.wheel, k = far ? 8 : 16, y = s * (half(x) + 0.012), ring = (rad, d, z = r) => Array.from({ length: k }, (_, i) => [x + rad * Math.cos((6.2832 * i) / k), y + s * d, z + rad * Math.sin((6.2832 * i) / k)]), put = (pts, g, col, sh = 1) => m.face(g, s > 0 ? [...pts].reverse() : pts, col, sh)
      put(ring(r + 0.055, -0.002).map(p => [p[0], p[1], Math.max(p[2], 0.2)]), 'carpaint', '#08090a', 1); put(ring(r, 0.004), 'cloth', '#15161a', 1); put(ring(r * 0.66, 0.012), 'carpaint', '#5c6064', 0.6)
      if (!far) { for (let i = 0; i < 5; i++) { const a = (i * 6.2832) / 5 + 0.3, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], P = (l, t) => [x + (u[0] * l + v[0] * t) * r, y + s * 0.02, r + (u[1] * l + v[1] * t) * r]; put([P(0.08, -0.09), P(0.64, -0.06), P(0.64, 0.06), P(0.08, 0.09)], 'carpaint', '#a3a7aa') } }
    }
    if (far) continue
    const Y = x => half(x) * 1.006 + 0.004, line = (x0, z00, x1, z11, t = 0.007, col = D) => { const P = [[x0 - t, z00], [x0 + t, z00], [x1 + t, z11], [x1 - t, z11]].map(([x, z]) => [x, s * Y(x), z]); m.face('carpaint', s > 0 ? [...P].reverse() : P, col) }
    const door = (c.a + c.b) / 2 + 0.12; line(c.front - 0.18, 0.4, c.front - 0.12, c.belt - 0.12); line(door, 0.36, door, c.belt - 0.12); if (c !== CARS[2]) line(c.back + 0.45, 0.62, c.back + 0.32, c.belt - 0.12)
    for (const x of [door + 0.2, c.back + 0.62]) { const P = [[x - 0.1, c.belt - 0.2], [x + 0.1, c.belt - 0.2], [x + 0.1, c.belt - 0.17], [x - 0.1, c.belt - 0.17]].map(([a, z]) => [a, s * (Y(a) + 0.012), z]); m.face('carpaint', s > 0 ? [...P].reverse() : P, darker(paint, 0.8)) }
    const sill = [[-e + 0.55, 0.25], [e - 0.6, 0.25], [e - 0.6, 0.36], [-e + 0.55, 0.36]].map(([x, z]) => [x, s * Y(x), z]); m.face('carpaint', s > 0 ? [...sill].reverse() : sill, D, 0.9)
    const mx = c.front - 0.2, my = c.half + 0.02; F.box('carpaint', paint, mx - 0.09, mx + 0.07, s > 0 ? -my - 0.17 : my - 0.03, s > 0 ? -my + 0.03 : my + 0.17, c.belt + 0.02, c.belt + 0.15, 'flrtbk')
  }
  const screen = (x0, x1, z00, fwd) => { const P = [[x0, -w0 * 0.93, z00], [x0, w0 * 0.93, z00], [x1, w1 * 0.93, z1 - 0.01], [x1, -w1 * 0.93, z1 - 0.01]], Q = [[x0, -w0, z0], [x0, w0, z0], [x1, w1, z1], [x1, -w1, z1]], f = q => (fwd ? q : [...q].reverse()); m.face('carpaint', f(Q), D, 0.8); m.face('glass', f(P.map(p => [p[0] + (fwd ? 0.012 : -0.012), p[1], p[2] + 0.012])), G, fwd ? [0.8, 0.8, 1.3, 1.3] : [1.3, 1.3, 0.8, 0.8]) }
  screen(c.front, c.a, z0 + 0.05, true); screen(c.back, c.b, z0 + 0.05, false)
  // lamps, grille, bumpers and a plate
  for (const [end, lamp, z] of [[1, '#dfe4e6', c.hood - 0.27], [-1, '#7c1216', c.tail - 0.24]]) {
    const y = half(e) * 0.93, X = end * (e + 0.012), put = (y0, y1, a, b, g, col, k = 1) => { const P = [[X, y0, a], [X, y1, a], [X, y1, b], [X, y0, b]]; m.face(g, end > 0 ? P : [...P].reverse(), col, k) }
    for (const s of [1, -1]) put(Math.min(s * y, s * y * 0.55), Math.max(s * y, s * y * 0.55), z - 0.05, z + 0.09, 'glass', lamp, 1)
    if (far) continue
    put(-y * 0.95, y * 0.95, 0.34, 0.46, 'carpaint', D); if (end > 0) put(-y * 0.5, y * 0.5, z - 0.05, z + 0.06, 'carpaint', '#0c0d0e'); put(-0.26, 0.26, 0.48, 0.59, 'sign', '#e4e4de', 0.9)
  }
  m.face('mark', [[-e, -c.half, 0.012], [e, -c.half, 0.012], [e, c.half, 0.012], [-e, c.half, 0.012]], '#ffffff', 1, SHADE)
}
// The dark middle of the stain picture makes a soft shadow under a car.
const SHADE = [[0.27, 0.99], [0.48, 0.99], [0.48, 0.77], [0.27, 0.77]].map(([u, v]) => [mix(0.27, 0.48, (u - 0.27) / 0.21), v])
function post(m, h) { tube(m, 'metal', '#8b8f92', o, 0.03, 0.03, 0, h, 6, true) }
const disc = (r, z, d, n = 20) => Array.from({ length: n }, (_, i) => [r * Math.cos((6.2832 * i) / n), -d, z + r * Math.sin((6.2832 * i) / n)])
const plate = (m, pts, c) => m.face('sign', pts, c), back = (m, pts) => m.face('metal', [...pts].reverse().map(p => [p[0], 0.028, p[2]]), '#8b8f92', 0.8), quad = (x0, z0, x1, z1, d) => [[x0, -d, z0], [x1, -d, z0], [x1, -d, z1], [x0, -d, z1]]

export const THINGS = {
  sign_walk: { body: [0.1, 2.8, 0.1], make: m => { post(m, 2.85); const z = 2.45; plate(m, quad(-0.3, z - 0.3, 0.3, z + 0.3, 0.035), '#1f4f94'); back(m, quad(-0.3, z - 0.3, 0.3, z + 0.3, 0)); plate(m, [[-0.24, -0.038, z - 0.2], [0.24, -0.038, z - 0.2], [0, -0.038, z + 0.24]], '#eceae4'); plate(m, disc(0.035, z + 0.09, 0.041, 8), '#15171a'); m.face('sign', [[-0.02, -0.041, z - 0.08], [0.05, -0.041, z - 0.08], [0.03, -0.041, z + 0.05], [-0.02, -0.041, z + 0.05]], '#15171a'); for (const s of [1, -1]) m.face('sign', s > 0 ? [[0.07, -0.041, z - 0.17], [0.11, -0.041, z - 0.17], [0.03, -0.041, z - 0.06], [0, -0.041, z - 0.06]] : [[-0.1, -0.041, z - 0.17], [-0.06, -0.041, z - 0.17], [0.02, -0.041, z - 0.06], [-0.01, -0.041, z - 0.06]], '#15171a') } },
  sign_no: { body: [0.1, 2.7, 0.1], make: m => { post(m, 2.75); const z = 2.4; plate(m, disc(0.3, z, 0.035), '#a8252a'); back(m, disc(0.3, z, 0)); plate(m, disc(0.235, z, 0.038), '#1f4f94'); const k = 0.035, r = 0.22; m.face('sign', [[-r * 0.7 - k, -0.041, z + r * 0.7 - k], [r * 0.7 - k, -0.041, z - r * 0.7 - k], [r * 0.7 + k, -0.041, z - r * 0.7 + k], [-r * 0.7 + k, -0.041, z + r * 0.7 + k]], '#a8252a') } },
  sign_park: { body: [0.1, 2.7, 0.1], make: m => { post(m, 2.75); const z = 2.38; plate(m, quad(-0.28, z - 0.28, 0.28, z + 0.28, 0.035), '#1f4f94'); back(m, quad(-0.28, z - 0.28, 0.28, z + 0.28, 0)); plate(m, quad(-0.1, z - 0.18, -0.03, z + 0.18, 0.038), '#eceae4'); const p = Array.from({ length: 9 }, (_, i) => { const a = -1.571 + (i / 8) * 3.1416; return [0.01 + 0.1 * Math.cos(a), z + 0.08 + 0.1 * Math.sin(a)] }); for (let i = 1; i < p.length; i++) m.face('sign', [[p[i - 1][0], p[i - 1][1]], [p[i][0], p[i][1]], [0.01 + (p[i][0] - 0.01) * 0.4, z + 0.08 + (p[i][1] - z - 0.08) * 0.4], [0.01 + (p[i - 1][0] - 0.01) * 0.4, z + 0.08 + (p[i - 1][1] - z - 0.08) * 0.4]].map(q => [q[0], -0.038, q[1]]), '#eceae4') } },
  signal: { body: [0.2, 3.3, 0.2], make: (m, F) => { tube(m, 'metal', '#3a3d40', o, 0.06, 0.05, 0, 3.3, 8, true); F.box('metal', '#17191b', -0.15, 0.15, 0.05, 0.27, 2.35, 3.2, 'flrtbk'); [['#ff5a48', 3.04], ['#5a4312', 2.78], ['#12401f', 2.5]].forEach(([c, z], i) => m.face(i ? 'sign' : 'red', disc(0.095, z, 0.275, 12), c)) } },
  shelter: { body: [3.6, 2.5, 1.3], make: (m, F) => { for (const u of [-1.75, 0, 1.7]) F.box('metal', '#3c4144', u, u + 0.06, -0.62, -0.56, 0, 2.4, 'flrk'); for (const u of [-1.75, 1.7]) F.box('metal', '#3c4144', u, u + 0.06, 0.5, 0.56, 0, 2.4, 'flrk'); F.box('metal', '#4a4f52', -1.9, 1.9, -0.75, 0.75, 2.4, 2.5); const P = (x, y, z) => [x, y, z]; for (const f of [0, 1]) { const q = [P(-1.72, 0.59, 0.25), P(1.72, 0.59, 0.25), P(1.72, 0.59, 2.3), P(-1.72, 0.59, 2.3)]; m.face('pane', f ? q : [...q].reverse(), '#ffffff'); const s = [P(-1.72, 0.55, 0.25), P(-1.72, -0.5, 0.25), P(-1.72, -0.5, 2.3), P(-1.72, 0.55, 2.3)]; m.face('pane', f ? s : [...s].reverse(), '#ffffff') } F.box('wood', '#7a5232', -1.3, 1.1, -0.5, -0.15, 0.44, 0.49); for (const u of [-1.2, 0.95]) F.box('metal', '#3c4144', u, u + 0.05, -0.45, -0.2, 0, 0.44, 'flrk') } },
  // Road works: a red and white board with a lamp, a cone, and a trailer with an arrow of lamps. They face the traffic.
  beacon: { body: [0.3, 1.2, 0.3], make: (m, F, far) => { F.box('sign', '#24262a', -0.4, 0.4, -0.2, 0.2, 0, 0.11, 'flrtk'); F.box('sign', '#e9e6e0', -0.125, 0.125, -0.02, 0.02, 0.11, 1.08); for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const z = 0.13 + i * 0.25, d = s * 0.023, q = [[-0.12, d, z], [0.12, d, z + 0.13], [0.12, d, z + 0.25 > 1.07 ? 1.07 : z + 0.25], [-0.12, d, z + 0.125]]; m.face('sign', s > 0 ? [...q].reverse() : q, '#b3161c') } tube(m, 'sign', '#2a2c2e', o, 0.05, 0.05, 1.08, 1.12, far ? 5 : 8); for (const s of [1, -1]) m.face('amber', s > 0 ? disc(0.09, 1.2, 0.03, 12) : disc(0.09, 1.2, -0.03, 12).reverse(), '#ffb347'); tube(m, 'sign', '#d98a16', o, 0.07, 0.07, 1.12, 1.14, 6) } },
  cone: { body: [0.3, 0.72, 0.3], make: (m, F, far) => { F.box('sign', '#1f2022', -0.19, 0.19, -0.19, 0.19, 0, 0.035, 'flrtk'); const n = far ? 7 : 14, R = z => 0.135 * (1 - z / 0.8), ring = (a, b, c) => tube(m, 'sign', c, o, R(a), R(b), a, b, n); ring(0.035, 0.3, '#d8421a'); ring(0.3, 0.45, '#ecebe6'); ring(0.45, 0.55, '#d8421a'); ring(0.55, 0.64, '#ecebe6'); ring(0.64, 0.73, '#d8421a') } },
  arrow: { body: [1.7, 3.6, 0.5], make: (m, F, far) => {
    for (const s of [1, -1]) { F.box('sign', '#2b2d30', s * 0.6 - 0.04, s * 0.6 + 0.04, -0.12, -0.04, 0, 3.5, 'flrtk'); F.box('sign', '#2b2d30', s * 0.7 - 0.06, s * 0.7 + 0.06, -0.7, 0.5, 0.18, 0.3, 'flrtbk') }
    const quadF = (x0, z0, x1, z1, d, g, c) => m.face(g, [[x0, -d, z0], [x1, -d, z0], [x1, -d, z1], [x0, -d, z1]], c)
    F.box('sign', '#8f1a1c', -0.86, 0.86, -0.04, 0.03, 2.42, 3.6); quadF(-0.82, 2.46, 0.82, 3.56, 0.034, 'sign', '#08090a'); F.box('sign', '#b9b8b2', -0.86, 0.86, -0.04, 0.03, 0.62, 2.38); quadF(-0.8, 0.98, 0.8, 2.34, 0.034, 'sign', '#d7d6d0')
    plate(m, disc(0.56, 1.66, 0.038, 28), '#eeeeea'); plate(m, disc(0.52, 1.66, 0.041, 28), '#164a9c')
    // white arrow down to the left, as seen by the driver
    const k = Math.SQRT1_2, P = (a, b) => [(-a * k + b * k), -0.045, 1.66 + (-a * k - b * k)]; m.face('sign', [P(-0.34, 0.07), P(-0.34, -0.07), P(0.08, -0.07), P(0.08, 0.07)], '#eeeeea'); m.face('sign', [P(0.06, 0.24), P(0.06, -0.24), P(0.38, 0)], '#eeeeea')
    for (let i = 0; i < 7; i++) F.box('sign', i % 2 ? '#b3161c' : '#ecebe6', -0.84 + i * 0.24, -0.6 + i * 0.24, 0.03, 0.036, 0.64, 0.94, 'f')
    const dots = [...Array.from({ length: 9 }, (_, i) => [-0.62 + i * 0.155, 0]), ...[1, 2, 3].flatMap(i => [[-0.62 + i * 0.115, i * 0.115], [-0.62 + i * 0.115, -i * 0.115]])]
    for (const [x, z] of dots) m.face('amber', disc(0.045, 3.01 + z, 0.05, far ? 5 : 10).map(p => [p[0] + x, p[1], p[2]]), '#ffc36b')
  } },
  rack: { body: [1.6, 0.8, 0.7], make: m => { for (const x of [-0.8, 0, 0.8]) { for (const y of [-0.35, 0.35]) tube(m, 'metal', '#85898c', [x, y], 0.024, 0.024, 0, 0.78, 6); const q = side(m); q.box('metal', '#85898c', x - 0.024, x + 0.024, -0.36, 0.36, 0.76, 0.81) } } },
  hydrant: { body: [0.3, 0.95, 0.3], make: m => { const R = '#8f2420'; tube(m, 'metal', R, o, 0.12, 0.12, 0, 0.08, 10, true); tube(m, 'metal', R, o, 0.08, 0.075, 0.08, 0.75, 10); tube(m, 'metal', R, o, 0.11, 0.1, 0.72, 0.86, 10); tube(m, 'metal', R, o, 0.1, 0.02, 0.86, 0.95, 10, true); const F = side(m); F.box('metal', R, -0.17, 0.17, -0.04, 0.04, 0.56, 0.64) } },
  planter: { body: [0.9, 0.95, 0.5], make: (m, F) => { const r = dice('planter'); F.box('concrete', '#a39c90', -0.45, 0.45, -0.25, 0.25, 0, 0.45, 'flrk'); m.face('grass', [[-0.42, -0.22, 0.42], [0.42, -0.22, 0.42], [0.42, 0.22, 0.42], [-0.42, 0.22, 0.42]], '#4a3c2c'); for (let i = 0; i < 90; i++) { const x = r.range(-0.4, 0.4), y = r.range(-0.2, 0.2), z = 0.42 + r.range(0.05, 0.5) * (1 - Math.abs(x)), a = r.range(0, 3.14), l = r.range(0.06, 0.12), c = Math.cos(a) * l, s = Math.sin(a) * l; m.face('leaf', [[x - c, y - s, z], [x, y, z - 0.03], [x + c, y + s, z + 0.05], [x, y, z + 0.09]], r.pick(['#4b6a2c', '#557633', '#6d8a42', i % 5 ? '#3f5c27' : '#b8455a']), r.range(0.7, 1)) } } },
  cabinet: { body: [0.8, 1.2, 0.35], make: (m, F) => { F.box('trim', '#8f9488', -0.4, 0.4, -0.16, 0.16, 0.1, 1.2); F.box('trim', '#5c5f5a', -0.42, 0.42, -0.18, 0.18, 0, 0.1); F.box('trim', '#5c5f5a', -0.003, 0.003, 0.16, 0.163, 0.14, 1.16, 'f'); F.box('sign', '#d9b22e', -0.27, -0.13, 0.16, 0.164, 0.82, 0.96, 'f') } }
}
const cafe = v => ({ body: [1.7, 0.75, 1.7], make: m => {
    const r = dice(`cafe${v}`), C = ['#c9bfa6', '#34493d', '#6b2a2c', ''][v], E = ['#c9bfa6', '#34493d', '#c9bfa6', ''][v]
    if (C) {
    tube(m, 'metal', '#5a5d60', o, 0.025, 0.025, 0, 2.6, 6); tube(m, 'metal', '#3a3d40', o, 0.28, 0.26, 0, 0.07, 12, true)
    for (let i = 0; i < 8; i++) { const a = (i * 6.2832) / 8 + 0.39, b = a + 0.7854, p = (q, k, z) => [Math.cos(q) * k, Math.sin(q) * k, z], c = i % 2 ? C : E; m.face('cloth', [p(a, 1.45, 2.12), p(b, 1.45, 2.12), [0, 0, 2.62]], c, [0.95, 0.95, 1]); m.face('cloth', [p(a, 1.45, 1.96), p(b, 1.45, 1.96), p(b, 1.45, 2.12), p(a, 1.45, 2.12)], c, 0.85) }
    }
    tube(m, 'metal', '#c8c6c0', o, 0.36, 0.36, 0.71, 0.74, 14, true); tube(m, 'trim', '#e8e4d8', [0.16, 0.1], 0.035, 0.04, 0.74, 0.82, 7)
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + r.range(-0.2, 0.2), F = new Side(m, { a: [Math.cos(a) * 0.72, Math.sin(a) * 0.72], t: [-Math.sin(a), Math.cos(a)], out: [Math.cos(a), Math.sin(a)] }), w = '#6b4a2e'; F.box('wood', w, -0.2, 0.2, -0.2, 0.2, 0.43, 0.46); F.box('wood', w, -0.2, 0.2, 0.18, 0.21, 0.6, 0.86); for (const u of [-0.19, 0.16]) for (const d of [-0.19, 0.17]) F.box('metal', I, u, u + 0.03, d, d + 0.03, 0, d > 0 ? 0.86 : 0.43, 'flrk') }
  } })
for (let i = 0; i < 4; i++) THINGS[`cafe${i}`] = cafe(i)
for (let i = 0; i < 6; i++) { const c = CARS[[0, 1, 0, 2, 1, 0][i]]; THINGS[`car${i}`] = { body: [c.long, c.roof, c.half * 2], make: (m, F, far) => car(m, c, PAINT[i], far) } }
// Small things use as few materials as possible: the colour sits in the points, so one draw call is enough for all copies.
export function things(names, far) {
  const out = {}
  for (const n of names) if (THINGS[n]) {
    const m = new Mesh(), into = n.startsWith('car') ? 'carpaint' : n.startsWith('cafe') ? 'cloth' : n === 'planter' ? 'leaf' : 'sign'
    THINGS[n].make(m, side(m), far); for (const k of Object.keys(m.groups)) if (!['glass', 'pane', 'mark', 'amber', 'red', into].includes(k)) m.merge(k, into)
    out[n] = m
  }
  return out
}
