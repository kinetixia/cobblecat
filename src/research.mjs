// Before a street is built, somebody has to look it up on the internet. This keeps the list of what to
// look for and refuses to build until the answers, or "nothing found", are written down with their sources.
const YEAR = 365 * 864e5
const word = s => (typeof s === 'string' ? s.trim() : '')
const links = l => (Array.isArray(l) ? l : []).filter(u => { try { return ['http:', 'https:'].includes(new URL(u).protocol) } catch { return false } })

// The houses people will recognise: named ones, wide ones, corners, and ones the map has not touched for years.
export function important(l, max = 8) {
  const now = new Date(`${l.release.slice(0, 10)}T00:00:00Z`), score = b => (b.name ? 4 : 0) + Math.min(3, Math.max(...b.edges.filter(e => e.main).map(e => e.L)) / 12) + (b.edges.filter(e => e.street !== null && e.L > 5).length > 1 ? 1.5 : 0) + (b.places.some(p => /historic|museum|theat|hotel|library|bank|church|religious/.test(p.category ?? '')) ? 1.5 : 0) + (b.seen && now - new Date(b.seen) > 4 * YEAR ? 1 : 0) + (b.floors ? 0 : 0.5)
  return l.buildings.filter(b => b.street && !b.far).map(b => ({ b, s: score(b) })).sort((x, y) => y.s - x.s || (x.b.id < y.b.id ? -1 : 1)).slice(0, max).map(q => q.b)
}
export function tasks(l, { street, town = '' }) {
  const place = [street, town].filter(Boolean).join(' '), year = l.release.slice(0, 4)
  return {
    street: [`${place} remont przebudowa ${year}`, `${place} nowe budynki ${Number(year) - 1} ${year}`, `${place} zabytki kamienice opis elewacji`, `${place} street architecture facades`],
    buildings: important(l).map(b => { const no = b.number ? `${place} ${b.number}` : null; return { id: b.id, address: b.number ? `${street} ${b.number}` : null, name: b.name, mapDate: b.seen, queries: [b.name && `${b.name} ${town} elewacja kolor historia`, no && `${no} kamienica elewacja`, no && `${no} remont ${year}`].filter(Boolean) } })
  }
}
// What is still missing, as sentences. An empty list means the street may be built.
export function missing(l, done, { now = Date.now() } = {}) {
  const out = [], fresh = d => { const t = Date.parse(d); return t <= now + 864e5 && now - t < YEAR }, S = done?.street
  if (!S) return ['The street has not been looked up yet']
  if ((S.queries ?? []).filter(word).length < 3) out.push('The street needs at least 3 searches')
  if (!links(S.sources).length) out.push('The street needs at least one page that was read')
  if (!word(S.note)) out.push('Write in "note" what changed on the street in the last years')
  if (!fresh(S.date)) out.push('The search for the street has no date or is older than a year')
  for (const b of important(l)) {
    const r = done.buildings?.[b.id], who = `${b.number ? `number ${b.number}` : b.name ?? 'a house'} (${b.id})`
    if (!r || !(r.queries ?? []).filter(word).length) out.push(`${who} has not been looked up`)
    else if (!links(r.sources).length && r.found !== false) out.push(`${who} needs a source, or "found": false`)
  }
  return out
}
