// A card says how one building looks. Map facts come first, then the card, and a guess fills the rest.
import { createHash } from 'node:crypto'
import { GABLES } from './ornament.mjs'

const WALLS = ['#c4ad84', '#cbb996', '#ab9880', '#a97c66', '#9aa18e', '#d0c7b1', '#938b86', '#c6b081', '#94a2ab', '#bd9c88', '#b1b0aa', '#d8d2c4']
const FRAMES = ['#e6e4df', '#e6e4df', '#e6e4df', '#5a3a2c', '#3c4641'], TRIMS = ['#c4bba9', '#aca495', '#cfccc4'], DOORS = ['#553521', '#2f453d', '#6b4a35'], ROOFS = ['#8a4c39', '#6f7376', '#7b5045']
const HEX = /^#[0-9a-f]{6}$/i
const num = (a, b) => v => typeof v === 'number' && v >= a && v <= b
const int = (a, b) => v => Number.isInteger(v) && v >= a && v <= b
const one = (...o) => v => o.includes(v)
const hex = v => typeof v === 'string' && HEX.test(v), bool = v => typeof v === 'boolean'
// One part of the front: which bay it starts at, how many bays it takes, and what else may be said about it.
const part = more => v => { const all = { bay: int(0, 60), bays: int(1, 60), ...more }; return !!v && typeof v === 'object' && !Array.isArray(v) && all.bay(v.bay) && Object.entries(v).every(([k, x]) => Object.hasOwn(all, k) && all[k](x)) }
// These have no guess: a house gets them only when somebody saw them.
export const EXTRAS = {
  faces: v => typeof v === 'string' && !!v.trim() && v.length < 80, accent: hex, shopFrame: hex, heads: one('none', 'flat', 'pointed', 'round'), rail: one('iron', 'stone'), frieze: bool, bands: bool, balustrade: bool,
  divisions: v => Array.isArray(v) && v.length >= 2 && v.length <= 61 && v[0] === 0 && v.at(-1) === 1 && v.every((x,i) => num(0,1)(x) && (!i || x > v[i-1])),
  wide: v => Array.isArray(v) && v.length <= 60 && v.every(b => Array.isArray(b) && b.length === 2 && int(0, 60)(b[0]) && num(0.5, 3)(b[1])),
  centre: part({ wall: hex }), crown: part({ shape: one(...GABLES), height: num(0.6, 9), wall: hex, roof: hex, clock: bool, spire: num(1, 9) }), oriel: part({ from: int(1, 60), to: int(1, 60), shape: one('square', 'slanted', 'round'), depth: num(0.4, 1.6), glass: bool, wall: hex, roof: hex })
}
export const FIELDS = {
  floors: int(1, 60), wall: hex, wallMaterial: one('plaster', 'brick', 'concrete', 'stone'), ground: hex, trim: hex, frame: hex, door: hex, roofColor: hex,
  roof: one('pitched', 'flat'), bays: int(1, 60), windowWidth: num(0.5, 4), windowHeight: num(0.6, 4), floorHeight: num(2.4, 6), groundHeight: num(2.4, 8),
  style: one('tenement', 'panel', 'modern', 'house', 'shed'), arches: v => bool(v) || (Array.isArray(v) && v.length <= 60 && v.every(int(0, 60))), ornament: int(0, 2), surround: bool, shops: bool, gate: int(-1, 60), balconies: v => Array.isArray(v) && v.length <= 300 && v.every(b => Array.isArray(b) && b.length === 2 && b.every(int(0, 60))), dormers: bool, condition: int(0, 2)
}
// How one street is paved and lit. Its key in cards.json is "street:" and the name of the street.
export const STREET = { lamp: one('lantern', 'double'), baskets: bool, road: hex, slabs: hex, strip: num(1, 12), kerb: bool, lights: bool }
export function checkCard(card, id = '') {
  const bad = [], all = id.startsWith('street:') ? STREET : { ...FIELDS, ...EXTRAS }
  for (const [k, v] of Object.entries(card)) {
    if (k === 'source' || k === 'note') { if (typeof v !== 'string' || v.length > 500) bad.push(k) } else if (!Object.hasOwn(all, k)) bad.push(`${k} (unknown)`)
    else if (!all[k](v)) bad.push(k)
  }
  if (Object.keys(card).some(k => Object.hasOwn(all, k)) && !card.source) bad.push('source (say where the look comes from)')
  if (bad.length) throw new Error(`Card ${id}: check ${bad.join(', ')}`)
  return card
}
// The same building always gets the same guess.
export function dice(id) {
  let a = createHash('sha256').update(String(id)).digest().readUInt32LE(0)
  const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32 }
  return { next, range: (x, y) => x + (y - x) * next(), pick: l => l[Math.floor(next() * l.length)] }
}
const darker = (h, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
const PANELS = ['#cfc8b8', '#c9cdc9', '#d6cdb4', '#c4c2bd'], ACCENTS = ['#a9694f', '#7f9a8c', '#c7a45a', '#7c91a8', '#a8aaa4'], MODERN = ['#8b8d8f', '#b7b2a8', '#5e6265', '#a08872']
// What kind of building it is, from size, floors, use and how much of it stands free.
export function kindOf(b, size = 200, free = 0) {
  const f = b.floors ?? (b.height ? b.height / 3.2 : 0)
  if (/garage|shed|carport|guardhouse|service|hut|roof|kiosk/.test(b.class ?? '') || size < 28) return 'shed'
  if (/house|detached|terrace|bungalow|cabin/.test(b.class ?? '') || (size < 220 && free > 0.8 && f && f <= 2)) return 'house'
  if (f > 5 && (free > 0.6 || f > 8)) return 'panel'
  if (/office|retail|commercial|supermarket|industrial|warehouse|hospital|parking/.test(b.class ?? '') || f > 5) return 'modern'
  return 'tenement'
}

export function style(b, card = {}, width = 20, size = 200, free = 0) {
  const r = dice(b.id), map = {}
  if (b.floors) map.floors = Math.max(1, Math.min(60, Math.round(b.floors)))
  if (hex(b.wall)) map.wall = b.wall
  if (hex(b.roofColor)) map.roofColor = b.roofColor
  if (b.roofShape) map.roof = b.roofShape === 'flat' ? 'flat' : 'pitched'
  if (['brick', 'concrete', 'stone', 'plaster'].includes(b.material)) map.wallMaterial = b.material
  const kind = card.style ?? kindOf(b, size, free), old = kind === 'tenement', modern = !old, by = o => o[kind] ?? o.any, wall = r.pick(by({ panel: PANELS, modern: MODERN, any: WALLS }))
  const guess = {
    floors: b.height ? Math.max(1, Math.round(b.height / 3.6))  : by({ shed: 1, house: 2, panel: 5, any: 3 }), style: kind, arches: old && r.next() < 0.3, wall, wallMaterial: by({ panel: 'concrete', any: old && r.next() < 0.12 ? 'brick' : 'plaster' }), ground: kind === 'panel' ? r.pick(ACCENTS) : modern ? card.wall ?? map.wall ?? wall : r.next() < 0.6 ? darker(card.wall ?? map.wall ?? wall, 0.8) : '#8f8b84',
    trim: r.pick(TRIMS), frame: r.pick(FRAMES), door: r.pick(DOORS), roofColor: r.pick(ROOFS), roof: old || kind === 'house' ? 'pitched' : 'flat',
    windowWidth: by({ panel: 1.7, house: 1.2, any: r.range(1.1, 1.32) }), windowHeight: modern ? 1.45 : r.range(1.95, 2.25), floorHeight: by({ modern: 3.4, any: modern ? 2.8 : r.range(3.4, 3.8) }), groundHeight: by({ modern: 4.1, shed: 2.9, any: modern ? 2.9 : r.range(4.1, 4.6) }),
    ornament: modern ? 0 : r.pick([1, 2, 2]), surround: !modern, shops: old && r.next() < 0.75, dormers: !modern && r.next() < 0.4, condition: b.age === 'new' ? 0 : r.pick([0, 1, 1, 1, 2])
  }
  const s = { ...guess, ...map, ...card }
  if (s.wallMaterial === 'brick' && !card.wall && !map.wall) s.wall = r.pick(['#8e5140', '#9a5c46', '#7d4a3c'])
  s.bays = card.divisions ? card.divisions.length - 1 : card.bays ?? Math.max(1, Math.round(width / r.range(2.4, 2.9)))
  s.gate = card.gate ?? (s.bays > 4 ? Math.floor(s.bays / 2) : -1)
  if (!card.balconies) {
    const up = r.next() < 0.6 && !modern ? 1 + Math.floor(r.next() * 2) : 0
    s.balconies = []
    for (let f = 1; f <= Math.min(up, s.floors - 1); f++) for (const i of s.bays > 5 ? [1, Math.floor(s.bays / 2), s.bays - 2] : [Math.floor(s.bays / 2)]) s.balconies.push([f, i])
  }
  s.windowWidth = Math.min(s.windowWidth, (width / s.bays) * 0.8)
  s.windowHeight = Math.min(s.windowHeight, s.floorHeight - 0.9)
  const from = k => (Object.hasOwn(card, k) ? 'card' : Object.hasOwn(map, k) ? 'map' : 'guess')
  s.origin = Object.fromEntries(Object.keys(FIELDS).map(k => [k, from(k)]))
  return s
}
