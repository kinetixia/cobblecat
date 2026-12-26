// Open pictures taken in the street (Panoramax and Wikimedia Commons), so that the look of a house comes from a photo and not from a guess.
import jpeg from 'jpeg-js'
import { get } from './overture.mjs'

const API = 'https://api.panoramax.xyz/api/search', REACH = 45
const open = /^(CC-BY-SA|CC-BY|CC0|etalab|LO-|ODbL)/i
const turn = a => ((((a + 180) % 360) + 360) % 360) - 180
const middle = e => [e.a[0] + (e.t[0] * e.L) / 2, e.a[1] + (e.t[1] * e.L) / 2]

export async function search(box, project, request = get) {
  const features = new Map(), out = [], seen = new Set()
  let url = `${API}?bbox=${box.map(v => v.toFixed(6)).join(',')}&limit=500`
  while (url && !seen.has(url) && seen.size < 20) {
    seen.add(url)
    let page
    try { page = await (await request(url)).json() }
    catch (e) { if (!features.size) throw e; break }
    for (const f of page.features ?? []) features.set(f.id, f)
    const next = page.links?.find(link => link.rel === 'next')?.href
    url = next ? new URL(next, url).href : null
    if (url && new URL(url).origin !== new URL(API).origin) break
  }
  for (const f of features.values()) {
    const p = f.properties ?? {}, lens = p['pers:interior_orientation'] ?? {}, link = f.assets?.[lens.field_of_view === 360 ? 'hd' : 'sd']?.href
    if (!link || new URL(link).protocol !== 'https:' || !open.test(p.license ?? '') || f.geometry?.type !== 'Point') continue
    out.push({ id: f.id, at: project(f.geometry.coordinates), url: link, facing: Number.isFinite(p['view:azimuth']) ? p['view:azimuth'] : null, round: lens.field_of_view === 360, fov: lens.field_of_view ?? 65, date: String(p.datetime ?? '').slice(0, 10), author: f.providers?.at(-1)?.name ?? 'unknown', licence: p.license, page: `https://api.panoramax.xyz/#focus=pic&pic=${encodeURIComponent(f.id)}` })
  }
  return out
}
// Wikimedia Commons says where a picture was taken but rarely which way it looks, so these are matched by eye, from the title.
const plain = t => String(t ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().slice(0, 120)
// The address of a 960 pixel wide copy, which is far lighter than the original.
export function smaller(url, width = Infinity) {
  const u = url.split('?')[0]
  return width > 960 && u.includes('/wikipedia/commons/') ? `${u.replace('/wikipedia/commons/', '/wikipedia/commons/thumb/')}/960px-${u.split('/').at(-1)}` : u
}
export async function commons(box, project, radius) {
  const u = new URL('https://commons.wikimedia.org/w/api.php')
  for (const [k, v] of Object.entries({ action: 'query', format: 'json', generator: 'geosearch', ggscoord: `${(box[1] + box[3]) / 2}|${(box[0] + box[2]) / 2}`, ggsradius: Math.max(10, Math.round(radius)), ggsnamespace: 6, ggslimit: 50, prop: 'imageinfo|coordinates', colimit: 50, iiprop: 'url|extmetadata|mime|size' })) u.searchParams.set(k, v)
  const { query } = await (await get(u.href, { 'User-Agent': 'open-map-client/1.0' })).json(), out = []
  for (const p of Object.values(query?.pages ?? {})) {
    const i = p.imageinfo?.[0], m = i?.extmetadata ?? {}, c = p.coordinates?.[0], licence = plain(m.LicenseShortName?.value)
    if (!c || i.mime !== 'image/jpeg' || !/^(CC|Public domain)/i.test(licence)) continue
    out.push({ title: plain(p.title.replace(/^File:|\.jpe?g$/gi, '')), at: project([c.lon, c.lat]).map(Math.round), url: smaller(i.url, i.width), full: i.size < 15e6 ? i.url : null, date: (plain(m.DateTimeOriginal?.value).match(/\d{4}(-\d\d-\d\d)?/) ?? [''])[0], author: plain(m.Artist?.value) || 'unknown', licence, page: i.descriptionurl })
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : -1))
}
// Which picture shows which house: close, in front of the wall, and inside the frame.
const cross = (a, b, c, d) => { const s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return s(a, b, c) !== s(a, b, d) && s(c, d, a) !== s(c, d, b) }
export function match(l, pictures, each = 2) {
  const out = [], hidden = (p, m, own) => l.buildings.some(b => b.id !== own && b.ring.some((q, i) => cross(p, m, q, b.ring[(i + 1) % b.ring.length])))
  for (const b of l.buildings.filter(b => b.street && !b.far)) {
    const found = []
    for (const p of pictures) for (const e of b.edges.filter(e => e.street !== null)) {
      const m = middle(e), v = [m[0] - p.at[0], m[1] - p.at[1]], d = Math.hypot(...v), front = -(v[0] * e.out[0] + v[1] * e.out[1]) / (d || 1), to = (Math.atan2(v[0], v[1]) * 180) / Math.PI
      if (d < 4 || d > REACH || front < 0.35 || p.facing === null || hidden(p.at, m, b.id)) continue
      const off = Math.abs(turn(to - p.facing))
      if (!p.round && off > p.fov / 2 - 5) continue
      found.push({ building: b.id, number: b.number ?? null, picture: p, to: ((to % 360) + 360) % 360, d, wide: 2 * Math.atan2(e.L / 2 * front, d) * 180 / Math.PI, score: d / front + (p.round ? 0 : off / 4) - Number(p.date.slice(0, 4) || 2000) * 2 })
    }
    const best = new Map()
    for (const f of found.sort((x, y) => x.score - y.score)) if (!best.has(f.picture.id)) best.set(f.picture.id, f)
    out.push(...[...best.values()].slice(0, each))
  }
  return out
}
// A straight view out of a round picture, looking at one house.
export function view(p, to, facing, wide, W = 900, H = 900) {
  const out = new Uint8Array(W * H * 4), f = W / 2 / Math.tan((wide * Math.PI) / 360), up = (14 * Math.PI) / 180, cu = Math.cos(up), su = Math.sin(up)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x - W / 2, Y = H / 2 - y, fwd = f * cu - Y * su, high = f * su + Y * cu, lon = turn(to - facing) + (Math.atan2(X, fwd) * 180) / Math.PI, lat = Math.atan2(high, Math.hypot(X, fwd))
    const u = Math.floor((((lon / 360 + 0.5) % 1) + 1) % 1 * p.width), v = Math.min(p.height - 1, Math.floor((0.5 - lat / Math.PI) * p.height)), s = (v * p.width + u) * 4, o = (y * W + x) * 4
    out[o] = p.data[s]; out[o + 1] = p.data[s + 1]; out[o + 2] = p.data[s + 2]; out[o + 3] = 255
  }
  return Buffer.from(jpeg.encode({ data: out, width: W, height: H }, 88).data)
}
// Downloads the pictures. Returns the files and an index with the author and the licence of every one.
export async function photos(l, box, { log = () => {}, most = 40, titled = 12 } = {}) {
  const radius = Math.min(500, l.project([box[2], box[3]])[1]), [A, B] = await Promise.allSettled([search(box, l.project), commons(box, l.project, radius)]), found = A.value ?? [], other = (B.value ?? []).slice(0, titled), pairs = match(l, found).slice(0, most), files = [], index = [], cache = new Map()
  if (A.reason && B.reason) throw new Error(`No street pictures could be loaded: ${A.reason.message}`)
  for (const [name, r] of [['Panoramax', A], ['Wikimedia Commons', B]]) if (r.reason) log(`${name} did not answer: ${r.reason.message}`)
  log(`${found.length} pictures on Panoramax, showing ${new Set(pairs.map(p => p.building)).size} of these houses. ${B.value?.length ?? 0} pictures on Wikimedia Commons.`)
  const load = async (url, headers) => { if (new URL(url).protocol !== 'https:') throw new Error('not an https address'); return Buffer.from(await (await get(url, headers)).arrayBuffer()) }
  for (const m of pairs) {
    const p = m.picture
    try {
      if (!cache.has(p.id)) { const raw = await load(p.url); cache.set(p.id, p.round ? jpeg.decode(raw, { useTArray: true, maxMemoryUsageInMB: 2048, maxResolutionInMP: 200 }) : raw) }
      const name = `${m.number ? String(m.number).replace(/[^\p{L}\p{N}]+/gu, '-') : m.building.slice(0, 8)}-${p.id.slice(0, 8)}.jpg`, d = cache.get(p.id)
      files.push([name, p.round ? view(d, m.to, p.facing, Math.max(60, Math.min(100, m.wide * 1.4))) : d])
      index.push({ file: name, building: m.building, number: m.number, metres: Math.round(m.d), date: p.date, author: p.author, licence: p.licence, page: p.page })
    } catch (e) { log(`${p.page}: ${e.message}`) }
  }
  const agent = { 'User-Agent': 'open-map-client/1.0' }
  let small = true, lost = 0
  for (const [i, p] of other.entries()) {
    if (lost > 1) break
    try {
      let raw = small ? await load(p.url, agent).catch(() => { small = false }) : null
      if (!raw && p.full) raw = await load(p.full, agent)
      if (!raw) continue
      const name = `commons-${i + 1}.jpg`; files.push([name, raw]); index.push({ file: name, building: null, title: p.title, at: p.at, date: p.date, author: p.author, licence: p.licence, page: p.page })
    } catch (e) { lost++; log(`${p.title}: ${e.message}`) }
  }
  return { files, index }
}
