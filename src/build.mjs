import { building, streetObject } from './facade.mjs'
import { layout, inside, toSegment, dist, WIDTH } from './layout.mjs'
import { style, checkCard } from './cards.mjs'
import { signFor } from './signs.mjs'
import { Model } from './rbxmx.mjs'

export const STUDS = 1 / 0.28 // Roblox: one stud is 0.28 m
const away = (p, b) => (inside(p, b.ring) ? 0 : Math.min(...b.ring.map((q, i) => toSegment(p, q, b.ring[(i + 1) % b.ring.length]))))
const frontage = b => Math.max(0, ...b.edges.filter(e => e.street !== null).map(e => e.L)) || Math.max(...b.edges.map(e => e.L))

export function plan(map, { street, cards = {} } = {}) {
  const l = layout(map, { street })
  const near = (p, max) => { let best, d = max; for (const b of l.buildings) { const q = away(p, b); if (q < d) { d = q; best = b } } return best }
  for (const b of l.buildings) { b.kinds = []; b.number = null }
  for (const p of l.places) near(p.at, 4)?.kinds.push(p.kind)
  for (const n of l.numbers) { const b = near(n.at, 4), on = b?.edges.find(e => e.street); if (b && !b.number && n.number && (!on || !n.street || n.street.toLocaleLowerCase().includes(on.street.toLocaleLowerCase().replace(/^(ulica|ul\.)\s+/, '')))) b.number = n.number }
  for (const b of l.buildings) { b.card = checkCard(cards[b.id] ?? {}, b.id); b.style = style(b, b.card, frontage(b)) }
  return l
}
export function build(l, { scale = STUDS, lang = 'pl', name = 'City' } = {}) {
  const M = new Model(scale), S = l.buildings
  M.group('Model', name, { Credit: '© OpenStreetMap contributors, Overture Maps Foundation', MapRelease: l.release }, () => {
    M.group('Folder', 'Buildings', null, () => {
      for (const b of S) {
        const by = k => Object.keys(b.style.origin).filter(q => b.style.origin[q] === k && (q in b.style)).join(', ') || '-'
        const signs = [...new Set(b.kinds.map(k => signFor(k, lang)).filter(Boolean))]
        M.group('Model', b.number ? `${b.edges.find(e => e.street)?.street ?? 'Building'} ${b.number}` : `Building ${b.id.slice(0, 8)}`, { MapId: b.id, FromMap: by('map'), FromCard: by('card'), Guessed: by('guess'), ...(b.card.source && { CardSource: b.card.source }) }, () => { for (const p of building(b, b.style, { signs, number: b.number })) M.part(p) })
      }
    })
    M.group('Folder', 'Street', null, () => {
      const pts = [...S.flatMap(b => b.ring), ...l.objects.map(o => o.at)]
      if (!pts.length) return
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), box = [Math.min(...xs) - 10, Math.min(...ys) - 10, Math.max(...xs) + 10, Math.max(...ys) + 10], flat = { right: [1, 0, 0], up: [0, 0, 1], back: [0, -1, 0] }
      const step = 500 // a part can be at most 2048 studs long
      for (let x = box[0]; x < box[2]; x += step) for (let y = box[1]; y < box[3]; y += step) { const w = Math.min(step, box[2] - x), d = Math.min(step, box[3] - y); M.part({ name: 'Pavement', material: 'Pavement', color: '#8f8b85', size: [w, 0.5, d], at: [x + w / 2, y + d / 2, -0.25], ...flat }) }
      const ok = p => p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3]
      for (const r of l.roads) r.line.forEach((b, i) => {
        const a = r.line[i - 1]
        if (!a || !ok(a) || !ok(b) || dist(a, b) < 0.1) return
        const L = dist(a, b), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L, 0]
        M.part({ name: 'Road', material: r.class === 'pedestrian' || r.class === 'living_street' ? 'Cobblestone' : 'Asphalt', color: r.class === 'pedestrian' ? '#6d6964' : '#55565a', size: [L + 0.6, 0.04, WIDTH[r.class]], at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, i % 2 ? 0.01 : 0.02], right: t, up: [0, 0, 1], back: [t[1], -t[0], 0] })
      })
      for (const o of l.objects) {
        if (!ok(o.at) || S.some(b => inside(o.at, b.ring))) continue
        let best = Infinity
        for (const r of l.roads) r.line.forEach((q, i) => { const p = r.line[i - 1]; if (p && toSegment(o.at, p, q) < best) { best = toSegment(o.at, p, q); const L = dist(p, q) || 1, t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], side = (q[0] - p[0]) * (o.at[1] - p[1]) - (q[1] - p[1]) * (o.at[0] - p[0]) > 0 ? 1 : -1; o.t = [t[0] * side, t[1] * side]; o.out = [o.t[1], -o.t[0]] } })
        M.group('Model', o.kind, null, () => { for (const p of streetObject(o)) M.part(p) })
      }
    })
  })
  return { xml: M.toString(), parts: M.parts, buildings: S.length }
}
