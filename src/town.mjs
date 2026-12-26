// Builds a town in sectors, several blocks at once, and writes the files. Nothing big stays in memory.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { cp, lstat, mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join, relative, sep } from 'node:path'
import { SIZE, blocks, block, cutter, prepare } from './world.mjs'
import { kitFile } from './gltf.mjs'
import { CREDIT } from './plan.mjs'
import { together } from './patrol.mjs'

// Stage beside the destination so both renames stay on the same filesystem.
export async function publish(to, build) {
  const parent = dirname(to)
  await mkdir(parent, { recursive: true })
  const temp = await mkdtemp(join(parent, '.town-'))
  const next = join(temp, 'next'),
    previous = join(temp, 'previous')
  let keep = false
  try {
    const old = await lstat(to).catch((e) => {
      if (e.code !== 'ENOENT') throw e
    })
    if (old && !old.isDirectory()) throw new Error('Expected a directory at ' + to)
    await mkdir(next)
    // Keep unrelated files, but remove obsolete tiles and the previous manifest.
    if (old)
      await cp(to, next, {
        recursive: true,
        verbatimSymlinks: true,
        filter: (file) => {
          const path = relative(to, file).split(sep).join('/')
          return (
            !/^(world\.json|places\.json|kit\.glb)$/.test(path) &&
            !/^(near|far|data)\/-?\d+_-?\d+\.(glb|json)$/.test(path)
          )
        },
      })
    for (const dir of ['near', 'far', 'data']) {
      const path = join(next, dir)
      await mkdir(path, { recursive: true })
      if (!(await lstat(path)).isDirectory()) throw new Error('Expected a directory at ' + path)
    }
    const result = await build(next)
    const world = JSON.parse(await readFile(join(next, 'world.json'), 'utf8'))
    if (!world.sectors.length || world.sectors.length !== result.sectors) throw new Error('Incomplete world')
    await stat(join(next, world.info.places))
    const verify = async ({ file, bytes }) => {
      if (!bytes || (await stat(join(next, file))).size !== bytes) throw new Error('Incomplete file: ' + file)
    }
    await verify({ file: world.kit, bytes: world.kitBytes })
    for (const tile of world.sectors) await Promise.all([tile.near, tile.far, tile.data].map(verify))
    if (old) await rename(to, previous)
    try {
      await rename(next, to)
    } catch (error) {
      if (old) {
        keep = true
        try {
          await rename(previous, to)
        } catch (cause) {
          throw new Error('Previous map preserved at ' + previous, { cause })
        }
        keep = false
      }
      throw error
    }
    return result
  } finally {
    if (!keep) await rm(temp, { recursive: true, force: true })
  }
}

export function town(map, to, options) {
  return publish(to, (next) => generate(map, next, options))
}

async function generate(
  map,
  to,
  {
    name,
    cards,
    roofs,
    edits,
    research,
    prefer,
    lang,
    cars,
    light = true,
    draft = false,
    check = true,
    threads = Math.min(6, Math.max(1, availableParallelism() - 1)),
    log = () => {},
  }
) {
  const ready = prepare(map, { cards, edits }),
    { list, whole } = blocks(ready.map),
    options = { cards, roofs, research, objects: ready.objects, prefer, lang, cars, light, check },
    reports = [],
    sectors = [],
    kinds = new Set(),
    shapes = new Set(),
    roads = new Map(),
    areas = new Map(),
    places = [],
    total = { buildings: 0, real: 0, triangles: 0, solids: 0, props: 0, known: 0, bytes: 0 }
  let start,
    done = 0
  const take = async (r) => {
    for (const f of r.files) {
      const files = {
        near: [`near/${f.id}.glb`, f.near.body],
        far: [`far/${f.id}.glb`, f.far.body],
        data: [`data/${f.id}.json`, f.data],
      }
      for (const [file, body] of Object.values(files)) {
        await writeFile(join(to, file), body)
        total.bytes += body.length
      }
      sectors.push({
        id: f.id,
        box: f.box,
        near: { file: files.near[0], bytes: f.near.body.length, triangles: f.near.triangles },
        far: { file: files.far[0], bytes: f.far.body.length, triangles: f.far.triangles },
        data: { file: files.data[0], bytes: f.data.length },
      })
      total.triangles += f.near.triangles
      total.solids += f.counts.solids
      total.props += f.counts.props
      total.known += f.counts.places
    }
    r.kinds.forEach((k) => kinds.add(k))
    r.shapes.forEach((k) => shapes.add(k))
    start ??= r.start
    places.push(...r.places)
    for (const [id, road] of r.roads) if (!roads.has(id)) roads.set(id, road)
    for (const a of r.areas) areas.set(JSON.stringify(a.ring), a)
    if (r.report) reports.push(r.report)
    total.buildings += r.stats.buildings
    total.real += r.stats.real
    log(`${++done} of ${list.length} blocks, ${total.buildings} buildings`)
  }
  const n = Math.min(threads, list.length)
  if (n < 2) {
    const cut = cutter(ready.map)
    for (const b of list) await take(block(cut, b, options))
  } else {
    const workers = []
    let next = 0,
      saving = Promise.resolve(),
      stopped = false
    try {
      await Promise.all(
        Array.from(
          { length: n },
          () =>
            new Promise((ok, bad) => {
              const w = new Worker(new URL(import.meta.url), { workerData: { town: true, map: ready.map, options } })
              workers.push(w)
              const more = () => {
                if (stopped) return
                if (next === list.length) return ok()
                w.postMessage(list[next++])
              }
              w.on('error', bad)
              w.on('exit', (code) => {
                if (!stopped) bad(new Error('Worker exited early: ' + code))
              })
              w.on('message', (m) => {
                if (stopped) return
                if (m.error) return bad(new Error(m.error))
                saving = saving.then(() => take(m))
                saving.then(more).catch(bad)
              })
              more()
            })
        )
      )
    } finally {
      stopped = true
      await Promise.allSettled([...workers.map((w) => w.terminate()), saving])
    }
  }
  const kit = kitFile([...shapes].sort(), [...kinds].sort(), light)
  total.bytes += kit.length
  const order = (a, b) => {
    const [x, y] = a.id.split('_').map(Number),
      [u, v] = b.id.split('_').map(Number)
    return y - v || x - u
  }
  const w = map.box,
    world = {
      format: 'sectors',
      version: 1,
      size: SIZE,
      kit: 'kit.glb',
      levels: ['near', 'far'],
      info: {
        name,
        ...(draft && { draft }),
        credit: CREDIT,
        latitude: (w[1] + w[3]) / 2, longitude: (w[0] + w[2]) / 2,
        ...start,
        floor: Math.min(...sectors.map((s) => s.box[1])),
        box: [whole[0], -whole[3], whole[2], -whole[1]],
        places: 'places.json',
      },
      kitBytes: kit.length,
      sectors: sectors.sort(order),
    }
  await writeFile(join(to, 'kit.glb'), kit)
  await writeFile(
    join(to, 'places.json'),
    JSON.stringify({
      format: 'cobblecat-places',
      version: 1,
      name,
      credit: CREDIT,
      places,
      roads: [...roads.values()],
      areas: [...areas.values()],
    })
  )
  await writeFile(join(to, 'world.json'), JSON.stringify(world))
  return {
    ...total,
    report: reports.length ? together(reports) : null,
    sectors: sectors.length,
    metres: [whole[2] - whole[0], whole[3] - whole[1]],
  }
}
// The other side: one thread that builds the blocks it is given.
export function helper() {
  if (isMainThread || !workerData?.town) return false
  const cut = cutter(workerData.map)
  parentPort.on('message', (b) => {
    try {
      const r = block(cut, b, workerData.options)
      parentPort.postMessage(r)
    } catch (e) {
      parentPort.postMessage({ error: e.message })
    }
  })
  return true
}
