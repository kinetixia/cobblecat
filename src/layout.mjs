// Turns map records into metres and finds which walls face a street.
import clip from 'polygon-clipping'

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const cross = (a, b) => a[0] * b[1] - a[1] * b[0]
const ROADS = new Set(['pedestrian', 'living_street', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary', 'trunk']), MINOR = new Set(['service', 'footway', 'path', 'steps', 'track'])
export const WIDTH = { pedestrian: 7, living_street: 5, residential: 6, unclassified: 6, tertiary: 7, secondary: 9, primary: 11, trunk: 14, service: 3.6, footway: 1.8, path: 1.6, steps: 2, track: 3 }

export function projector([lon0, lat0]) {
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180)
  const P = ([lon, lat]) => [(lon - lon0) * kx, (lat - lat0) * 111250]
  P.back = ([x, y]) => [lon0 + x / kx, lat0 + y / 111250]
  return P
}
// Honour explicit addresses. At an ambiguous corner prefer a usable
// doorstep and a wall with a short, unobstructed approach to the street.
const access = e => (e.L >= 2.8 && e.free >= 1.5 ? 2 : 0) + Math.min(e.L, 24) / 12 - (e.away ?? 0) / 10
export const frontFirst = (x, y) => (y.first ?? 0) - (x.first ?? 0) || y.main - x.main || access(y) - access(x) || y.L - x.L
// Where along p→p+d the segment a–b is crossed, in units of d.
export function crossing(p, d, a, b) {
  const e = sub(b, a), k = cross(d, e)
  if (Math.abs(k) < 1e-9) return null
  const t = cross(sub(a, p), e) / k, u = cross(sub(a, p), d) / k
  return t >= 0 && u >= 0 && u <= 1 ? t : null
}
export function area(ring) { let s = 0; for (let i = 0; i < ring.length; i++) s += cross(ring[i], ring[(i + 1) % ring.length]); return s / 2 }
export function inside(p, ring) {
  let r = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j]
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) r = !r
  }
  return r
}
export function toSegment(p, a, b) {
  const dx = b[0]-a[0], dy = b[1]-a[1], length = dx*dx+dy*dy
  const x = p[0]-a[0], y = p[1]-a[1], t = length ? Math.max(0, Math.min(1, (x*dx+y*dy)/length)) : 0
  return Math.sqrt((x-t*dx)**2 + (y-t*dy)**2)
}
// Counter-clockwise ring without the closing point, tiny edges and points on a straight line.
export function clean(ring, ccw = true, tolerance = 0.01) {
  if (!ring?.length) return []
  let r = ring.map(p => [p[0], p[1]])
  if (dist(r[0], r.at(-1)) < 0.01) r.pop()
  if ((area(r) < 0) === ccw) r.reverse()
  for (let again = true; again && r.length > 3;) {
    again = false
    for (let i = 0; i < r.length && r.length > 3; i++) {
      const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length]
      if (toSegment(r[i], a, b) < tolerance) { r.splice(i, 1); again = true; i-- }
    }
  }
  return r
}
// A front with shallow steps in it is one front: small jogs on the street side are pulled into one line.
export function straight(b, depth = 0.9) {
  const E = b.edges, n = E.length, long = e => e.main && e.L >= 1.8, drop = new Set()
  for (let i = 0; i < n; i++) {
    if (!long(E[i]) || drop.has(i)) continue
    let last = i
    for (let k = 1; k < n - 1; k++) {
      const e = E[(i + k) % n], q = (p, o) => Math.abs((p[0] - E[i].a[0]) * o[0] + (p[1] - E[i].a[1]) * o[1]), off = Math.max(q(e.a, E[i].out), q(E[(i + k + 1) % n].a, E[i].out))
      if (off > depth) break
      if (long(e) && e.t[0] * E[i].t[0] + e.t[1] * E[i].t[1] > 0.985) last = i + k; else if (e.L > 1.5) break
    }
    for (let k = i + 1; k <= last; k++) drop.add(k % n)
  }
  const ring = b.ring.filter((_, i) => !drop.has(i))
  return drop.size && ring.length > 2 ? ring : null
}
// Outlines that lie on top of each other would give walls inside rooms and roofs that flicker. The larger house keeps the ground.
export function apart(list) {
  const box = r => [Math.min(...r.map(p => p[0])), Math.min(...r.map(p => p[1])), Math.max(...r.map(p => p[0])), Math.max(...r.map(p => p[1]))], order = list.map(b => ({ b, size: area(b.ring), box: box(b.ring) })).sort((x, y) => y.size - x.size || (x.b.id < y.b.id ? -1 : 1)), gone = new Set(), poly = b => [b.ring, ...b.holes].map(r => [...r, r[0]])
  order.forEach((s, i) => {
    for (let j = 0; j < i; j++) {
      const o = order[j]
      if (gone.has(o.b) || o.box[0] >= s.box[2] || o.box[2] <= s.box[0] || o.box[1] >= s.box[3] || o.box[3] <= s.box[1]) continue
      let left; try { left = clip.difference(poly(s.b), poly(o.b)) } catch { continue }
      const size = q => area(q[0].slice(0, -1)) + q.slice(1).reduce((k, h) => k - Math.abs(area(h.slice(0, -1))), 0), own = size(poly(s.b)), rest = left.map(q => ({ q, k: Math.abs(size(q)) })).sort((x, y) => y.k - x.k), all = rest.reduce((k, x) => k + x.k, 0)
      if (own - all < 0.2) continue
      if (all < own * 0.4 || !rest.length || rest[0].k < 12) {
        // A tower drawn inside a larger house stays, because it is higher.
        if ((s.b.floors ?? 0) > (o.b.floors ?? 99)) continue
        gone.add(s.b); return
      }
      const ring = clean(rest[0].q[0]); if (ring.length < 3) { gone.add(s.b); return }
      s.b.ring = ring; s.b.holes = rest[0].q.slice(1).map(h => clean(h, false)).filter(h => h.length > 2 && Math.abs(area(h)) > 6); s.box = box(ring)
    }
  })
  return list.filter(b => !gone.has(b))
}
const lines = g => (g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [])
const polygons = g => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])

export function layout(map, { street, straighten = false } = {}) {
  const [w, s, e, n] = map.box, P = projector([(w + e) / 2, (s + n) / 2])
  const roads = [], minor = []
  for (const r of map.segment) {
    if (!ROADS.has(r.class) && !MINOR.has(r.class)) continue
    const name = r.names?.primary ?? null
    const whole = rules => (Array.isArray(rules) ? rules : []).find(q => !q.between || (q.between[0]===0 && q.between[1]===1))
    const width=whole(r.width_rules)?.width, surface=whole(r.road_surface)?.value, speed=whole(r.speed_limits)?.max_speed
    const details={
      width:Number.isFinite(width) && width>=1 && width<=50 ? width : WIDTH[r.class],
      surface, speedKph:speed?.value>0 ? speed.value * (speed.unit==='mph'?1.609344:1) : undefined,
      restrictions:r.prohibited_transitions, flags:r.road_flags
    }
    lines(r.geometry).forEach((l, i) => (ROADS.has(r.class) ? roads : minor).push({ id: `${r.id}${i || ''}`, name, ...details, class: r.class, line: l.map(P) }))
  }
  const wanted = street?.toLocaleLowerCase()
  const main = wanted ? roads.filter(r => r.name?.toLocaleLowerCase().includes(wanted)) : roads
  if (wanted && !main.length) throw new Error(`No street called "${street}" in this area. Found: ${[...new Set(roads.map(r => r.name).filter(Boolean))].join(', ') || 'none'}`)
  let buildings = []
  for (const b of map.building) {
    if (b.is_underground) continue
    polygons(b.geometry).forEach((poly, i) => {
      const ring = clean(poly[0].map(P))
      if (ring.length < 3 || area(ring) < 12) return
      const holes = poly.slice(1).map(h => clean(h.map(P), false)).filter(h => h.length > 2 && Math.abs(area(h)) > 6)
      buildings.push({ holes, id: i ? `${b.id}-${i}` : b.id, ring, floors: b.num_floors ?? null, height: b.height ?? null, wall: b.facade_color ?? null, material: b.facade_material ?? null, roofShape: b.roof_shape ?? null, roofColor: b.roof_color ?? null, name: b.names?.primary ?? null, class: b.class ?? null, fresh: !!b.fresh, seen: b.sources?.map(s => s.update_time).filter(Boolean).sort().at(-1)?.toString().slice(0, 10) ?? null, subtype: b.subtype ?? null })
    })
  }
  buildings = apart(buildings)
  const byID=new Map(buildings.map(b=>[b.id,b]))
  for(const part of map.building_part??[]){
    const parent=byID.get(part.building_id)
    if(!parent || !(part.height>0) || !part.geometry) continue
    for(const poly of polygons(part.geometry)){
      const ring=clean(poly[0].map(P))
      if(ring.length<3 || area(ring)<1)continue
      ;(parent.parts??=[]).push({ring,holes:poly.slice(1).map(h=>clean(h.map(P),false)).filter(h=>h.length>=3),height:part.height,min:part.min_height??0})
    }
  }
  const boxes = buildings.map(b => [Math.min(...b.ring.map(p => p[0])), Math.min(...b.ring.map(p => p[1])), Math.max(...b.ring.map(p => p[0])), Math.max(...b.ring.map(p => p[1]))])
  const nearest = (p, d, skip, max) => {
    let best = max
    const q = [p[0] + d[0] * max, p[1] + d[1] * max]
    const bb = [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]
    buildings.forEach((o, j) => {
      if (j === skip || boxes[j][0] > bb[2] || boxes[j][2] < bb[0] || boxes[j][1] > bb[3] || boxes[j][3] < bb[1]) return
      if (inside(p, o.ring)) best = 0
      for (let i = 0; i < o.ring.length; i++) { const t = crossing(p, d, o.ring[i], o.ring[(i + 1) % o.ring.length]); if (t !== null && t < best) best = t }
    })
    return best
  }
  const edge = (ring, k) => { const a = ring[k], c = ring[(k + 1) % ring.length], L = dist(a, c), t = [(c[0] - a[0]) / L, (c[1] - a[1]) / L]; return { a, L, t, out: [t[1], -t[0]] } }
  const walls = (b, i) => {
    b.inner = b.holes.flatMap(h => h.map((_, k) => { const e = edge(h, k), p = [e.a[0] + (e.t[0] * e.L) / 2 + e.out[0] * 0.2, e.a[1] + (e.t[1] * e.L) / 2 + e.out[1] * 0.2]; let free = 20; for (let q = 0; q < h.length; q++) { const x = crossing(p, e.out, h[q], h[(q + 1) % h.length]); if (x !== null && x < free) free = x } return { ...e, free, street: null } }))
    b.edges = b.ring.map((a, k) => {
      const c = b.ring[(k + 1) % b.ring.length], L = dist(a, c), t = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], out = [t[1], -t[0]]
      const mid = [(a[0] + c[0]) / 2 + out[0] * 0.3, (a[1] + c[1]) / 2 + out[1] * 0.3]
      const free = nearest(mid, out, i, 26)
      let road = null
      if (L >= 1.8) for (const r of roads) for (let q = 1; q < r.line.length; q++) {
        const x = crossing(mid, out, r.line[q - 1], r.line[q])
        if (x !== null && x < 26 && x <= free && (!road || (main.includes(r) - road.main || road.away - x) > 0)) road = { name: r.name, away: x, main: main.includes(r) }
      }
      return { a, L, t, out, free, away: road?.away, street: road?.name ?? (road ? '' : null), main: !!road?.main }
    })
    b.street = b.edges.some(x => x.main)
  }
  buildings.forEach((b, i) => { walls(b, i); const r = straighten && b.street && straight(b); if (r) { b.ring = r; walls(b, i) } })
  const near = wanted ? buildings.filter(b => main.some(r => r.line.some((p, q) => q && b.ring.some(v => toSegment(v, r.line[q - 1], p) < 45)))) : buildings
  // The rest of the block is kept too, drawn with much less detail, so no view ends in an empty field.
  if (wanted && near.length) {
    const pts = near.flatMap(b => b.ring), lo = [0, 1].map(k => Math.min(...pts.map(p => p[k])) - 10), hi = [0, 1].map(k => Math.max(...pts.map(p => p[k])) + 10), known = new Set(near)
    for (const b of buildings) if (!known.has(b) && b.ring.every(p => p[0] > lo[0] && p[0] < hi[0] && p[1] > lo[1] && p[1] < hi[1])) { b.far = true; near.push(b) }
  }
  const points = (rows, pick) => rows.filter(r => r.geometry?.type === 'Point').map(r => ({ at: P(r.geometry.coordinates), ...pick(r) }))
  const close = (p, max) => main.some(r => r.line.some((q, i) => i && toSegment(p, r.line[i - 1], q) < max))
  const barriers = map.infrastructure.filter(o => ['fence', 'wall', 'hedge', 'retaining_wall'].includes(o.class)).flatMap(o => (polygons(o.geometry).length ? polygons(o.geometry).map(p => p[0]) : lines(o.geometry)).map(l => ({ kind: o.class, line: l.map(P) })))
  const rails = map.segment.filter(r => r.class === 'tram').flatMap(r => lines(r.geometry).map(l => l.map(P)))
  const lawns = (map.land_use ?? []).filter(r => ['grass', 'garden', 'flowerbed', 'park', 'village_green'].includes(r.class)).flatMap(r => polygons(r.geometry).map(g => ({ kind: r.class, ring: clean(g[0].map(P)), holes: g.slice(1).map(h => clean(h.map(P), false)) }))).filter(g => g.ring.length > 2 && area(g.ring) > 1)
  return {
    gates: points(map.infrastructure.filter(o => ['gate', 'lift_gate', 'entrance', 'kissing_gate', 'cattle_grid'].includes(o.class)), () => ({})), rails, lawns, barriers, trees: points((map.land ?? []).filter(r => r.class === 'tree'), r => ({ height: r.height ?? null })).filter(t => close(t.at, 60)), crossings: points(map.infrastructure.filter(o => o.class === 'crossing'), () => ({})), latitude: (s + n) / 2, longitude: (w + e) / 2,
    release: map.release, box: map.box, buildings: near, roads, drives: minor.filter(r => r.class === 'service'), paths: minor.filter(r => r.class !== 'service'), project: P, parkings: map.infrastructure.filter(o => o.class === 'parking').flatMap(o => polygons(o.geometry).map(p => clean(p[0].map(P)))).filter(r => r.length > 2), squares: (map.land_use ?? []).filter(o => ['pedestrian', 'plaza'].includes(o.class)).flatMap(o => polygons(o.geometry).map(p => clean(p[0].map(P)))).filter(r => r.length > 2), streets: main,
    places: points(map.place.filter(p => p.operating_status !== 'permanently_closed' && (p.confidence ?? 0) >= 0.5), r => ({ id: r.id, kind: r.basic_category })),
    numbers: points(map.address, r => ({ street: r.street, number: r.number })),
    objects: points(map.infrastructure.filter(o => ['street_lamp', 'bench', 'waste_basket', 'bollard', 'traffic_signals', 'bus_stop', 'bicycle_parking', 'fire_hydrant'].includes(o.class)), r => ({ kind: r.class })).filter(o => !wanted || main.some(r => r.line.some((p, q) => q && toSegment(o.at, r.line[q - 1], p) < 16)))
  }
}
