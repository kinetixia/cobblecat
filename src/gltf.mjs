// The street for browsers and other engines: metres, y up, real materials with textures, and separate simple shapes for collision.
import earcut from 'earcut'
import { house } from './house.mjs'
import { ground, kit, placements, footing, fences, BODY } from './street.mjs'
import { collision, CREDIT, extent, facade } from './plan.mjs'
import { SURFACES, surface } from './textures.mjs'
import { Mesh } from './mesh.mjs'
import { patrol } from './patrol.mjs'
import { picture } from './paint.mjs'
import { MeshoptEncoder } from 'meshoptimizer'
import { pack } from './glb.mjs'
import LETTERS from './letters.json' with { type: 'json' }

// Which surface and which look every group of faces gets. Small open parts (frames, lamps, cars, signs) show from both sides, so nobody can look through them.
const LOOK = {
  wall: ['plaster'], trim: ['plaster', { roughnessFactor: 0.8 }, { doubleSided: true }], brick: ['brick'], concrete: ['concrete'], limestone: ['concrete'], roof: ['roof'], cap: ['metal'], glass: [null, { roughnessFactor: 0.07, metallicFactor: 0.25 }, { doubleSided: true }],
  metal: [null, { roughnessFactor: 0.45, metallicFactor: 0.5 }, { doubleSided: true }], wood: ['wood'], asphalt: ['asphalt'], stone: ['stone'], pavement: ['pavement', {}, { doubleSided: true }], kerb: ['concrete', {}, { doubleSided: true }], paint: [null, { roughnessFactor: 0.75 }], grass: ['grass', {}, { doubleSided: true }], leaf: [null, { roughnessFactor: 0.75 }, { doubleSided: true }], twig: [null, { roughnessFactor: 0.9 }, { doubleSided: true }], red: [null, { roughnessFactor: 0.4 }, { emissiveFactor: [1, 0.05, 0.03], extensions: { KHR_materials_emissive_strength: { emissiveStrength: 6 } } }], amber: [null, { roughnessFactor: 0.4 }, { emissiveFactor: [1, 0.42, 0.06], extensions: { KHR_materials_emissive_strength: { emissiveStrength: 9 } } }], light: [null, { roughnessFactor: 0.4 }, { emissiveFactor: [0.5, 0.42, 0.28] }], sign: [null, { roughnessFactor: 0.6 }, { doubleSided: true }],
  window: ['/windows', { roughnessFactor: 0.08, metallicFactor: 0.2 }, { doubleSided: true }], lit: ['/windows', { roughnessFactor: 0.08, metallicFactor: 0.2 }, { emissiveFactor: [0.35, 0.35, 0.35], doubleSided: true }], shop: ['/shops', { roughnessFactor: 0.8 }, { emissiveFactor: [0.3, 0.3, 0.3], doubleSided: true }], mark: ['/marks', { roughnessFactor: 0.95 }, { alphaMode: 'BLEND' }],
  pane: [null, { roughnessFactor: 0.04, metallicFactor: 0.9, baseColorFactor: [0.75, 0.8, 0.82, 0.16] }, { alphaMode: 'BLEND', doubleSided: true }], carpaint: [null, { roughnessFactor: 0.32, metallicFactor: 0.25 }, { doubleSided: true }], cloth: [null, { roughnessFactor: 0.9 }, { doubleSided: true }]
}
await MeshoptEncoder.ready
const UNIT = 512 // steps of a packed texture coordinate in one repeat
export class Gltf {
  // light: smaller numbers that browsers read well. Without it every engine that knows glTF 2.0 can read the file.
  // origin: everything is written relative to this point. pictures: false leaves the textures out, the names stay.
  constructor({ light = true, origin = [0, 0, 0], pictures = true } = {}) { this.light = light; this.origin = origin; this.pictures = pictures; this.bin = []; this.size = 0; this.nodes = []; this.meshes = []; this.views = []; this.acc = []; this.materials = []; this.textures = []; this.images = []; this.known = new Map(); this.triangles = 0; this.plain = 0 }
  view(typed, target, stride) { const b = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength), pad = (4 - (b.length % 4)) % 4; this.views.push({ buffer: 0, byteOffset: this.size, byteLength: b.length, ...(target && { target }), ...(stride && { byteStride: stride }) }); this.bin.push(b, Buffer.alloc(pad)); this.size += b.length + pad; return this.views.length - 1 }
  // Numbers of one mesh, packed for the way to the browser. The loader of three.js unpacks them.
  pack(typed, count, target, stride) {
    if (!this.light) return this.view(typed, target)
    const raw = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength), size = raw.length / count, mode = target === 34963 ? 'TRIANGLES' : 'ATTRIBUTES', b = Buffer.from(MeshoptEncoder.encodeGltfBuffer(raw, count, size, mode)), pad = (4 - (b.length % 4)) % 4
    this.views.push({ buffer: 1, byteOffset: this.plain, byteLength: raw.length, target, ...(stride && { byteStride: stride }), extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: this.size, byteLength: b.length, byteStride: size, count, mode } } })
    this.bin.push(b, Buffer.alloc(pad)); this.size += b.length + pad; this.plain += raw.length + ((4 - (raw.length % 4)) % 4)
    return this.views.length - 1
  }
  picture(data, mimeType = 'image/jpeg') { this.images.push({ bufferView: this.view(data), mimeType }); this.textures.push({ source: this.images.length - 1, sampler: 0 }); return this.textures.length - 1 }
  material(kind) {
    if (this.known.has(kind)) return this.known.get(kind)
    const [name, pbr = {}, more = {}] = LOOK[kind], s = this.pictures && name && SURFACES[name], drawn = this.pictures && name?.[0] === '/', m = { name: kind, ...more, pbrMetallicRoughness: { metallicFactor: s?.metal ?? 0, roughnessFactor: s?.rough ?? 0.9, ...pbr } }
    if (s) {
      let t = this.known.get(`/${name}`)
      if (!t) { const { tone, bumps } = surface(name); this.known.set(`/${name}`, t = [this.picture(tone), this.picture(bumps)]) }
      const scale = this.light ? { extensions: { KHR_texture_transform: { scale: [1 / UNIT, 1 / UNIT] } } } : {}
      m.pbrMetallicRoughness.baseColorTexture = { index: t[0], ...scale }; m.normalTexture = { index: t[1], ...scale }
    }
    if (drawn) { if (!this.known.has(name)) { const p = picture(name.slice(1)); this.known.set(name, this.picture(p.data, p.type)) } m.pbrMetallicRoughness.baseColorTexture = { index: this.known.get(name) }; if (more.emissiveFactor) m.emissiveTexture = { index: this.known.get(name) } }
    this.materials.push(m); this.known.set(kind, this.materials.length - 1)
    return this.materials.length - 1
  }
  node(n, parent) { this.nodes.push(n); const i = this.nodes.length - 1; if (parent !== undefined) (this.nodes[parent].children ??= []).push(i); return i }
  // One mesh of one material. Returns its node, whose place is the middle of the mesh.
  mesh(name, kind, g) {
    const n = g.pos.length / 3, idx = Uint32Array.from(g.idx), order = this.light ? MeshoptEncoder.reorderMesh(idx, true, false)[0] : null, sort = (a, k) => { if (!order) return a; const b = new a.constructor(a.length); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) b[order[i] * k + j] = a[i * k + j]; return b }, P = new Float32Array(n * 3), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], tex = SURFACES[LOOK[kind][0]]?.size
    for (let i = 0; i < n; i++) { P[i * 3] = g.pos[i * 3]; P[i * 3 + 1] = g.pos[i * 3 + 2]; P[i * 3 + 2] = -g.pos[i * 3 + 1]; for (let k = 0; k < 3; k++) { const v = P[i * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v } }
    const mid = lo.map((v, k) => (v + hi[k]) / 2), half = Math.max(0.01, ...lo.map((v, k) => (hi[k] - v) / 2)), attributes = {}, node = { name, translation: mid.map((v, k) => v - this.origin[k]) }
    if (this.light) {
      const p = new Int16Array(n * 4), a = [32767, 32767, 32767], b = [-32767, -32767, -32767]
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = Math.round(((P[i * 3 + k] - mid[k]) / half) * 32767); p[i * 4 + k] = v; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v }
      attributes.POSITION = this.acc.push({ bufferView: this.pack(sort(p, 4), n, 34962, 8), componentType: 5122, normalized: true, count: n, type: 'VEC3', min: a, max: b }) - 1; node.scale = [half, half, half]
      const N = new Int8Array(n * 4), c = new Uint8Array(n * 4)
      for (let i = 0; i < n; i++) { N[i * 4] = Math.round(g.nor[i * 3] * 127); N[i * 4 + 1] = Math.round(g.nor[i * 3 + 2] * 127); N[i * 4 + 2] = Math.round(-g.nor[i * 3 + 1] * 127); for (let k = 0; k < 3; k++) c[i * 4 + k] = Math.round(g.col[i * 3 + k] * 255); c[i * 4 + 3] = 255 }
      attributes.NORMAL = this.acc.push({ bufferView: this.pack(sort(N, 4), n, 34962, 4), componentType: 5120, normalized: true, count: n, type: 'VEC3' }) - 1; attributes.COLOR_0 = this.acc.push({ bufferView: this.pack(sort(c, 4), n, 34962), componentType: 5121, normalized: true, count: n, type: 'VEC4' }) - 1
    } else {
      const p = P.map((v, i) => v - mid[i % 3]), a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity], N = new Float32Array(n * 3), c = new Uint16Array(n * 4)
      p.forEach((v, i) => { const k = i % 3; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v })
      for (let i = 0; i < n; i++) { N[i * 3] = g.nor[i * 3]; N[i * 3 + 1] = g.nor[i * 3 + 2]; N[i * 3 + 2] = -g.nor[i * 3 + 1]; for (let k = 0; k < 3; k++) c[i * 4 + k] = Math.round(g.col[i * 3 + k] * 65535); c[i * 4 + 3] = 65535 }
      attributes.POSITION = this.acc.push({ bufferView: this.view(p, 34962), componentType: 5126, count: n, type: 'VEC3', min: a, max: b }) - 1; attributes.NORMAL = this.acc.push({ bufferView: this.view(N, 34962), componentType: 5126, count: n, type: 'VEC3' }) - 1; attributes.COLOR_0 = this.acc.push({ bufferView: this.view(c, 34962), componentType: 5123, normalized: true, count: n, type: 'VEC4' }) - 1
    }
    if (g.uv.length) attributes.TEXCOORD_0 = this.acc.push({ bufferView: this.pack(sort(Uint16Array.from(g.uv, v => Math.round(v * 65535)), 2), n, 34962), componentType: 5123, normalized: true, count: n, type: 'VEC2' }) - 1
    else if (tex) {
      // The texture is laid over the real size: along the wall and up, or east and north on the ground.
      const T = new Float32Array(n * 2)
      for (let i = 0; i < n; i++) {
        const x = g.pos[i * 3], y = g.pos[i * 3 + 1], z = g.pos[i * 3 + 2], a = g.nor[i * 3], b = g.nor[i * 3 + 1], c = g.nor[i * 3 + 2], l = Math.hypot(a, b)
        let u = x, v = y
        if (l > (kind === 'roof' ? 0.05 : 0.45)) { u = (-b * x + a * y) / l; v = -c * ((a / l) * x + (b / l) * y) + l * z }
        T[i * 2] = u / tex[0]; T[i * 2 + 1] = -v / tex[1]
      }
      // Whole repeats are taken off face by face, which changes nothing to the eye and keeps the numbers small.
      for (let i = 0; i < g.idx.length;) {
        const first = g.idx[i]; let last = first, u0 = Infinity, v0 = Infinity
        for (; i < g.idx.length && g.idx[i] === first; i += 3) last = g.idx[i + 2]
        for (let k = first; k <= last; k++) { u0 = Math.min(u0, T[k * 2]); v0 = Math.min(v0, T[k * 2 + 1]) }
        for (let k = first; k <= last; k++) { T[k * 2] -= Math.floor(u0); T[k * 2 + 1] -= Math.floor(v0) }
      }
      const t = this.light ? Uint16Array.from(T, v => Math.min(65535, Math.round(v * UNIT))) : T
      attributes.TEXCOORD_0 = this.acc.push({ bufferView: this.pack(sort(t, 2), n, 34962), componentType: this.light ? 5123 : 5126, count: n, type: 'VEC2' }) - 1
    }
    const wide = n > 65535, indices = this.acc.push({ bufferView: this.pack(wide ? idx : Uint16Array.from(idx), idx.length, 34963), componentType: wide ? 5125 : 5123, count: g.idx.length, type: 'SCALAR' }) - 1
    this.meshes.push({ name, primitives: [{ attributes, indices, material: this.material(kind) }] }); this.triangles += g.idx.length / 3; node.mesh = this.meshes.length - 1
    return node
  }
  group(name, mesh, extras, parent) { const i = this.node({ name, ...(extras && { extras }) }, parent); for (const [k, g] of Object.entries(mesh.groups)) if (g.idx.length) this.node(this.mesh(`${name}_${k}`, k, g), i); return i }
  toBuffer(extras) {
    const child = new Set(this.nodes.flatMap(n => n.children ?? [])), used = this.light && this.meshes.length ? ['EXT_meshopt_compression', 'KHR_mesh_quantization', ...(this.textures.length ? ['KHR_texture_transform'] : [])] : [], soft = ['amber', 'red'].some(k => this.known.has(k)) ? ['KHR_materials_emissive_strength'] : [], some = (k, v) => v.length && { [k]: v }
    return pack({ asset: { version: '2.0', generator: 'cobblecat', copyright: CREDIT }, ...((used.length || soft.length) && { extensionsUsed: [...used, ...soft] }), ...(used.length && { extensionsRequired: used }), scene: 0, scenes: [{ nodes: this.nodes.map((_, i) => i).filter(i => !child.has(i)), extras }], ...some('nodes', this.nodes), ...some('meshes', this.meshes), ...some('materials', this.materials), ...some('textures', this.textures), ...some('images', this.images), ...(this.textures.length && { samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }] }), ...some('accessors', this.acc), ...some('bufferViews', this.views), ...(this.size && { buffers: [{ byteLength: this.size }, ...(this.plain ? [{ byteLength: this.plain, extensions: { EXT_meshopt_compression: { fallback: true } } }] : [])] }) }, this.bin, this.size)
  }
}
// Letters as flat shapes, so signs look the same in every engine.
function write(m, { text, at, t, w, h, dark }) {
  const L = [...text].map(c => LETTERS[c] ?? LETTERS[c.normalize('NFD')[0]] ?? LETTERS['-']), long = L.reduce((s, l) => s + l[0], 0), k = Math.min(h / 1000, (w * 0.92) / long)
  let x = -(long * k) / 2
  for (const [step, rings] of L) {
    const R = rings.map(r => Array.from({ length: r.length / 2 }, (_, i) => [r[i * 2], r[i * 2 + 1]])).map(r => ({ r, a: r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - p[1] * q[0] }, 0) })), outer = Math.sign(R.reduce((b, q) => (Math.abs(q.a) > Math.abs(b.a) ? q : b), { a: 0 }).a)
    const within = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c }
    for (const o of R.filter(q => Math.sign(q.a) === outer)) {
      const holes = R.filter(q => Math.sign(q.a) !== outer && within(q.r[0], o.r)), pts = [o, ...holes].flatMap(q => q.r), starts = []; let n = o.r.length; for (const q of holes) { starts.push(n); n += q.r.length }
      const f = earcut(pts.flat(), starts), P = i => { const u = x + pts[i][0] * k, z = (pts[i][1] - 340) * k; return [at[0] + t[0] * u, at[1] + t[1] * u, at[2] + z] }
      for (let i = 0; i < f.length; i += 3) { const [a, b, c] = [pts[f[i]], pts[f[i + 1]], pts[f[i + 2]]], left = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0; m.face('sign', (left ? [f[i], f[i + 1], f[i + 2]] : [f[i], f[i + 2], f[i + 1]]).map(P), dark ? '#23201c' : '#ece6d7') }
    }
    x += step * k
  }
}
const WALLS = { plaster: 'wall', brick: 'brick', concrete: 'concrete', stone: 'limestone' }, TILE = 64
const r3 = v => Math.round(v * 1000) / 1000, Y = p => [r3(p[0]), r3(p[2]), r3(-p[1])], spin = deg => { const a = (deg * Math.PI) / 360; return [0, r3(Math.sin(a)), 0, r3(Math.cos(a))] }
export const middle = b => [0, 1].map(k => b.ring.reduce((s, p) => s + p[k], 0) / b.ring.length)
// The same turn, then leaned with the slope: how much the ground climbs to the east and to the north.
export const stand = (deg, lean) => {
  if (!lean) return spin(deg)
  const [, sy, , cy] = spin(deg), n = [-lean[0], 1, lean[1]], l = Math.hypot(...n), k = Math.sqrt((1 + 1 / l) / 2), x = n[2] / l / (2 * k), z = -n[0] / l / (2 * k)
  return [x * cy - z * sy, k * sy, z * cy + x * sy, k * cy].map(v => +v.toFixed(5))
}
const solidNode = ({ name, position, rotation, ...extras }) => ({ name, translation: position, rotation, extras })
export const propInfo = n => { const b = BODY[n].map(r3); return { tag: 'prop', kind: n.replace(/\d|_.*/, ''), surface: n.startsWith('tree') || n === 'bench' || n.startsWith('cafe') || n === 'cafe' ? 'Wood' : 'Metal', box: b, boxCenter: [0, r3(b[1] / 2), 0] } }
// One house: close, from far away, and the boxes that stop players.
export function raise(b, l, lang) {
  const o = facade(b, l, lang), ready = m => { const w = WALLS[b.style.wallMaterial]; if (w !== 'wall' && m.groups.wall) { m.groups[w] = m.groups.wall; delete m.groups.wall } m.lift(b.base); return m }, h = house(b, b.style, o)
  b.doors = h.doors
  for (const t of h.texts) write(h.mesh, { ...t, at: t.at.map((v, k) => v + (t.n[k] ?? 0) * 0.02) })
  // Measured rooftop volumes, shared by both levels of detail.
  const distant = house(b, b.style, { ...o, far: true }).mesh
  for(const part of b.parts??[]){
    const base=Math.max(h.height,part.min)
    if(part.height<=base+0.1) continue
    for(const mesh of [h.mesh,distant]){
      mesh.flat('roof',part.ring,part.holes,part.height,b.style.roofColor)
      for (const ring of [part.ring,...part.holes]) ring.forEach((p,i)=>{
        const q=ring[(i+1)%ring.length]
        mesh.face('wall',[[...p,base],[...q,base],[...q,part.height],[...p,part.height]],b.style.wall)
      })
    }
  }
  const deep = Math.max(0, ...b.edges.flatMap(e => { const n = Math.ceil(e.L / 3); return Array.from({ length: n + 1 }, (_, i) => b.base - l.ground.walk([e.a[0] + (e.t[0] * e.L * i) / n + e.out[0] * 0.3, e.a[1] + (e.t[1] * e.L * i) / n + e.out[1] * 0.3])) })) + 0.5, name = b.number ? `${o.street} ${b.number}` : `Building ${b.id.slice(0, 8)}`
  b.stairs = h.stairs.map(({ a, b: e, wide }) => ({ a: [a[0], a[1], a[2] + b.base], b: [e[0], e[1], e[2] + b.base], wide }))
  const stop = crooked => collision(b, h.height + deep, crooked).map(c => ({ name, position: Y([...c.at, b.base + (h.height - deep) / 2]), rotation: spin(c.turn), tag: 'building', surface: { plaster: 'Plaster', brick: 'Brick', concrete: 'Concrete', stone: 'Limestone' }[b.style.wallMaterial], box: c.size.map(r3) }))
  return { b, tall: h.height, near: ready(h.mesh), far: ready(distant), walls: () => stop(true), solids: [...b.stairs.map(ramp), ...stop(false)] }
}
// A block whose top face goes through `at`, turned and climbing along its two sides.
function tilted(c, tag, surface, thick) {
  const a = (c.turn * Math.PI) / 180, R = [Math.cos(a), c.climb[0], -Math.sin(a)], B = [Math.sin(a), c.climb[1], Math.cos(a)], unit = v => { const q = Math.hypot(...v); return v.map(e => e / q) }, cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], x = unit(R), y = unit(cross(B, R)), z = cross(x, y), top = [c.at[0], c.at[2], -c.at[1]]
  return { name: tag, position: top.map((v, k) => r3(v - (y[k] * thick) / 2)), rotation: quaternion(x, y, z).map(v => +v.toFixed(5)), tag, surface, box: [r3(c.size[0]), thick, r3(c.size[1])] }
}
// Steps are walked on as a slope, so nobody gets stuck on their edges.
const ramp = ({ a, b, wide }) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return tilted({ at: [0, 1, 2].map(k => (a[k] + b[k]) / 2), size: [Math.hypot(L, b[2] - a[2]), wide], turn: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, climb: [(b[2] - a[2]) / L, 0] }, 'ground', 'Concrete', 0.3) }
// Tilted blocks that follow the ground, 1 m thick. Their top face is what feet and wheels touch.
export function slabs(l, box, { thick = 1, sector } = {}) {
  const slab = (c, tag, surface) => tilted(c, tag, surface, thick)
  const feet = footing(l, box, sector)
  const stops = fences(l).filter(({ a, b }) => [a, b].every(p => p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3])).map(({ kind, a, b, z, w, top }) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), wide = Math.max(0.1, 2 * w); return { name: kind, position: Y([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (z - 0.3 + top) / 2]), rotation: spin((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI), tag: 'building', surface: { fence: 'Metal', hedge: 'Grass' }[kind] ?? 'Concrete', box: [r3(L), r3(top - z + 0.3), r3(wide)] } })
  return [...feet.roads.map(c => slab(c, 'road', c.stone ? 'Cobblestone' : 'Asphalt')), ...feet.tiles.map(c => slab(c, 'ground', 'Pavement')), ...stops]
}
// Sends the patrol through a part of the map: houses from raise(), ground in tiles, blocks and objects that stand there.
// It repairs them in place and gives back the objects that may stay.
export function tend(l, box, { houses, ground: map, cell, tiles, places, own = () => true, ...more }) {
  const parts = kit({ names: [...new Set(places.map(p => p[0]))] }), turn = q => { const [x, y, z, w] = q; return v => { const t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]] } }
  const props = places.map(p => { const at = () => { const t = propAt(p); return { tag: 'prop', name: p[0], position: t.position, rotation: t.rotation, box: BODY[p[0]].map(v => v * p[5]) } }, spinner = turn(stand(p[4], p[6])); return { p, mesh: parts[p[0]], move: (x, y, z) => { const v = spinner([x * p[5], z * p[5], -y * p[5]]); return [v[0] + p[1], -v[2] + p[2], v[1] + p[3]] }, get at() { return p.slice(1, 4) }, solid: at(), own: own([p[1], p[2]]), set(z) { p[3] = z; this.solid = at(); return true } } })
  const grounds = [...map].map(([k, mesh]) => ({ mesh, has: p => cell(p.slice(0, 2)) === k })), out = patrol({ l, box, houses: houses.map(h => Object.assign(h, { mesh: h.near, own: own(middle(h.b)) })), grounds, tiles, props, walls: h => h.walls(), block: (c, tag, surface) => tilted(c, tag, surface, 1), ...more })
  return { places: places.filter((_, i) => !props[i].gone), report: out.report }
}
// What a game wants to know about the whole map.
export function about(l, box, name, draft) {
  // A good place to start: on the street, as near the middle of the map as possible, looking along it the longer way.
  const mid = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]; let p, q, best = Infinity
  for (const { line } of l.streets) for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], d = [b[0] - a[0], b[1] - a[1]], long = Math.hypot(...d) || 1, t = Math.max(0, Math.min(1, ((mid[0] - a[0]) * d[0] + (mid[1] - a[1]) * d[1]) / long ** 2)), at = [a[0] + d[0] * t, a[1] + d[1] * t], far = Math.hypot(at[0] - mid[0], at[1] - mid[1])
    if (far < best) { best = far; p = at; const k = (t > 0.5 ? -4 : 4) / long; q = [at[0] + d[0] * k, at[1] + d[1] * k] }
  }
  return { name, ...(draft && { draft }), credit: CREDIT, latitude: l.latitude, longitude: l.longitude, seaLevel: r3(l.ground.zero), start: Y([...p, l.ground.road(p)]), look: Y([...q, l.ground.road(q)]), box: [r3(box[0]), r3(-box[3]), r3(box[2]), r3(-box[1])] }
}
export const propAt = ([n, x, y, z, turn, size, lean]) => ({ shape: n, position: Y([x, y, z]), rotation: stand(turn, lean), scale: [size, size, size].map(r3) })
// These throw no shadow.
const LYING = ['pavement', 'asphalt', 'stone', 'grass', 'paint', 'sign', 'mark', 'pane']
// Every small object once, close and from far away, and one patch of every material with its pictures.
export function kitFile(names, kinds, light = true) {
  const G = new Gltf({ light })
  for (const low of [false, true]) for (const [n, m] of Object.entries(kit({ far: low, names }))) if (names.includes(n)) {
    const lo = [0, 0, 0], hi = [0, 0, 0]; for (const q of Object.values(m.groups)) q.pos.forEach((v, i) => { if (v < lo[i % 3]) lo[i % 3] = v; if (v > hi[i % 3]) hi[i % 3] = v })
    const i = G.node({ name: low ? `${n}-far` : n, extras: { ...propInfo(n), size: r3(Math.max(...hi.map((v, k) => v - lo[k]))) } }); for (const [k, q] of Object.entries(m.groups)) G.node(G.mesh(`${n}_${k}`, k, q), i)
  }
  // A loader only reads materials that some mesh uses, so each one lies on a triangle of no size.
  for (const k of kinds) { const m = new Mesh(), drawn = LOOK[k][0]?.[0] === '/'; m.face(k, [[0, 0, 0], [0.01, 0, 0], [0.01, 0.01, 0]], '#ffffff', 1, drawn ? [[0, 0], [0, 0], [0, 0]] : null); m.groups[k].pos.fill(0); G.node({ ...G.mesh(k, k, m.groups[k]), name: `look:${k}` }) }
  for (const m of G.materials) if (LYING.includes(m.name)) m.extras = { cast: false }
  return G.toBuffer({ credit: CREDIT })
}
export function city(l, { lang = 'pl', name = 'City', light = true, cars, draft = false, check = true, log } = {}) {
  const box = extent(l), G = new Gltf({ light }), F = new Gltf({ light }), S = new Gltf({ light }), near = new Map(), far = new Map()
  const cell = p => p.map((v, k) => Math.floor((v - box[k]) / TILE)).join('_'), houses = l.buildings.map(b => raise(b, l, lang)), floor = ground(l, box), tiles = slabs(l, box)
  let places = placements(l, box, l.buildings, { cars }), report = null
  if (check) ({ places, report } = tend(l, box, { houses, ground: floor, cell, tiles, places, log }))
  for (const h of houses) {
    const key = cell(middle(h.b)), add = (map, m) => { if (!map.has(key)) map.set(key, new Mesh()); map.get(key).join(m) }
    add(near, h.near); add(far, h.far); for (const c of h.solids) S.node(solidNode(c))
  }
  const list = m => [...m].sort((a, b) => (a[0] < b[0] ? -1 : 1))
  for (const [k, m] of list(near)) G.group(`near_${k}`, m, { solid: false })
  for (const [k, m] of floor) G.group(`ground_${k}`, m, { solid: false })
  for (const [k, m] of list(far)) F.group(`near_${k}`, m, { solid: false })
  const used = new Set(places.map(p => p[0]))
  for (const [g, low] of [[G, false], [F, true]]) {
    const parts = {}
    for (const [n, m] of Object.entries(kit({ far: low, names: [...used] }))) if (used.has(n)) parts[n] = Object.entries(m.groups).map(([k, q]) => g.mesh(`${n}_${k}`, k, q))
    const once = new Set()
    for (const [n, x, y, z, turn, size, lean] of places) {
      if (low && once.has(n)) continue // the far file needs each object only once
      once.add(n)
      const i = g.node(low ? { name: n } : { name: n, translation: Y([x, y, z]), rotation: stand(turn, lean), ...(size !== 1 && { scale: [size, size, size].map(r3) }), extras: propInfo(n) })
      for (const p of parts[n]) g.node({ ...p }, i)
    }
  }
  for (const c of tiles) S.node(solidNode(c))
  const extras = about(l, box, name, draft)
  return { main: G.toBuffer(extras), far: F.toBuffer(extras), solid: S.toBuffer(extras), report, stats: { buildings: l.buildings.length, triangles: G.triangles, far: F.triangles, meshes: G.meshes.length, props: places.length, solids: S.nodes.length } }
}
function quaternion(x, y, z) {
  const t = x[0] + y[1] + z[2]
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4] }
  if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s] }
  if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s] }
  const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]
}
