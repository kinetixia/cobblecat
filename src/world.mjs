// A whole town in sectors of 64 m, so a game loads only what is around the player.
// The town is built in blocks of a few sectors. Every block also sees its surroundings, so nothing changes at the borders.
import { plan } from './plan.mjs'
import { projector } from './layout.mjs'
import { ground, placements } from './street.mjs'
import { Gltf, raise, slabs, tend, propAt, propInfo, middle, about } from './gltf.mjs'
import { Mesh } from './mesh.mjs'
import { places } from './places.mjs'
import { applyEdits } from './edits.mjs'
import { checkCard } from './cards.mjs'

export const SIZE = 64
const BLOCK = 6, MARGIN = 64, LAYERS = ['building','building_part', 'segment', 'infrastructure', 'land_use', 'land', 'place', 'address']
// The map counts to the north, a game to the south: that turns the numbers of the rows around.
export const idOf = p => `${Math.floor(p[0] / SIZE)}_${Math.floor(-p[1] / SIZE)}`
const touches = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1]
function reach(g, P) {
  const b = [Infinity, Infinity, -Infinity, -Infinity], walk = c => { if (typeof c[0] === 'number') { const p = P(c); for (const k of [0, 1]) { if (p[k] < b[k]) b[k] = p[k]; if (p[k] > b[k + 2]) b[k + 2] = p[k] } } else c.forEach(walk) }
  walk(g.coordinates); return b
}
// Which blocks there are. A sector belongs to the town when most of it lies in the fetched area.
export function blocks(map) {
  const [w, s, e, n] = map.box, P = projector([(w + e) / 2, (s + n) / 2]), [rx, ry] = P([e, n]), many = r => Math.max(1, Math.floor((r + SIZE / 4) / SIZE)), X = many(rx), Y = many(ry), out = []
  for (let x = -X; x < X; x += BLOCK) for (let y = -Y; y < Y; y += BLOCK) out.push([x, y, Math.min(X, x + BLOCK), Math.min(Y, y + BLOCK)].map(v => v * SIZE))
  return { list: out, whole: [-X, -Y, X, Y].map(v => v * SIZE) }
}
// Everything a block has to know, cut out of the map of the town.
export function cutter(map) {
  const [w, s, e, n] = map.box, P = projector([(w + e) / 2, (s + n) / 2]), rows = Object.fromEntries(LAYERS.map(k => [k, (map[k] ?? []).filter(r => r.geometry).map(r => ({ r, b: reach(r.geometry, P) }))]))
  // A sparse grid preserves source order and avoids scanning the entire city per block.
  const indexes = {}
  for (const [layer,list] of Object.entries(rows)) {
    const cells = new Map(), large = []
    const range = b => b.map(x => Math.floor(x / 128))
    list.forEach((row,index) => {
      const [x,y,u,v]=range(row.b)
      if ((u-x+1)*(v-y+1)>64) return large.push(index)
      for (let i=x;i<=u;i++) for(let j=y;j<=v;j++){
        const key=i+','+j
        if(!cells.has(key)) cells.set(key,[])
        cells.get(key).push(index)
      }
    })
    indexes[layer] = box => {
      const [x,y,u,v]=range(box)
      if(list.length<128 || (u-x+1)*(v-y+1)>4096) return list.filter(q=>touches(q.b,box))
      const found = new Set(large)
      for(let i=x;i<=u;i++)for(let j=y;j<=v;j++)for(const n of cells.get(i+','+j)??[]) found.add(n)
      return [...found].sort((a,b)=>a-b).map(n=>list[n]).filter(q=>touches(q.b,box))
    }
  }
  const order = new Map(rows.infrastructure.map((q,i) => [q,i])), grow = (b, m) => [b[0] - m, b[1] - m, b[2] + m, b[3] + m]
  return box => {
    let wide = grow(box, MARGIN)
    // A long house at the border needs the neighbours of all its walls.
    for (const { b } of indexes.building(box)) { const g = grow(b, 30); wide = [Math.min(wide[0], g[0]), Math.min(wide[1], g[1]), Math.max(wide[2], g[2]), Math.max(wide[3], g[3])] }
    const out = { release: map.release, box: map.box, height: map.height }
    for (const k of LAYERS) out[k] = indexes[k](wide).map(q => q.r)
    // Whether a street gets lamp posts depends on all of its lamps, not only on those here.
    const roads = indexes.segment(wide).map(q => grow(q.b, 12)), here = new Set(out.infrastructure)
    const extra = new Set()
    for (const b of roads) {
      if (b[0]>=wide[0] && b[1]>=wide[1] && b[2]<=wide[2] && b[3]<=wide[3]) continue
      for (const q of indexes.infrastructure(b)) if (q.r.class==='street_lamp' && !here.has(q.r)) extra.add(q)
    }
    for (const q of [...extra].sort((a,b)=>order.get(a)-order.get(b))) out.infrastructure.push(q.r)
    return out
  }
}
export function prepare(map, { cards = {}, edits } = {}) {
  const [w, s, e, n] = map.box, P = projector([(w + e) / 2, (s + n) / 2]), names = new Set(map.segment.map(r => r.names?.primary?.toLocaleLowerCase()).filter(Boolean))
  for (const [k, c] of Object.entries(cards)) { checkCard(c, k); if (k.startsWith('street:') && ![...names].some(q => q.includes(k.slice(7).toLocaleLowerCase()))) throw new Error(`Card ${k}: there is no such street here`) }
  return { map: applyEdits(map, edits, P), objects: edits?.objects ?? [] }
}
export function block(cut, box, { cards = {}, roofs = {}, research, objects = [], prefer, lang = 'pl', cars, light = true, check = true } = {}) {
  const map = cut(box), names = map.segment.map(r => r.names?.primary?.toLocaleLowerCase()).filter(Boolean), l = plan(map, { prefer, roofs, research, edits: { objects }, cards: Object.fromEntries(Object.entries(cards).filter(([k]) => !k.startsWith('street:') || names.some(q => q.includes(k.slice(7).toLocaleLowerCase())))) })
  const wide = [box[0] - MARGIN, box[1] - MARGIN, box[2] + MARGIN, box[3] + MARGIN], sectors = new Map(), kinds = new Set(), shapes = new Set()
  for (let x = box[0]; x < box[2]; x += SIZE) for (let y = box[1]; y < box[3]; y += SIZE) sectors.set(idOf([x + 1, y + 1]), { near: new Mesh(), far: new Mesh(), floor: new Mesh(), solids: [], props: [], places: [], houses: 0 })
  const own = p => sectors.get(idOf(p)), flat = p => own([p[0], -p[2]])
  const mine = l.buildings.filter(b => own(middle(b))), stats = { buildings: mine.length, real: 0 }
  const floor = ground(l, wide, { tile: SIZE, from: [0, 0] }), tiles = slabs(l, wide, { sector: SIZE })
  // The patrol also sees the houses around, but changes only what belongs to this block.
  const near = check ? l.buildings.filter(b => b.ring.some(p => p[0] > wide[0] && p[0] < wide[2] && p[1] > wide[1] && p[1] < wide[3])) : [], raised = [...new Set([...mine, ...near])].map(b => raise(b, l, lang)); let things = placements(l, wide, l.buildings, { cars }), report = null
  if (check) ({ places: things, report } = tend(l, box, { houses: raised, ground: floor, cell: p => p.map(v => Math.floor(v / SIZE)).join('_'), tiles, places: things, own: p => !!own(p) }))
  for (const h of raised.slice(0, mine.length)) { const b = h.b, s = own(middle(b)); s.near.join(h.near); s.far.join(h.far); s.solids.push(...h.solids); s.houses++; if (b.style.origin.wall !== 'guess') stats.real++ }
  for (const [k, m] of floor) {
    const [x, y] = k.split('_').map(Number), s = sectors.get(`${x}_${-y - 1}`)
    if (!s) continue
    s.floor = m; for (const [kind, g] of Object.entries(m.groups)) if (!['mark', 'metal', 'light'].includes(kind)) { const one = new Mesh(); one.groups[kind] = g; s.far.join(one) }
  }
  for (const c of tiles) flat(c.position)?.solids.push(c)
  for (const p of things) { const s = own([p[1], p[2]]); if (s) { shapes.add(p[0]); const extras = propInfo(p[0]); s.props.push({ kind: extras.kind, ...propAt(p), extras }) } }
  const what = places({ ...l, buildings: mine }, ''), order = [...l.roads, ...l.drives, ...l.paths]
  const home = new Map(mine.map(b => [b.id, own(middle(b))])); for (const p of what.places) home.get(p.building).places.push(p)
  const files = [...sectors].map(([id, s]) => {
    const [x, z] = id.split('_').map(Number), origin = [x * SIZE, 0, z * SIZE], lo = [origin[0], Infinity, origin[2]], hi = [origin[0] + SIZE, -Infinity, origin[2] + SIZE], out = { id, houses: s.houses }
    for (const m of [s.near, s.floor, s.far]) for (const g of Object.values(m.groups)) for (let i = 0; i < g.pos.length; i += 3) { const p = [g.pos[i], g.pos[i + 2], -g.pos[i + 1]]; for (const k of [0, 1, 2]) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k] } }
    if (lo[1] === Infinity) { lo[1] = 0; hi[1] = 1 }
    out.box = [...lo, ...hi].map((v, i) => (i < 3 ? Math.floor(v * 100) : Math.ceil(v * 100)) / 100)
    for (const [level, parts] of [['near', [['near', s.near], ['ground', s.floor]]], ['far', [['far', s.far]]]]) {
      const G = new Gltf({ light, origin, pictures: false }); for (const [n, m] of parts) { G.group(`${n}_${id}`, m, { solid: false }); for (const k of Object.keys(m.groups)) kinds.add(k) }
      const body = G.toBuffer({ sector: id }); out[level] = { body, triangles: G.triangles }
    }
    out.data = Buffer.from(JSON.stringify({ solids: s.solids, props: s.props, places: s.places })); out.counts = { solids: s.solids.length, props: s.props.length, places: s.places.filter(p => p.source !== 'guess').length }
    return out
  })
  const box0 = l.streets.length && box[0] <= 0 && box[2] > 0 && box[1] <= 0 && box[3] > 0 ? about(l, [-200, -200, 200, 200], '', false) : null
  return { report, files, kinds: [...kinds], shapes: [...shapes], stats, roads: what.roads.map((r, i) => [order[i].id, r]), areas: what.areas, places: what.places, start: box0 && { start: box0.start, look: box0.look, seaLevel: box0.seaLevel } }
}
