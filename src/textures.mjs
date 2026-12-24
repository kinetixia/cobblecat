// Seamless surfaces made from numbers, so the browser version needs no picture library.
// Each one is a grey tone, multiplied by the colours stored in the mesh, and a map of bumps.
import jpeg from 'jpeg-js'

const N = 512
const lattice = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 144665) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32 }
// Smooth noise that repeats after n cells.
export function noise(u, v, n, seed) {
  const x = u * n, y = v * n, a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, p = f * f * (3 - 2 * f), q = g * g * (3 - 2 * g), w = k => ((k % n) + n) % n, L = (i, j) => lattice(w(i), w(j), seed)
  return (L(a, b) * (1 - p) + L(a + 1, b) * p) * (1 - q) + (L(a, b + 1) * (1 - p) + L(a + 1, b + 1) * p) * q
}
export const layers = (u, v, n, k, seed) => { let s = 0, w = 0.5, t = 0; for (let i = 0; i < k; i++) { s += w * noise(u, v, n * 2 ** i, seed + i); t += w; w /= 2 } return s / t }
const edge = (d, w) => { const x = Math.max(0, Math.min(1, d / w)); return x * x * (3 - 2 * x) }
// Rows of blocks. Returns distance to the joint in block heights, and a number that names the block.
function blocks(u, v, across, rows, shift) { const y = v * rows, j = Math.floor(y), x = u * across + (j % 2) * shift, i = Math.floor(x), fx = x - i, fy = y - j, r = rows / across; return { d: Math.min(fx * r, (1 - fx) * r, fy, 1 - fy), id: lattice(((i % across) + across) % across, j, 7), fx, fy } }
// size: metres covered by one repeat, bump: how deep it looks, f: tone and height at a point
export const SURFACES = {
  plaster: { size: [3, 3], bump: 1.1, rough: 0.92, f: (u, v) => { const a = layers(u, v, 4, 4, 1), b = layers(u, v, 64, 3, 9); return [0.84 + 0.2 * a - 0.05 * b, b * 0.6 + a * 0.5] } },
  concrete: { size: [3, 3], bump: 1.6, rough: 0.9, f: (u, v) => { const a = layers(u, v, 5, 5, 21), b = noise(u, v, 90, 23), hole = edge(b - 0.06, 0.08); return [(0.8 + 0.24 * a) * (0.8 + 0.2 * hole), hole * 0.5 + a * 0.2] } },
  brick: { size: [1, 0.9], bump: 5, rough: 0.88, f: (u, v) => { const b = blocks(u, v, 4, 12, 0.5), j = edge(b.d - 0.03, 0.09), g = layers(u, v, 48, 3, 31); return [j * (0.78 + 0.22 * b.id + 0.08 * (g - 0.5)) + (1 - j) * (0.72 + 0.1 * g), j * (0.85 + 0.15 * b.id) + g * 0.18] } },
  stone: { size: [1.2, 1.2], bump: 5, rough: 0.8, f: (u, v) => { const b = blocks(u, v, 8, 10, 0.5), g = layers(u, v, 32, 3, 41), j = edge(b.d - 0.02 - 0.05 * g, 0.2); return [(0.5 + 0.5 * j) * (0.74 + 0.28 * b.id + 0.12 * (g - 0.5)), j * (0.8 + 0.2 * b.id) + g * 0.25] } },
  pavement: { size: [1.6, 1.6], bump: 3, rough: 0.86, f: (u, v) => { const b = blocks(u, v, 4, 4, 0.5), g = layers(u, v, 64, 3, 51), a = layers(u, v, 6, 3, 57), j = edge(b.d - 0.012, 0.03); return [(0.62 + 0.38 * j) * (0.86 + 0.12 * b.id + 0.1 * (g - 0.5) + 0.08 * (a - 0.5)), j * 0.9 + g * 0.14 + 0.06 * b.id] } },
  roof: { size: [1.32, 1.4], bump: 7, rough: 0.82, f: (u, v) => { const x = u * 6, y = v * 4, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, id = lattice(i, j, 61), g = layers(u, v, 32, 3, 63), h = Math.sin(Math.PI * fx) ** 0.7 * 0.7 + fy * 0.5; return [(0.7 + 0.2 * id + 0.12 * (g - 0.5)) * (0.7 + 0.32 * edge(fx * (1 - fx), 0.14)) * (0.72 + 0.28 * edge(1 - fy, 0.08)) + 0.06, h + g * 0.08] } },
  metal: { size: [1.2, 1.2], bump: 4, rough: 0.5, metal: 0.35, f: (u, v) => { const x = Math.abs(((u * 2) % 1) - 0.5), s = 1 - edge(x, 0.03), a = layers(u, v, 4, 4, 71); return [0.82 + 0.2 * a - 0.15 * s, s + a * 0.12] } },
  asphalt: { size: [2, 2], bump: 2.4, rough: 0.93, f: (u, v) => { const g = layers(u, v, 128, 2, 81), a = layers(u, v, 4, 4, 83); return [0.68 + 0.26 * g + 0.2 * (a - 0.3), g] } },
  grass: { size: [2, 2], bump: 5, rough: 0.97, f: (u, v) => { const g = layers(u, v, 96, 2, 91), a = layers(u, v, 6, 4, 93); return [0.55 + 0.4 * g + 0.25 * (a - 0.4), g + a * 0.4] } },
  wood: { size: [0.6, 0.6], bump: 2, rough: 0.7, f: (u, v) => { const g = noise(u, v * 24, 6, 95), a = Math.sin((noise(u, v, 4, 97) + v * 14) * 6.28) * 0.5 + 0.5; return [0.76 + 0.14 * g + 0.12 * a, a * 0.5 + g * 0.3] } }
}
const cache = new Map()
export function surface(name) {
  if (cache.has(name)) return cache.get(name)
  const { f, bump } = SURFACES[name], tone = Buffer.alloc(N * N * 4), bumps = Buffer.alloc(N * N * 4), h = new Float32Array(N * N)
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [t, z] = f((i + 0.5) / N, (j + 0.5) / N), o = (j * N + i) * 4, c = Math.max(0, Math.min(255, Math.round(t * 255))); h[j * N + i] = z; tone[o] = tone[o + 1] = tone[o + 2] = c; tone[o + 3] = 255 }
  const at = (i, j) => h[((j + N) % N) * N + ((i + N) % N)]
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -(at(i + 1, j) - at(i - 1, j)) * bump * 0.5, y = (at(i, j + 1) - at(i, j - 1)) * bump * 0.5, l = Math.hypot(x, y, 1), o = (j * N + i) * 4; bumps[o] = Math.round((x / l * 0.5 + 0.5) * 255); bumps[o + 1] = Math.round((y / l * 0.5 + 0.5) * 255); bumps[o + 2] = Math.round((1 / l * 0.5 + 0.5) * 255); bumps[o + 3] = 255 }
  const pack = (data, q) => jpeg.encode({ data, width: N, height: N }, q).data, out = { tone: pack(tone, 82), bumps: pack(bumps, 88) }
  cache.set(name, out)
  return out
}
