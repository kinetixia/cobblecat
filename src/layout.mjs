// Turns map records into metres and finds which walls face a street.
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]]
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const cross = (a, b) => a[0] * b[1] - a[1] * b[0]
const ROADS = new Set(['pedestrian', 'living_street', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary', 'trunk'])
export const WIDTH = { pedestrian: 7, living_street: 5, residential: 6, unclassified: 6, tertiary: 7, secondary: 9, primary: 11, trunk: 14 }

export function projector([lon0, lat0]) {
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180)
  return ([lon, lat]) => [(lon - lon0) * kx, (lat - lat0) * 111250]
}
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
  const d = sub(b, a), l = d[0] ** 2 + d[1] ** 2, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l)) : 0
  return dist(p, [a[0] + d[0] * t, a[1] + d[1] * t])
}
// Counter-clockwise ring without the closing point, tiny edges and points on a straight line.
export function clean(ring) {
  let r = ring.map(p => [p[0], p[1]])
  if (dist(r[0], r.at(-1)) < 0.01) r.pop()
  if (area(r) < 0) r.reverse()
  for (let again = true; again && r.length > 3;) {
    again = false
    for (let i = 0; i < r.length && r.length > 3; i++) {
      const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length]
      if (toSegment(r[i], a, b) < 0.25) { r.splice(i, 1); again = true; i-- }
    }
  }
  return r
}
const lines = g => (g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [])
const polygons = g => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])

export function layout(map, { street } = {}) {
  const [w, s, e, n] = map.box, P = projector([(w + e) / 2, (s + n) / 2])
  const roads = []
  for (const r of map.segment) {
    if (!ROADS.has(r.class)) continue
    const name = r.names?.primary ?? null
    for (const l of lines(r.geometry)) roads.push({ name, class: r.class, line: l.map(P) })
  }
  const wanted = street?.toLocaleLowerCase()
  const main = wanted ? roads.filter(r => r.name?.toLocaleLowerCase().includes(wanted)) : roads
  if (wanted && !main.length) throw new Error(`No street called "${street}" in this area. Found: ${[...new Set(roads.map(r => r.name).filter(Boolean))].join(', ') || 'none'}`)
  const buildings = []
  for (const b of map.building) {
    if (b.is_underground) continue
    polygons(b.geometry).forEach((poly, i) => {
      const ring = clean(poly[0].map(P))
      if (ring.length < 3 || area(ring) < 12) return
      buildings.push({ id: i ? `${b.id}-${i}` : b.id, ring, floors: b.num_floors ?? null, height: b.height ?? null, wall: b.facade_color ?? null, material: b.facade_material ?? null, roofShape: b.roof_shape ?? null, roofColor: b.roof_color ?? null, name: b.names?.primary ?? null, class: b.class ?? null })
    })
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
  buildings.forEach((b, i) => {
    b.edges = b.ring.map((a, k) => {
      const c = b.ring[(k + 1) % b.ring.length], L = dist(a, c), t = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], out = [t[1], -t[0]]
      const mid = [(a[0] + c[0]) / 2 + out[0] * 0.3, (a[1] + c[1]) / 2 + out[1] * 0.3]
      const free = nearest(mid, out, i, 26)
      let road = null
      if (L >= 1.8) for (const r of main) for (let q = 1; q < r.line.length; q++) {
        const x = crossing(mid, out, r.line[q - 1], r.line[q])
        if (x !== null && x < 26 && x <= free && (!road || x < road.away)) road = { name: r.name, away: x }
      }
      return { a, L, t, out, free, street: road?.name ?? (road ? '' : null) }
    })
    b.street = b.edges.some(x => x.street !== null)
  })
  const near = wanted ? buildings.filter(b => main.some(r => r.line.some((p, q) => q && b.ring.some(v => toSegment(v, r.line[q - 1], p) < 45)))) : buildings
  const points = (rows, pick) => rows.filter(r => r.geometry?.type === 'Point').map(r => ({ at: P(r.geometry.coordinates), ...pick(r) }))
  return {
    release: map.release, box: map.box, buildings: near, roads: main,
    places: points(map.place.filter(p => p.operating_status !== 'permanently_closed' && (p.confidence ?? 0) >= 0.5), r => ({ kind: r.basic_category })),
    numbers: points(map.address, r => ({ street: r.street, number: r.number })),
    objects: points(map.infrastructure.filter(o => ['street_lamp', 'bench', 'waste_basket', 'bollard'].includes(o.class)), r => ({ kind: r.class })).filter(o => !wanted || main.some(r => r.line.some((p, q) => q && toSegment(o.at, r.line[q - 1], p) < 16)))
  }
}
