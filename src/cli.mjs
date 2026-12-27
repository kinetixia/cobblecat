#!/usr/bin/env node
import { mkdir, rm, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { fetchArea } from './overture.mjs'
import { fetchHeight } from './height.mjs'
import { plan } from './plan.mjs'
import { city } from './gltf.mjs'
import { places } from './places.mjs'
import { tasks, missing } from './research.mjs'
import { satellite, changes, photo, sources, roofSurvey, readOrtho, drawing, outlines } from './air.mjs'
import { photos } from './photos.mjs'
import { serve } from './serve.mjs'
import { install } from './install.mjs'
import { town, helper } from './town.mjs'
import { summary } from './patrol.mjs'
import PAGE from '../web/index.html'

const HELP = `cobblecat: a real street for browser games and other engines

  fetch --at <lat,lon> [--radius 120]      download the open map and the ground heights of one area
  sources [--dir <folder>]                list WMS layers, credits and separate viewer links
  look  [--street <name>]                  pictures from above with the map drawn on them, and what changed
        --provider pl|fr|es|nl|nrw         select one WMS instead of auto detection
        --ortho <local.jpg>               use north-up imagery clipped to map.json, offline
        --wms <https url> --layer <name>   use another open photo service
  photos --street <name>                   open pictures taken in the street, one or two for each house
  research --street <name> [--town <name>] what has to be looked up on the internet before building
  list  [--street <name>]                  buildings, what the map knows, what is guessed
  build [--street <name>] [--name <name>]  write the model
        --for web      light .glb files, a three.js module and a page to walk around (default)
        --for engine   plain .glb files for Godot, Unity, Unreal, Blender
        --draft        build before the research is done, marked as a draft
        --sectors      a whole district or town in pieces of 64 m that load around the player
        --no-patrol    skip the walk through the finished map that finds and repairs gaps,
                       invisible walls, wrong ground and misplaced objects
  install [game folder] [--name <name>]    copy the web version into a three.js game and show how to load it
  view [--port 5173]                       open the web version on this computer

Options: --dir <folder> (default .cobblecat), --lang pl|en for signs, --cars 0..1 for how many are parked`
const json = async (p, none) => { try { return JSON.parse(await readFile(p, 'utf8')) } catch (e) { if (e.code === 'ENOENT') return none; throw new Error(`${p}: ${e.message}`) } }

// Saves what the area looks like from above, so that an old map can be checked with your own eyes.
async function look(map, l, o, dir, say) {
  const box = map.box, sw = l.project([box[0], box[1]]), ne = l.project([box[2], box[3]]), extent = [...sw, ...ne], pixel = p => q => [((q[0] - sw[0]) / (ne[0] - sw[0])) * p.w, ((ne[1] - q[1]) / (ne[1] - sw[1])) * p.h], list = l.buildings.filter(b => !b.far), seen = l.buildings.map(b => b.seen).filter(Boolean).sort(), save = async (f, p, up, grid) => { const at = join(dir, f); await writeFile(at, drawing(p, { extent, buildings: l.buildings }, { up, grid, pixel: pixel(p), list })); say(at) }
  if (o.wms && !o.layer) throw new Error('--wms also needs --layer')
  if([o.provider,o.wms,o.ortho].filter(Boolean).length>1) throw new Error('Choose one of --ortho, --provider or --wms')
  const local=o.ortho && readOrtho(await readFile(o.ortho),ne[0]-sw[0])
  if(local && Math.abs(local.h/local.w*(ne[0]-sw[0])/(ne[1]-sw[1])-1)>0.03) throw new Error('Local image does not match map aspect ratio')
  const [near, far] = local ? [{value:local},{}] : await Promise.allSettled([photo(box, o.wms ? { url: o.wms, layer: o.layer } : {provider:o.provider}), satellite(box, Number(seen[Math.floor(seen.length / 4)]?.slice(0, 4) ?? 2020), { log: say })])
  if (near.value) { const p = near.value; await save('air.png', p, 1, 20); const survey = roofSurvey(p, l.buildings, pixel(p)); const c = Object.fromEntries(Object.entries(survey).map(([id,r])=>[id,r.color])); await writeFile(join(dir,'roof-survey.json'),JSON.stringify({box,credit:p.credit,source:p.source,metresPerPixel:p.m,buildings:survey})); await writeFile(join(dir, 'roofs.json'), JSON.stringify(c)); say(`aerial photo: ${p.m.toFixed(2)} m per point, ${p.credit}. Roof colours read for ${Object.keys(c).length} buildings.`) } else say(`No aerial photo: ${near.reason?.message ?? 'no open service is known here, name one with --wms'}`)
  if (far.value) { const { now, then } = far.value, up = Math.max(1, Math.round(1000 / now.w)); await save('satellite.png', now, up, 50); if (then) await save('satellite-before.png', then, up, 50); const c = !then ? null : changes(far.value, (u, v) => [sw[0] + u * (ne[0] - sw[0]), ne[1] - v * (ne[1] - sw[1])]); say(!c ? 'There is no clear older satellite picture here, so nothing to compare with. Look at satellite.png yourself.' : c.length ? `Looks different than in ${then.date.slice(0, 4)}, [east, north] in metres: ${c.slice(0, 12).map(q => `[${q.at}] ${q.squares * 100} m²`).join(', ')}` : 'The satellite pictures show no big change.') } else if(!local) say(`No satellite picture: ${far.reason?.message}`)
  await writeFile(join(dir, 'outlines.kml'), outlines(l)); say(`${join(dir, 'outlines.kml')}  opens in Google Earth, for looking only`)
  if (!near.value && !far.value) throw new Error('No picture from above could be loaded')
  say(list.map((b, i) => `${i + 1} ${b.id} ${b.number ?? '-'} map ${b.seen ?? 'without a date'}`).join('\n'))
  return 0
}
export async function main(argv, say = console.log) {
  const { values: o, positionals: [cmd, where] } = parseArgs({ args: argv, allowPositionals: true, options: { at: { type: 'string' }, radius: { type: 'string', default: '120' }, street: { type: 'string' }, dir: { type: 'string', default: '.cobblecat' }, name: { type: 'string' }, lang: { type: 'string', default: 'pl' }, cars: { type: 'string', default: '0.45' }, for: { type: 'string', default: 'web' }, port: { type: 'string', default: '5173' }, help: { type: 'boolean' }, draft: { type: 'boolean' }, sectors: { type: 'boolean' }, 'no-patrol': { type: 'boolean' }, town: { type: 'string' }, provider: { type: 'string' }, ortho: { type: 'string' }, wms: { type: 'string' }, layer: { type: 'string' } } })
  const dir = resolve(o.dir), mapFile = join(dir, 'map.json'), cardsFile = join(dir, 'cards.json')
  if (o.help || !['sources', 'fetch', 'look', 'photos', 'research', 'list', 'build', 'view', 'install'].includes(cmd)) { say(HELP); return o.help || !cmd ? 0 : 1 }
  if (cmd === 'sources') {
    const area=await json(mapFile)
    say(JSON.stringify(sources(area?.box), null, 2))
    return 0
  }
  if (cmd === 'fetch') {
    const [lat, lon] = (o.at ?? '').split(',').map(Number), r = Number(o.radius)
    if (!(Math.abs(lat) <= 85 && Math.abs(lon) <= 180)) throw new Error('Give the middle of the area as --at <latitude>,<longitude>')
    if (!(r >= 20 && r <= 2000)) throw new Error('--radius must be 20 to 2000 metres')
    const dy = r / 111250, dx = r / (111320 * Math.cos((lat * Math.PI) / 180))
    const box = [lon - dx, lat - dy, lon + dx, lat + dy], [map, height] = await Promise.all([fetchArea(box, { log: say }), fetchHeight(box, { log: say })])
    map.height = height
    await mkdir(dir, { recursive: true })
    if (o.dir === '.cobblecat') {
      try { await writeFile(join(dir, '.gitignore'), '*\n', { flag: 'wx' }) }
      catch (e) { if (e.code !== 'EEXIST') throw e }
    }
    await writeFile(mapFile, JSON.stringify(map)); say(`Saved ${mapFile} (Overture Maps ${map.release})`); return 0
  }
  if (cmd === 'install') { await install(join(dir, 'web'), where ?? '.', { name: o.name, say }); return 0 }
  if (cmd === 'view') { const url = await serve(join(dir, 'web'), Number(o.port)); say(`${url}  (Ctrl+C stops it)`); return 0 }
  const map = await json(mapFile)
  if (!map) throw new Error('No map yet. Run fetch first.')
  const told = async report => {
    const file = join(dir, 'patrol.json')
    if (!report) return rm(file, { force: true })
    await writeFile(file, JSON.stringify(report, null, 1))
    say(summary(report, file))
  }
  const roofData = async () => {
    const colors = await json(join(dir,'roofs.json'),{})
    const report = await json(join(dir,'roof-survey.json'))
    if (report && JSON.stringify(report.box) === JSON.stringify(map.box)) {
      for (const [id,r] of Object.entries(report.buildings)) if (colors[id]===r.color && Number.isInteger(r.edge)) colors[id]=r
    }
    return colors
  }
  if (cmd === 'build' && o.sectors) {
    if (!['web', 'engine'].includes(o.for)) throw new Error('--for must be web or engine')
    const cars = Number(o.cars), title = o.name ?? o.street ?? 'City', to = join(dir, o.for, 'world'), cards = await json(cardsFile, {}), edits = await json(join(dir, 'edits.json')), roofs = await roofData(), research = await json(join(dir, 'research.json'))
    if (!(cars >= 0 && cars <= 1)) throw new Error('--cars must be between 0 and 1')
    // The rule for a street stays: what players will look at closely is looked up first.
    const left = o.street ? missing(plan(map, { street: o.street, cards: Object.fromEntries(Object.entries(cards).filter(([k]) => !k.startsWith('street:'))), roofs, edits }), research) : ['The town was not looked up']
    if (left.length && !o.draft) throw new Error(`${o.street ? `Look the street up on the internet first (see: cobblecat research). Missing:\n- ${left.join('\n- ')}` : 'Name the most important street with --street and look it up first (see: cobblecat research).'}\nWith --draft the town is built anyway and marked as a draft.`)
    const n = await town(map, to, { name: title, cards, roofs, edits, research, prefer: o.street, lang: o.lang, cars, light: o.for === 'web', draft: left.length > 0, check: !o['no-patrol'], log: say })
    if (o.for === 'web') for (const f of ['facades.js', 'vegetation.js', 'packets.js', 'city.js', 'mood.js', 'film.js', 'room.js']) await writeFile(join(dir, 'web', f), await readFile(new URL(f, import.meta.url)))
    say(`${join(to, 'world.json')}\n${n.sectors} sectors, ${n.metres.join(' x ')} m, ${n.buildings} buildings: ${n.triangles} triangles, ${n.props} lamps, trees, cars and benches, ${n.solids} collision boxes, ${n.known} known places. ${(n.bytes / 1e6).toFixed(0)} MB in all, a game loads only what is near.\nReal wall colour: ${n.real}. The other fronts are a guess.`); await told(n.report)
    return 0
  }
  const cards = await json(cardsFile, {}), edits = await json(join(dir, 'edits.json')), done = await json(join(dir, 'research.json')), l = plan(map, { street: o.street, cards, edits, roofs: await roofData(), research: done }), stray = Object.keys(cards).filter(id => !id.startsWith('street:') && !l.buildings.some(b => b.id === id))
  if (stray.length) say(`Cards for buildings outside this street: ${stray.join(', ')}`)
  if (cmd === 'look') return look(map, l, o, dir, say)
  if (cmd === 'photos') {
    const to = join(dir, 'photos'), r = await photos(l, map.box, { log: say })
    if (!r.files.length) { say('No open street picture shows these houses. Use the pages found by the research instead.'); return 0 }
    await mkdir(to, { recursive: true }); for (const [f, body] of r.files) await writeFile(join(to, f), body)
    await writeFile(join(to, 'index.json'), JSON.stringify(r.index, null, 1)); say(r.index.map(p => `${join(to, p.file)}  ${p.building ? `${p.building}, ${p.metres} m away` : `"${p.title}" taken at ${p.at}`}, ${p.date}, ${p.author}, ${p.licence}`).join('\n')); return 0
  }
  if (cmd === 'research') {
    if (!o.street) throw new Error('Name the street with --street')
    const t = tasks(l, { street: o.street, town: o.town }), left = missing(l, done)
    say(JSON.stringify(t, null, 1)); say(left.length ? `Still missing in ${join(dir, 'research.json')}:\n- ${left.join('\n- ')}` : 'The research is complete.'); return 0
  }
  if (cmd === 'list') { for (const b of l.buildings.filter(b => b.street)) say(JSON.stringify({ id: b.id, at: b.ring[0].map(Math.round), street: b.edges.find(e => e.street)?.street ?? null, mapDate: b.seen, number: b.number, name: b.name, floors: b.style.floors, width: +Math.max(...b.edges.filter(e => e.street !== null).map(e => e.L)).toFixed(1), guessed: Object.keys(b.style.origin).filter(k => b.style.origin[k] === 'guess'), kinds: [...new Set(b.kinds.filter(Boolean))].slice(0, 6) })); return 0 }
  const facing = l.buildings.filter(b => b.street), count = k => facing.filter(b => b.style.origin[k] !== 'guess').length, truth = `Facing the street: ${facing.length}. Real floor count: ${count('floors')}. Real wall colour: ${count('wall')}. The rest is a guess.`
  if (!['web', 'engine'].includes(o.for)) throw new Error('--for must be web or engine')
  const cars = Number(o.cars), left = o.street ? missing(l, done) : []
  if (left.length && !o.draft) throw new Error(`Look the street up on the internet first (see: cobblecat research). Missing:\n- ${left.join('\n- ')}\nWith --draft the street is built anyway and marked as a draft.`)
  if (!(cars >= 0 && cars <= 1)) throw new Error('--cars must be between 0 and 1')
  {
    const title = o.name ?? o.street ?? 'City', file = title.replace(/[^\p{L}\p{N}_-]+/gu, '-'), to = join(dir, o.for), out = city(l, { lang: o.lang, name: title, light: o.for === 'web', cars, draft: left.length > 0, check: !o['no-patrol'] }), where = places(l, title), n = out.stats, text = title.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), here = f => readFile(new URL(f, import.meta.url))
    const files = [[`${file}.glb`, out.main], [`${file}-far.glb`, out.far], [`${file}-solid.glb`, out.solid], [`${file}-places.json`, JSON.stringify(where)], ...(o.for === 'web' ? [['facades.js',await here('./facades.js')],['vegetation.js',await here('./vegetation.js')],['packets.js', await here('./packets.js')], ['city.js', await here('./city.js')], ['mood.js', await here('./mood.js')], ['film.js', await here('./film.js')], ['room.js', await here('./room.js')], ['walk.js', await here('./walk.js')], ['index.html', PAGE.replaceAll('{{lang}}', o.lang === 'pl' ? 'pl' : 'en').replaceAll('{{name}}', () => text).replaceAll('{{file}}', () => encodeURIComponent(`${file}.glb`))]] : [])]
    await mkdir(to, { recursive: true }); for (const [f, body] of files) await writeFile(join(to, f), body)
    say(`${files.map(f => join(to, f[0])).join('\n')}\n${n.buildings} buildings: ${n.triangles} triangles in ${n.meshes} meshes, ${n.far} for the distant version, ${n.props} lamps, trees and benches, ${n.solids} collision boxes, ${where.places.filter(p => p.source !== 'guess').length} known places. ${((out.main.length + out.far.length + out.solid.length) / 1e6).toFixed(1)} MB.\n${truth}`); await told(out.report)
    return 0
  }
}
if (!helper()) main(process.argv.slice(2)).then(c => { process.exitCode = c }, e => { console.error(e.message); process.exitCode = 1 })
