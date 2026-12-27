// Puts a finished map into a three.js game: models where the game serves files from, code next to its own code.
import { copyFile, mkdir, readFile, readdir, rm, stat } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'

const OLDEST = 160, BEST = 177
const there = p => stat(p).then(() => true, () => false), read = p => readFile(p, 'utf8').catch(() => null)
export const plainName = s => s.replace(/ł/g, 'l').replace(/Ł/g, 'L').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'city'

/** What kind of project is this? Where do its files go, and which three.js does it use? */
export async function study(game) {
  const pkg = JSON.parse((await read(join(game, 'package.json'))) ?? 'null'), deps = { ...pkg?.dependencies, ...pkg?.devDependencies }, pages = []
  for (const f of ['index.html', 'public/index.html', 'src/index.html']) { const t = await read(join(game, f)); if (t) pages.push(t) }
  const page = pages.join('\n'), tool = ['vite', 'next', 'webpack', 'parcel', 'react-scripts', '@angular/core', 'esbuild', 'rollup'].find(d => deps[d]) ?? null
  const own = JSON.parse((await read(join(game, 'node_modules/three/package.json'))) ?? 'null')?.version, linked = /three(?:@|\/r?)(\d+(?:\.\d+)*)/.exec(page)?.[1], wanted = deps.three && /\d+(?:\.\d+)*/.exec(deps.three)?.[0], version = own ?? wanted ?? linked ?? null
  const parts = version?.split('.').map(Number), revision = !parts ? null : parts[0] === 0 ? parts[1] : parts[0]
  // Tools that build the game copy `public` (or `static`) as it is. Without a tool the game folder itself is served.
  let served = null; for (const d of ['public', 'static']) if (await there(join(game, d))) { served = d; break }
  if (!served && tool) served = 'public'
  let code = null; for (const d of ['src', 'js', 'scripts']) if (await there(join(game, d))) { code = d; break }
  return { tool, version, revision, served: served ?? '', code: code ?? '', bare: !tool && !own && !!page, map: /type=["']importmap["']/.test(page), addons: /["']three\/addons\/["']/.test(page), found: !!pkg || !!page }
}

export async function install(web, game, { name, say = console.log } = {}) {
  const files = await readdir(web).catch(() => []), maps = files.filter(f => f.endsWith('-solid.glb')).map(f => f.slice(0, -10)), same = m => m === name || plainName(m) === plainName(name)
  // A town in sectors lies in a folder of its own.
  const world = JSON.parse((await read(join(web, 'world', 'world.json'))) ?? 'null'), town = world?.info.name
  if (town !== undefined && !maps.includes(town)) maps.push(town)
  const pick = name ? maps.find(same) : maps.length === 1 ? maps[0] : null, sectors = pick != null && pick === town
  if (!maps.length) throw new Error('No web version yet. Run build --for web first.')
  if (!pick) throw new Error(`Say which map with --name: ${maps.join(', ')}`)
  game = resolve(game); const s = await study(game)
  if (!s.found) throw new Error(`${game} does not look like a browser game: no package.json and no index.html`)
  const short = plainName(pick), to = join(game, s.served, 'cobblecat'), code = join(game, s.code, 'cobblecat'), show = p => relative(process.cwd(), p).split(sep).join('/') || '.'
  await mkdir(to, { recursive: true }); await mkdir(code, { recursive: true })
  let bytes = 0
  if (sectors && world.archive) {
    const file=world.archive.file
    if(!/^[a-f0-9]{24}\.pack$/.test(file))throw Error('Unexpected map archive filename')
    const source=join(web,'world',file)
    bytes=(await stat(source)).size
    if(bytes!==world.archive.bytes)throw Error('Incomplete packed world')
    await mkdir(join(to,short),{recursive:true})
    await copyFile(source,join(to,short,file))
    await copyFile(join(web,'world','world.json'),join(to,short,'world.json'))
    say('Serve .pack with HTTP byte-range support.')
  } else if (sectors) {
    for (const d of ['near', 'far', 'data']) {
      const at = join(to, short, d); await mkdir(at, { recursive: true })
      for (const f of await readdir(at)) if (/^-?\d+_-?\d+\.(glb|json)$/.test(f)) await rm(join(at, f))
    }
    for (const f of ['world.json', 'kit.glb', 'places.json', ...world.sectors.flatMap(q => [q.near.file, q.far.file, q.data.file])]) { await copyFile(join(web, 'world', f), join(to, short, f)); bytes += (await stat(join(to, short, f))).size }
  } else for (const end of ['.glb', '-far.glb', '-solid.glb', '-places.json']) await copyFile(join(web, pick + end), join(to, short + end))
  for (const f of ['city.js', 'mood.js', 'film.js']) await copyFile(join(web, f), join(code, f))
  // Pre-interior exports remain installable.
  for (const f of ['facades.js','vegetation.js']) if (await there(join(web,f))) await copyFile(join(web,f),join(code,f))
  if (await there(join(web, 'packets.js'))) await copyFile(join(web, 'packets.js'), join(code, 'packets.js'))
  if (await there(join(web, 'room.js'))) await copyFile(join(web, 'room.js'), join(code, 'room.js'))
  say(`${sectors ? `${show(to)}/${short}/ with ${world.sectors.length} sectors, ${Math.ceil(bytes / 1e6)} MB` : `${show(to)}/${short}.glb and its -far, -solid and -places files`}\n${show(code)}/city.js, mood.js, film.js`)
  const notes = []
  if (!s.version) notes.push(s.bare || s.map ? 'The version of three.js was not found. It has to be 0.160 or newer.' : 'three is not installed: npm install three')
  else if (s.revision < OLDEST) notes.push(`This game uses three.js ${s.version}. The map needs 0.${OLDEST} or newer: ask the user before you update it, other code may depend on the old one.`)
  else if (s.revision < BEST) notes.push(`three.js ${s.version} works, but the light that houses throw on each other needs 0.${BEST} or newer.`)
  if (s.bare && !s.addons) notes.push('The page needs an import map with both "three" and "three/addons/".')
  if (notes.length) say(`\n${notes.join('\n')}`)
  const url = `${s.tool ? '/' : './'}cobblecat/${short}${sectors ? '/world.json' : '.glb'}`, credit = sectors ? world.info.credit : JSON.parse((await read(join(to, `${short}-places.json`))) ?? '{}').credit
  say(`
${sectors ? "import { openWorld } from './ferret/three.js' // from the ferret plugin, it loads and unloads the sectors\n" : ''}import { loadCity, DUSK_RAIN } from './cobblecat/city.js'

${sectors ? `const world = await openWorld('${url}', { scene, camera, renderer })\n` : ''}const city = await loadCity(${sectors ? 'world' : `'${url}'`}, { renderer, scene, camera, moving: true, hour: 15.9, day: 357, weather: DUSK_RAIN })
player.position.copy(city.start)
${sectors ? 'world.update(dt)  // first the sectors, then the city\n' : ''}city.update(dt)   // every frame, after the camera has moved and before drawing

Players must be able to read this: ${credit ?? '© OpenStreetMap contributors, Overture Maps Foundation, © Mapterhorn'}`)
  return { ...s, to, code, url, sectors }
}
