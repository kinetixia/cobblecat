// Reads one small area from the public Overture Maps files, without an account or a key.
import { parquetMetadataAsync, parquetReadObjects } from 'hyparquet'
import { compressors } from 'hyparquet-compressors'

const HOST = 'https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/'
const LAYERS = {
  building: ['buildings', ['id', 'geometry', 'bbox', 'names', 'height', 'num_floors', 'facade_color', 'facade_material', 'roof_shape', 'roof_color', 'class', 'subtype', 'is_underground', 'sources']],
  building_part: ['buildings', ['id','building_id','geometry','bbox','height','min_height','num_floors','roof_color','facade_color']],
  segment: ['transportation', ['id', 'geometry', 'bbox', 'names', 'class', 'subtype','width_rules','road_surface','speed_limits','prohibited_transitions','road_flags']],
  infrastructure: ['base', ['id', 'geometry', 'bbox', 'class']],
  land: ['base', ['id', 'geometry', 'bbox', 'subtype', 'class', 'height']],
  land_use: ['base', ['id', 'geometry', 'bbox', 'subtype', 'class']],
  place: ['places', ['id', 'geometry', 'bbox', 'basic_category', 'confidence', 'operating_status']],
  address: ['addresses', ['id', 'geometry', 'bbox', 'street', 'number']]
}

// Whole forests and districts are not needed, and their outlines are huge.
const KEEP = { land: r => r.class === 'tree', land_use: r => ['grass', 'garden', 'flowerbed', 'park', 'village_green', 'pedestrian', 'plaza'].includes(r.class) }

export async function get(url, headers) {
  let last, wait = 0
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(90_000) })
      if (r.ok) return r
      last = Object.assign(new Error(`The map server answered ${r.status}`), { status: r.status })
      if (r.status < 500 && r.status !== 429) break
      wait = Math.min(30, Number(r.headers.get('retry-after')) || 0) * 1000
    } catch (e) { last = e }
    await new Promise(r => setTimeout(r, Math.max(wait, 400 * 2 ** attempt)))
  }
  if (last.message === 'fetch failed') last = new Error(`${new URL(url).host} could not be reached (${last.cause?.code ?? 'no answer'})${(process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY ? '. This computer uses a proxy: set NODE_USE_ENV_PROXY=1 and try again' : ''}`, { cause: last })
  throw last
}

async function list(prefix) {
  const out = []
  let token
  do {
    const q = new URLSearchParams({ 'list-type': '2', prefix, ...(token && { 'continuation-token': token }) })
    const xml = await (await get(`${HOST}?${q}`)).text()
    for (const m of xml.matchAll(/<Key>([^<]+)<\/Key>.*?<Size>(\d+)<\/Size>/gs)) out.push({ key: m[1], size: +m[2] })
    token = xml.match(/<NextContinuationToken>([^<]+)/)?.[1]
  } while (token)
  return out
}

export async function latestRelease() {
  const xml = await (await get(`${HOST}?list-type=2&prefix=release/&delimiter=/`)).text()
  const all = [...xml.matchAll(/<Prefix>release\/([\d.-]+)\/<\/Prefix>/g)].map(m => m[1]).sort()
  if (!all.length) throw new Error('No Overture Maps release was found')
  return all.at(-1)
}

const remote = ({ key, size }) => ({
  byteLength: size,
  slice: async (a, b = size) => (await get(HOST + key, { Range: `bytes=${a}-${b - 1}` })).arrayBuffer()
})
const hits = (b, [w, s, e, n]) => b.xmin <= e && b.xmax >= w && b.ymin <= n && b.ymax >= s

async function readFile(entry, columns, box) {
  const file = remote(entry)
  const metadata = await parquetMetadataAsync(file)
  const have = new Set(metadata.schema.map(s => s.name))
  const rows = []
  let start = 0
  for (const g of metadata.row_groups) {
    const end = start + Number(g.num_rows)
    const stat = name => g.columns.find(c => c.meta_data.path_in_schema.join('.') === `bbox.${name}`)?.meta_data.statistics
    const b = { xmin: stat('xmin')?.min_value ?? -180, xmax: stat('xmax')?.max_value ?? 180, ymin: stat('ymin')?.min_value ?? -90, ymax: stat('ymax')?.max_value ?? 90 }
    if (hits(b, box)) {
      const part = await parquetReadObjects({ file, metadata, compressors, rowStart: start, rowEnd: end, columns: columns.filter(c => have.has(c)) })
      for (const r of part) if (hits(r.bbox, box)) rows.push(r)
    }
    start = end
  }
  return rows
}

export async function fetchArea(box, { release, log = () => {} } = {}) {
  release ??= await latestRelease()
  const out = { release, box }
  await Promise.all(Object.entries(LAYERS).map(async ([type, [theme, columns]]) => {
    const files = await list(`release/${release}/theme=${theme}/type=${type}/`)
    const rows = []
    let next = 0
    await Promise.all(Array.from({ length: 8 }, async () => {
      while (next < files.length) rows.push(...await readFile(files[next++], columns, box))
    }))
    out[type] = rows.filter(KEEP[type] ?? (() => true)).map(({ bbox, ...r }) => r).sort((a, b) => (a.id < b.id ? -1 : 1))
    log(`${type}: ${out[type].length}`)
  }))
  return out
}
