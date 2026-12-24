// Real ground heights. Mapterhorn collects open national height models (in Poland the 1 m laser model of GUGiK)
// in public files. Only the few tiles that the area needs are read. No account, no key.
import { gunzipSync } from 'node:zlib'
import decode, { init } from '@jsquash/webp/decode.js'
import WASM from '@jsquash/webp/codec/dec/webp_dec.wasm'
import { get } from './overture.mjs'
import { tileId, directory } from './pmtiles.mjs'

const HOST = 'https://s3.us-west-2.amazonaws.com/us-west-2.opendata.source.coop/mapterhorn/mapterhorn/'
const SIZE = 512
export const FINE = 13 // tiles from this zoom on come from laser or aerial surveys, below it is a 30 m satellite model

async function open(name) {
  const read = async (from, length) => Buffer.from(await (await get(HOST + name, { Range: `bytes=${from}-${from + length - 1}` })).arrayBuffer())
  let head
  try { head = await read(0, 16384) } catch (e) { if (e.status === 404 || e.status === 403) return null; throw e }
  if (head.toString('latin1', 0, 7) !== 'PMTiles') return null
  const at = p => Number(head.readBigUInt64LE(p)), unpack = b => (head[97] === 2 ? gunzipSync(b) : b), root = directory(unpack(head.subarray(at(8), at(8) + at(16)))), leaves = new Map()
  return {
    top: head[101],
    async tile(z, x, y) {
      const id = tileId(z, x, y)
      let dir = root
      for (let depth = 0; depth < 4; depth++) {
        const e = dir.findLast(e => e.id <= id)
        if (!e) return null
        if (e.run) return id < e.id + e.run ? read(at(56) + e.offset, e.length) : null
        if (!leaves.has(e.offset)) leaves.set(e.offset, read(at(40) + e.offset, e.length).then(b => directory(unpack(b))))
        dir = await leaves.get(e.offset)
      }
      return null
    }
  }
}
let ready
async function pixels(webp) {
  globalThis.ImageData ??= class { constructor(data, width, height) { Object.assign(this, { data, width, height }) } }
  await (ready ??= WebAssembly.compile(WASM).then(m => init(m)))
  const { data, width } = await decode(webp.buffer.slice(webp.byteOffset, webp.byteOffset + webp.length))
  if (width !== SIZE) throw new Error('The height map has an unexpected tile size')
  return Float32Array.from({ length: SIZE * SIZE }, (_, i) => data[i * 4] * 256 + data[i * 4 + 1] + data[i * 4 + 2] / 256 - 32768)
}

// A square grid of heights in centimetres, in the same metres as the rest of the map.
export async function fetchHeight([w, s, e, n], { margin = 50, log = () => {} } = {}) {
  const lon0 = (w + e) / 2, lat0 = (s + n) / 2, kx = 111320 * Math.cos((lat0 * Math.PI) / 180), rx = ((e - w) / 2) * kx + margin, ry = ((n - s) / 2) * 111250 + margin
  const step = Math.max(rx, ry) > 330 ? 2 : 1, W = Math.ceil((2 * rx) / step) + 1, H = Math.ceil((2 * ry) / step) + 1
  const pixel = (x, y, z) => { const k = 2 ** z * SIZE, lat = ((lat0 + y / 111250) * Math.PI) / 180; return [((lon0 + x / kx + 180) / 360) * k - 0.5, ((1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2) * k - 0.5] }
  const files = new Map(), file = name => { if (!files.has(name)) files.set(name, open(name)); return files.get(name) }
  for (const z of [16, 15, 14, 13, 12]) {
    const [x0, y0] = pixel(-rx, ry, z), [x1, y1] = pixel(rx + step, -ry - step, z), tiles = new Map(), T = v => Math.floor(v / SIZE), jobs = []
    for (let x = T(x0); x <= T(x1 + 1); x++) for (let y = T(y0); y <= T(y1 + 1); y++) jobs.push((async () => {
      const f = await file(z >= FINE ? `6-${x >> (z - 6)}-${y >> (z - 6)}.pmtiles` : 'planet.pmtiles'), t = f && f.top >= z ? await f.tile(z, x, y) : null
      if (t) tiles.set(`${x},${y}`, await pixels(t))
    })())
    await Promise.all(jobs)
    if (tiles.size < jobs.length) continue
    const px = (x, y) => tiles.get(`${T(x)},${T(y)}`)[(y - T(y) * SIZE) * SIZE + (x - T(x) * SIZE)], v = new Float32Array(W * H)
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const [x, y] = pixel(-rx + i * step, -ry + j * step, z), a = Math.floor(x), b = Math.floor(y), p = x - a, q = y - b
      v[j * W + i] = (px(a, b) * (1 - p) + px(a + 1, b) * p) * (1 - q) + (px(a, b + 1) * (1 - p) + px(a + 1, b + 1) * p) * q
    }
    const low = v.reduce((a, b) => Math.min(a, b)), high = v.reduce((a, b) => Math.max(a, b))
    if (low < -500 || high > 9000 || high - low > 600) throw new Error('The height map of this area is damaged')
    log(`height: ${low.toFixed(1)} to ${high.toFixed(1)} m above sea level`)
    return { x0: -rx, y0: -ry, step, w: W, h: H, base: low, zoom: z, cm: Buffer.from(Uint16Array.from(v, q => Math.round((q - low) * 100)).buffer).toString('base64') }
  }
  log('height: no data here, the ground stays flat')
  return null
}
