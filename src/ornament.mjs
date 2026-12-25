// What makes one old house different from the next: gables with clocks and spires, stone rails, round pediments.
import { Side, tube } from './mesh.mjs'
import { WINDOWS, cellAt } from './paint.mjs'

const LEAD = '#4d5a5c'
// Turned stone posts between two rails.
export function balusters(F, c, u0, u1, d, z, h = 0.8) {
  const n = Math.max(1, Math.round((u1 - u0) / 2.6)), w = (u1 - u0) / n
  F.box('trim', c, u0, u1, d - 0.26, d, z, z + 0.12, 'fkt'); F.box('trim', c, u0, u1, d - 0.28, d + 0.02, z + h - 0.12, z + h)
  for (let i = 0; i <= n; i++) { const u = Math.min(u1 - 0.32, Math.max(u0, u0 + i * w - 0.16)); F.box('trim', c, u, u + 0.32, d - 0.29, d + 0.03, z, z + h + 0.05, 'flrkt') }
  for (let i = 0; i < n; i++) { const a = u0 + i * w + 0.2, b = u0 + (i + 1) * w - 0.2, k = Math.max(1, Math.round((b - a) / 0.24)); for (let q = 0; q < k; q++) { const u = a + ((q + 0.5) * (b - a)) / k; F.box('trim', c, u - 0.06, u + 0.06, d - 0.19, d - 0.07, z + 0.12, z + h - 0.12, 'flrk', 0.9) } }
}
// A pediment with a curved top.
export function lunette(F, c, u0, u1, d, z, h) {
  const n = 8, m = (u0 + u1) / 2, w = (u1 - u0) / 2, p = Array.from({ length: n + 1 }, (_, i) => { const x = -1 + (2 * i) / n; return [m + w * x, z + h * (1 - x * x)] })
  F.m.face('trim', [F.at(u0, d, z), F.at(u1, d, z), ...p.slice(1, -1).reverse().map(([u, y]) => F.at(u, d, y))], c)
  F.m.face('trim', [F.at(u0, 0, z), F.at(u1, 0, z), F.at(u1, d, z), F.at(u0, d, z)], c, 0.5)
  // a darker field inside the curve, so it reads as a hollow
  const f = ([u, y]) => F.at(m + (u - m) * 0.72, d + 0.004, z + 0.05 + (y - z) * 0.62); F.m.face('trim', [f(p[0]), f(p[n]), ...p.slice(1, -1).reverse().map(f)], c, 0.72)
  for (let i = 1; i <= n; i++) F.m.face('trim', [F.at(p[i - 1][0], d, p[i - 1][1]), F.at(p[i][0], d, p[i][1]), F.at(p[i][0], 0, p[i][1]), F.at(p[i - 1][0], 0, p[i - 1][1])], c, 0.95)
}
export function finial(F, c, u, d, z, h) {
  const o = F.at(u, d, 0)
  tube(F.m, 'trim', c, o, 0.2, 0.16, z, z + h * 0.25, 6, true); tube(F.m, 'trim', c, o, 0.08, 0.17, z + h * 0.25, z + h * 0.45, 6); tube(F.m, 'trim', c, o, 0.17, 0.02, z + h * 0.45, z + h, 6)
}
// The upper edge of a gable, from its left foot to its right one, as shares of its width and height.
const half = {
  pointed: [[0, 0.08], [1, 1]], round: [[0, 0.1], [0.12, 0.42], [0.3, 0.7], [0.55, 0.9], [1, 1]],
  stepped: [[0, 0.25], [0.24, 0.25], [0.26, 0.5], [0.49, 0.5], [0.51, 0.75], [0.74, 0.75], [0.76, 1], [1, 1]],
  scroll: [[0, 0.06], [0.1, 0.2], [0.3, 0.26], [0.42, 0.36], [0.46, 0.55], [0.56, 0.66], [0.62, 0.7], [0.64, 0.82], [0.8, 0.94], [1, 1]]
}
export const GABLES = [...Object.keys(half), 'dome']
// A small square tower with a window on each open side, a cornice and a round or pointed cap.
function tower(F, k, { u0, u1, z, wall, trim, far }) {
  const w = u1 - u0, h = k.height ?? 4, m = (u0 + u1) / 2, d0 = -w + 0.05, d1 = 0.05, c = k.wall ?? wall, o = F.at(m, (d0 + d1) / 2, 0), y = z + h, R = w * 0.5, [l, t, e, b] = cellAt(WINDOWS, 5)
  F.box('wall', c, u0, u1, d0, d1, z - 0.4, y, 'flrk'); F.box('trim', trim, u0 - 0.3, u1 + 0.3, d0 - 0.3, d1 + 0.3, y - 0.3, y, 'flrtbk'); F.box('trim', trim, u0 - 0.12, u1 + 0.12, d0 - 0.12, d1 + 0.12, y - 0.55, y - 0.3, 'flrbk'); F.box('trim', trim, u0 - 0.1, u1 + 0.1, d0 - 0.1, d1 + 0.1, z, z + 0.25, 'flrtk')
  const rows = Array.from({ length: 8 }, (_, j) => { const a = (j / 7) * 1.5, r = R * (j ? Math.cos(a) * 1.04 : 1), g = y + R * 1.25 * Math.sin(a); return Array.from({ length: 13 }, (_, i) => { const q = (2 * Math.PI * i) / 12; return [o[0] + r * Math.cos(q), o[1] + r * Math.sin(q), g] }) })
  F.m.skin('roof', rows, k.roof ?? LEAD, (_, j) => 0.75 + j * 0.035)
  const g = y + R * 1.22, s = k.spire ?? 2; tube(F.m, 'trim', trim, o, 0.3, 0.16, g, g + s * 0.2, 8); tube(F.m, 'trim', trim, o, 0.09, 0.09, g + s * 0.2, g + s * 0.4, 6); tube(F.m, 'trim', '#9a7f3c', o, 0.06, 0.24, g + s * 0.4, g + s * 0.48, 8); tube(F.m, 'trim', '#9a7f3c', o, 0.24, 0.05, g + s * 0.48, g + s * 0.56, 8); tube(F.m, 'trim', trim, o, 0.05, 0.01, g + s * 0.56, g + s, 5)
  if (far) return
  // The street and both sides see a window. The back faces the roof.
  const C = [[u0, d1], [u1, d1], [u1, d0], [u0, d0]].map(([u, d]) => F.at(u, d, 0)), sides = [[C[0], C[1]], [C[1], C[2]], [C[3], C[0]]].map(([a, b]) => { const t = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]; return new Side(F.m, { a, t, out: [t[1], -t[0]] }) })
  for (const G of sides) {
    const m = w / 2, a = w * 0.17, p = z + 0.9, q = y - 1.5, arc = Array.from({ length: 9 }, (_, i) => { const x = (Math.PI * i) / 8; return [m + a * Math.cos(x), q + a * Math.sin(x)] }), poly = [[m - a, p], [m + a, p], ...arc]
    F.m.face('trim', poly.map(([u, v]) => G.at(m + (u - m) * 1.35, 0.02, v + (v > q ? 0.12 : v === p ? -0.12 : 0))), trim); F.m.face('window', poly.map(([u, v]) => G.at(u, 0.04, v)), '#ffffff', 0.85, poly.map(([u, v]) => [l + ((u - m + a) / (2 * a)) * (e - l), b + ((v - p) / (q + a - p)) * (t - b)]))
    for (const u of [0.1, w - 0.45]) G.box('trim', trim, u, u + 0.35, 0, 0.14, z + 0.25, y - 0.55, 'flr')
    G.gable('trim', trim, m - w * 0.3, m + w * 0.3, 0, 0.22, y - 1.05, 0.42)
  }
  balusters(F, trim, u0 - 0.1, u1 + 0.1, d1 + 0.35, z, 0.7)
}
export function crown(F, k, { u0, u1, z, wall, trim, far = false }) {
  if (k.shape === 'dome') return tower(F, k, { u0, u1, z, wall, trim, far })
  const h = k.height ?? 2.4, m = (u0 + u1) / 2, w = (u1 - u0) / 2, T = 0.34, left = half[k.shape ?? 'pointed'].map(([x, y]) => [m - w * (1 - x), z + h * y]), line = [...left, ...left.slice(0, -1).reverse().map(([u, y]) => [2 * m - u, y])], p = (u, d, y) => F.at(u, d, y), c = k.wall ?? wall
  const top = u => { const i = Math.max(1, line.findIndex(q => q[0] >= u - 1e-6)), [a, b] = [line[i - 1], line[i]]; return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0] || 1) }
  for (let i = 1; i < line.length; i++) {
    const [a, y] = line[i - 1], [b, x] = line[i], v = 0.14
    F.m.face('wall', [p(a, 0.02, z), p(b, 0.02, z), p(b, 0.02, x), p(a, 0.02, y)], c); F.m.face('wall', [p(b, -T, z), p(a, -T, z), p(a, -T, y), p(b, -T, x)], c, 0.85); F.m.face('trim', [p(a, 0.12, y), p(b, 0.12, x), p(b, -T, x), p(a, -T, y)], trim)
    if (!far) { const s = q => Math.max(z, q - v); F.m.face('trim', [p(a, 0.12, s(y)), p(b, 0.12, s(x)), p(b, 0.12, x), p(a, 0.12, y)], trim, 0.95); F.m.face('trim', [p(b, 0.12, s(x)), p(a, 0.12, s(y)), p(a, 0.02, s(y)), p(b, 0.02, s(x))], trim, 0.5) }
  }
  for (const [u, s] of [[u0, 1], [u1, 0]]) { const y = s ? line[0][1] : line.at(-1)[1]; F.m.face('wall', s ? [p(u, -T, z), p(u, 0.02, z), p(u, 0.02, y), p(u, -T, y)] : [p(u, 0.02, z), p(u, -T, z), p(u, -T, y), p(u, 0.02, y)], c, 0.8) }
  if (k.spire) { const o = F.at(m, -T / 2, 0), y = z + h, s = k.spire; tube(F.m, 'trim', trim, o, 0.42, 0.42, y - 0.1, y + s * 0.18, 8, true); tube(F.m, 'roof', LEAD, o, 0.55, 0.5, y + s * 0.18, y + s * 0.24, 8); tube(F.m, 'roof', LEAD, o, 0.5, 0.12, y + s * 0.24, y + s * 0.55, 8); tube(F.m, 'roof', LEAD, o, 0.2, 0.02, y + s * 0.55, y + s, 6) } else if (!far) finial(F, trim, m, -T / 2, z + h, 0.9)
  if (far) return
  for (const u of [u0 + 0.2, u1 - 0.2]) finial(F, trim, u, -T / 2, top(u), 0.8)
  const R = Math.min(w * 0.36, h * 0.24, 0.75), y = z + h * (k.shape === 'pointed' || !k.shape ? 0.36 : 0.46), ring = (r, d, n = 20) => Array.from({ length: n }, (_, i) => p(m + r * Math.sin((-2 * Math.PI * i) / n), d, y + r * Math.cos((2 * Math.PI * i) / n)))
  if (R < 0.22) return
  F.m.face('trim', ring(R * 1.22, 0.05), trim)
  if (k.clock) {
    F.m.face('trim', ring(R, 0.07), '#ece8dc')
    const hand = (a, l, t) => { const s = Math.sin(a), e = Math.cos(a), q = (x, v) => p(m + s * v + e * x, 0.09, y + e * v - s * x); F.m.face('trim', [q(-t, -0.08), q(t, -0.08), q(t, l), q(-t, l)], '#1b1c1e') }
    for (let i = 0; i < 12; i++) { const a = (Math.PI * i) / 6, s = Math.sin(a), e = Math.cos(a), q = (x, v) => p(m + s * v + e * x, 0.08, y + e * v - s * x), t = i % 3 ? 0.015 : 0.03; F.m.face('trim', [q(-t, R * 0.78), q(t, R * 0.78), q(t, R * 0.94), q(-t, R * 0.94)], '#1b1c1e') }
    hand(-1.05, R * 0.5, 0.035); hand(1.05, R * 0.78, 0.025)
  } else { const [l, t, e, b] = cellAt(WINDOWS, 3); F.m.face('window', ring(R, 0.07), '#ffffff', 0.9, Array.from({ length: 20 }, (_, i) => [(l + e) / 2 - ((e - l) / 2) * Math.sin((2 * Math.PI * i) / 20), (t + b) / 2 - ((b - t) / 2) * Math.cos((2 * Math.PI * i) / 20)])) }
}
