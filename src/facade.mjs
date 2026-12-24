// Builds one building from plain Roblox parts. Units are metres, z is up.
import { inside, dist } from './layout.mjs'
import { dice } from './cards.mjs'
import earcut from 'earcut'

const UP = [0, 0, 1], T = 0.35
const v3 = ([x, y]) => [x, y, 0], neg = v => v.map(q => -q)
const x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = v => { const l = Math.hypot(...v); return v.map(q => q / l) }
export const darker = (h, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')

export class Side {
  constructor(parts, edge) { this.parts = parts; this.o = edge.a; this.t = v3(edge.t); this.n = v3(edge.out) }
  at(u, d, z) { return [this.o[0] + this.t[0] * u + this.n[0] * d, this.o[1] + this.t[1] * u + this.n[1] * d, z] }
  // u runs along the wall, d away from it, z up
  box(name, look, u0, u1, d0, d1, z0, z1, extra) {
    if (u1 - u0 < 0.004 || z1 - z0 < 0.004 || d1 - d0 < 0.004) return
    const p = { name, ...look, size: [u1 - u0, z1 - z0, d1 - d0], at: this.at((u0 + u1) / 2, (d0 + d1) / 2, (z0 + z1) / 2), right: this.t, up: UP, back: this.n, ...extra }
    this.parts.push(p)
    return p
  }
  // a triangle standing on z0, made of two wedges
  gable(name, look, u0, u1, d0, d1, z0, h, extra) {
    const m = (u0 + u1) / 2, w = (u1 - u0) / 2
    this.parts.push({ name, ...look, wedge: true, size: [d1 - d0, h, w], at: this.at(u0 + w / 2, (d0 + d1) / 2, z0 + h / 2), right: neg(this.n), up: UP, back: this.t, ...extra })
    this.parts.push({ name, ...look, wedge: true, size: [d1 - d0, h, w], at: this.at(m + w / 2, (d0 + d1) / 2, z0 + h / 2), right: this.n, up: UP, back: neg(this.t), ...extra })
  }
  // a tilted slab between two lines that run along the wall
  slab(name, look, u0, u1, [d0, z0], [d1, z1], thick, extra) {
    const a = this.at(0, d0, z0), b = this.at(0, d1, z1), len = Math.hypot(d1 - d0, z1 - z0), up = unit(b.map((q, i) => q - a[i])), back = x3(this.t, up)
    const mid = this.at((u0 + u1) / 2, (d0 + d1) / 2, (z0 + z1) / 2).map((q, i) => q - (back[i] * thick) / 2)
    this.parts.push({ name, ...look, size: [u1 - u0, len, thick], at: mid, right: this.t, up, back, ...extra })
  }
}
// Flat cover over any outline: every triangle becomes two wedges lying on their side.
export function cover(parts, name, look, ring, top, thick) {
  const idx = earcut(ring.flat())
  for (let i = 0; i < idx.length; i += 3) {
    let [a, b, c] = [ring[idx[i]], ring[idx[i + 1]], ring[idx[i + 2]]]
    if (dist(a, b) >= dist(b, c) && dist(a, b) >= dist(a, c)) [a, c] = [c, a]
    else if (dist(a, c) >= dist(b, c)) [a, b] = [b, a]
    const L = dist(b, c), e = [(c[0] - b[0]) / L, (c[1] - b[1]) / L]
    const f = (a[0] - b[0]) * e[0] + (a[1] - b[1]) * e[1], foot = [b[0] + e[0] * f, b[1] + e[1] * f], h = dist(a, foot)
    if (h < 0.02) continue
    const up = [(a[0] - foot[0]) / h, (a[1] - foot[1]) / h, 0]
    for (const [p, back, l] of [[b, [e[0], e[1], 0], f], [c, [-e[0], -e[1], 0], L - f]]) {
      if (l < 0.02) continue
      parts.push({ name, ...look, wedge: true, size: [thick, h, l], at: [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2, top - thick / 2], right: x3(up, back), up, back })
    }
  }
}
const small = { collide: false, shadow: false }, trimOf = { collide: false }
function looks(s) {
  const wall = { material: { plaster: 'Plaster', brick: 'Brick', concrete: 'Concrete', stone: 'Limestone' }[s.wallMaterial] }
  return {
    wall: { ...wall, color: s.wall }, ground: { ...wall, color: s.ground }, trim: { material: 'Limestone', color: s.trim }, frame: { material: 'SmoothPlastic', color: s.frame },
    glass: { material: 'Glass', color: '#28323a', reflect: 0.18 }, lit: { material: 'Glass', color: '#8a7d68', reflect: 0.12 }, curtain: { material: 'Glass', color: '#a9a59a', reflect: 0.1 }, shop: { material: 'Glass', color: '#3a3833', reflect: 0.2 },
    door: { material: 'Wood', color: s.door }, iron: { material: 'Metal', color: '#26282b' }, pipe: { material: 'Metal', color: '#777b7e' }, base: { material: 'Granite', color: '#5d5a57' },
    roof: { material: s.roof === 'flat' ? 'Asphalt' : 'ClayRoofTiles', color: s.roof === 'flat' ? '#55565a' : s.roofColor }, chimney: { material: 'Brick', color: '#7a4636' }
  }
}
function window(F, m, r, a, b, z0, z1, { bars = true, glass } = {}) {
  const w = 0.07, back = -0.27, front = -0.21
  F.box('Frame', m.frame, a, b, back, front, z0, z1, small)
  const g = glass ?? m[r.pick(['glass', 'glass', 'glass', 'lit', 'curtain'])], c = (a + b) / 2, t = z0 + (z1 - z0) * 0.7
  const panes = bars ? [[a + w, c - w / 2, z0 + w, t - w / 2], [c + w / 2, b - w, z0 + w, t - w / 2], [a + w, c - w / 2, t + w / 2, z1 - w], [c + w / 2, b - w, t + w / 2, z1 - w]] : [[a + w, b - w, z0 + w, z1 - w]]
  for (const [u0, u1, y0, y1] of panes) F.box('Glass', g, u0, u1, front - 0.02, front + 0.012, y0, y1, small)
}
function balcony(F, m, a, b, z, low) {
  const u0 = a - 0.42, u1 = b + 0.42, rail = (n, ...q) => F.box(n, m.iron, ...q, small)
  F.box('BalconyFloor', m.base, u0, u1, 0, 0.95, z - 0.12, z + 0.03)
  for (const u of [a - 0.22, b + 0.08]) { F.box('Bracket', m.trim, u, u + 0.14, 0, 0.6, z - (low ? 0.27 : 0.34), z - 0.12, trimOf); if (!low) F.box('Bracket', m.trim, u, u + 0.14, 0, 0.3, z - 0.54, z - 0.34, trimOf) }
  const n = Math.max(2, Math.round((u1 - u0) / 0.16))
  for (let i = 0; i <= n; i++) { const u = u0 + 0.02 + ((u1 - u0 - 0.04) * i) / n; rail('Baluster', u - 0.012, u + 0.012, 0.9, 0.924, z + 0.03, z + 0.98) }
  rail('Rail', u0, u1, 0.885, 0.94, z + 0.98, z + 1.03); rail('Rail', u0, u1, 0.9, 0.924, z + 0.12, z + 0.15)
  for (const u of [u0, u1 - 0.03]) { rail('Rail', u, u + 0.04, 0, 0.94, z + 0.98, z + 1.03); for (let q = 0; q < 5; q++) rail('Baluster', u, u + 0.024, 0.1 + q * 0.16, 0.124 + q * 0.16, z + 0.03, z + 0.98) }
}
const total = s => s.groundHeight + s.floorHeight * (s.floors - 1)

function streetSide(F, L, s, m, r, signs, number) {
  const { bays: n, groundHeight: gh, floorHeight: fh, floors, windowWidth: ww, windowHeight: wh } = s, bw = L / n, H = total(s), balc = new Set(s.balconies.map(b => b.join())), lit = s.ornament > 0
  // ground floor
  const holes = []
  for (let i = 0; i < n;) {
    const gate = i === s.gate, wide = !gate && s.shops && i + 1 < n && i + 1 !== s.gate && bw < 3.4 ? 2 : 1, u0 = i * bw, u1 = (i + wide) * bw
    if (gate) { const w = Math.min(2.6, bw * 0.84), c = (u0 + u1) / 2; holes.push({ kind: 'gate', a: c - w / 2, b: c + w / 2, z0: 0, z1: Math.min(gh - 0.5, 3.6) }) }
    else if (s.shops) holes.push({ kind: 'shop', a: u0 + 0.32, b: u1 - 0.32, z0: 0.42, z1: gh - 0.92 })
    else { const w = Math.min(ww, bw * 0.8), c = (u0 + u1) / 2; holes.push({ kind: 'window', a: c - w / 2, b: c + w / 2, z0: 1.05, z1: Math.min(gh - 0.6, 1.05 + wh) }) }
    i += wide
  }
  let u = 0
  for (const h of holes) {
    F.box('Wall', m.ground, u, h.a, -T, 0, 0, gh); u = h.b
    if (h.z0 > 0) F.box('Wall', m.ground, h.a, h.b, -T, 0, 0, h.z0)
    F.box('Wall', m.ground, h.a, h.b, -T, 0, h.z1, gh)
    F.box('Backing', m.base, h.a, h.b, -T - 0.05, -0.29, h.z0, h.z1)
    if (h.kind === 'window') { window(F, m, r, h.a, h.b, h.z0, h.z1); F.box('Sill', m.trim, h.a - 0.1, h.b + 0.1, 0, 0.1, h.z0 - 0.09, h.z0, trimOf) }
    else if (h.kind === 'shop') {
      const sf = { material: 'Metal', color: '#232427' }, k = h.a + (h.b - h.a) * r.pick([0.34, 0.66])
      for (const [a, b] of [[h.a, k], [k, h.b]]) window(F, { ...m, frame: sf }, r, a, b, h.z0, h.z1, { bars: false, glass: m.shop })
      const text = signs.shift()
      F.box('SignBoard', { material: 'SmoothPlastic', color: r.pick(['#22282b', '#24382f', '#5b2426', '#c9c0a8']) }, h.a, h.b, 0.01, 0.09, h.z1 + 0.12, h.z1 + 0.62, { ...trimOf, text })
      if (r.next() < 0.3) F.slab('Awning', { material: 'Fabric', color: r.pick(['#6b2425', '#31493c', '#b5aa8d']) }, h.a, h.b, [1.15, h.z1 - 0.45], [0.05, h.z1 + 0.06], 0.03, trimOf)
    } else {
      const c = (h.a + h.b) / 2, d = -0.28
      F.box('Gate', m.door, h.a, h.b, d - 0.06, d, 0, h.z1)
      for (const [a, b] of [[h.a + 0.06, c - 0.03], [c + 0.03, h.b - 0.06]]) {
        for (const [y0, y1] of [[0.22, 0.95], [1.1, h.z1 - 0.95]]) { F.box('Panel', m.door, a + 0.08, b - 0.08, d, d + 0.03, y0, y1, small); F.box('Panel', { ...m.door, color: darker(s.door, 0.82) }, a + 0.18, b - 0.18, d + 0.03, d + 0.045, y0 + 0.1, y1 - 0.1, small) }
        F.box('Glass', m.glass, a + 0.08, b - 0.08, d, d + 0.02, h.z1 - 0.82, h.z1 - 0.1, small)
      }
      for (const q of [h.a - 0.16, h.b]) F.box('Trim', m.trim, q, q + 0.16, 0, 0.09, 0, h.z1 + 0.16, trimOf)
      F.box('Trim', m.trim, h.a, h.b, 0, 0.09, h.z1, h.z1 + 0.16, trimOf); F.box('Keystone', m.trim, c - 0.13, c + 0.13, 0, 0.15, h.z1 - 0.04, h.z1 + 0.28, trimOf)
      if (number) F.box('HouseNumber', { material: 'SmoothPlastic', color: '#1d3f78' }, h.b + 0.22, h.b + 0.56, 0, 0.02, 2.15, 2.43, { ...small, text: number })
    }
  }
  F.box('Wall', m.ground, u, L, -T, 0, 0, gh)
  for (const [a, b] of holes.reduce((l, h) => (h.kind === 'gate' ? [...l.slice(0, -1), [l.at(-1)[0], h.a - 0.16], [h.b + 0.16, L]] : l), [[0, L]])) F.box('Plinth', m.base, a, b, 0, 0.05, 0, 0.38, trimOf)
  if (floors > 1) { F.box('Band', m.trim, 0, L, 0, 0.14, gh - 0.16, gh, trimOf); if (lit) F.box('Band', m.trim, 0, L, 0, 0.08, gh - 0.26, gh - 0.16, trimOf) }
  // upper floors: full-height piers, then the pieces between windows
  if (floors > 1) {
    for (let i = 0; i <= n; i++) F.box('Pier', m.wall, i ? (i - 0.5) * bw + ww / 2 : 0, i < n ? (i + 0.5) * bw - ww / 2 : L, -T, 0, gh, H)
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * bw, a = c - ww / 2, b = c + ww / 2
      let from = gh
      for (let f = 1; f < floors; f++) {
        const z = gh + fh * (f - 1), door = balc.has(`${f},${i}`), z1 = z + 0.78 + wh > z + fh - 0.1 ? z + fh - 0.3 : z + 0.78 + wh, z0 = door ? z + 0.06 : z + 0.78, top = f === floors - 1
        F.box('Wall', m.wall, a, b, -T, 0, from, z0); from = z1
        window(F, m, r, a, b, z0, z1); F.box('Backing', m.base, a, b, -T - 0.05, -0.29, z0, z1)
        if (door) balcony(F, m, a, b, z, f === 1)
        else { F.box('Sill', m.trim, a - 0.14, b + 0.14, 0, 0.13, z0 - 0.09, z0, trimOf); if (s.ornament > 1 && f === 1) F.box('Panel', m.trim, a, b, 0, 0.03, z + 0.18, z0 - 0.2, trimOf) }
        if (s.surround) {
          const t = 0.13
          for (const q of [a - t, b]) F.box('Surround', m.trim, q, q + t, 0, 0.055, z0, z1 + t, trimOf)
          F.box('Surround', m.trim, a, b, 0, 0.055, z1, z1 + t, trimOf)
          if (lit && z1 + 0.42 < z + fh && (f === 1 || (s.ornament > 1 && !top))) {
            F.box('Hood', m.trim, a - t - 0.06, b + t + 0.06, 0, 0.17, z1 + 0.26, z1 + 0.34, trimOf)
            for (const q of [a - t, b + t - 0.11]) F.box('Bracket', m.trim, q, q + 0.11, 0, 0.12, z1 + t, z1 + 0.26, trimOf)
            if (s.ornament > 1 && f === 1 && (i % 2 === 0 || n < 5) && z1 + 0.62 < z + fh) F.gable('Pediment', m.trim, a - t - 0.06, b + t + 0.06, 0, 0.15, z1 + 0.34, 0.24, trimOf)
          } else if (lit) F.box('Keystone', m.trim, c - 0.08, c + 0.08, 0, 0.1, z1 - 0.02, Math.min(z1 + 0.24, z + fh), trimOf)
        }
      }
      F.box('Wall', m.wall, a, b, -T, 0, from, H)
    }
    if (lit) for (let f = 1; f < floors - 1; f++) F.box('Band', m.trim, 0, L, 0, 0.07, gh + fh * f - 0.08, gh + fh * f, trimOf)
  }
  F.box('Cornice', m.trim, 0, L, 0, lit ? 0.34 : 0.12, H - 0.17, H - 0.08, trimOf); F.box('Cornice', m.trim, 0, L, 0, lit ? 0.48 : 0.18, H - 0.08, H + 0.04, trimOf)
  if (lit) { F.box('Cornice', m.trim, 0, L, 0, 0.12, H - 0.46, H - 0.36, trimOf); const step = s.ornament > 1 ? 0.45 : 0.7; for (let q = 0.2; q < L - 0.2; q += step) F.box('Block', m.trim, q, q + 0.14, 0, 0.29, H - 0.34, H - 0.17, small) }
  F.box('DrainPipe', m.pipe, L - 0.2, L - 0.09, 0.05, 0.16, 0.1, H - 0.17, small)
}
function plainSide(F, L, s, m, r) {
  const H = total(s), n = Math.floor(L / 3.4), ww = Math.min(1.1, s.windowWidth)
  F.box('Wall', m.wall, 0, L, -T, 0, 0, H)
  for (let f = 0; f < s.floors; f++) for (let i = 0; i < n; i++) {
    const c = (i + 0.5) * (L / n), z0 = f ? s.groundHeight + s.floorHeight * (f - 1) + 0.85 : 1.2, z1 = z0 + Math.min(1.5, s.floorHeight - 1.2)
    F.box('Frame', m.frame, c - ww / 2, c + ww / 2, 0, 0.03, z0, z1, small)
    for (const [a, b] of [[c - ww / 2 + 0.07, c - 0.035], [c + 0.035, c + ww / 2 - 0.07]]) F.box('Glass', m[r.pick(['glass', 'glass', 'curtain'])], a, b, 0.02, 0.045, z0 + 0.07, z1 - 0.07, small)
    F.box('Sill', m.trim, c - ww / 2 - 0.08, c + ww / 2 + 0.08, 0, 0.1, z0 - 0.07, z0, small)
  }
}
function depthOf(b, e) {
  const p = [e.a[0] + (e.t[0] * e.L) / 2 - e.out[0] * 0.2, e.a[1] + (e.t[1] * e.L) / 2 - e.out[1] * 0.2]
  let d = 0
  while (d < 40 && inside([p[0] - e.out[0] * d, p[1] - e.out[1] * d], b.ring)) d += 0.5
  return d
}
function roof(F, L, s, m, r, depth, parts, ring) {
  const H = total(s)
  cover(parts, 'Roof', s.roof === 'flat' ? m.roof : { material: 'Metal', color: '#6c6f72' }, ring, H + 0.05, 0.3)
  if (s.roof === 'flat' || L < 4) return
  const gable = depth < 17, run = gable ? depth / 2 : 4.2, h = gable ? Math.min(4.2, run * 0.62) : 2.6
  F.slab('RoofTiles', m.roof, 0, L, [0.5, H + 0.04], [-run, H + h], 0.14)
  const side = (d0, d1, flip) => { for (const u of [0, L - 0.2]) parts.push({ name: 'GableWall', ...m.wall, wedge: true, size: [0.2, h - 0.12, Math.abs(d1 - d0)], at: F.at(u + 0.1, (d0 + d1) / 2, H + h / 2 - 0.06), right: flip ? F.t : neg(F.t), up: UP, back: flip ? F.n : neg(F.n) }) }
  side(0, -run, false)
  if (gable) { F.slab('RoofTiles', m.roof, 0, L, [-run, H + h], [-depth - 0.3, H + 0.04], 0.14); side(-run, -depth, true) } else F.box('RoofTop', m.wall, 0, L, -run - 0.2, -run, H, H + h - 0.05)
  F.box('Ridge', m.roof, 0, L, -run - 0.12, -run + 0.12, H + h - 0.04, H + h + 0.08, small)
  if (s.dormers && s.bays > 3) for (let i = 1; i < s.bays - 1; i += 2) {
    const c = ((i + 0.5) * L) / s.bays, z = H + 0.25
    F.box('Dormer', m.wall, c - 0.6, c + 0.6, -2.4, -0.55, z, z + 1.3); F.box('Frame', m.frame, c - 0.45, c + 0.45, -0.55, -0.52, z + 0.2, z + 1.2, small); F.box('Glass', m.glass, c - 0.38, c + 0.38, -0.53, -0.505, z + 0.27, z + 1.13, small)
    F.gable('DormerRoof', m.roof, c - 0.74, c + 0.74, -2.8, -0.42, z + 1.3, 0.5, trimOf)
  }
  for (let q = 0, k = 1 + Math.floor(r.next() * 2); q < k; q++) { const u = 0.8 + r.next() * Math.max(0.1, L - 2.6); F.box('Chimney', m.chimney, u, u + 0.9, -run - 0.9, -run - 0.35, H, H + h + 1.1); F.box('ChimneyTop', m.base, u - 0.06, u + 0.96, -run - 0.96, -run - 0.29, H + h + 1.1, H + h + 1.2) }
}
export function building(b, s, { signs = [], number = null } = {}) {
  const parts = [], m = looks(s), r = dice(`${b.id}/parts`), fronts = b.edges.filter(e => e.street !== null).sort((x, y) => y.L - x.L), main = fronts[0]
  for (const e of b.edges) {
    const F = new Side(parts, e)
    if (e === main || (e.street !== null && e.L >= 1.8)) {
      const q = e === main ? s : { ...s, bays: Math.max(1, Math.round((s.bays * e.L) / main.L)), gate: -1, balconies: [] }
      q.windowWidth = Math.min(s.windowWidth, (e.L / q.bays) * 0.8)
      streetSide(F, e.L, q, m, r, e === main ? signs : [], e === main ? number : null)
    } else if (e.free > 3 && e.L > 5) plainSide(F, e.L, s, m, r)
    else F.box('Wall', m.wall, 0, e.L, -Math.min(T, e.L), 0, 0, total(s))
  }
  const e = main ?? [...b.edges].sort((x, y) => y.L - x.L)[0]
  roof(new Side(parts, e), e.L, s, m, r, depthOf(b, e), parts, b.ring)
  return parts
}
export function streetObject(o) {
  const parts = [], F = new Side(parts, { a: o.at, t: o.t ?? [1, 0], out: o.out ?? [0, -1] }), iron = { material: 'Metal', color: '#26282b' }, wood = { material: 'WoodPlanks', color: '#7d5534' }
  const mid = (n, l, w, z0, z1, x) => F.box(n, l, -w / 2, w / 2, -w / 2, w / 2, z0, z1, x)
  if (o.kind === 'street_lamp') { mid('Base', iron, 0.32, 0, 0.7); mid('Post', iron, 0.18, 0.7, 1); mid('Post', iron, 0.1, 1, 4.2); mid('Holder', iron, 0.3, 4.2, 4.3, small); mid('Lamp', { material: 'Glass', color: '#fff1d0' }, 0.34, 4.3, 4.8, { ...small, light: true }); mid('Cap', iron, 0.46, 4.8, 4.88, small); mid('Cap', iron, 0.22, 4.88, 5.02, small) }
  else if (o.kind === 'bench') { for (let q = 0; q < 4; q++) F.box('Slat', wood, -0.9, 0.9, -0.25 + q * 0.13, -0.14 + q * 0.13, 0.43, 0.47); for (let q = 0; q < 3; q++) F.box('Slat', wood, -0.9, 0.9, -0.31, -0.28, 0.56 + q * 0.13, 0.66 + q * 0.13); for (const u of [-0.75, 0.7]) { F.box('Leg', iron, u, u + 0.05, -0.28, 0.25, 0, 0.43); F.box('Leg', iron, u, u + 0.05, -0.34, -0.28, 0, 0.95) } }
  else if (o.kind === 'waste_basket') { mid('Bin', iron, 0.42, 0.05, 0.9); mid('Lid', iron, 0.46, 0.9, 0.96) }
  else mid('Bollard', iron, 0.14, 0, 0.95)
  return parts
}
