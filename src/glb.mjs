// Writes one binary glTF file, the format Studio's importer reads. Y is up and one unit is one stud.
const LIMIT = 19_500 // a Roblox mesh can have at most 20,000 triangles
export class Glb {
  constructor(scale) { this.k = scale; this.bin = []; this.size = 0; this.nodes = []; this.meshes = []; this.views = []; this.acc = []; this.triangles = 0 }
  view(typed, target) { const b = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength), pad = (4 - (b.length % 4)) % 4; this.views.push({ buffer: 0, byteOffset: this.size, byteLength: b.length, target }); this.bin.push(b, Buffer.alloc(pad)); this.size += b.length + pad; return this.views.length - 1 }
  accessor(o) { this.acc.push(o); return this.acc.length - 1 }
  // Adds one group of faces. Its own middle becomes the pivot. Returns name, middle and size in studs for the setup script.
  add(name, g) {
    const out = []
    for (let from = 0, part = 0; from < g.idx.length; from += LIMIT * 3, part++) {
      const idx = g.idx.slice(from, from + LIMIT * 3), map = new Map(), P = [], N = [], C = [], I = []
      for (const i of idx) {
        let j = map.get(i)
        if (j === undefined) { map.set(i, j = P.length / 3); P.push(g.pos[i * 3] * this.k, g.pos[i * 3 + 2] * this.k, -g.pos[i * 3 + 1] * this.k); N.push(g.nor[i * 3], g.nor[i * 3 + 2], -g.nor[i * 3 + 1]); C.push(...[0, 1, 2].map(q => Math.round(g.col[i * 3 + q] * 65535)), 65535) }
        I.push(j)
      }
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
      P.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v) })
      const mid = lo.map((v, i) => (v + hi[i]) / 2), n = P.length / 3, pos = Float32Array.from(P, (v, i) => v - mid[i % 3]), a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity]
      pos.forEach((v, i) => { a[i % 3] = Math.min(a[i % 3], v); b[i % 3] = Math.max(b[i % 3], v) })
      const attributes = {
        POSITION: this.accessor({ bufferView: this.view(pos, 34962), componentType: 5126, count: n, type: 'VEC3', min: a, max: b }),
        NORMAL: this.accessor({ bufferView: this.view(Float32Array.from(N), 34962), componentType: 5126, count: n, type: 'VEC3' }),
        COLOR_0: this.accessor({ bufferView: this.view(Uint16Array.from(C), 34962), componentType: 5123, normalized: true, count: n, type: 'VEC4' })
      }
      const wide = n > 65535, indices = this.accessor({ bufferView: this.view(wide ? Uint32Array.from(I) : Uint16Array.from(I), 34963), componentType: wide ? 5125 : 5123, count: I.length, type: 'SCALAR' }), full = part ? `${name}_p${part + 1}` : name
      this.meshes.push({ name: full, primitives: [{ attributes, indices, material: 0 }] }); this.nodes.push({ name: full, mesh: this.meshes.length - 1, translation: mid }); this.triangles += I.length / 3
      out.push({ name: full, mid, size: hi.map((v, i) => v - lo[i]) })
    }
    return out
  }
  toBuffer(copyright) {
    return pack({ asset: { version: '2.0', generator: 'streetsmith', copyright }, scene: 0, scenes: [{ nodes: this.nodes.map((_, i) => i) }], nodes: this.nodes, meshes: this.meshes, materials: [{ name: 'vertex', pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 0.9 } }], accessors: this.acc, bufferViews: this.views, buffers: [{ byteLength: this.size }] }, this.bin, this.size)
  }
}
export function pack(content, bin, size) {
  const json = Buffer.from(JSON.stringify(content)), j = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]), head = Buffer.alloc(20), mid = Buffer.alloc(8), total = 20 + j.length + (size ? 8 + size : 0)
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(total, 8); head.writeUInt32LE(j.length, 12); head.writeUInt32LE(0x4e4f534a, 16); mid.writeUInt32LE(size, 0); mid.writeUInt32LE(0x004e4942, 4)
  return Buffer.concat(size ? [head, j, mid, ...bin] : [head, j])
}
