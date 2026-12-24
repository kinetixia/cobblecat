// Loads a street made by cobblecat into a three.js scene: sky, sun, shadows, distant houses, objects and simple collision.
//   const city = await loadCity('Glowna.glb', { renderer, scene, camera })
//   each frame: city.update()
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Sky } from 'three/addons/objects/Sky.js'

const SMALL = new Set(['bin', 'bench', 'bollard', 'planter', 'hydrant', 'rack']), GROUND = ['pavement', 'asphalt', 'stone', 'grass', 'paint', 'sign', 'mark', 'pane']

// `detail` is the distance in metres up to which houses are drawn with every window frame.
const SKY = 0.13 // the sky of the shader is much brighter than its light on a wall
export async function loadCity(url, { renderer, scene, camera, hour = 10.5, day = 160, detail = 70, shadow = 4096, sky = true, mirror = true, lamps = 8, onProgress } = {}) {
  const loader = new GLTFLoader(), part = s => url.replace(/\.glb(\?.*)?$/, `${s}.glb$1`)
  const [near, far, solids] = await Promise.all([loader.loadAsync(url, onProgress), loader.loadAsync(part('-far')), readSolids(part('-solid'))])
  const info = near.scene.userData, root = new THREE.Group(), blocks = [], kinds = new Map(), props = [], looks = new Set(), size = renderer.capabilities.getMaxAnisotropy()
  root.name = info.name
  for (const file of [near, far]) file.scene.traverse(o => {
    if (!o.isMesh) return
    o.castShadow = !GROUND.includes(o.material.name); o.receiveShadow = true; o.material.shadowSide = THREE.DoubleSide
    for (const t of [o.material.map, o.material.normalMap]) if (t) t.anisotropy = Math.min(8, size)
    looks.add(o.material)
  })
  for (const m of looks) {
    if (m.name === 'mark') { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; m.depthWrite = false }
    // Shop glass is clear when you look straight in and mirrors the street from the side.
    if (m.name === 'pane') { m.depthWrite = false; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = mix(diffuseColor.a, 0.92, pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5));\n#include <opaque_fragment>') } }
    m.userData.glow = m.emissive.clone()
  }
  near.scene.updateMatrixWorld(true); far.scene.updateMatrixWorld(true)
  const low = new Map(far.scene.children.map(o => [o.name, o]))
  for (const o of [...near.scene.children]) {
    if (o.userData.tag === 'prop') {
      // A hundred lamps are drawn in one go. `prop.object` is an empty object: move it and call city.sync().
      const kind = o.name.replace(/_\d+$/, '')
      if (!kinds.has(kind)) { const shapes = x => x.children.filter(c => c.isMesh).map(c => ({ geometry: c.geometry, material: c.material, local: c.matrix.clone(), cast: c.castShadow })); kinds.set(kind, { near: shapes(o), far: low.get(kind) ? shapes(low.get(kind)) : [], list: [] }) }
      const object = new THREE.Object3D(); object.name = o.userData.kind; object.position.copy(o.position); object.quaternion.copy(o.quaternion); object.scale.copy(o.scale); object.userData = o.userData; object.updateMatrix()
      const prop = { object, ...o.userData, model: kind }
      props.push(prop); kinds.get(kind).list.push(prop)
      continue
    }
    root.add(o)
    const other = low.get(o.name)
    if (other) { root.add(other); other.visible = false; blocks.push({ near: o, far: other, box: new THREE.Box3().setFromObject(o) }) }
  }
  for (const k of kinds.values()) for (const level of ['near', 'far']) k[level] = k[level].map(s => { const m = new THREE.InstancedMesh(s.geometry, s.material, k.list.length); m.castShadow = s.cast; m.receiveShadow = true; m.count = 0; m.frustumCulled = false; m.userData.local = s.local; root.add(m); return m })
  root.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false }) // nothing here moves, so nothing is recomputed each frame
  scene.add(root)

  // The sun stands where it really does at this hour over this city.
  const rad = Math.PI / 180, lat = info.latitude * rad, tilt = 23.44 * rad * Math.sin(((day - 81) / 365) * 2 * Math.PI), sun = new THREE.Vector3(), light = new THREE.DirectionalLight(0xffffff, 4), at = new THREE.Vector3(Infinity, 0, 0), last = new THREE.Vector3(Infinity, 0, 0), R = 75
  light.castShadow = shadow > 0; light.shadow.mapSize.set(shadow || 1, shadow || 1); light.shadow.autoUpdate = false; light.shadow.bias = -0.0002; light.shadow.normalBias = 0.03
  Object.assign(light.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 500 }); scene.add(light, light.target)
  const air = new THREE.HemisphereLight(0xe9e6e0, 0xb09c84, 1); scene.add(air) // light that walls and pavements pass on to each other
  const MOON = new THREE.Color(0.5, 0.62, 0.95), glow = []
  let night = 0, dome, light0, light1, dim = 0, seen = new THREE.Vector3(Infinity, 0, 0)
  function setHour(h) {
    const a = (h - 12) * 15 * rad, up = Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(tilt) * Math.cos(a), east = -Math.cos(tilt) * Math.sin(a), north = Math.cos(lat) * Math.sin(tilt) - Math.sin(lat) * Math.cos(tilt) * Math.cos(a), high = Math.max(up, 0.03), warm = Math.min(1, high * 2.2)
    sun.set(east, high, -north).normalize(); light.color.setRGB(1, 0.7 + 0.23 * warm, 0.42 + 0.4 * warm); light.intensity = 1.5 + 4 * warm; at.x = Infinity
    // after sunset the moon takes over, and the nearest street lamps really shine
    const day = Math.min(1, Math.max(0, (up + 0.06) / 0.1)); night = 1 - day; light.intensity = light.intensity * day + 0.5 * night; light.color.lerp(MOON, night); if (night > 0) sun.lerp(new THREE.Vector3(0.45, 0.75, -0.3), night).normalize()
    if (up < 0.12 && lamps && !glow.length) for (let i = 0; i < lamps; i++) { const g = new THREE.PointLight(0xffc987, 0, 26, 1.6); glow.push(g); scene.add(g) }
    last.x = Infinity
    // windows and lamps get brighter as the day ends
    dim = 1 - Math.min(1, Math.max(0, (up + 0.08) / 0.3)); for (const m of looks) m.emissive.copy(m.userData.glow).multiplyScalar(1 + (m.name === 'light' ? 14 : 5) * dim)
    if (!sky) return
    if (!dome) { dome = new Sky(); dome.scale.setScalar(4000); const u = dome.material.uniforms; u.rayleigh.value = 1.1; u.mieCoefficient.value = 0.004; if (u.cloudCoverage) { u.cloudCoverage.value = 0.24; u.cloudDensity.value = 0.3 } scene.add(dome) }
    const u = dome.material.uniforms; u.sunPosition.value.set(east, up, -north)
    if (u.showSunDisc) u.showSunDisc.value = 0
    const p = new THREE.PMREMGenerator(renderer), own = new THREE.Scene(); own.add(dome)
    const map = p.fromScene(own, 0, 1, 9000); scene.add(dome); if (u.showSunDisc) u.showSunDisc.value = 1
    light0?.dispose(); light0 = map; scene.environment = map.texture; scene.environmentIntensity = SKY; air.intensity = 0.4 + 1.15 * warm; p.dispose(); seen.x = Infinity
    dome.visible = night < 0.6; scene.background = dome.visible ? null : new THREE.Color(0.03, 0.045, 0.1)
    scene.fog = new THREE.Fog(new THREE.Color(0.62, 0.7, 0.8).lerp(new THREE.Color(0.8, 0.6, 0.45), 1 - warm), 150, 1500)
  }
  setHour(hour)
  // The street lights itself: walls in the sun shine on walls in the shade, and windows show the houses opposite.
  // Six small pictures are taken around the camera, once every few dozen metres.
  function look(eye) {
    if (!mirror || !light0) return
    const p = new THREE.PMREMGenerator(renderer), was = [scene.fog, scene.background, scene.backgroundIntensity, renderer.shadowMap.autoUpdate], at = eye.clone(); at.y = (city.groundAt(eye.x, eye.z)?.y ?? eye.y) + 3.2
    scene.environment = light0.texture; scene.environmentIntensity = SKY; air.intensity = 0.35; dome.visible = false; scene.background = light0.texture; scene.backgroundIntensity = SKY * 1.6
    const map = p.fromScene(scene, 0, 0.3, 900, { size: 128, position: at })
    ;[scene.fog, scene.background, scene.backgroundIntensity] = was; dome.visible = !scene.background
    light1?.dispose(); light1 = map; scene.environment = map.texture; scene.environmentIntensity = 1; air.intensity = 0.12 + 0.5 * night; p.dispose(); seen.copy(eye)
  }

  // Far around the street lies plain ground, so the world does not end in the sky.
  const ground = solids.filter(s => s.tag !== 'building'), floor = ground.reduce((m, s) => Math.min(m, s.position[1] - s.box[1] / 2), Infinity) - 0.3
  const plain = new THREE.Mesh(new THREE.CircleGeometry(3000, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x7c8468, roughness: 1 })); plain.position.y = floor; plain.receiveShadow = false; root.add(plain)

  const m = new THREE.Matrix4()
  function place() {
    for (const k of kinds.values()) {
      const n = { near: 0, far: 0 }
      for (const p of k.list) {
        const d = p.object.position.distanceTo(last), level = d < detail * 0.6 || !k.far.length ? 'near' : 'far'
        if (d > detail * 1.8 && SMALL.has(p.kind)) continue
        for (const s of k[level]) s.setMatrixAt(n[level], m.multiplyMatrices(p.object.matrix, s.userData.local))
        n[level]++
      }
      for (const level of ['near', 'far']) for (const s of k[level]) { s.count = n[level]; s.instanceMatrix.needsUpdate = true }
    }
    if (glow.length) { const near = props.filter(p => p.kind === 'lamp').map(p => p.object.position).sort((a, b) => a.distanceToSquared(last) - b.distanceToSquared(last)); glow.forEach((g, i) => { g.intensity = near[i] ? 34 * Math.max(night, dim * 0.7) : 0; if (near[i]) { g.position.copy(near[i]); g.position.y += 4.3; g.updateMatrixWorld() } }) }
    light.shadow.needsUpdate = true
  }
  const walk = walker(solids), eye = new THREE.Vector3()
  const city = {
    root, info, props, solids, light, setHour,
    start: new THREE.Vector3(...info.start), look: new THREE.Vector3(...info.look),
    groundAt: walk.groundAt, pushOut: walk.pushOut,
    // Call once per frame. It only does work after the camera has moved a few metres.
    update() {
      camera.getWorldPosition(eye)
      if (eye.distanceTo(last) > 4) { last.copy(eye); for (const b of blocks) { const d = b.box.distanceToPoint(eye), close = d < detail + (b.near.visible ? 8 : 0); b.near.visible = close; b.far.visible = !close } place() }
      if (Math.hypot(eye.x - at.x, eye.z - at.z) > 12 || at.x === Infinity) { at.copy(eye); light.target.position.copy(eye); light.position.copy(eye).addScaledVector(sun, 250); light.target.updateMatrixWorld(); light.updateMatrixWorld(); light.shadow.needsUpdate = true }
      if (Math.hypot(eye.x - seen.x, eye.z - seen.z) > 35 || seen.x === Infinity) look(eye)
      if (dome) { dome.position.set(eye.x, 0, eye.z); dome.updateMatrixWorld() }
    },
    // After you move a lamp or a bench (its `object`), show it at the new place.
    sync() { for (const p of props) p.object.updateMatrix(); place() },
    dispose() { scene.remove(root, light, light.target, air, ...glow); if (dome) scene.remove(dome); light0?.dispose(); light1?.dispose(); scene.environment = null; root.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.normalMap?.dispose(); o.material.dispose() } o.isInstancedMesh && o.dispose() }) }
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
    }
  }
}
