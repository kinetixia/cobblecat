// A card says how one building looks. Map facts come first, then the card, and a guess fills the rest.
import { createHash } from 'node:crypto'

const WALLS = ['#c4ad84', '#cbb996', '#ab9880', '#a97c66', '#9aa18e', '#d0c7b1', '#938b86', '#c6b081', '#94a2ab', '#bd9c88', '#b1b0aa', '#d8d2c4']
const FRAMES = ['#e6e4df', '#e6e4df', '#e6e4df', '#5a3a2c', '#3c4641'], TRIMS = ['#c4bba9', '#aca495', '#cfccc4'], DOORS = ['#553521', '#2f453d', '#6b4a35'], ROOFS = ['#8a4c39', '#6f7376', '#7b5045']
const HEX = /^#[0-9a-f]{6}$/i
const num = (a, b) => v => typeof v === 'number' && v >= a && v <= b
const int = (a, b) => v => Number.isInteger(v) && v >= a && v <= b
const one = (...o) => v => o.includes(v)
const hex = v => typeof v === 'string' && HEX.test(v), bool = v => typeof v === 'boolean'
export const FIELDS = {
  floors: int(1, 60), wall: hex, wallMaterial: one('plaster', 'brick', 'concrete', 'stone'), ground: hex, trim: hex, frame: hex, door: hex, roofColor: hex,
  roof: one('pitched', 'flat'), bays: int(1, 60), windowWidth: num(0.5, 4), windowHeight: num(0.6, 4), floorHeight: num(2.4, 6), groundHeight: num(2.4, 8),
  ornament: int(0, 2), surround: bool, shops: bool, gate: int(-1, 60), balconies: v => Array.isArray(v) && v.length <= 300 && v.every(b => Array.isArray(b) && b.length === 2 && b.every(int(0, 60))), dormers: bool
}
export function checkCard(card, id = '') {
  const bad = []
  for (const [k, v] of Object.entries(card)) {
    if (k === 'source' || k === 'note') { if (typeof v !== 'string' || v.length > 500) bad.push(k) } else if (!Object.hasOwn(FIELDS, k)) bad.push(`${k} (unknown)`)
    else if (!FIELDS[k](v)) bad.push(k)
  }
  if (Object.keys(card).some(k => Object.hasOwn(FIELDS, k)) && !card.source) bad.push('source (say where the look comes from)')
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
const isNew = b => (b.floors ?? 0) > 5 || ['garage', 'garages', 'industrial', 'warehouse', 'retail', 'shed'].includes(b.class)

export function style(b, card = {}, width = 20) {
  const r = dice(b.id), map = {}
  if (b.floors) map.floors = Math.max(1, Math.min(60, Math.round(b.floors)))
  if (hex(b.wall)) map.wall = b.wall
  if (hex(b.roofColor)) map.roofColor = b.roofColor
  if (b.roofShape) map.roof = b.roofShape === 'flat' ? 'flat' : 'pitched'
  if (['brick', 'concrete', 'stone', 'plaster'].includes(b.material)) map.wallMaterial = b.material
  const modern = isNew(b), wall = r.pick(WALLS)
  const guess = {
    floors: b.height ? Math.max(1, Math.round(b.height / 3.6)) : b.class && /garage|shed/.test(b.class) ? 1 : 3, wall, wallMaterial: 'plaster', ground: r.next() < 0.6 ? darker(card.wall ?? map.wall ?? wall, 0.8) : '#8f8b84',
    trim: r.pick(TRIMS), frame: r.pick(FRAMES), door: r.pick(DOORS), roofColor: r.pick(ROOFS), roof: modern ? 'flat' : 'pitched',
    windowWidth: r.range(1.1, 1.32), windowHeight: modern ? 1.5 : r.range(1.95, 2.25), floorHeight: modern ? 2.9 : r.range(3.4, 3.8), groundHeight: modern ? 3.3 : r.range(4.1, 4.6),
    ornament: modern ? 0 : r.pick([1, 2, 2]), surround: !modern, shops: r.next() < 0.75, dormers: !modern && r.next() < 0.4
  }
  const s = { ...guess, ...map, ...card }
  s.bays = card.bays ?? Math.max(1, Math.round(width / r.range(2.4, 2.9)))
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
