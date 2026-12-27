// Loads a street made by cobblecat into a three.js scene: houses near and far, objects, simple collision, places, and the mood of the day.
//   const city = await loadCity('Glowna.glb', { renderer, scene, camera })
//   each frame, after moving the camera: city.update(dt)
import * as THREE from 'three'
import { packetize } from './packets.js'
export { packetize }
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { createMood, DUSK_RAIN } from './mood.js'
export { createMood, DUSK_RAIN }

const LAMP = { lamp: [4.3, 0, 42], lamp_double: [4.6, 0, 55], lamp_basket: [4.6, 0, 55], lamp_road: [7.7, 1.65, 150] } // where the light is: height, how far out, how strong
const SMALL = new Set(['bin', 'bench', 'bollard', 'planter', 'hydrant', 'rack', 'cone']), NAMES = new Set(['wall', 'trim', 'brick', 'concrete', 'limestone', 'roof', 'cap', 'glass', 'metal', 'wood', 'asphalt', 'stone', 'pavement', 'kerb', 'paint', 'grass', 'leaf', 'twig', 'red', 'amber', 'light', 'sign', 'window', 'lit', 'shop', 'mark', 'pane', 'carpaint', 'cloth']), FLOOR = new Set(['asphalt', 'stone', 'pavement', 'kerb', 'paint', 'grass', 'mark']), LYING = ['pavement', 'asphalt', 'stone', 'grass', 'paint', 'sign', 'mark', 'pane']

const winter = day => (day > 318 || day < 95 ? 'winter' : 'summer')
// What a glTF file cannot say about a material.
function finish(list, season) {
  for (const m of list) {
    if (m.name === 'mark') { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; m.depthWrite = false }
    // Shop glass is clear when you look straight in and mirrors the street from the side.
    if (m.name === 'pane') { m.depthWrite = false; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = mix(diffuseColor.a, 0.92, pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5));\n#include <opaque_fragment>') } }
    if (m.name === 'grass' && season === 'winter') m.color.setRGB(0.95, 0.72, 0.5)
  }
}
const lampAt = (p, up) => { const [y, z, power] = LAMP[p.model ?? p.shape] ?? LAMP.lamp, o = p.object; return up.set(0, 1, 0).applyQuaternion(o.quaternion).y > 0.8 && o.visible ? Object.assign(new THREE.Vector3(0, y, z).applyQuaternion(o.quaternion).add(o.position), { power }) : null }

/**
 * @param {string} url
 * @param {{scene:object,camera:object,renderer:object,hour?:number,day?:number,detail?:number,season?:string,land?:boolean,onProgress?:Function,[key:string]:any}} options
 * detail: metres up to which houses are drawn with every window frame.
 * weather: { wet, rain, cloud } from 0 to 1, or DUSK_RAIN. season: 'summer' or 'winter' (trees without leaves), else it follows `day`.
 * A game that has its own sun and sky passes light: false. land: false leaves out the plain ground around the street.
 * The rest of the options is explained at createMood in mood.js.
 */
export async function loadCity(url, { renderer, scene, camera, hour = 10.5, day = 160, detail = 70, season = winter(day), land = true, packets = false, onProgress, ...rest } = {}) {
  if (typeof url !== 'string') return dress(url, { renderer, scene, camera, hour, day, season, land, ...rest })
  if (/world\.json(\?|$)/.test(url)) throw new Error('world.json is a town in sectors. Open it with openWorld from ferret and pass what you get to loadCity.')
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), part = s => url.replace(/\.glb(\?.*)?$/, `${s}$1`)
  const [near, far, solids, known] = await Promise.all([loader.loadAsync(url, onProgress), loader.loadAsync(part('-far.glb')), readSolids(part('-solid.glb')), fetch(part('-places.json')).then(r => r.json()).catch(() => null)])
  const info = near.scene.userData, root = new THREE.Group(), blocks = [], kinds = new Map(), props = [], slots = new Map(), looks = new Set(), ground = [], size = renderer.capabilities?.getMaxAnisotropy?.() ?? 8
  root.name = info.name
  for (const file of [near, far]) file.scene.traverse(o => {
    if (!o.isMesh) return
    o.castShadow = !LYING.includes(o.material.name); o.receiveShadow = true; o.material.shadowSide = THREE.DoubleSide
    for (const t of [o.material.map, o.material.normalMap]) if (t) t.anisotropy = Math.min(8, size)
    looks.add(o.material)
  })
  finish(looks, season)
  near.scene.updateMatrixWorld(true); far.scene.updateMatrixWorld(true)
  const low = new Map(far.scene.children.map(o => [o.name, o])), hidden = season === 'winter' ? 'leaf' : 'twig'
  for (const o of [...near.scene.children]) {
    if (o.userData.tag === 'prop') {
      // A hundred lamps are drawn in one go. `prop.object` is an empty object: move it and call city.sync(prop).
      const kind = o.name.replace(/_\d+$/, ''), tree = o.userData.kind === 'tree'
      if (!kinds.has(kind)) { const shapes = x => x.children.filter(c => c.isMesh && !(tree && c.material.name === hidden)).map(c => ({ geometry: c.geometry, material: c.material, local: c.matrix.clone(), cast: c.castShadow })); kinds.set(kind, { near: shapes(o), far: low.get(kind) ? shapes(low.get(kind)) : [], list: [] }) }
      const object = new THREE.Object3D(); object.name = o.userData.kind; object.position.copy(o.position); object.quaternion.copy(o.quaternion); object.scale.copy(o.scale); object.userData = o.userData; object.updateMatrix()
      const prop = { object, ...o.userData, model: kind }
      props.push(prop); kinds.get(kind).list.push(prop); slots.set(prop, { kind: kinds.get(kind), level: null, at: 0 })
      continue
    }
    root.add(o); if (o.name.startsWith('ground_')) ground.push(o)
    const other = low.get(o.name)
    if (other) { root.add(other); other.visible = false; blocks.push({ near: o, far: other, box: new THREE.Box3().setFromObject(o) }) }
  }
  for (const k of kinds.values()) for (const level of ['near', 'far']) k[level] = k[level].map(s => { const m = new THREE.InstancedMesh(s.geometry, s.material, k.list.length); m.castShadow = s.cast; m.receiveShadow = true; m.count = 0; m.frustumCulled = false; m.userData.local = s.local; root.add(m); return m })
  root.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false }) // nothing here moves, so nothing is recomputed each frame

  if (packets) {
    const seen = new Set(), shared = new Set()
    root.traverse(o => {
      if (!o.geometry) return
      if (seen.has(o.geometry)) shared.add(o.geometry)
      seen.add(o.geometry)
    })
    root.traverse(o => { if (o.isMesh && !shared.has(o.geometry)) packetize(THREE, o) })
  }
  if (land) {
    // Far around the street lies plain ground, so the world does not end in the sky.
    const floor = solids.reduce((m, s) => (s.tag === 'building' ? m : Math.min(m, s.position[1] - s.box[1] / 2)), Infinity) - 0.3, plain = new THREE.Mesh(new THREE.CircleGeometry(3000, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: season === 'winter' ? 0x5c574a : 0x7c8468, roughness: 1 }))
    plain.position.y = floor; plain.updateMatrix(); plain.matrixAutoUpdate = false; root.add(plain); ground.push(plain)
  }
  scene.add(root)

  const walk = walker(solids), eye = new THREE.Vector3(), last = new THREE.Vector3(Infinity, 0, 0), m = new THREE.Matrix4(), up = new THREE.Vector3(), posts = props.filter(p => p.kind === 'lamp')
  // A lamp that was knocked over is dark.
  const lampPosts = () => posts.map(p => lampAt(p, up)).filter(Boolean)
  const mood = createMood({ renderer, scene, camera, latitude: info.latitude, hour, day, groundAt: walk.groundAt, hideInMirror: ground, lampPosts, ...rest })
  mood.adopt(looks)
  function place() {
    for (const k of kinds.values()) {
      const n = { near: 0, far: 0 }
      for (const p of k.list) {
        const d = p.object.position.distanceTo(last), level = d < detail * 0.6 || !k.far.length ? 'near' : 'far', slot = slots.get(p)
        if (d > detail * 1.8 && SMALL.has(p.kind)) { slot.level = null; continue }
        for (const s of k[level]) s.setMatrixAt(n[level], m.multiplyMatrices(p.object.matrix, s.userData.local))
        slot.level = level; slot.at = n[level]++
      }
      for (const level of ['near', 'far']) for (const s of k[level]) { s.count = n[level]; s.instanceMatrix.clearUpdateRanges?.(); s.instanceMatrix.needsUpdate = true }
    }
    mood.lampsMoved(); mood.touch()
  }
  const doors = entrances(known?.places ?? [])
  const city = {
    root, info, props, solids, mood, light: mood.light, weather: mood.weather, setWeather: mood.setWeather, setHour: mood.setHour, places: known?.places ?? [], roads: known?.roads ?? [], areas: known?.areas ?? [],
    start: new THREE.Vector3(...info.start), look: new THREE.Vector3(...info.look),
    groundAt: walk.groundAt, pushOut: walk.pushOut, blocked: walk.blocked,
    /** Shops, homes and so on with a door near a point, the nearest first: [{ place, at, facing, distance }]. */
    placesNear: (p, r = 6) => nearest(doors, p, r),
    // Call once per frame. Houses and objects are only sorted anew after the camera has moved a few metres.
    update(dt) {
      camera.updateWorldMatrix(true, false); eye.setFromMatrixPosition(camera.matrixWorld)
      if (eye.distanceTo(last) > 4) { last.copy(eye); for (const b of blocks) { const d = b.box.distanceToPoint(eye), close = d < detail + (b.near.visible ? 8 : 0); b.near.visible = close; b.far.visible = !close } place() }
      mood.update(eye, dt)
    },
    /** After you move a lamp or a bench (its `object`), show it at the new place. With one prop this costs almost nothing. */
    sync(prop) {
      if (!prop) { for (const p of props) p.object.updateMatrix(); place(); return }
      const slot = slots.get(prop); prop.object.updateMatrix(); mood.touch()
      if (prop.kind === 'lamp') mood.lampsMoved()
      if (slot?.level) for (const s of slot.kind[slot.level]) { s.setMatrixAt(slot.at, m.multiplyMatrices(prop.object.matrix, s.userData.local)); s.instanceMatrix.addUpdateRange?.(slot.at * 16, 16); s.instanceMatrix.needsUpdate = true }
    },
    dispose() { scene.remove(root); mood.dispose(); root.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.normalMap?.dispose(); o.material.dispose() } o.isInstancedMesh && o.dispose() }) }
  }
  return city
}

const entrances = list => list.flatMap(p => (p.entrances?.length ? p.entrances.map(e => ({ place: p, at: e.at, facing: e.facing })) : [{ place: p, at: p.at, facing: null }]))
const nearest = (doors, p, r) => doors.map(d => ({ ...d, distance: Math.hypot(d.at[0] - p.x, d.at[2] - p.z) })).filter(d => d.distance <= r).sort((a, b) => a.distance - b.distance)

// A town in sectors is loaded, drawn and unloaded by ferret (openWorld). This adds the mood of the day, the wet streets, the lamps and the places.
function dress(world, { renderer, scene, camera, day, season, land, ...rest }) {
  const info = world.info ?? {}, seen = new WeakSet(), ground = [], sectors = new Map(), up = new THREE.Vector3(), eye = new THREE.Vector3(), last = new THREE.Vector3(Infinity, 0, 0); let fresh = true, frame = 0, plain, walls = null
  const mood = createMood({ renderer, scene, camera, day, latitude: info.latitude, groundAt: (x, z) => world.groundAt(x, z), hideInMirror: ground, lampPosts: () => world.props.filter(p => p.kind === 'lamp').map(p => lampAt(p, up)).filter(Boolean), ...rest })
  // New pieces arrive while the player moves. Their materials are known by name.
  function look() {
    const list = new Set(); ground.length = plain ? 1 : 0
    ;(world.root ?? scene).traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (FLOOR.has(m.name)) ground.push(o); list.add(m) } })
    for (const m of list) wear(m)
  }
  function wear(m) {
    if (seen.has(m) || !NAMES.has(m.name)) return
    seen.add(m); const list = new Set([m]); if (m.name === (season === 'winter' ? 'leaf' : 'twig')) m.visible = false
    finish(list, season); mood.adopt(list)
  }
  // ferret says when it makes a material, so a new piece is right from its first frame.
  const off = [['material', wear], ['show', () => { fresh = true }], ['data', (s, d) => { sectors.set(s.id ?? s, entrances(d?.places ?? [])); fresh = true; walls = null }], ['gone', s => { sectors.delete(s.id ?? s); fresh = true; walls = null }]].map(([n, f]) => { const r = world.on(n, f); return () => (world.off ? world.off(n, f) : typeof r === 'function' && r()) })
  if (land) { plain = new THREE.Mesh(new THREE.CircleGeometry(6000, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: season === 'winter' ? 0x5c574a : 0x7c8468, roughness: 1 })); plain.receiveShadow = false; plain.name = 'cobblecat-land'; scene.add(plain); ground.push(plain) }
  const city = {
    world, info, mood, light: mood.light, weather: mood.weather, setWeather: mood.setWeather, setHour: mood.setHour, start: info.start && new THREE.Vector3(...info.start), look: info.look && new THREE.Vector3(...info.look),
    get props() { return world.props }, get solids() { return world.solids }, get places() { return [...sectors.values()].flat().map(d => d.place).filter((p, i, a) => a.indexOf(p) === i) },
    groundAt: (x, z) => world.groundAt(x, z), pushOut: (p, r) => world.pushOut(p, r), blocked: (from, to) => (walls ??= walker([...world.solids])).blocked(from, to), on: (n, f) => world.on(n, f), off: (n, f) => world.off?.(n, f),
    placesNear: (p, r = 6) => nearest([...sectors.values()].flat(), p, r),
    sync(prop) { prop ? world.sync(prop) : world.sync(); mood.touch(); if (!prop || prop.kind === 'lamp') mood.lampsMoved() },
    /** Once per frame, after world.update. */
    update(dt) {
      camera.updateWorldMatrix(true, false); eye.setFromMatrixPosition(camera.matrixWorld)
      if (fresh || (!world.root && frame++ % 20 === 0)) { look(); if (fresh) { mood.lampsMoved(); mood.touch() } fresh = false }
      if (plain && eye.distanceTo(last) > 30) { last.copy(eye); plain.position.set(eye.x, (info.floor ?? -10) - 0.3, eye.z) }
      mood.update(eye, dt)
    },
    dispose() { for (const f of off) f?.(); if (plain) { scene.remove(plain); plain.geometry.dispose(); plain.material.dispose() } mood.dispose() }
  }
  return city
}

// The collision file holds boxes only: { tag, surface, box: [w, h, d], position, rotation }. Hand them to any physics engine.
export async function readSolids(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${url}: ${r.status}`)
  const b = await r.arrayBuffer(), n = new DataView(b).getUint32(12, true), json = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n)))
  return json.nodes.map(o => ({ name: o.name, ...o.extras, position: o.translation, rotation: o.rotation ?? [0, 0, 0, 1] }))
}

// Enough to walk around without a physics engine.
export function walker(solids, cell = 8) {
  const ground = new Map(), walls = new Map(), put = (map, s, r) => { const [x, , z] = s.position; for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++) for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) { const k = i * 100003 + j; if (!map.has(k)) map.set(k, []); map.get(k).push(s) } }, get = (map, x, z) => map.get(Math.floor(x / cell) * 100003 + Math.floor(z / cell)) ?? []
  const v = new THREE.Vector3(), q = new THREE.Quaternion()
  for (const s of solids) {
    q.set(...s.rotation)
    const X = v.set(1, 0, 0).applyQuaternion(q).toArray(), Y = v.set(0, 1, 0).applyQuaternion(q).toArray(), Z = v.set(0, 0, 1).applyQuaternion(q).toArray(), o = { ...s, X, Y, Z, top: s.position.map((p, k) => p + (Y[k] * s.box[1]) / 2) }
    put(s.tag === 'building' ? walls : ground, o, Math.hypot(s.box[0], s.box[2]) / 2 + 1)
  }
  return {
    // Height and surface of the ground at a point, or null outside the map.
    groundAt(x, z) {
      let best = null
      for (const s of get(ground, x, z)) {
        const dx = x - s.top[0], dz = z - s.top[2], y = -(s.Y[0] * dx + s.Y[2] * dz) / s.Y[1]
        if (Math.abs(dx * s.X[0] + y * s.X[1] + dz * s.X[2]) > s.box[0] / 2 || Math.abs(dx * s.Z[0] + y * s.Z[1] + dz * s.Z[2]) > s.box[2] / 2) continue
        if (!best || y + s.top[1] > best.y) best = { y: y + s.top[1], surface: s.surface, tag: s.tag }
      }
      return best
    },
    // Keeps a round body with radius r out of the houses. Changes and returns the point.
    pushOut(p, r = 0.35) {
      for (const s of get(walls, p.x, p.z)) {
        const dx = p.x - s.position[0], dz = p.z - s.position[2], a = dx * s.X[0] + dz * s.X[2], b = dx * s.Z[0] + dz * s.Z[2], w = s.box[0] / 2 + r, d = s.box[2] / 2 + r
        if (Math.abs(a) >= w || Math.abs(b) >= d) continue
        const pa = w - Math.abs(a), pb = d - Math.abs(b)
        if (pa < pb) { const k = Math.sign(a || 1) * pa; p.x += s.X[0] * k; p.z += s.X[2] * k } else { const k = Math.sign(b || 1) * pb; p.x += s.Z[0] * k; p.z += s.Z[2] * k }
      }
      return p
    },
    // How far a straight line gets before it meets a house: 0 to 1, where 1 is free. Points have x, y, z. Good for a camera behind the player.
    blocked(from, to) {
      const d = [to.x - from.x, to.y - from.y, to.z - from.z], n = Math.max(1, Math.ceil(Math.hypot(d[0], d[2]) / (cell / 2))), near = new Set(); let best = 1
      for (let i = 0; i <= n; i++) for (const s of get(walls, from.x + (d[0] * i) / n, from.z + (d[2] * i) / n)) near.add(s)
      for (const s of near) {
        const o = [from.x - s.position[0], from.y - s.position[1], from.z - s.position[2]]; let a = 0, b = 1
        for (const [axis, half] of [[s.X, s.box[0] / 2], [s.Y, s.box[1] / 2], [s.Z, s.box[2] / 2]]) {
          const p = o[0] * axis[0] + o[1] * axis[1] + o[2] * axis[2], v = d[0] * axis[0] + d[1] * axis[1] + d[2] * axis[2]
          if (Math.abs(v) < 1e-9) { if (Math.abs(p) > half) { a = 2; break } continue }
          const t = (-half - p) / v, u = (half - p) / v; a = Math.max(a, Math.min(t, u)); b = Math.min(b, Math.max(t, u))
        }
        if (a <= b && a < best) best = a
      }
      return best
    }
  }
}
export {facadeView,front,entranceIndex} from './facades.js'
export {plantNature,plantCrops,grassPatch,grassRing,faceGrass} from './vegetation.js'
