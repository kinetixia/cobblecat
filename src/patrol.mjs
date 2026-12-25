// Walks through a finished map as a player would, before it is saved. It looks around at eye level, bumps into things,
// and compares what is drawn with what stops a body. What does not fit is repaired by rule, on any map, then it walks again.
import { Mesh } from './mesh.mjs'
import { Drawn, Solids } from './rays.mjs'
import { inside, dist, toSegment } from './layout.mjs'
import { dice } from './cards.mjs'

const EYE = 1.65, KNEE = 0.5, CHEST = 1.2, FAR = 90
const THIN = new Set(['leaf', 'twig', 'mark', 'light', 'paint']) // never stops a look
const BOTH = new Set(['trim', 'glass', 'metal', 'sign', 'carpaint', 'cloth', 'pane', 'shop', 'window', 'lit', 'mark', 'pavement', 'grass', 'kerb']) // drawn from both sides
const SOFT = new Set(['cloth', 'sign', 'pane', 'glass', 'grass'])
export const PROBLEMS = { gap: 'gaps in walls', hole: 'holes in the ground', flicker: 'surfaces that flicker', ghost: 'invisible walls', open: 'walls to walk through', floor: 'ground that is not where feet are', object: 'objects in walls or in the air', door: 'doors that cannot be used' }

// Places where players walk: along the streets, and the open ground between the houses.
function stops(l, box, r, many) {
  const ok = p => p[0] > box[0] + 1 && p[0] < box[2] - 1 && p[1] > box[1] + 1 && p[1] < box[3] - 1, street = []
  for (const s of [...l.roads, ...l.paths]) for (let i = 1; i < s.line.length; i++) { const a = s.line[i - 1], b = s.line[i], L = dist(a, b), t = [(b[0] - a[0]) / (L || 1), (b[1] - a[1]) / (L || 1)]; for (let d = r.next() * 5; d < L; d += 5) { const o = (r.next() * 2 - 1) * 9, p = [a[0] + t[0] * d - t[1] * o, a[1] + t[1] * d + t[0] * o]; if (ok(p)) street.push(p) } }
  const out = []; for (let i = 0; i < many; i++) out.push(street.length && i % 5 < 3 ? street[Math.floor(r.next() * street.length)] : [box[0] + 1 + r.next() * (box[2] - box[0] - 2), box[1] + 1 + r.next() * (box[3] - box[1] - 2)])
  return out
}
// houses: [{ b, mesh, solids, own }], grounds: [{ mesh, own }], tiles: solids that follow the ground, fences included,
// props: [{ mesh, move, solid, own }]. `box` is the part that is looked after. block(c) makes one block of ground.
export function patrol({ l, box, houses, grounds, tiles, props, block, walls, points = 700, rounds = 6, seed = 'patrol' }) {
  const g = l.ground, r = dice(seed), log = Object.fromEntries(Object.keys(PROBLEMS).map(k => [k, { found: 0, repaired: 0 }])), mine = p => p[0] >= box[0] && p[0] < box[2] && p[1] >= box[1] && p[1] < box[3]
  const rings = houses.map(({ b, tall }) => ({ b, tall, x0: Math.min(...b.ring.map(p => p[0])), y0: Math.min(...b.ring.map(p => p[1])), x1: Math.max(...b.ring.map(p => p[0])), y1: Math.max(...b.ring.map(p => p[1])) })), within = (p, m = 0) => rings.find(q => p[0] > q.x0 - m && p[0] < q.x1 + m && p[1] > q.y0 - m && p[1] < q.y1 + m && (inside(p, q.b.ring) || (m && q.b.ring.some((a, i) => toSegment(p, a, q.b.ring[(i + 1) % q.b.ring.length]) < m))) && !q.b.holes.some(h => inside(p, h)))
  const boxes = new Solids(); for (const h of houses) for (const s of h.solids) boxes.add(s, h); const land = { solids: tiles, own: null }; for (const s of tiles) boxes.add(s, land); for (const p of props) p.box = boxes.add(p.solid, p)
  const level = p => (g.edge(p) < 0 ? g.road(p) : g.walk(p)), mendBox = owner => p => (owner === land ? mine(p) : owner.own)
  let looks = 0, walked = 0, late = 0, left = []
  const linings = houses.map(lining)
  const near = [box[0] - 24, box[1] - 24, box[2] + 24, box[3] + 24]; let spots = stops(l, box, r, points), again = []
  const S = new Drawn([...houses, ...linings, ...grounds.map(q => Object.assign(q, { ground: true })), ...props.map(p => Object.assign(p, { prop: true }))], k => !THIN.has(k))
  for (let round = 1; round <= rounds; round++) {
    S.update(); const live = props.filter(p => !p.gone), found = [], fresh = round > 1 ? stops(l, box, r, Math.ceil(points / 2)) : []
    const note = (kind, at, fix) => { found.push({ kind, at, fix }) }, once = new Set(), first = k => !once.has(k) && once.add(k)
    // The inside of a house shows only from inside. From the street its reverse is not drawn.
    const upright = standing(S), look = (o, d, far, clear) => { let h = S.hit(o, d, far), was = null
      for (let k = 0; k < 12 && h; k++) { const part = S.part(h.tri), wall = h.back && !BOTH.has(S.kind(h.tri)); if (wall && part.b) was ??= h; else if (!(wall && part.lining) && !(clear && S.kind(h.tri) === 'pane')) break; h = S.hit(o, d, far, h.t + 1e-3) }
      return was && !(h && [S.part(h.tri), S.part(h.tri).house].includes(S.part(was.tri))) ? was : h }
    // What is drawn under this point, without houses and objects.
    const drawn = p => { const top = level(p) + 2.2; let from = 0; for (let i = 0; i < 8; i++) { const h = S.hit([p[0], p[1], top], [0, 0, -1], 12, from); if (!h) return null; if (S.part(h.tri).ground && Math.abs(S.normal(h.tri)[2]) > 0.5 && !['metal'].includes(S.kind(h.tri))) { if (h.t > 1.6) return { z: top - h.t, tri: h.tri } } from = h.t + 1e-4 } return null }
    // The ground that carries feet and the boxes of the walls are few enough to look at every one.
    if (round < 3) for (const b of all()) {
      if (b.floor && b.owner === land) { const u = b.ax[0], v = b.ax[2]; for (const [x, y] of [[0, 0], [0.8, 0.8], [0.8, -0.8], [-0.8, 0.8], [-0.8, -0.8]]) { const p = [0, 1].map(k => b.c[k] + b.ax[1][k] * b.h[1] + u[k] * b.h[0] * x + v[k] * b.h[2] * y); if (!mine(p) || within(p)) continue; const base = level(p), top = boxes.hit([p[0], p[1], base + 2.2], [0, 0, -1], 14, q => q.floor); if (top?.box !== b) continue; const low = drawn(p), off = low ? low.z - (base + 2.2 - top.t) : 0; if (Math.abs(off) > slack(b)) { if (first(b)) note('floor', [...p, low.z], () => refit(b, drawn)); break } } } else if (!b.floor && !b.owner.prop && b.h[2] < 1 && mendBox(b.owner)(b.c) && !shown(b, S).every(Boolean) && first(b)) note('ghost', b.c, () => trim(b, S))
    }
    const stand = [...(round > 1 ? again.slice(0, points) : spots), ...fresh].filter(p => !within(p, 0.35))
    for (const p of stand) {
      const low = drawn(p), base = level(p); walked++
      if (!low) { if (mine(p)) note('hole', [...p, base], () => plug(p, base)); continue }
      // feet
      const foot = boxes.hit([p[0], p[1], base + 2.2], [0, 0, -1], 14, b => b.floor && b.owner === land), up = foot ? base + 2.2 - foot.t : null
      const onSteps = boxes.hit([p[0], p[1], base + 2.2], [0, 0, -1], 14, b => b.floor && b.owner !== land)
      if (mine(p) && !(onSteps && foot && onSteps.t < foot.t) && (up === null || Math.abs(low.z - up) > slack(foot.box) + 0.01)) { if (!foot || first(foot.box)) note('floor', [...p, low.z], () => (foot ? refit(foot.box, drawn, low.z - up) : lay(p, drawn))) }
      if (boxes.hit([p[0], p[1], base + 1], [0, 0, 1], 0.01, b => !b.floor)) continue
      // eyes
      const eye = [p[0], p[1], base + EYE], aim = seams(rings, p, r)
      for (let i = 0; i < 90; i++) {
        let d; if (i < aim.length) { const v = aim[i].map((q, k) => q - eye[k]), n = Math.hypot(...v); d = v.map(q => q / n) } else { const a = r.next() * Math.PI * 2, q = [-0.35, -0.12, -0.03, 0.08, 0.25, 0.6][i % 6] + (r.next() - 0.5) * 0.12; d = [Math.cos(a) * Math.cos(q), Math.sin(a) * Math.cos(q), Math.sin(q)] }
        const h = look(eye, d, FAR, true); looks++
        if (!h) { const q = under(eye, d); if (q && mine(q)) note('hole', q, () => plug(q, q[2])); continue }
        const at = eye.map((v, k) => v + d[k] * h.t), part = S.part(h.tri), kind = S.kind(h.tri)
        if (part.prop || part.lining) continue
        const own = part.ground ? mine(at) : part.own
        if (h.back && !BOTH.has(kind)) { if (own && first(h.tri)) note('gap', at, () => skin(part, S, h.tri)); continue }
        if (i % 3 === 0 && own && !part.ground) { const n = S.normal(h.tri), c = Math.abs(n[0] * d[0] + n[1] * d[1] + n[2] * d[2]); if (c > 0.1) { const o = S.hit(eye, d, h.t + 0.002 / c, h.t + 2e-5); if (o && S.part(o.tri) === part && !o.back && same(n, S.normal(o.tri)) && !match(S, h.tri, o.tri) && first(o.tri)) note('flicker', at, () => sink(part, S, o.tri)) } }
      }
      // body
      for (const z of [KNEE, CHEST]) for (let i = 0; i < 14; i++) {
        const a = r.next() * Math.PI * 2, d = [Math.cos(a), Math.sin(a), 0], o = [p[0], p[1], base + z], s = boxes.hit(o, d, 30), reach = s ? s.t : 30; const h = look(o, d, reach + 3)
        const at = t => [o[0] + d[0] * t, o[1] + d[1] * t, o[2]]
        if (s && !s.box.floor && !(h && h.t < s.t + 0.3)) { const q = at(s.t); if (!s.box.owner.prop && mendBox(s.box.owner)(q) && !S.close(q, 0.45, upright) && first(s.box)) note('ghost', q, () => trim(s.box, S)) }
        // Steps are climbed on a slope that lies a little inside of them.
        if (h && h.t < reach - (s?.box.floor && s.box.owner.b ? 0.7 : 0.25)) {
          const part = S.part(h.tri), q = at(h.t), n = S.normal(h.tri)
          if (part.prop || part.ground || part.lining || !part.own || SOFT.has(S.kind(h.tri)) || Math.abs(n[2]) > 0.6 || boxes.near(q, 0.4).some(b => span(b, q) < 0.4)) continue
          if (first(h.tri)) note('open', q, () => wall(part, S, h.tri, base, q))
        }
      }
    }
    // Doors and objects are few, so all of them are looked at.
    for (const p of live) if (p.own && round < rounds + 1) {
      const c = p.box.c, half = p.box.h[1], reach = Math.max(0.05, p.box.h[0] - 0.05), low = drawn(p.at); let hit = within(p.at)
      if (!hit) for (const [k, s] of [[0, 1], [0, -1], [2, 1], [2, -1]]) { const v = p.box.ax[k].map(q => q * s), h = S.hit([c[0], c[1], c[2] - half + Math.min(half, 0.6)], v, k ? Math.max(0.05, p.box.h[2] - 0.05) : reach, 1e-3); if (h && !S.part(h.tri).prop && !S.part(h.tri).ground) hit = true }
      if (hit) note('object', p.at, () => { p.gone = true; boxes.drop(p.box); return true })
      else if (low && Math.abs(low.z - p.at[2]) > 0.15) note('object', p.at, () => (p.set?.(low.z) ? (boxes.drop(p.box), p.box = boxes.add(p.solid, p), true) : false))
    }
    for (const h of houses) if (h.own) for (const d of h.b.doors ?? []) {
      const q = [d.at[0] + d.n[0] * 0.75, d.at[1] + d.n[1] * 0.75, d.at[2] + h.b.base + 1], block = boxes.near(q, 0.25).find(b => !b.floor && b.owner !== h && span(b, q) < 0.25)
      if (block) note('door', q, () => { if (block.owner.prop) { if (!block.owner.own) return false; block.owner.gone = true; boxes.drop(block) } else h.b.doors = h.b.doors.filter(q => q !== d); return true })
    }
    left = []; again = []
    for (const f of found) { again.push(f.at); if (f.fix()) { log[f.kind].found++; log[f.kind].repaired++; if (round === rounds) late++ } else left.push(f) }
    if (!found.length || round === rounds) break
    // Walk again where something was repaired.
    const old = spots; again = old.filter(p => again.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 25)); spots = [...old, ...fresh]
  }
  for (const f of left) log[f.kind].found++
  for (const q of linings) q.house.mesh.join(q.mesh)
  return { report: { looks, walked, late, problems: log, left: left.map(q => ({ what: PROBLEMS[q.kind], at: [q.at[0], q.at[2] ?? 0, -q.at[1]].map(v => Math.round(v * 100) / 100) })) } }

  // Where a line of sight goes under the ground without meeting it.
  function under(o, d) { if (d[2] > 0.3) return null; let t = 1; while (t < FAR) { const p = [o[0] + d[0] * t, o[1] + d[1] * t]; if (p[0] < near[0] || p[1] < near[1] || p[0] > near[2] || p[1] > near[3]) return null; const z = o[2] + d[2] * t; const low = level(p); if (z < low - 0.12) return within(p) ? null : [...p, low]; t += Math.max(0.5, (z - low) / 2) } return null }
  function ownGround(p) { return grounds.find(q => q.has(p)) }
  // Dark earth under a hole.
  function plug(p, z) { const m = ownGround(p); if (!m) return false; const low = Math.min(...[-1.5, 0, 1.5].flatMap(x => [-1.5, 0, 1.5].map(y => level([p[0] + x, p[1] + y])))) - 0.08, f = (x, y) => [p[0] + x, p[1] + y, Math.min(low, z - 0.02)]; S.add(m, q => q.face('pavement', [f(-1.5, -1.5), f(1.5, -1.5), f(1.5, 1.5), f(-1.5, 1.5)], '#5f5b54')); return true }
  // The inside of a house: plain dark walls, floor and ceiling, a few triangles that close every slit in its front at once.
  function lining(part) {
    const b = part.b, m = new Mesh(), low = Math.min(...b.ring.map(level), b.base) - 0.4, top = b.base + part.tall, dark = '#4a4640', k = ['brick', 'concrete', 'limestone'].find(q => part.mesh.groups[q]) ?? 'wall'
    for (const e of [...b.edges, ...b.inner]) { const p = (u, z) => [e.a[0] + e.t[0] * u - e.out[0] * 0.012, e.a[1] + e.t[1] * u - e.out[1] * 0.012, z]; m.face(k, [p(e.L, low), p(0, low), p(0, top), p(e.L, top)], dark, 0.7) }
    m.flat(k, b.ring, b.holes, low, dark, 0.6); m.flat(k, b.ring, b.holes, top, dark, 0.6, true)
    return { mesh: m, lining: true, house: part }
  }
  // Something that sticks out shows its reverse. It gets a second side.
  function skin(part, S, t) {
     const [a, b, c] = S.corners(t); S.add(part, q => q.face(S.kind(t), [a, c, b], part.ground ? '#5f5b54' : '#6a655d', 0.7)); return true }
  // Of two surfaces in one place the hidden one moves back a centimetre.
  function sink(part, S, t) { const { g: q, at: i, news } = S.source(t), n = S.normal(t); if (news) return false; const ids = [...new Set([q.idx[i], q.idx[i + 1], q.idx[i + 2]])], mates = new Set(ids); for (let k = Math.max(0, i - 18); k < Math.min(q.idx.length, i + 21); k += 3) { const f = [q.idx[k], q.idx[k + 1], q.idx[k + 2]]; if (f.some(v => mates.has(v))) f.forEach(v => mates.add(v)) } for (const v of mates) for (let k = 0; k < 3; k++) q.pos[v * 3 + k] -= n[k] * 0.01; const p = S.main.p; for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) p[t * 9 + k * 3 + j] -= n[j] * 0.01; return true }
  function all() { return new Set([...boxes.grid.values()].flatMap(v => [...v])) }
  // The ground beside a wall is no reason for the wall. A fence is, though it is drawn together with the ground.
  function standing(S) { return t => !(S.part(t).ground && Math.abs(S.normal(t)[2]) > 0.5) }
  // Which parts of a box have something drawn next to them at the height of a body.
  function shown(b, S) { const upright = standing(S), L = b.h[0] * 2, n = Math.max(1, Math.ceil(L / 0.8)); return Array.from({ length: n }, (_, i) => { const u = -b.h[0] + ((i + 0.5) * L) / n, c = [0, 1, 2].map(k => b.c[k] + b.ax[0][k] * u), z = level(c); return [KNEE, CHEST, 0.9, 1.7].some(h => S.close([c[0], c[1], z + h], b.h[2] + 0.4, upright)) }) }
  function swap(old, list) { const at = old.owner.solids.indexOf(old.s); boxes.drop(old); old.owner.solids.splice(at, at < 0 ? 0 : 1, ...list); for (const s of list) boxes.add(s, old.owner); return true }
  // Cuts away the parts of a box where nothing is drawn. A box that fills a crooked house becomes one box for each wall.
  function trim(b, S) {
    if (b.h[2] > 1 && b.owner.b) { const was = b.owner.solids.filter(s => s.tag === 'building'), next = walls(b.owner); const all0 = [...all()]; for (const q of all0.filter(q => was.includes(q.s))) boxes.drop(q); b.owner.solids.splice(0, b.owner.solids.length, ...b.owner.solids.filter(s => !was.includes(s)), ...next); for (const s of next) boxes.add(s, b.owner); return true }
    const seen = shown(b, S), L = b.h[0] * 2, n = seen.length, list = []
    if (seen.every(Boolean)) return false
    for (let i = 0; i < n;) { if (!seen[i]) { i++; continue } let j = i; while (j < n && seen[j]) j++; const u = -b.h[0] + (((i + j) / 2) * L) / n, w = ((j - i) * L) / n; list.push({ ...b.s, position: b.s.position.map((v, k) => round(v + (k === 0 ? b.ax[0][0] : k === 1 ? b.ax[0][2] : -b.ax[0][1]) * u)), box: [round(w), b.s.box[1], b.s.box[2]] }); i = j }
    return swap(b, list)
  }
  // Gives a drawn wall the box it lacks.
  function wall(part, S, t, base, at) {
    // Where the outline of the house has no box at all, that whole side gets one.
    const beside = part.b.edges.some(e => toSegment(at, e.a, [e.a[0] + e.t[0] * e.L, e.a[1] + e.t[1] * e.L]) < 0.5), lost = beside ? walls(part).filter(s => { const b = boxes.add(s, part), near = span(b, at) < 0.5, c = b.c, twin = boxes.near(c, 0.1).some(q => q !== b && !q.floor && q.owner === part && span(q, c) < 0.1); if (!near || twin) boxes.drop(b); return near && !twin }) : []
    if (lost.length) { part.solids.push(...lost); return true }
    const c = S.corners(t), n = S.normal(t), l2 = Math.hypot(n[0], n[1]), d = [-n[1] / l2, n[0] / l2], u = c.map(p => p[0] * d[0] + p[1] * d[1]), v = c.map(p => (p[0] * n[0] + p[1] * n[1]) / l2), z = c.map(p => p[2]), lo = Math.min(...z), hi = Math.max(...z), tall = Math.abs(n[2]) < 0.1 && lo < base + 1, z0 = tall ? Math.min(lo, base - 0.3) : lo, z1 = tall && hi > base + 1.5 ? Math.max(hi, base + 2) : hi, U = [Math.min(...u), Math.max(...u)], V = [Math.min(...v), Math.max(...v)], deep = Math.max(0.12, V[1] - V[0]), mu = (U[0] + U[1]) / 2, mv = V[1] - deep / 2, x = d[0] * mu + (n[0] / l2) * mv, y = d[1] * mu + (n[1] / l2) * mv, a = Math.atan2(d[1], d[0]) / 2
    if (U[1] - U[0] < 0.05) return false
    const s = { name: part.solids.find(q => q.tag === 'building')?.name ?? 'Building', position: [x, (z0 + z1) / 2, -y].map(round), rotation: [0, round(Math.sin(a)), 0, round(Math.cos(a))], tag: 'building', surface: part.solids.find(q => q.tag === 'building')?.surface ?? 'Concrete', box: [round(U[1] - U[0]), round(z1 - z0), round(deep)] }
    if (boxes.near([x, y], 0.02).some(b => !b.floor && b.owner === part && span(b, [x, y, (z0 + z1) / 2]) < 0.02 && b.h[0] * 2 >= s.box[0] - 0.02 && b.h[1] * 2 >= s.box[1] - 0.02)) return false
    part.solids.push(s); boxes.add(s, part); return true
  }
  // A block of ground that does not lie on what is drawn is cut into smaller ones that do. Under a road it stays lower,
  // so that wheels feel the road.
  function refit(b, drawn) {
    if (!b.floor) return false
    const flat = v => { const n = Math.hypot(v[0], v[1]); return [v[0] / n, v[1] / n, n] }, u = flat(b.ax[0]), v = flat(b.ax[2]), W = b.h[0] * 2 * u[2], D = b.h[2] * 2 * v[2], top = [0, 1].map(k => b.c[k] + b.ax[1][k] * b.h[1]), list = [], turn = (Math.atan2(u[1], u[0]) * 180) / Math.PI
    const fit = (x0, x1, y0, y1) => {
      const w = x1 - x0, d = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, P = (x, y) => [top[0] + u[0] * x + v[0] * y, top[1] + u[1] * x + v[1] * y], pts = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const q = P(cx + (i * w * 0.98) / 2, cy + (j * d * 0.98) / 2), h = drawn(q); pts.push([(i * w) / 2, (j * d) / 2, (h ? h.z : level(q)) - (b.s.tag === 'ground' && g.edge(q) < 0 ? 0.05 : 0)]) }
      const m = pts.reduce((s, q) => s + q[2], 0) / 9, sx = pts.reduce((s, q) => s + q[0] * (q[2] - m), 0) / pts.reduce((s, q) => s + q[0] ** 2, 0), sy = pts.reduce((s, q) => s + q[1] * (q[2] - m), 0) / pts.reduce((s, q) => s + q[1] ** 2, 0), off = Math.max(...pts.map(q => Math.abs(m + sx * q[0] + sy * q[1] - q[2])))
      if (off > 0.7 * (0.1 + 0.12 * Math.min(2, Math.hypot(sx, sy))) && Math.max(w, d) > 1.1) { const X = w > d * 0.6 ? [x0, cx, x1] : [x0, x1], Y = d > w * 0.6 ? [y0, cy, y1] : [y0, y1]; for (let i = 1; i < X.length; i++) for (let j = 1; j < Y.length; j++) fit(X[i - 1], X[i], Y[j - 1], Y[j]); return }
      const over = b.s.tag === 'ground' ? Math.max(0, ...pts.filter(q => g.edge(P(cx + q[0] * 0.98, cy + q[1] * 0.98)) < 0).map(q => m + sx * q[0] + sy * q[1] - q[2])) : 0
      list.push(block({ at: [...P(cx, cy), m - Math.min(0.07, over)], size: [w * Math.hypot(1, sx) + 0.02, d * Math.hypot(1, sy) + 0.02], turn, climb: [sx, sy] }, b.s.tag, b.s.surface))
    }
    if (Math.max(W, D) < 1.1) return false
    fit(-W / 2, W / 2, -D / 2, D / 2); return swap(b, list)
  }
  function lay(p, drawn) { const z = (x, y) => drawn([p[0] + x, p[1] + y])?.z ?? level([p[0] + x, p[1] + y]), sx = (z(0.5, 0) - z(-0.5, 0)), sy = z(0, 0.5) - z(0, -0.5), s = block({ at: [...p, z(0, 0)], size: [1.04, 1.04], turn: 0, climb: [sx, -sy] }, ...(g.edge(p) < 0 ? ['road', 'Asphalt'] : ['ground', 'Pavement'])); tiles.push(s); boxes.add(s, land); return true }
}
// On a steep bank nobody feels a few more centimetres between the ground and the feet.
const slack = b => 0.1 + 0.12 * Math.min(2, Math.hypot(b.ax[1][0], b.ax[1][1]) / Math.abs(b.ax[1][2] || 1))
const round = v => Math.round(v * 1000) / 1000, same = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] > 0.99
const tone = (S, t) => { const { g, at } = S.source(t); return g.col[g.idx[at] * 3] }
const match = (S, a, b) => S.kind(a) === S.kind(b) && tone(S, a) === tone(S, b)
// Distance from a point to a box.
const span = (b, p) => Math.hypot(...[0, 1, 2].map(i => Math.max(0, Math.abs([0, 1, 2].reduce((s, k) => s + (p[k] - b.c[k]) * b.ax[i][k], 0)) - b.h[i])))
// Mistakes hide where pieces meet: at the corners of houses, along their feet and under their roofs.
function seams(rings, p, r) {
  const out = []
  for (const q of rings) { if (p[0] < q.x0 - 30 || p[0] > q.x1 + 30 || p[1] < q.y0 - 30 || p[1] > q.y1 + 30) continue; const R = q.b.ring, i = Math.floor(r.next() * R.length), a = R[i], c = R[(i + 1) % R.length], t = r.next(), top = q.tall ?? 6, j = () => (r.next() - 0.5) * 0.12; out.push([a[0] + j(), a[1] + j(), q.b.base + r.next() * top], [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, q.b.base + (r.next() < 0.5 ? r.next() * 0.4 : top + j())]) }
  return out.slice(0, 30)
}
// Several reports as one, for a town that is built in blocks.
export function together(list) {
  const out = { looks: 0, walked: 0, late: 0, problems: Object.fromEntries(Object.keys(PROBLEMS).map(k => [k, { found: 0, repaired: 0 }])), left: [] }
  for (const r of list) { for (const k of ['looks', 'walked', 'late']) out[k] += r[k]; for (const [k, v] of Object.entries(r.problems)) { out.problems[k].found += v.found; out.problems[k].repaired += v.repaired } out.left.push(...r.left) }
  return out
}
export function summary(r, file) {
  const n = Object.entries(r.problems).filter(([, v]) => v.found).map(([k, v]) => `${PROBLEMS[k]} ${v.repaired} of ${v.found}`)
  return `Patrol: stood in ${r.walked} places at eye level and looked ${r.looks} times. ${n.length ? `Repaired: ${n.join(', ')}.` : 'Nothing to repair.'}${r.late ? ` ${r.late} of these were repaired after the last walk and not looked at again.` : ''}${r.left.length ? ` Still open: ${r.left.length}, listed in ${file}.` : ''}`
}
