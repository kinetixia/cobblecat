import { applyEdits } from './edits.mjs'
import { layout, projector, inside, toSegment, area, dist, frontFirst } from './layout.mjs'
import { style, checkCard } from './cards.mjs'
import { signFor } from './signs.mjs'
import { roomOf } from './paint.mjs'
import { terrain } from './terrain.mjs'

export const CREDIT = '© OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn'
const away = (p, b) => (inside(p, b.ring) ? 0 : Math.min(...b.ring.map((q, i) => toSegment(p, q, b.ring[(i + 1) % b.ring.length]))))
const front = b => [...b.edges].filter(e => e.street !== null).sort(frontFirst)[0]

// Height of the ground floor. On a slope most of the front stays above ground, and doors get steps.
function floor(b, g) {
  const f = front(b), walls = f ? [f] : b.edges, z = walls.flatMap(e => Array.from({ length: Math.ceil(e.L) + 1 }, (_, i) => { const u = Math.min(i, e.L); return g.walk([e.a[0] + e.t[0] * u + e.out[0] * 0.15, e.a[1] + e.t[1] * u + e.out[1] * 0.15]) })).sort((x, y) => x - y)
  return Math.max(z[Math.floor((z.length - 1) * 0.7)], z.at(-1) - 0.6) + 0.01
}
// prefer: with a whole town, the street whose side counts as the front of a corner house.
export function plan(map, { street, prefer, straighten = false, cards = {}, edits, roofs = {}, research } = {}) {
  const [w, s, e, n] = map.box, l = layout(applyEdits(map, edits, projector([(w + e) / 2, (s + n) / 2])), { street, straighten })
  const near = (p, max) => { let best, d = max; for (const b of l.buildings) { const q = away(p, b); if (q < d) { d = q; best = b } } return best }
  const named = (e, n) => !!n && !!e.street && e.street.toLocaleLowerCase().includes(n.trim().toLocaleLowerCase())
  for (const b of l.buildings) for (const e of b.edges) e.first = named(e, cards[b.id]?.faces) ? 2 : named(e, prefer) ? 1 : 0
  for (const b of l.buildings) { b.kinds = []; b.places = []; b.number = null; const r = roofs[b.id]
    if (!b.roofColor && r) b.roofColor = r.color ?? r
    if (b.edges.length===4 && (r?.edge===0 || r?.edge===1) && !cards[b.id]?.roof) b.ridgeEdge=r.edge }
  for (const p of l.places) { const b = near(p.at, 4), hours = research?.places?.[p.id]?.hours; if (b) { b.kinds.push(p.kind); b.places.push({ id: p.id, category: p.kind, at: p.at, ...(typeof hours === 'string' && { hours }) }) } }
  for (const n of l.numbers) { const b = near(n.at, 4), on = b && front(b)?.street; if (b && !b.number && n.number && (!on || !n.street || n.street.toLocaleLowerCase().includes(on.toLocaleLowerCase().replace(/^(ulica|ul\.)\s+/, '')))) b.number = n.number }
  for (const b of l.buildings) {
    const round = b.edges.reduce((s, e) => s + e.L, 0), free = b.edges.reduce((s, e) => s + (e.free > 2.5 ? e.L : 0), 0) / round
    b.card = checkCard(cards[b.id] ?? {}, b.id); b.style = style(b, b.card, front(b)?.L ?? Math.max(...b.edges.map(e => e.L)), area(b.ring), free)
  }
  // A card for a street gives its paving and its lamps to every piece of that street.
  for (const [k, c] of Object.entries(cards)) if (k.startsWith('street:')) { const n = k.slice(7).toLocaleLowerCase(), own = l.roads.filter(r => r.name?.toLocaleLowerCase().includes(n)); checkCard(c, k); if (!n || !own.length) throw new Error(`Card ${k}: there is no such street here`); for (const r of own) r.look = c }
  l.extra = edits?.objects ?? []
  l.ground = terrain(map, l.roads)
  for (const b of l.buildings) b.base = floor(b, l.ground)
  // Two neighbours with the same guessed colour look copied, so one of them moves on.
  l.buildings.forEach((b, i) => { const c = b.style.origin.wall === 'guess' && l.buildings.slice(0, i).some(o => o.style.wall === b.style.wall && dist(o.ring[0], b.ring[0]) < 45); if (c) b.style = { ...b.style, wall: style({ ...b, id: `${b.id}#2` }, { ...b.card, style: b.style.style }).wall } })
  return l
}
// One box when the outline is a rectangle, else one box per wall, so nobody bumps into an empty corner.
// crooked: one box for each wall, whatever the shape.
export function collision(b, height, crooked = false) {
  let best = null
  for (const e of b.edges) {
    const u = b.ring.map(p => (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1]), v = b.ring.map(p => (p[0] - e.a[0]) * e.out[0] + (p[1] - e.a[1]) * e.out[1]), r = { u0: Math.min(...u), u1: Math.max(...u), v0: Math.min(...v), v1: Math.max(...v), e }
    r.area = (r.u1 - r.u0) * (r.v1 - r.v0); if (!best || r.area < best.area) best = r
  }
  const box = (e, u0, u1, v0, v1) => { const u = (u0 + u1) / 2, v = (v0 + v1) / 2; return { at: [e.a[0] + e.t[0] * u + e.out[0] * v, e.a[1] + e.t[1] * u + e.out[1] * v], size: [u1 - u0, height, v1 - v0], turn: (Math.atan2(e.t[1], e.t[0]) * 180) / Math.PI } }
  const corners = [[best.u0, best.v0], [best.u1, best.v0], [best.u1, best.v1], [best.u0, best.v1]].map(([u, v]) => [best.e.a[0] + best.e.t[0] * u + best.e.out[0] * v, best.e.a[1] + best.e.t[1] * u + best.e.out[1] * v])
  if (!crooked && !b.holes.length && area(b.ring) / best.area > 0.93 && corners.every(p => away(p, b) < 0.12)) return [box(best.e, best.u0, best.u1, best.v0, best.v1)]
  // A wall gets thinner where its back would stick out of a sharp corner or a narrow house.
  const outside = p => away(p, b) > 0.06 || b.holes.some(h => inside(p, h) && Math.min(...h.map((q, i) => toSegment(p, q, h[(i + 1) % h.length]))) > 0.06)
  const thick = e => [0.6, 0.45, 0.3, 0.2].find(d => ![0.02, 0.25, 0.5, 0.75, 0.98].some(k => outside([e.a[0] + e.t[0] * e.L * k - e.out[0] * d, e.a[1] + e.t[1] * e.L * k - e.out[1] * d]))) ?? 0.12
  return [...b.edges, ...b.inner].filter(e => e.L > 0.15).map(e => box(e, 0, e.L, -thick(e), 0))
}
// What the generator needs to know about one house besides its look.
export const facade = (b, l, lang) => ({ street: front(b)?.street || 'Building', signs: [...new Map(b.kinds.map(q => [signFor(q, lang), { text: signFor(q, lang), room: roomOf(q), category: q }])).values()].filter(q => q.text), number: b.number, below: p => l.ground.walk(p) - b.base })
export function extent(l) {
  const pts = l.buildings.flatMap(b => b.ring)
  if (!pts.length) throw new Error('No buildings were found here')
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
  return [Math.min(...xs) - 12, Math.min(...ys) - 12, Math.max(...xs) + 12, Math.max(...ys) + 12]
}
