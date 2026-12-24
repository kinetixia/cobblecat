import { house } from './house.mjs'
import { layout, inside, toSegment, area, dist } from './layout.mjs'
import { style, checkCard } from './cards.mjs'
import { signFor } from './signs.mjs'
import { ground, kit, placements, footing, BODY } from './street.mjs'
import { Glb } from './glb.mjs'
import { terrain } from './terrain.mjs'

export const STUDS = 1 / 0.28 // Roblox: one stud is 0.28 m
export const CREDIT = '© OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn'
const WALLS = { plaster: 'wall', brick: 'brick', concrete: 'concrete', stone: 'limestone' }
const away = (p, b) => (inside(p, b.ring) ? 0 : Math.min(...b.ring.map((q, i) => toSegment(p, q, b.ring[(i + 1) % b.ring.length]))))
const front = b => [...b.edges].filter(e => e.street !== null).sort((x, y) => (y.main - x.main) || y.L - x.L)[0]

// Height of the ground floor. On a slope most of the front stays above ground, and doors get steps.
function floor(b, g) {
  const f = front(b), walls = f ? [f] : b.edges, z = walls.flatMap(e => Array.from({ length: Math.ceil(e.L) + 1 }, (_, i) => { const u = Math.min(i, e.L); return g.walk([e.a[0] + e.t[0] * u + e.out[0] * 0.15, e.a[1] + e.t[1] * u + e.out[1] * 0.15]) })).sort((x, y) => x - y)
  return Math.max(z[Math.floor((z.length - 1) * 0.7)], z.at(-1) - 0.6) + 0.01
}
export function plan(map, { street, cards = {} } = {}) {
  const l = layout(map, { street })
  const near = (p, max) => { let best, d = max; for (const b of l.buildings) { const q = away(p, b); if (q < d) { d = q; best = b } } return best }
  for (const b of l.buildings) { b.kinds = []; b.number = null }
  for (const p of l.places) near(p.at, 4)?.kinds.push(p.kind)
  for (const n of l.numbers) { const b = near(n.at, 4), on = b && front(b)?.street; if (b && !b.number && n.number && (!on || !n.street || n.street.toLocaleLowerCase().includes(on.toLocaleLowerCase().replace(/^(ulica|ul\.)\s+/, '')))) b.number = n.number }
  for (const b of l.buildings) {
    const round = b.edges.reduce((s, e) => s + e.L, 0), free = b.edges.reduce((s, e) => s + (e.free > 2.5 ? e.L : 0), 0) / round
    b.card = checkCard(cards[b.id] ?? {}, b.id); b.style = style(b, b.card, front(b)?.L ?? Math.max(...b.edges.map(e => e.L)), area(b.ring), free)
  }
  l.ground = terrain(map, l.roads)
  for (const b of l.buildings) b.base = floor(b, l.ground)
  // Two neighbours with the same guessed colour look copied, so one of them moves on.
  l.buildings.forEach((b, i) => { const c = b.style.origin.wall === 'guess' && l.buildings.slice(0, i).some(o => o.style.wall === b.style.wall && dist(o.ring[0], b.ring[0]) < 45); if (c) b.style = { ...b.style, wall: style({ ...b, id: `${b.id}#2` }, { ...b.card, style: b.style.style }).wall } })
  return l
}
// One box when the outline is nearly a rectangle, else one thin box per wall.
export function collision(b, height) {
  let best = null
  for (const e of b.edges) {
    const u = b.ring.map(p => (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1]), v = b.ring.map(p => (p[0] - e.a[0]) * e.out[0] + (p[1] - e.a[1]) * e.out[1]), r = { u0: Math.min(...u), u1: Math.max(...u), v0: Math.min(...v), v1: Math.max(...v), e }
    r.area = (r.u1 - r.u0) * (r.v1 - r.v0); if (!best || r.area < best.area) best = r
  }
  const box = (e, u0, u1, v0, v1) => { const u = (u0 + u1) / 2, v = (v0 + v1) / 2; return { at: [e.a[0] + e.t[0] * u + e.out[0] * v, e.a[1] + e.t[1] * u + e.out[1] * v], size: [u1 - u0, height, v1 - v0], turn: (Math.atan2(e.t[1], e.t[0]) * 180) / Math.PI } }
  if (!b.holes.length && area(b.ring) / best.area > 0.93) return [box(best.e, best.u0, best.u1, best.v0, best.v1)]
  return [...b.edges, ...b.inner].filter(e => e.L > 0.4).map(e => box(e, 0, e.L, -0.6, 0))
}
// What the generator needs to know about one house besides its look.
export const facade = (b, l, lang) => ({ street: front(b)?.street || 'Building', signs: [...new Set(b.kinds.map(q => signFor(q, lang)).filter(Boolean))], number: b.number, below: p => l.ground.walk(p) - b.base })
export function extent(l) {
  const pts = l.buildings.flatMap(b => b.ring)
  if (!pts.length) throw new Error('No buildings were found here')
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
  return [Math.min(...xs) - 12, Math.min(...ys) - 12, Math.max(...xs) + 12, Math.max(...ys) + 12]
}
export function build(l, { scale = STUDS, lang = 'pl', name = 'City' } = {}) {
  const G = new Glb(scale), r2 = v => Math.round(v * 100) / 100, k = scale, data = { name, credit: CREDIT, latitude: r2(l.latitude), sea: r2(l.ground.zero), mid: {}, buildings: [], street: [], kit: {}, places: [], roads: [], body: {}, ground: [], signs: [] }
  const put = (id, mesh, walls) => Object.entries(mesh.groups).flatMap(([g, buf]) => { const kind = g === 'wall' && walls ? walls : g; return G.add(`${id}_${kind}`, buf).map(o => { data.mid[o.name] = o.mid.map(r2); return [o.name, kind] }) })
  const deg = n => r2((Math.atan2(n[1], n[0]) * 180) / Math.PI)
  l.buildings.forEach((b, i) => {
    const by = q => Object.keys(b.style.origin).filter(f => b.style.origin[f] === q && f in b.style).join(', ') || '-', h = house(b, b.style, facade(b, l, lang)), deep = Math.max(0, ...b.ring.map(p => b.base - l.ground.walk(p))) + 0.5
    h.mesh.lift(b.base)
    data.buildings.push({ name: b.number ? `${front(b)?.street ?? 'Building'} ${b.number}` : `Building ${b.id.slice(0, 8)}`, info: { MapId: b.id, FromMap: by('map'), FromCard: by('card'), Guessed: by('guess'), ...(b.card.source && { CardSource: b.card.source }) }, parts: put(`b${String(i).padStart(3, '0')}`, h.mesh, WALLS[b.style.wallMaterial]), boxes: collision(b, h.height + deep).map(c => [r2(c.at[0] * k), r2((b.base + (h.height - deep) / 2) * k), r2(-c.at[1] * k), ...c.size.map(q => r2(q * k)), r2(c.turn)]) })
    for (const t of h.texts) data.signs.push([t.text, r2((t.at[0] + t.n[0] * 0.02) * k), r2((t.at[2] + b.base) * k), r2(-(t.at[1] + t.n[1] * 0.02) * k), r2(t.w * 0.94 * k), r2(t.h * k), deg(t.t), !!t.dark])
  })
  const box = extent(l)
  for (const [id, mesh] of ground(l, box)) data.street.push(...put(`street_${id}`, mesh))
  const feet = footing(l, box), row = c => [r2(c.at[0] * k), r2(c.at[2] * k), r2(-c.at[1] * k), r2(c.size[0] * k), r2(c.size[1] * k), r2(c.turn), +c.climb[0].toFixed(4), +c.climb[1].toFixed(4)]
  data.roads = feet.roads.map(c => [...row(c), c.stone]); data.ground = feet.tiles.map(row)
  data.places = placements(l, box, l.buildings).map(([a, x, y, z, t, s]) => [a, r2(x * k), r2(z * k), r2(-y * k), r2(t), r2(s)])
  const used = new Set(data.places.map(p => p[0])); for (const [n, m] of Object.entries(kit())) if (used.has(n)) { data.kit[n] = put(`kit_${n}`, m); data.body[n] = BODY[n].map(q => r2(q * k)) }
  const own = Object.keys(data.mid).filter(n => !n.startsWith('kit_')), far = (n, from) => own.reduce((a, c) => (Math.hypot(data.mid[c][0] - data.mid[from][0], data.mid[c][2] - data.mid[from][2]) > Math.hypot(data.mid[a][0] - data.mid[from][0], data.mid[a][2] - data.mid[from][2]) ? c : a), n), one = far(own[0], own[0]); data.probe = [one, far(own[0], one)]
  const copies = data.places.reduce((s, p) => s + data.kit[p[0]].length, 0), fixed = data.buildings.reduce((s, b) => s + b.parts.length, 0) + data.street.length
  return { glb: G.toBuffer(CREDIT), data, stats: { buildings: l.buildings.length, meshes: fixed, copies, unique: Object.keys(data.mid).length, triangles: G.triangles, blocks: data.buildings.reduce((s, b) => s + b.boxes.length, 0) + data.roads.length + data.ground.length + data.places.length, signs: data.signs.length, objects: data.places.length } }
}
// The numbers that the setup script needs, as a small Roblox model file with plain text values.
export function dataFile(data) {
  const text = JSON.stringify(data), esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''), out = []
  for (let i = 0; i * 100_000 < text.length; i++) out.push(`<Item class="StringValue" referent="V${i}"><Properties><string name="Name">${i + 1}</string><string name="Value">${esc(text.slice(i * 100_000, (i + 1) * 100_000))}</string></Properties></Item>`)
  const attr = Buffer.concat([Buffer.from([1, 0, 0, 0, 15, 0, 0, 0]), Buffer.from('StreetsmithData'), Buffer.from([3, 1])]).toString('base64')
  return `<roblox version="4"><Item class="Folder" referent="F"><Properties><string name="Name">${esc(data.name)} data</string><BinaryString name="AttributesSerialize">${attr}</BinaryString></Properties>${out.join('')}</Item></roblox>\n`
}
