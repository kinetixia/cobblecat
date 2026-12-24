// Corrections to an old map: houses that are gone, houses that are new. Every one says how it is known.
export function applyEdits(map, edits, project) {
  if (!edits) return map
  const bad = [], gone = new Map(Object.entries(edits.remove ?? {})), add = edits.add ?? [], known = new Set(map.building.map(b => b.id))
  for (const [id, why] of gone) if (!known.has(id)) bad.push(`remove ${id}: no such building`); else if (typeof why !== 'string' || !why.trim()) bad.push(`remove ${id}: say how you know`)
  add.forEach((b, i) => {
    if (!Array.isArray(b.ring) || b.ring.length < 3 || b.ring.length > 200 || !b.ring.every(p => Array.isArray(p) && p.length === 2 && p.every(v => Number.isFinite(v) && Math.abs(v) < 5000))) bad.push(`add ${i}: ring must be a list of [east, north] in metres`)
    if (typeof b.source !== 'string' || !b.source.trim()) bad.push(`add ${i}: source (say how you know)`)
    if (b.floors !== undefined && !(Number.isInteger(b.floors) && b.floors > 0 && b.floors <= 60)) bad.push(`add ${i}: floors`)
  })
  if (bad.length) throw new Error(`edits.json: ${bad.join('; ')}`)
  const back = project.back
  return { ...map, building: [...map.building.filter(b => !gone.has(b.id)), ...add.map((b, i) => ({ id: b.id ?? `new-${i}-${b.ring[0].map(Math.round).join('_')}`, geometry: { type: 'Polygon', coordinates: [[...b.ring, b.ring[0]].map(back)] }, num_floors: b.floors ?? null, names: b.name ? { primary: b.name } : null, class: b.class ?? null, sources: [{ dataset: 'edit', update_time: b.date ?? map.release }], fresh: true }))] }
}
