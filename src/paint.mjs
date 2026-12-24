// Pictures drawn by code: what is behind a window, what stands in a shop, and the marks that weather and people leave.
import { deflateSync } from 'node:zlib'
import jpeg from 'jpeg-js'
import { dice } from './cards.mjs'
import { layers, noise } from './textures.mjs'

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), clamp = v => Math.max(0, Math.min(1, v)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
// One sheet cut into equal cells. Every cell is drawn with coordinates from 0 to 1, x to the right and y down.
class Sheet {
  constructor(cols, rows, w, h) { Object.assign(this, { cols, rows, w, h, W: cols * w, H: rows * h }); this.px = new Uint8Array(this.W * this.H * 4) }
  cell(n) { this.ox = (n % this.cols) * this.w; this.oy = Math.floor(n / this.cols) * this.h; return this }
  // f(u, v) returns [r, g, b, a] with a from 0 to 1, or null to leave the point alone.
  fill(f, x0 = 0, y0 = 0, x1 = 1, y1 = 1) {
    const { w, h, px, W } = this
    for (let j = Math.max(0, Math.floor(y0 * h)); j < Math.min(h, Math.ceil(y1 * h)); j++) for (let i = Math.max(0, Math.floor(x0 * w)); i < Math.min(w, Math.ceil(x1 * w)); i++) {
      const c = f((i + 0.5) / w, (j + 0.5) / h)
      if (!c) continue
      const o = ((this.oy + j) * W + this.ox + i) * 4, a = c[3] ?? 1, b = px[o + 3] / 255, t = a + b * (1 - a)
      if (t <= 0) continue
      for (let k = 0; k < 3; k++) px[o + k] = Math.max(0, Math.min(255, Math.round((c[k] * a + px[o + k] * b * (1 - a)) / t)))
      px[o + 3] = Math.round(t * 255)
    }
    return this
  }
  rect(c, x0, y0, x1, y1, a = 1, shade = () => 1) { const [r, g, b] = hex(c); return this.fill((u, v) => { const s = shade((u - x0) / (x1 - x0), (v - y0) / (y1 - y0)); return [r * s, g * s, b * s, a] }, x0, y0, x1, y1) }
  oval(c, x, y, rx, ry, a = 1, blur = 0.08, shade = () => 1) { const [r, g, b] = hex(c); return this.fill((u, v) => { const d = Math.hypot((u - x) / rx, (v - y) / ry), k = 1 - soft(1 - blur, 1, d); if (k <= 0) return null; const s = shade((u - x) / rx, (v - y) / ry); return [r * s, g * s, b * s, a * k] }, x - rx, y - ry, x + rx, y + ry) }
  stroke(c, pts, r, a = 1) {
    const col = hex(c), q = this.h / this.w
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], dx = x1 - x0, dy = (y1 - y0) * q, l = dx * dx + dy * dy || 1e-9; this.fill((u, v) => { const px = u - x0, py = (v - y0) * q, t = clamp((px * dx + py * dy) / l), d = Math.hypot(px - dx * t, py - dy * t), k = 1 - soft(r * 0.75, r, d); return k > 0 ? [...col, a * k] : null }, Math.min(x0, x1) - r, Math.min(y0, y1) - r / q, Math.max(x0, x1) + r, Math.max(y0, y1) + r / q) }
    return this
  }
}
// Where cell n lies in the texture: left, top, right, bottom. A little is cut off so neighbours do not shine through.
export const cellAt = ({ cols, rows, trim = 0.012 }, n) => { const c = n % cols, r = Math.floor(n / cols); return [(c + trim) / cols, (r + trim) / rows, (c + 1 - trim) / cols, (r + 1 - trim) / rows] }

// Behind a window. The last four rooms have a lamp on.
export const WINDOWS = { cols: 8, rows: 2, dark: 12, lit: 4 }
function windows() {
  const S = new Sheet(8, 2, 256, 512), folds = (n, d = 0.16) => (u, v) => 1 - d + d * Math.sin(u * n * 6.283 + Math.sin(v * 3 + u * 9) * 0.5)
  const room = (r, lamp) => {
    const w = lamp ? hex(r.pick(['#b98f52', '#a98a5a', '#c09a5e'])) : [26, 30, 33], cx = r.range(0.3, 0.7)
    S.fill((u, v) => { const back = u > 0.14 && u < 0.86 && v > 0.12 && v < 0.8, l = lamp ? 0.45 + 0.75 * Math.exp(-6 * ((u - cx) ** 2 + (v - 0.18) ** 2)) : 0.8 + 0.5 * (1 - v); const k = l * (back ? 1 : v >= 0.8 ? 0.6 : 0.78); return [w[0] * k, w[1] * k, w[2] * k] })
    for (let i = 0; i < 2; i++) { const x = r.range(0.12, 0.7), y = r.range(0.45, 0.62); S.rect(lamp ? '#5a3f26' : '#15191b', x, y, x + r.range(0.12, 0.3), 0.8, 0.85) }
    if (r.next() < 0.6) S.rect(lamp ? '#7d6a4a' : '#2c3335', 0.36, 0.3, 0.6, 0.44, 0.9)
    if (lamp) { S.rect('#3a2b1c', cx - 0.008, 0, cx + 0.008, 0.14); S.oval('#fff0c8', cx, 0.17, 0.1, 0.035, 1, 0.4) }
  }
  const net = (a, y0 = 0, y1 = 1, c = '#cfd0cb', k = 14) => S.rect(c, 0, y0, 1, y1, a, folds(k)), drapes = (c, w, a = 1) => { S.rect(c, 0, 0, w, 1, a, folds(3.2, 0.3)); S.rect(c, 1 - w, 0, 1, 1, a, folds(3.2, 0.3)) }
  const plants = r => { for (let i = 0; i < 3; i++) { const x = 0.18 + i * 0.3 + r.range(-0.05, 0.05), p = r.pick(['#8a4a30', '#c9c4b8', '#5a6266']); S.rect(p, x - 0.06, 0.88, x + 0.06, 1, 1, u => 1.1 - 0.5 * Math.abs(u - 0.4)); for (let q = 0; q < 26; q++) S.oval(r.pick(['#3d5a2c', '#547238', '#2f4823']), x + r.range(-0.1, 0.1), 0.86 - Math.abs(r.range(-0.12, 0.12)), 0.035, 0.012, 0.95, 0.3) } }
  const blind = (c, y1) => { S.rect(c, 0, 0, 1, y1, 1, (u, v) => 0.86 + 0.14 * v); S.rect(c, 0, y1 - 0.018, 1, y1, 1, () => 0.6) }
  const scene = [
    () => {}, r => plants(r), () => net(0.72), () => drapes('#8c8272', 0.24), () => { net(0.8, 0.5) }, () => blind('#b9b3a3', 0.52),
    () => { for (let i = 0; i < 40; i++) S.rect('#c6c6c0', 0, i / 40, 1, (i + 0.62) / 40, 0.92, (u, v) => 0.7 + 0.35 * v) }, r => { net(0.6); drapes('#6f4a44', 0.17); plants(r) }, () => { net(0.45); drapes('#a9a08c', 0.2) }, () => blind('#d3cfc4', 0.97), r => { net(0.66, 0.42); plants(r) }, () => { drapes('#53606a', 0.3) },
    () => net(0.4, 0, 1, '#e6cf9d'), () => drapes('#8a5a3a', 0.2), r => { drapes('#a08a62', 0.16); plants(r) }, () => blind('#e0bf80', 0.62)
  ]
  scene.forEach((f, n) => { const r = dice(`window${n}`); S.cell(n); room(r, n >= WINDOWS.dark); f(r)
    // the sky mirrors in the upper part of the pane
    S.fill((u, v) => [150, 172, 192, (n >= WINDOWS.dark ? 0.06 : 0.2) * soft(0.75, 0, v + u * 0.25)]) })
  return S
}

export const SHOPS = { cols: 4, rows: 3 }
const ROOM = { clothes: 0, food: 1, bakery: 2, books: 3, pharmacy: 4, tables: 5, cafe: 6, office: 7, beauty: 8, electronics: 9, flowers: 10, plain: 11 }
const OF = { fashion_and_apparel_store: 'clothes', second_hand_store: 'clothes', food_and_beverage_store: 'food', convenience_store: 'food', grocery_store: 'food', shopping: 'food', bakery: 'bakery', books_music_and_video_store: 'books', library: 'books', printing_service: 'books', pharmacy_and_drug_store: 'pharmacy', restaurant: 'tables', casual_eatery: 'tables', bar: 'tables', fast_food_restaurant: 'tables', cafe: 'cafe', coffee_shop: 'cafe', bank_or_credit_union: 'office', real_estate_service: 'office', travel_service: 'office', financial_service: 'office', personal_or_beauty_service: 'beauty', wellness_service: 'beauty', electronics_store: 'electronics', flowers_and_gifts_store: 'flowers' }
export const roomOf = kind => (Object.hasOwn(OF, kind ?? '') ? OF[kind] : 'plain')
export const shopCell = room => cellAt({ ...SHOPS, trim: 0.006 }, ROOM[room])
function shops() {
  const S = new Sheet(4, 3, 512, 384), wall = (c, floor = '#6d5a45') => { S.rect(c, 0, 0, 1, 0.86, 1, (u, v) => 1.08 - 0.25 * v - 0.25 * Math.abs(u - 0.5)); S.rect(floor, 0, 0.86, 1, 1, 1, (u, v) => 0.6 + 0.4 * v); for (let i = 0; i < 5; i++) S.oval('#fff6de', 0.1 + i * 0.2, 0.03, 0.05, 0.02, 0.95, 0.6) }
  const shelves = (r, rows, item, x0 = 0.03, x1 = 0.97, y0 = 0.14, y1 = 0.84, wood = '#8f7a5c') => { S.rect('#2b241d', x0, y0, x1, y1, 0.55); const h = (y1 - y0) / rows; for (let i = 0; i < rows; i++) { const y = y0 + (i + 1) * h; for (let x = x0 + 0.008; x < x1 - 0.02;) x += item(r, x, y, h); S.rect(wood, x0, y - 0.012, x1, y + 0.008) } for (let x = x0; x <= x1 + 0.001; x += (x1 - x0) / 4) S.rect(wood, x - 0.005, y0, x + 0.005, y1, 1, () => 0.8) }
  const GOODS = ['#a63c2e', '#d0a63a', '#3d6a8c', '#e0dccf', '#4c7a44', '#c96f2f', '#6a3f63', '#22384f', '#c9c2b0', '#8c2f3b'], box = (r, x, y, h) => { const w = r.range(0.014, 0.034), k = r.range(0.45, 0.86) * h, c = r.pick(GOODS); if (r.next() < 0.06) return w; S.rect(c, x, y - k - 0.012, x + w, y - 0.012, 1, u => 1.1 - 0.35 * u); S.rect('#efe9da', x + w * 0.2, y - k * 0.65, x + w * 0.8, y - k * 0.4, 0.6); return w + 0.003 }
  const book = (r, x, y, h) => { const w = r.range(0.006, 0.013), k = r.range(0.62, 0.88) * h; S.rect(r.pick(GOODS), x, y - k - 0.012, x + w, y - 0.012, 1, u => 1 - 0.3 * Math.abs(u - 0.5)); return w + 0.0015 }
  const table = (x, c = '#4b3524') => { S.rect(c, x - 0.07, 0.68, x + 0.07, 0.7); S.rect(c, x - 0.008, 0.7, x + 0.008, 0.88); for (const d of [-0.1, 0.1]) { S.rect('#2f251d', x + d - 0.028, 0.6, x + d + 0.028, 0.9, 1, u => 0.8 + 0.4 * u) } S.oval('#e9e2cf', x, 0.67, 0.02, 0.014) }
  const draw = {
    clothes: r => { wall('#cfc8bb', '#8a7a66'); for (const y of [0.2, 0.52]) { S.rect('#3a3a3c', 0.05, y, 0.95, y + 0.008); for (let x = 0.06; x < 0.93; x += r.range(0.012, 0.022)) { const c = r.pick(['#2c2f36', '#7c8791', '#a8937b', '#5a3036', '#c9c1b4', '#37473d', '#8c6f52', '#1e2f49', '#b7a7a0']), k = r.range(0.17, 0.26); S.rect(c, x, y + 0.02, x + 0.016, y + k, 1, u => 1.1 - 0.5 * u) } } },
    food: r => { wall('#d8d6cc', '#9a9488'); shelves(r, 6, box) },
    bakery: r => { wall('#c9ab7c', '#7a6248'); const loaf = (q, x, y, h) => { const w = q.range(0.035, 0.06); S.oval(q.pick(['#a8672c', '#c08a44', '#8a4f22', '#d0a05c']), x + w / 2, y - 0.012 - h * 0.22, w / 2, h * 0.24, 1, 0.2, (a, b) => 1 - 0.35 * b); return w + 0.004 }; shelves(r, 5, loaf, 0.06, 0.94, 0.12, 0.62, '#6d4a2a'); S.rect('#5b3d26', 0, 0.68, 1, 0.98); S.rect('#cfd6d3', 0, 0.62, 1, 0.69, 0.45) },
    books: r => { wall('#b7a88e', '#5c4632'); shelves(r, 7, book, 0.02, 0.98, 0.08, 0.86, '#5a4028') },
    pharmacy: r => { wall('#e4ebe6', '#b9beb9'); shelves(r, 7, (q, x, y, h) => { const w = q.range(0.012, 0.024); S.rect(q.pick(['#f1f3f1', '#dfe9e4', '#8fb7a4', '#c8d8e4', '#4f8d74', '#d9b8a8']), x, y - h * 0.62, x + w, y - 0.012, 1, u => 1.05 - 0.2 * u); return w + 0.003 }, 0.04, 0.96, 0.12, 0.66, '#e8eeea'); S.rect('#f0f2ef', 0.1, 0.7, 0.9, 0.98, 1, (u, v) => 1 - 0.25 * v); S.rect('#3f8a68', 0.1, 0.7, 0.9, 0.72) },
    tables: r => { wall('#7a4b36', '#4a3728'); S.rect('#3b2a20', 0, 0.55, 1, 0.86, 0.7); for (let i = 0; i < 4; i++) S.rect(r.pick(['#c9b089', '#3d4a4a', '#93735a']), 0.08 + i * 0.24, 0.2, 0.2 + i * 0.24, 0.42, 1, (u, v) => 0.8 + 0.4 * Math.sin(u * 5 + v * 7)); for (let i = 0; i < 4; i++) { S.rect('#1f1a16', 0.139 + i * 0.24, 0, 0.142 + i * 0.24, 0.42); S.oval('#ffd894', 0.14 + i * 0.24, 0.45, 0.026, 0.03, 1, 0.5); table(0.14 + i * 0.24) } },
    cafe: r => { wall('#8d9a8d', '#8a6a48'); S.rect('#23282a', 0.08, 0.1, 0.5, 0.34); for (let i = 0; i < 6; i++) S.rect('#d9d6cc', 0.11, 0.14 + i * 0.03, 0.11 + r.range(0.14, 0.34), 0.147 + i * 0.03, 0.8); shelves(r, 3, (q, x, y, h) => { S.rect(q.pick(['#e6dfd0', '#8a5a3a', '#40544c', '#c9a56a']), x, y - h * 0.5, x + 0.02, y - 0.012); return 0.027 }, 0.56, 0.95, 0.1, 0.5); S.rect('#6b4a30', 0, 0.6, 1, 0.98, 1, (u, v) => 1 - 0.2 * v); S.rect('#d8d2c4', 0, 0.585, 1, 0.605); S.rect('#9aa0a2', 0.62, 0.48, 0.76, 0.59) },
    office: r => { wall('#c3c9cd', '#6b7076'); for (let i = 0; i < 3; i++) { S.rect(['#2d5f8c', '#8fa7b5', '#d9dcdc'][i], 0.08 + i * 0.3, 0.16, 0.3 + i * 0.3, 0.46, 1, (u, v) => 1 - 0.3 * v); S.rect('#e8e6df', 0.05 + i * 0.32, 0.66, 0.3 + i * 0.32, 0.69); S.rect('#5b6166', 0.05 + i * 0.32, 0.69, 0.3 + i * 0.32, 0.88, 0.8); S.rect('#14181b', 0.14 + i * 0.32, 0.55, 0.22 + i * 0.32, 0.65) } },
    beauty: r => { wall('#dccfca', '#a59a90'); for (let i = 0; i < 4; i++) { S.rect('#f7efe2', 0.05 + i * 0.24, 0.14, 0.21 + i * 0.24, 0.56); S.rect('#93a3a8', 0.065 + i * 0.24, 0.165, 0.195 + i * 0.24, 0.535, 1, (u, v) => 0.8 + 0.4 * u * v); S.rect('#3a3334', 0.09 + i * 0.24, 0.62, 0.17 + i * 0.24, 0.8); S.rect('#8a8d90', 0.125 + i * 0.24, 0.8, 0.135 + i * 0.24, 0.92) } },
    electronics: r => { wall('#3a4046', '#4a4d50'); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { S.rect('#0d0f11', 0.04 + i * 0.24, 0.12 + j * 0.3, 0.24 + i * 0.24, 0.36 + j * 0.3); const c = r.pick(['#2f6fa8', '#b9582f', '#3f8a5a', '#7a4a96', '#c9a53f']); S.rect(c, 0.048 + i * 0.24, 0.132 + j * 0.3, 0.232 + i * 0.24, 0.348 + j * 0.3, 1, (u, v) => 0.5 + 0.9 * Math.abs(Math.sin(u * 3 + v * 4 + i))) } S.rect('#c9ccce', 0, 0.76, 1, 0.79) },
    flowers: r => { wall('#a9b39a', '#6a6a5c'); for (let j = 0; j < 3; j++) { const y = 0.42 + j * 0.2; for (let x = 0.05; x < 0.96; x += 0.075) { const c = r.pick(['#c23b4e', '#e3b23c', '#e8e2d6', '#a8579a', '#e07a3c']); S.rect('#5f666a', x - 0.022, y, x + 0.022, y + 0.09); for (let q = 0; q < 16; q++) S.oval(q < 7 ? '#3f6130' : c, x + r.range(-0.035, 0.035), y - r.range(0, 0.13), 0.012, 0.015, 1, 0.3) } } },
    plain: r => { wall('#b9b4a8', '#7a6a56'); shelves(r, 4, box, 0.08, 0.44, 0.2, 0.8); S.rect('#8a745a', 0.56, 0.62, 0.92, 0.9, 1, (u, v) => 1 - 0.3 * v); S.rect('#d9d2c2', 0.62, 0.2, 0.86, 0.48) }
  }
  for (const [name, n] of Object.entries(ROOM)) { S.cell(n); draw[name](dice(`shop ${name}`)) }
  return S
}

// Marks on walls and on the ground. Everything around the mark is see-through.
export const MARKS = { cols: 4, rows: 4, trim: 0.02 }
export const MARK = { streak: [0, 1, 2], splash: [3, 4], damp: [5], bare: [6], crack: [7], tag: [8, 9], posters: [10], manhole: [11], drain: [12], stain: [13], patch: [14], leaves: [15] }
export const markCell = (kind, r) => cellAt(MARKS, r.pick(MARK[kind]))
function marks() {
  const S = new Sheet(4, 4, 256, 256), brim = (u, v, w = 0.08) => Math.min(soft(0, w, u), soft(0, w, 1 - u), soft(0, w, v), soft(0, w, 1 - v))
  for (const n of MARK.streak) S.cell(n).fill((u, v) => { const a = noise(u, v * 0.08, 28, 200 + n), b = noise(u, v * 0.2, 9, 210 + n), side = 1 + 1.4 * (soft(0.22, 0, u) + soft(0.78, 1, u)), k = soft(0.5, 0.95, a * 0.6 + b * 0.5) * side * (1 - v) ** 1.5 * soft(0, 0.03, u) * soft(0, 0.03, 1 - u); return [46, 42, 36, clamp(k * 0.75)] })
  for (const n of MARK.splash) S.cell(n).fill((u, v) => { const a = layers(u, v, 5, 4, 220 + n), h = 1 - v, k = soft(0.25 + 0.7 * a, 0, h); return [52, 47, 39, clamp(k * 0.62)] })
  S.cell(5).fill((u, v) => { const a = layers(u, v, 3, 4, 231), d = Math.hypot(u - 0.5, v - 0.5) * 2, k = soft(1, 0.35, d + (a - 0.5) * 1.1); return [70, 66, 54, clamp(k * 0.42 * (0.6 + 0.8 * layers(u, v, 14, 2, 233)))] })
  S.cell(6).fill((u, v) => {
    const a = layers(u, v, 4, 4, 241), d = Math.hypot(u - 0.5, v - 0.5) * 2.1 + (a - 0.5) * 1.3, k = 1 - soft(0.7, 0.73, d)
    if (k <= 0) return null
    const y = v * 13, j = Math.floor(y), x = u * 4 + (j % 2) / 2, gap = Math.min((x % 1) * 3.2, (1 - (x % 1)) * 3.2, y % 1, 1 - (y % 1)) < 0.09, id = dice(`${j},${Math.floor(x)}`).next(), s = (d > 0.62 ? 0.55 : 0.8) * (0.8 + 0.3 * id), c = gap ? [150, 142, 128] : [146, 82, 62]
    return [c[0] * s, c[1] * s, c[2] * s, k]
  })
  { const r = dice('crack'); S.cell(7); for (let q = 0; q < 3; q++) { let x = r.range(0.35, 0.65), y = 0.03, w = 0.008; const p = [[x, y]]; while (y < 0.95 && w > 0.002) { x = Math.max(0.05, Math.min(0.95, x + r.range(-0.07, 0.07))); y += r.range(0.03, 0.08); w *= 0.95; p.push([x, y]) } S.stroke('#2b2722', p, q ? 0.004 : 0.007, 0.8) } }
  for (const n of MARK.tag) { const r = dice(`tag${n}`), c = n === 8 ? '#23262e' : '#7d2f3c', pts = []; S.cell(n); let x = 0.08; while (x < 0.9) { const h = r.range(0.12, 0.26); for (let q = 0; q <= 8; q++) { const a = (q / 8) * 6.283 * r.range(0.7, 1); pts.push([x + 0.055 * Math.sin(a) + q * 0.012, 0.5 - h * Math.cos(a) * 0.8 + r.range(-0.02, 0.02)]) } x += 0.15 } S.stroke(c, pts, 0.014, 0.88); S.stroke(c, [[0.1, 0.8], [0.5, 0.77], [0.92, 0.82]], 0.011, 0.85); for (let q = 0; q < 5; q++) { const [a, b] = r.pick(pts); S.stroke(c, [[a, b], [a, Math.min(0.97, b + r.range(0.08, 0.22))]], 0.005, 0.7) } }
  { const r = dice('posters'); S.cell(10); for (let q = 0; q < 6; q++) { const x = 0.05 + (q % 3) * 0.31 + r.range(-0.02, 0.02), y = 0.05 + Math.floor(q / 3) * 0.47 + r.range(-0.02, 0.02), c = r.pick(['#c9a53f', '#a8392f', '#2f4f70', '#d9d4c6', '#40624c', '#1f2226']), w = 0.27, h = 0.42; S.rect(c, x, y, x + w, y + h, 0.96, (u, v) => 0.85 + 0.2 * noise(u, v, 5, 250 + q)); S.oval(r.pick(['#e8dfc9', '#1c1e22', '#d06a3a']), x + w / 2, y + h * 0.36, w * 0.32, h * 0.2, 0.9, 0.05); for (let t = 0; t < 4; t++) S.rect(c === '#d9d4c6' ? '#33363a' : '#efe9db', x + 0.03, y + h * (0.64 + t * 0.075), x + 0.03 + r.range(0.1, 0.21), y + h * (0.675 + t * 0.075), 0.85); if (r.next() < 0.5) S.fill((u, v) => (u + v > x + w + y + h - 0.12 + 0.05 * noise(u, v, 20, 3) ? [176, 168, 152, 1] : null), x + w * 0.4, y + h * 0.5, x + w, y + h) } }
  S.cell(11).fill((u, v) => { const d = Math.hypot(u - 0.5, v - 0.5) * 2, k = 1 - soft(0.95, 0.99, d); if (k <= 0) return null; const x = (u * 14) % 1, y = (v * 14) % 1, s = d > 0.86 ? 0.75 : d > 0.8 ? 0.35 : (Math.floor(u * 14) + Math.floor(v * 14)) % 2 ? (Math.abs(x - 0.5) < 0.3 ? 0.95 : 0.6) : (Math.abs(y - 0.5) < 0.3 ? 0.95 : 0.6); return [92 * s, 88 * s, 84 * s, k] })
  S.cell(12).fill((u, v) => { const s = brim(u, v, 0.01) < 1 ? 0.8 : u < 0.08 || u > 0.92 || v < 0.08 || v > 0.92 || Math.abs(v - 0.5) < 0.03 ? 0.85 : (u * 9) % 1 < 0.5 ? 0.12 : 0.8; return [86 * s, 84 * s, 82 * s, 1] })
  S.cell(13).fill((u, v) => { const a = layers(u, v, 4, 4, 261), d = Math.hypot(u - 0.5, v - 0.5) * 2, k = soft(0.95, 0.2, d + (a - 0.5) * 1.2); return [24, 23, 22, clamp(k * 0.5)] })
  S.cell(14).fill((u, v) => { const w = 0.02 * noise(u, v, 12, 271), b = Math.min(u, 1 - u, v, 1 - v) - w; if (b < 0) return null; const g = layers(u, v, 60, 2, 273), s = b < 0.02 ? 0.35 : 0.72 + 0.35 * g; return [62 * s, 62 * s, 64 * s, 0.92] })
  { const r = dice('leaves'); S.cell(15); for (let q = 0; q < 60; q++) { const x = 0.5 + r.range(-0.45, 0.45) * r.next() ** 0.5, y = 0.5 + r.range(-0.45, 0.45) * r.next() ** 0.5, a = r.range(0, 3.14), l = r.range(0.012, 0.024); S.stroke(r.pick(['#8a6a34', '#6d5a2c', '#9a7a3c', '#5c4a2a', '#747a3a']), [[x - l * Math.cos(a), y - l * Math.sin(a)], [x + l * Math.cos(a), y + l * Math.sin(a)]], 0.011, 0.95) } }
  return S
}
// PNG keeps the see-through part, which JPEG cannot.
export function png({ px, W, H }) {
  const table = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0 }), crc = b => { let c = 0xffffffff; for (const v of b) c = table[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
  const part = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), n = Buffer.alloc(4), e = Buffer.alloc(4); n.writeUInt32BE(data.length); e.writeUInt32BE(crc(b)); return Buffer.concat([n, b, e]) }, head = Buffer.alloc(13), raw = Buffer.alloc((W * 4 + 1) * H)
  head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 6
  // Each byte is stored as the difference to its left neighbour, which packs better.
  for (let y = 0; y < H; y++) { const o = y * (W * 4 + 1); raw[o] = 1; for (let x = 0; x < W * 4; x++) { const i = y * W * 4 + x; raw[o + 1 + x] = (px[i] - (x < 4 ? 0 : px[i - 4])) & 255 } }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))])
}
const cache = new Map()
export function picture(name) {
  if (!cache.has(name)) { const S = { windows, shops, marks }[name](); if (name === 'marks') for (let i = 0; i < S.px.length; i++) if (i % 4 < 3) S.px[i] &= 0xf8; else if (S.px[i] < 250) S.px[i] &= 0xf8; cache.set(name, name === 'marks' ? { type: 'image/png', data: png(S), sheet: S } : { type: 'image/jpeg', data: jpeg.encode({ data: S.px, width: S.W, height: S.H }, 86).data, sheet: S }) }
  return cache.get(name)
}
