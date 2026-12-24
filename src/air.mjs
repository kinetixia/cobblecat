// Pictures from above: open aerial photos where a country gives them away, and Sentinel-2 satellite pictures everywhere.
import { inflateSync } from 'node:zlib'
import jpeg from 'jpeg-js'
import { get } from './overture.mjs'
import { inside, area } from './layout.mjs'
import { png } from './paint.mjs'

const S2 = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
// Longitude and latitude to metres in the zone that Sentinel-2 uses there.
export function utm([lon, lat]) {
  const zone = Math.floor((lon + 180) / 6) + 1, r = Math.PI / 180, f = lat * r, l = (lon - (zone * 6 - 183)) * r, a = 6378137, e2 = 0.00669437999014, p2 = e2 / (1 - e2), s = Math.sin(f), c = Math.cos(f), N = a / Math.sqrt(1 - e2 * s * s), T = Math.tan(f) ** 2, C = p2 * c * c, A = c * l
  const M = a * ((1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256) * f - ((3 * e2) / 8 + (3 * e2 ** 2) / 32 + (45 * e2 ** 3) / 1024) * Math.sin(2 * f) + ((15 * e2 ** 2) / 256 + (45 * e2 ** 3) / 1024) * Math.sin(4 * f) - ((35 * e2 ** 3) / 3072) * Math.sin(6 * f))
  const x = 500000 + 0.9996 * N * (A + ((1 - T + C) * A ** 3) / 6 + ((5 - 18 * T + T * T + 72 * C - 58 * p2) * A ** 5) / 120), y = 0.9996 * (M + N * Math.tan(f) * (A * A / 2 + ((5 - T + 9 * C + 4 * C * C) * A ** 4) / 24 + ((61 - 58 * T + T * T + 600 * C - 330 * p2) * A ** 6) / 720))
  return { zone, x, y: lat < 0 ? y + 1e7 : y }
}
export function square([lon, lat]) {
  const { zone, x, y } = utm([lon, lat])
  return [zone, 'CDEFGHJKLMNPQRSTUVWXX'[Math.floor((lat + 80) / 8)], ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ'][(zone - 1) % 3][Math.floor(x / 1e5) - 1] + 'ABCDEFGHJKLMNPQRSTUV'[(Math.floor(y / 1e5) + (zone % 2 ? 0 : 5)) % 20]]
}
const range = async (url, a, n) => Buffer.from(await (await get(url, { Range: `bytes=${a}-${a + n - 1}` })).arrayBuffer())
// Cuts a window out of a tiled TIFF on the web, reading only the tiles it needs.
async function crop(url, x0, y0, x1, y1) {
  const h = await range(url, 0, 65536), at = h.readUInt32LE(4), T = {}, size = { 1: 1, 2: 1, 3: 2, 4: 4, 12: 8 }
  if (h.toString('latin1', 0, 2) !== 'II' || h.readUInt16LE(2) !== 42) throw new Error('Not the kind of picture that was expected')
  for (let i = 0; i < h.readUInt16LE(at); i++) { const o = at + 2 + i * 12, type = h.readUInt16LE(o + 2), n = h.readUInt32LE(o + 4), long = n * (size[type] ?? 1) > 4, from = long ? h.readUInt32LE(o + 8) : o + 8, need = from + n * size[type], b = need <= h.length ? h : null, src = b ?? await range(url, from, n * size[type]), z = b ? from : 0; if (size[type]) T[h.readUInt16LE(o)] = Array.from({ length: n }, (_, k) => { const q = z + k * size[type]; return type === 3 ? src.readUInt16LE(q) : type === 4 ? src.readUInt32LE(q) : type === 12 ? src.readDoubleLE(q) : src[q] }) }
  const [W, H, tw, th, m] = [T[256][0], T[257][0], T[322][0], T[323][0], T[33550][0]], X = T[33922][3], Y = T[33922][4], c0 = Math.max(0, Math.floor((x0 - X) / m)), c1 = Math.min(W, Math.ceil((x1 - X) / m)), r0 = Math.max(0, Math.floor((Y - y1) / m)), r1 = Math.min(H, Math.ceil((Y - y0) / m)), n = T[277][0], out = { w: c1 - c0, h: r1 - r0, x: X + c0 * m, y: Y - r0 * m, m }
  if (out.w <= 0 || out.h <= 0) return null
  if (![8, 32946].includes(T[259][0]) || (T[284]?.[0] ?? 1) !== 1) throw new Error('Not the kind of picture that was expected')
  out.px = new Uint8Array(out.w * out.h * 3)
  for (let ty = Math.floor(r0 / th); ty * th < r1; ty++) for (let tx = Math.floor(c0 / tw); tx * tw < c1; tx++) {
    const i = ty * Math.ceil(W / tw) + tx, d = inflateSync(await range(url, T[324][i], T[325][i]))
    if (T[317]?.[0] === 2) for (let y = 0; y < th; y++) for (let x = n; x < tw * n; x++) d[y * tw * n + x] = (d[y * tw * n + x] + d[y * tw * n + x - n]) & 255
    for (let y = Math.max(r0, ty * th); y < Math.min(r1, (ty + 1) * th); y++) for (let x = Math.max(c0, tx * tw); x < Math.min(c1, (tx + 1) * tw); x++) for (let k = 0; k < 3; k++) out.px[((y - r0) * out.w + x - c0) * 3 + k] = d[((y - ty * th) * tw + x - tx * tw) * n + k]
  }
  return out
}
// The clearest summer picture of one year.
async function summer(box, year, months) {
  const mid = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], [zone, band, sq] = square(mid), a = utm([box[0], box[1]]), b = utm([box[2], box[3]]), found = []
  const lists = await Promise.all(months.map(async m => [...(await (await get(`${S2}?list-type=2&delimiter=/&prefix=sentinel-s2-l2a-cogs/${zone}/${band}/${sq}/${year}/${m}/`)).text()).matchAll(/<Prefix>([^<]+_L2A\/)<\/Prefix>/g)].map(q => q[1])))
  await Promise.all(lists.flat().map(async p => { try { const id = p.split('/').at(-2), info = await (await get(`${S2}${p}${id}.json`)).json(); found.push({ url: `${S2}${p}TCI.tif`, id, cloud: info.properties['eo:cloud_cover'], date: info.properties.datetime.slice(0, 10) }) } catch { /* some days have no description */ } }))
  for (const s of found.filter(s => s.cloud < 40).sort((x, y) => x.cloud - y.cloud).slice(0, 5)) {
    const p = await crop(s.url, a.x, a.y, b.x, b.y)
    if (!p) continue
    let bad = 0; for (let i = 0; i < p.px.length; i += 3) if (Math.min(p.px[i], p.px[i + 1], p.px[i + 2]) > 225 || p.px[i] + p.px[i + 1] + p.px[i + 2] === 0) bad++
    if (bad * 3 / p.px.length < 0.03) return { ...p, ...s }
  }
  return null
}
export async function satellite(box, then, { log = () => {}, now = new Date() } = {}) {
  const months = box[1] < 0 ? [1, 2, 12] : [6, 7, 8], last = now.getUTCMonth() > 7 ? now.getUTCFullYear() : now.getUTCFullYear() - 1, from = Math.max(2018, Math.min(last - 1, then)), [a, b] = await Promise.all([summer(box, from, months), summer(box, last, months)])
  if (!b) throw new Error('No clear satellite picture was found')
  log(`satellite: ${b.date}${a ? ` and ${a.date}` : ''}`)
  return { now: b, then: a }
}
// Where the ground looks different: 10 m squares whose colour moved much more than the picture as a whole.
export function changes({ now, then }, project) {
  if (!then || now.w !== then.w || now.h !== then.h) return []
  const n = now.w * now.h, mean = p => [0, 1, 2].map(k => { let s = 0; for (let i = 0; i < n; i++) s += p.px[i * 3 + k]; return s / n }), A = mean(then), B = mean(now), d = Array.from({ length: n }, (_, i) => Math.hypot(...[0, 1, 2].map(k => now.px[i * 3 + k] / B[k] - then.px[i * 3 + k] / A[k]))), sorted = [...d].sort((x, y) => x - y), limit = Math.max(0.6, sorted[Math.floor(n / 2)] * 3.5), out = [], seen = new Set()
  for (let i = 0; i < n; i++) if (d[i] > limit && !seen.has(i)) {
    const heap = [i], cells = []; seen.add(i)
    while (heap.length) { const q = heap.pop(); cells.push(q); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = (q % now.w) + x, r = Math.floor(q / now.w) + y, j = r * now.w + c; if (c >= 0 && r >= 0 && c < now.w && r < now.h && d[j] > limit && !seen.has(j)) { seen.add(j); heap.push(j) } } }
    if (cells.length > 1) { const x = cells.reduce((s, q) => s + (q % now.w) + 0.5, 0) / cells.length, y = cells.reduce((s, q) => s + Math.floor(q / now.w) + 0.5, 0) / cells.length; out.push({ at: project(x / now.w, y / now.h).map(Math.round), squares: cells.length }) }
  }
  return out.sort((x, y) => y.squares - x.squares)
}

// Open aerial photos by country. The person can name any other open WMS service.
export const PHOTOS = [{ name: 'Główny Urząd Geodezji i Kartografii', box: [14.1, 49, 24.2, 54.9], url: 'https://mapy.geoportal.gov.pl/wss/service/PZGIK/ORTO/WMS/HighResolution', spare: 'https://mapy.geoportal.gov.pl/wss/service/PZGIK/ORTO/WMS/StandardResolution', layer: 'Raster' }]
export async function photo(box, { url, layer, name } = {}) {
  const own = url ? { url, layer, name: name ?? new URL(url).host } : PHOTOS.find(p => box[0] > p.box[0] && box[1] > p.box[1] && box[2] < p.box[2] && box[3] < p.box[3])
  if (!own) return null
  if (new URL(own.url).protocol !== 'https:') throw new Error('The photo service must use https')
  const merc = ([lon, lat]) => [(lon * 20037508.342789244) / 180, Math.log(Math.tan(((90 + lat) * Math.PI) / 360)) * 6378137], a = merc([box[0], box[1]]), b = merc([box[2], box[3]]), metres = (b[0] - a[0]) * Math.cos((box[1] * Math.PI) / 180), w = Math.min(4000, Math.round(metres / 0.12)), h = Math.round((w * (b[1] - a[1])) / (b[0] - a[0]))
  const ask = async from => { const u = new URL(from); for (const [k, v] of Object.entries({ SERVICE: 'WMS', REQUEST: 'GetMap', VERSION: '1.3.0', LAYERS: own.layer, STYLES: '', CRS: 'EPSG:3857', BBOX: [...a, ...b].join(','), WIDTH: w, HEIGHT: h, FORMAT: 'image/jpeg' })) u.searchParams.set(k, v); const r = await get(u, {}); if (!/jpe?g/.test(r.headers.get('content-type') ?? '')) throw new Error(`The photo service sent no picture: ${(await r.text()).replace(/<[^>]+>/g, ' ').trim().slice(0, 160)}`); const d = jpeg.decode(Buffer.from(await r.arrayBuffer()), { maxMemoryUsageInMB: 1024 }); return d }
  const blank = d => { let s = 0; for (let i = 0; i < d.data.length; i += 4000) if (d.data[i] > 250 && d.data[i + 1] > 250 && d.data[i + 2] > 250) s++; return s / (d.data.length / 4000) > 0.5 }
  let d = await ask(own.url).catch(e => { if (own.spare && e.status) return null; throw e })
  if (own.spare && (!d || blank(d))) d = await ask(own.spare)
  if (blank(d)) return null
  const px = new Uint8Array(d.width * d.height * 3); for (let i = 0; i < d.width * d.height; i++) for (let k = 0; k < 3; k++) px[i * 3 + k] = d.data[i * 4 + k]
  return { px, w: d.width, h: d.height, m: metres / d.width, credit: own.name }
}
// The usual colour of a roof: the middle value of the points well inside its outline, without deep shade.
export function roofs(p, buildings, pixel) {
  const out = {}
  for (const b of buildings) {
    const at = [0, 1].map(k => b.ring.reduce((s, q) => s + q[k], 0) / b.ring.length), ring = b.ring.map(q => pixel(q.map((v, k) => at[k] + (v - at[k]) * 0.8))), xs = ring.map(q => q[0]), ys = ring.map(q => q[1]), C = []
    if (area(b.ring) < 25) continue
    const step = Math.max(1, Math.floor((Math.max(...xs) - Math.min(...xs)) / 40))
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(p.h, Math.max(...ys)); y += step) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x < Math.min(p.w, Math.max(...xs)); x += step) if (inside([x, y], ring)) { const o = (y * p.w + x) * 3, c = [p.px[o], p.px[o + 1], p.px[o + 2]]; C.push(c) }
    if (C.length < 20) continue
    const L = C.map(c => c[0] + c[1] + c[2]).sort((x, y) => x - y), lo = L[Math.floor(L.length * 0.35)], hi = L[Math.floor(L.length * 0.9)], Q = C.filter(c => { const s = c[0] + c[1] + c[2]; return s >= lo && s <= hi }), mid = [0, 1, 2].map(k => Q.map(c => c[k]).sort((x, y) => x - y)[Q.length >> 1])
    out[b.id] = '#' + mid.map(v => Math.round(v * 0.86).toString(16).padStart(2, '0')).join('')
  }
  return out
}
// Numbers in the picture, five by seven points each.
const DIGIT = { 0: '0e11131519110e', 1: '040c040404040e', 2: '0e11010204081f', 3: '1f02040201110e', 4: '02060a121f0202', 5: '1f101e0101110e', 6: '0608101e11110e', 7: '1f010204080808', 8: '0e11110e11110e', 9: '0e11110f01020c', '-': '0000001f000000', ',': '00000000060204', m: '00001a15151515' }
// The picture with the outlines of the map on it. Numbers on houses belong to the printed list, numbers on the grid are metres.
export function drawing(p, l, { up = 1, grid = 20, pixel, list }) {
  const W = p.w * up, H = p.h * up, px = new Uint8Array(W * H * 4), at = q => pixel(q).map(v => v * up), dot = (x, y, c, a = 1) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; for (let k = 0; k < 3; k++) px[o + k] = px[o + k] * (1 - a) + c[k] * a }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = (Math.floor(y / up) * p.w + Math.floor(x / up)) * 3, o = (y * W + x) * 4; px[o] = p.px[s]; px[o + 1] = p.px[s + 1]; px[o + 2] = p.px[s + 2]; px[o + 3] = 255 }
  const line = (a, b, c, w = 1, k = 1) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1; for (let i = 0; i <= n; i++) for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) dot(a[0] + ((b[0] - a[0]) * i) / n + u, a[1] + ((b[1] - a[1]) * i) / n + v, c, k) }
  const text = (s, x, y, z, c) => { const w = s.length * 6 * z; for (let j = -z; j < 8 * z; j++) for (let i = -z; i < w; i++) dot(x + i, y + j, [0, 0, 0], 0.65); [...s].forEach((ch, n) => { for (let r = 0; r < 7; r++) { const bits = parseInt(DIGIT[ch].slice(r * 2, r * 2 + 2), 16); for (let q = 0; q < 5; q++) if (bits & (16 >> q)) for (let i = 0; i < z; i++) for (let j = 0; j < z; j++) dot(x + (n * 6 + q) * z + i, y + r * z + j, c) } }) }
  const [w, s, e, n] = l.extent
  for (let x = Math.ceil(w / grid) * grid; x < e; x += grid) { line(at([x, s]), at([x, n]), [255, 255, 255], 1, 0.3); text(`${x}`, at([x, n])[0] + 3, 4, 1, [255, 255, 255]) }
  for (let y = Math.ceil(s / grid) * grid; y < n; y += grid) { line(at([w, y]), at([e, y]), [255, 255, 255], 1, 0.3); text(`${y}`, 3, at([w, y])[1] + 3, 1, [255, 255, 255]) }
  for (const b of l.buildings) { const c = b.street ? [255, 210, 40] : [90, 220, 255], r = b.ring.map(at); r.forEach((q, i) => line(q, r[(i + 1) % r.length], c, 2, 0.9)) }
  list.forEach((b, i) => { const q = at([0, 1].map(k => b.ring.reduce((t, v) => t + v[k], 0) / b.ring.length)); text(String(i + 1), q[0] - 6, q[1] - 7, 2, [255, 210, 40]) })
  return png({ px, W, H })
}
// Our own houses as a file for Google Earth, to compare by eye. Nothing may be traced or read back from there.
export function outlines(l) {
  const safe = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]), high = b => Math.round((b.height ?? (b.style?.floors ?? 1) * 3.4) * 10) / 10
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>cobblecat</name><description>${safe(l.credit ?? '© OpenStreetMap contributors, Overture Maps Foundation')}</description><Style id="h"><LineStyle><color>ff28d2ff</color><width>2</width></LineStyle><PolyStyle><color>4028d2ff</color></PolyStyle></Style>${l.buildings.map(b => `<Placemark><name>${safe(b.number ?? b.name ?? '')}</name><description>${safe(b.id)}, map ${safe(b.seen ?? 'without a date')}</description><styleUrl>#h</styleUrl><Polygon><extrude>1</extrude><altitudeMode>relativeToGround</altitudeMode><outerBoundaryIs><LinearRing><coordinates>${[...b.ring, b.ring[0]].map(p => [...l.project.back(p).map(v => v.toFixed(7)), high(b)].join(',')).join(' ')}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>`).join('')}</Document></kml>\n`
}
