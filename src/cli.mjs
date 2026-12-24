#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { fetchArea } from './overture.mjs'
import { fetchHeight } from './height.mjs'
import { plan, build, dataFile, STUDS } from './build.mjs'
import { city } from './gltf.mjs'
import { serve } from './serve.mjs'
import SETUP from '../studio/setup.luau'
import PAGE from '../web/index.html'

const HELP = `streetsmith: a real street for Roblox, the browser and other engines

  fetch --at <lat,lon> [--radius 120]      download the open map of one area
  list  [--street <name>]                  buildings, what the map knows, what is guessed
  build [--street <name>] [--name <name>]  write the model
        --for roblox   .glb, data file and setup script (default)
        --for web      light .glb files, a three.js module and a page to walk around
        --for engine   plain .glb files for Godot, Unity, Unreal, Blender
  view [--port 5173]                       open the web version on this computer

Options: --dir <folder> (default .streetsmith), --lang pl|en for signs, --scale <studs per metre>`
const json = async (p, none) => { try { return JSON.parse(await readFile(p, 'utf8')) } catch (e) { if (e.code === 'ENOENT') return none; throw new Error(`${p}: ${e.message}`) } }

export async function main(argv, say = console.log) {
  const { values: o, positionals: [cmd] } = parseArgs({ args: argv, allowPositionals: true, options: { at: { type: 'string' }, radius: { type: 'string', default: '120' }, street: { type: 'string' }, dir: { type: 'string', default: '.streetsmith' }, name: { type: 'string' }, lang: { type: 'string', default: 'pl' }, scale: { type: 'string' }, for: { type: 'string', default: 'roblox' }, port: { type: 'string', default: '5173' }, help: { type: 'boolean' } } })
  const dir = resolve(o.dir), mapFile = join(dir, 'map.json'), cardsFile = join(dir, 'cards.json')
  if (o.help || !['fetch', 'list', 'build', 'view'].includes(cmd)) { say(HELP); return o.help || !cmd ? 0 : 1 }
  if (cmd === 'fetch') {
    const [lat, lon] = (o.at ?? '').split(',').map(Number), r = Number(o.radius)
    if (!(Math.abs(lat) <= 85 && Math.abs(lon) <= 180)) throw new Error('Give the middle of the area as --at <latitude>,<longitude>')
    if (!(r >= 20 && r <= 600)) throw new Error('--radius must be 20 to 600 metres')
    const dy = r / 111250, dx = r / (111320 * Math.cos((lat * Math.PI) / 180))
    const box = [lon - dx, lat - dy, lon + dx, lat + dy], [map, height] = await Promise.all([fetchArea(box, { log: say }), fetchHeight(box, { log: say })])
    map.height = height
    await mkdir(dir, { recursive: true }); await writeFile(join(dir, '.gitignore'), '*\n'); await writeFile(mapFile, JSON.stringify(map)); say(`Saved ${mapFile} (Overture Maps ${map.release})`); return 0
  }
  if (cmd === 'view') { const url = await serve(join(dir, 'web'), Number(o.port)); say(`${url}  (Ctrl+C stops it)`); return 0 }
  const map = await json(mapFile)
  if (!map) throw new Error('No map yet. Run fetch first.')
  const cards = await json(cardsFile, {}), l = plan(map, { street: o.street, cards }), stray = Object.keys(cards).filter(id => !l.buildings.some(b => b.id === id))
  if (stray.length) say(`Cards for buildings outside this street: ${stray.join(', ')}`)
  if (cmd === 'list') { for (const b of l.buildings.filter(b => b.street)) say(JSON.stringify({ id: b.id, street: b.edges.find(e => e.street)?.street ?? null, number: b.number, name: b.name, floors: b.style.floors, width: +Math.max(...b.edges.filter(e => e.street !== null).map(e => e.L)).toFixed(1), guessed: Object.keys(b.style.origin).filter(k => b.style.origin[k] === 'guess'), kinds: [...new Set(b.kinds.filter(Boolean))].slice(0, 6) })); return 0 }
  const facing = l.buildings.filter(b => b.street), count = k => facing.filter(b => b.style.origin[k] !== 'guess').length, truth = `Facing the street: ${facing.length}. Real floor count: ${count('floors')}. Real wall colour: ${count('wall')}. The rest is a guess.`
  if (!['roblox', 'web', 'engine'].includes(o.for)) throw new Error('--for must be roblox, web or engine')
  if (o.for !== 'roblox') {
    const title = o.name ?? o.street ?? 'City', file = title.replace(/[^\p{L}\p{N}_-]+/gu, '-'), to = join(dir, o.for), out = city(l, { lang: o.lang, name: title, light: o.for === 'web' }), n = out.stats, text = title.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), here = f => readFile(new URL(f, import.meta.url))
    const files = [[`${file}.glb`, out.main], [`${file}-far.glb`, out.far], [`${file}-solid.glb`, out.solid], ...(o.for === 'web' ? [['city.js', await here('./city.js')], ['walk.js', await here('./walk.js')], ['index.html', PAGE.replaceAll('{{lang}}', o.lang === 'pl' ? 'pl' : 'en').replaceAll('{{name}}', () => text).replaceAll('{{file}}', () => encodeURIComponent(`${file}.glb`))]] : [])]
    await mkdir(to, { recursive: true }); for (const [f, body] of files) await writeFile(join(to, f), body)
    say(`${files.map(f => join(to, f[0])).join('\n')}\n${n.buildings} buildings: ${n.triangles} triangles in ${n.meshes} meshes, ${n.far} for the distant version, ${n.props} lamps, trees and benches, ${n.solids} collision boxes. ${((out.main.length + out.far.length + out.solid.length) / 1e6).toFixed(1)} MB.\n${truth}`)
    return 0
  }
  const scale = o.scale ? Number(o.scale) : STUDS
  if (!(scale > 0.1 && scale < 50)) throw new Error('--scale must be between 0.1 and 50')
  const name = o.name ?? o.street ?? 'City', out = build(l, { scale, lang: o.lang, name }), base = join(dir, name.replace(/[^\p{L}\p{N}_-]+/gu, '-')), n = out.stats
  const files = [[`${base}.glb`, out.glb], [`${base}-data.rbxmx`, dataFile(out.data)], [join(dir, 'setup.luau'), SETUP]]
  for (const [f, body] of files) await writeFile(f, body)
  say(`${files.map(f => f[0]).join('\n')}\n${n.buildings} buildings: ${n.meshes} meshes, ${n.triangles} triangles, ${(out.glb.length / 1e6).toFixed(1)} MB. ${n.objects} lamps, trees and benches are copies of ${Object.keys(out.data.kit).length} objects.\n${truth}`)
  return 0
}
main(process.argv.slice(2)).then(c => { process.exitCode = c }, e => { console.error(e.message); process.exitCode = 1 })
