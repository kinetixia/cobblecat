// Sky, sun, lamps, weather and the wet road. Works with loadCity, and on its own with any three.js scene:
//   const mood = createMood({ renderer, scene, camera, latitude: 51.8, hour: 15.9, day: 357, weather: DUSK_RAIN })
//   mood.adopt(streetMaterials)      materials of the street, found by their names
//   every frame, before drawing: mood.update(eye, dt)
import * as THREE from 'three'
import { Sky } from 'three/addons/objects/Sky.js'

export const DUSK_RAIN = { wet: 1, rain: 0.5, cloud: 1 }
const GROUND = ['asphalt', 'stone', 'pavement', 'kerb', 'paint', 'mark'], SKY = 0.13, clamp = v => Math.min(1, Math.max(0, v)), step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
// Capturing the street from the place of the camera needs a newer three.js.
const MODERN = Number.parseInt(THREE.REVISION) >= 177

const NOISE = `
float cbHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float cbNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(cbHash(i), cbHash(i + vec2(1, 0)), f.x), mix(cbHash(i + vec2(0, 1)), cbHash(i + 1.0), f.x), f.y); }
float cbCloud(vec2 p) { float s = 0.0, w = 0.5; for (int i = 0; i < 4; i++) { s += w * cbNoise(p); p = p * 2.03 + 17.0; w *= 0.5; } return s; }`

// A closed winter sky: brighter near the horizon, blue and heavy after sunset, a little orange from the city lights.
function overcast() {
  const uniforms = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, warm: { value: new THREE.Color() }, sun: { value: new THREE.Vector3() }, time: { value: 0 } }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, toneMapped: true, uniforms,
    vertexShader: 'varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `${NOISE}
uniform vec3 top, low, warm, sun; uniform float time; varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir); float h = max(d.y, 0.0);
  vec2 p = d.xz / (h + 0.18); float c = cbCloud(p * 0.9 + time * 0.004), e = cbCloud(p * 3.1 - time * 0.007);
  vec3 col = mix(low, top, pow(h, 0.55)) * (0.82 + 0.34 * c + 0.1 * (e - 0.4));
  col += warm * pow(1.0 - h, 6.0) * (0.35 + 0.65 * pow(max(dot(normalize(d.xz + 1e-4), normalize(sun.xz + 1e-4)), 0.0), 2.0));
  if (d.y < 0.0) col *= mix(1.0, 0.25, smoothstep(0.0, 0.25, -d.y));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }))
  dome.frustumCulled = false; dome.renderOrder = -1; dome.name = 'cobblecat-sky'
  return dome
}

// Falling rain around the camera. The graphics card moves it, so it costs nothing in the script.
function rainfall(count = 5000) {
  const p = new Float32Array(count * 6), end = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) { const at = [Math.random(), Math.random(), Math.random()]; p.set([...at, ...at], i * 6); end[i * 2 + 1] = 1 }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('end', new THREE.BufferAttribute(end, 1))
  const uniforms = { eye: { value: new THREE.Vector3() }, time: { value: 0 }, power: { value: 0 }, tint: { value: new THREE.Color() }, wind: { value: new THREE.Vector2(0.6, 0.25) } }
  const rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms,
    vertexShader: `attribute float end; uniform vec3 eye; uniform float time, power; uniform vec2 wind; varying float vA;
void main() {
  const vec3 box = vec3(22.0, 13.0, 22.0); float speed = 8.0 + 2.5 * fract(position.x * 91.7);
  vec3 p = position * box + vec3(wind.x, -speed, wind.y) * time, c = eye - box * vec3(0.5, 0.35, 0.5);
  p = c + mod(p - c, box) + end * vec3(-wind.x, speed, -wind.y) * 0.022;
  vec4 v = viewMatrix * vec4(p, 1.0); float d = -v.z; vA = (1.0 - end * 0.8) * smoothstep(0.4, 1.6, d) * (1.0 - smoothstep(7.0, 11.0, d)) * step(fract(position.z * 57.3), power);
  gl_Position = projectionMatrix * v;
}`, fragmentShader: 'uniform vec3 tint; varying float vA; void main() { gl_FragColor = vec4(tint, vA * 0.3);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }))
  rain.frustumCulled = false; rain.visible = false; rain.name = 'cobblecat-rain'
  return rain
}

/**
 * light: false leaves sun, sky, fog and environment to the game. Windows, lamps and the wet road still work.
 * moving: true when cars and people move, so that their shadows move too.
 * reflect: size of the picture that a wet road mirrors, compared with the screen. 0 turns it off.
 */
export function createMood({ renderer, scene, camera, latitude = 52, groundAt = () => null, hour = 10.5, day = 160, shadow = 4096, sky = true, mirror = true, light: own = true, moving = false, reflect = 0.5, lamps = 8, weather = {}, lampPosts = () => [], hideInMirror = [] }) {
  const rad = Math.PI / 180, lat = latitude * rad, R = 75, looks = new Map(), glow = [], sun = new THREE.Vector3(), at = new THREE.Vector3(Infinity, 0, 0), seen = new THREE.Vector3(Infinity, 0, 0), eye = new THREE.Vector3(), size = new THREE.Vector2()
  const light = new THREE.DirectionalLight(0xffffff, 4), air = new THREE.HemisphereLight(0xe9e6e0, 0xb09c84, 1), MOON = new THREE.Color(0.5, 0.62, 0.95), state = { wet: 0, rain: 0, cloud: 0, ...weather }, was = { environment: scene.environment, intensity: scene.environmentIntensity, background: scene.background, fog: scene.fog }
  light.castShadow = shadow > 0; light.shadow.mapSize.set(shadow || 1, shadow || 1); light.shadow.autoUpdate = false; light.shadow.bias = -0.0002; light.shadow.normalBias = 0.03
  Object.assign(light.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 500 })
  if (own) scene.add(light, light.target, air) // `light` exists in any case, so other code can always ask for its shadow
  const wet = { wet: { value: 0 }, rain: { value: 0 }, time: { value: 0 }, mirror: { value: null }, matrix: { value: new THREE.Matrix4() }, on: { value: 0 } }
  let clock = hour, night = 0, dim = 0, dome, heavy, rain, light0, light1, maker, frame = 0, dirty = true, drawn = null, glass, busy = false, level = 1, lift = 1
  const capture = (s, blur, near, far, o) => (maker ??= new THREE.PMREMGenerator(renderer)).fromScene(s, blur, near, far, o)

  // Water fills the joints first, then stands in shallow puddles. It darkens the stone and mirrors what is above.
  function soak(m) {
    const before = m.onBeforeCompile
    m.onBeforeCompile = (s, r) => {
      before?.call(m, s, r)
      Object.assign(s.uniforms, { cbWet: wet.wet, cbRain: wet.rain, cbTime: wet.time, cbMirror: wet.mirror, cbMatrix: wet.matrix, cbOn: wet.on })
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCb;').replace('#include <project_vertex>', '#include <project_vertex>\nvCb = (modelMatrix * vec4(transformed, 1.0)).xyz;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vCb; uniform float cbWet, cbRain, cbTime, cbOn; uniform sampler2D cbMirror; uniform mat4 cbMatrix; float cbPool, cbSheen; vec3 cbFlat; ${NOISE}
vec2 cbRings(vec2 p, float t) {
  vec2 s = vec2(0.0);
  for (int k = 0; k < 2; k++) { vec2 q = p * (k == 0 ? 3.1 : 4.7) + float(k) * 7.3, i = floor(q); float n = cbHash(i), a = fract(t * (0.9 + n) + n * 9.0); vec2 d = fract(q) - 0.5 - (vec2(n, fract(n * 17.0)) - 0.5) * 0.5; float l = length(d); s += normalize(d + 1e-4) * sin((l - a * 0.45) * 60.0) * smoothstep(0.07, 0.0, abs(l - a * 0.45)) * (1.0 - a) * step(fract(n * 31.0 + floor(t * (0.9 + n) + n * 9.0) * 0.37), cbRain); }
  return s;
}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
float cbLow = cbNoise(vCb.xz * 0.23) * 0.62 + cbNoise(vCb.xz * 0.9 + 9.0) * 0.28 + cbNoise(vCb.xz * 3.7) * 0.1;
cbPool = smoothstep(0.52, 0.64, cbLow + 0.12 * (cbWet - 1.0)) * smoothstep(0.35, 0.8, cbWet);
diffuseColor.rgb *= mix(1.0, 0.4, cbWet) * mix(1.0, 0.72, cbPool);`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
cbSheen = cbWet * (0.75 + 0.25 * cbNoise(vCb.xz * 1.7 + 3.0));
roughnessFactor = mix(mix(roughnessFactor, 0.27, cbSheen), 0.045, cbPool);`)
        .replace('#include <normal_fragment_maps>', `cbFlat = normal;
#include <normal_fragment_maps>
normal = normalize(mix(mix(normal, cbFlat, 0.45 * cbWet), cbFlat, cbPool));
if (cbRain > 0.0) { vec2 cbR = cbRings(vCb.xz, cbTime) * (0.05 + 0.16 * cbPool) * (1.0 - smoothstep(6.0, 16.0, length(vViewPosition))); normal = normalize(normal + (viewMatrix * vec4(cbR.x, 0.0, cbR.y, 0.0)).xyz); }`)
        .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
#if defined( RE_IndirectSpecular )
if (cbOn > 0.0) {
  vec4 cbQ = cbMatrix * vec4(vCb, 1.0);
  if (cbQ.w > 0.0) {
    vec2 cbUv = cbQ.xy / cbQ.w + (normal - cbFlat).xy * 0.09; float cbRough = material.roughness, cbSpread = cbRough * 0.13, cbLod = cbRough * 9.0; vec3 cbSum = vec3(0.0); float cbAll = 0.0;
    // on a wet but rough road lights are pulled into long streaks towards the eye
    for (int k = -4; k <= 4; k++) { float a = float(k), g = exp(-a * a * 0.11); cbSum += g * textureLod(cbMirror, clamp(cbUv + vec2(0.0, a * cbSpread), 0.002, 0.998), cbLod).rgb; cbAll += g; }
    radiance = mix(radiance, 1.5 * cbSum / cbAll, cbOn * smoothstep(0.05, 0.4, cbWet) * smoothstep(0.7, 0.95, dot(cbFlat, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz))));
  }
}
#endif`)
    }
    m.customProgramCacheKey = () => `cobblecat-wet-${m.name}`; m.needsUpdate = true
  }
  /** Tells the mood which materials belong to the street. Their names say what they are. */
  function adopt(list) {
    for (const m of list) {
      if (looks.has(m)) continue
      looks.set(m, { glow: m.emissive?.clone(), rough: m.roughness })
      if (GROUND.includes(m.name) && !renderer.isWebGPURenderer) soak(m)
    }
    shine(); dirty = true
  }
  function shine() {
    // windows and lamps get brighter as the day ends
    for (const [m, k] of looks) {
      if (k.glow) m.emissive.copy(k.glow).multiplyScalar(m.name === 'light' ? 1 + 9 * dim : m.name === 'amber' || m.name === 'red' ? 1 : 1 + 4 * dim)
      if (m.name === 'carpaint' || m.name === 'roof' || m.name === 'metal') m.roughness = k.rough * (1 - 0.55 * state.wet)
    }
  }
  function setHour(h) {
    clock = h
    const tilt = 23.44 * rad * Math.sin(((day - 81) / 365) * 2 * Math.PI), a = (h - 12) * 15 * rad, up = Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(tilt) * Math.cos(a), east = -Math.cos(tilt) * Math.sin(a), north = Math.cos(lat) * Math.sin(tilt) - Math.sin(lat) * Math.cos(tilt) * Math.cos(a), high = Math.max(up, 0.03), warm = Math.min(1, high * 2.2), cloud = state.cloud
    // after sunset the moon takes over, and the nearest street lamps really shine
    night = 1 - clamp((up + 0.06) / 0.1); dim = Math.max(1 - clamp((up + 0.08) / 0.3), cloud * (1 - step(0.02, 0.3, up)))
    sun.set(east, high, -north).normalize(); light.color.setRGB(1, 0.7 + 0.23 * warm, 0.42 + 0.4 * warm); light.intensity = (1.5 + 4 * warm) * (1 - night) + 0.5 * night
    light.color.lerp(MOON, night); if (night > 0) sun.lerp(new THREE.Vector3(0.45, 0.75, -0.3), night).normalize()
    if (cloud > 0) { sun.lerp(new THREE.Vector3(0.1, 1, 0.05), 0.75 * cloud).normalize(); light.intensity *= 1 - 0.93 * cloud; light.color.lerp(new THREE.Color(0.75, 0.82, 1), cloud); light.shadow.radius = 1 + 5 * cloud }
    if (dim > 0.4 && lamps && !glow.length) for (let i = 0; i < lamps; i++) { const g = new THREE.PointLight(0xffb066, 0, 40, 1.7); glow.push(g); scene.add(g) }
    // a low sun makes everything darker, and eyes get used to it
    lift = 1 + 7 * (1 - step(0.02, 0.6, up)) * (1 - night) * (1 - cloud); light.intensity *= 1 + 0.12 * (lift - 1)
    at.x = Infinity; dirty = true; shine(); shineLamps()
    if (!own || !sky || renderer.isWebGPURenderer) return
    if (cloud > 0.5) {
      heavy ??= overcast(); const u = heavy.material.uniforms, l = up > 0 ? 0.33 + 0.65 * step(0, 0.45, up) : 0.045 + 0.33 * step(-0.16, 0.03, up), blue = 1 - step(0.0, 0.25, up)
      level = l; u.low.value.setRGB(0.95, 0.97, 1.02).lerp(new THREE.Color(0.86, 0.86, 1.16), blue).multiplyScalar(l * 1.25); u.top.value.setRGB(0.72, 0.78, 0.88).lerp(new THREE.Color(0.5, 0.55, 0.86), blue).multiplyScalar(l * 0.95); u.warm.value.setRGB(1, 0.62, 0.42).multiplyScalar(0.05 * blue * l + 0.03 * night); u.sun.value.set(east, up, -north)
      swap(heavy); const map = capture(alone(heavy), 0, 0.1, 9000); keep(map); air.intensity = 0.1 * l + 0.5 * night; air.color.setRGB(0.8, 0.86, 1).lerp(new THREE.Color(1, 0.8, 0.62), 0.6 * night); air.groundColor.setRGB(0.35, 0.33, 0.36)
      scene.background = null; scene.fog = new THREE.Fog(u.low.value.clone().multiplyScalar(0.92), 40, 900 - 500 * state.rain)
    } else {
      if (!dome) { dome = new Sky(); dome.scale.setScalar(4000); const u = dome.material.uniforms; u.rayleigh.value = 1.1; u.mieCoefficient.value = 0.004; if (u.cloudCoverage) { u.cloudCoverage.value = 0.24; u.cloudDensity.value = 0.3 } }
      const u = dome.material.uniforms; level = 1; u.sunPosition.value.set(east, up, -north); swap(dome)
      if (u.showSunDisc) u.showSunDisc.value = 0
      const map = capture(alone(dome), 0, 1, 9000); if (u.showSunDisc) u.showSunDisc.value = 1
      keep(map); air.intensity = 0.4 + 1.15 * warm; air.color.set(0xe9e6e0); air.groundColor.set(0xb09c84)
      dome.visible = night < 0.6; scene.background = dome.visible ? null : new THREE.Color(0.03, 0.045, 0.1)
      scene.fog = new THREE.Fog(new THREE.Color(0.62, 0.7, 0.8).lerp(new THREE.Color(0.8, 0.6, 0.45), 1 - warm), 150, 1500)
    }
    seen.x = Infinity
  }
  const alone = d => { const s = new THREE.Scene(); s.add(d); if (d === heavy) d.scale.setScalar(4000); return s }, power = () => (state.cloud > 0.5 ? 1 : SKY * lift), top = () => (state.cloud > 0.5 ? heavy : dome)
  function swap(d) { for (const o of [dome, heavy]) if (o && o !== d) scene.remove(o); d.visible = true }
  function keep(map) { scene.add(top()); light0?.dispose(); light0 = map; scene.environment = map.texture; scene.environmentIntensity = power() }
  // The street lights itself: walls in the sun shine on walls in the shade, and windows show the houses opposite.
  // Six small pictures are taken around the camera, once every few dozen metres.
  function look() {
    if (!mirror || !light0 || !MODERN) { seen.copy(eye); return }
    const d = top(), old = [scene.fog, scene.background, scene.backgroundIntensity, d.visible, wet.on.value, rain?.visible], from = eye.clone(); from.y = (groundAt(eye.x, eye.z)?.y ?? eye.y - 1.7) + 3.2; wet.on.value = 0; if (rain) rain.visible = false
    scene.environment = light0.texture; scene.environmentIntensity = power(); const cloudy = state.cloud > 0.5; if (!cloudy) { air.intensity = 0.35; d.visible = false; scene.background = light0.texture; scene.backgroundIntensity = SKY * (1 + (lift - 1) * 0.5) * 1.6 }
    const map = capture(scene, 0, 0.3, 900, { size: 128, position: from })
    ;[scene.fog, scene.background, scene.backgroundIntensity, d.visible, wet.on.value] = old; if (rain) rain.visible = old[5]
    light1?.dispose(); light1 = map; scene.environment = map.texture; scene.environmentIntensity = 1; if (!cloudy) air.intensity = 0.12 + 0.5 * night; seen.copy(eye)
  }
  function shineLamps() {
    if (!glow.length) return
    // Only the active lights need ranking. Never sort a district of thousands of lamps.
    const near = [], distances = []
    for (const post of lampPosts()) {
      const d = post.distanceToSquared(eye)
      if (near.length === glow.length && d >= distances.at(-1)) continue
      let i = near.length
      while (i && d < distances[i-1]) i--
      near.splice(i,0,post); distances.splice(i,0,d)
      if (near.length > glow.length) { near.pop(); distances.pop() }
    }
    glow.forEach((g, i) => { g.intensity = near[i] ? (near[i].power ?? 42) * Math.max(night, dim * 0.7) : 0; if (near[i]) { g.position.copy(near[i]); g.updateMatrixWorld() } })
  }

  // The wet road mirrors the whole scene, also cars and lamps of the game: it is drawn once more from below the road.
  const back = new THREE.PerspectiveCamera(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), n = new THREE.Vector3(), p0 = new THREE.Vector3(), dir = new THREE.Vector3(), flip = new THREE.Matrix4()
  back.matrixAutoUpdate = false; back.matrixWorldAutoUpdate = false
  function mirrored() {
    const on = reflect > 0 && state.wet > 0.05 && !renderer.isWebGPURenderer
    wet.on.value = on ? 1 : 0
    if (!on) return
    renderer.getDrawingBufferSize(size); const w = Math.max(64, Math.round(size.x * reflect)), h = Math.max(64, Math.round(size.y * reflect))
    if (!glass) { glass = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); wet.mirror.value = glass.texture } else if (glass.width !== w || glass.height !== h) glass.setSize(w, h)
    // the plane of the road ahead, so it also works on a hill
    camera.getWorldDirection(dir); dir.y = 0; if (dir.lengthSq() < 1e-6) dir.set(0, 0, -1); dir.normalize()
    const y = (x, z, none) => groundAt(x, z)?.y ?? none, y0 = y(eye.x, eye.z, eye.y - 1.7), ahead = y(eye.x + dir.x * 14, eye.z + dir.z * 14, y0), left = y(eye.x + dir.z * 4, eye.z - dir.x * 4, y0), right = y(eye.x - dir.z * 4, eye.z + dir.x * 4, y0)
    n.set(-dir.x * (ahead - y0) / 14 - (dir.z * (left - right)) / 8, 1, -dir.z * (ahead - y0) / 14 + (dir.x * (left - right)) / 8).normalize(); p0.set(eye.x, y0 + 0.02, eye.z); plane.setFromNormalAndCoplanarPoint(n, p0)
    if (plane.distanceToPoint(eye) < 0.05) { wet.on.value = 0; return }
    const { x: a, y: b, z: c } = n, d = plane.constant; flip.set(1 - 2 * a * a, -2 * a * b, -2 * a * c, -2 * a * d, -2 * a * b, 1 - 2 * b * b, -2 * b * c, -2 * b * d, -2 * a * c, -2 * b * c, 1 - 2 * c * c, -2 * c * d, 0, 0, 0, 1)
    // mirroring turns the picture inside out, so x is turned back in the picture and again when it is read
    back.matrixWorld.multiplyMatrices(flip, camera.matrixWorld).multiply(TURN); back.matrixWorldInverse.copy(back.matrixWorld).invert(); back.projectionMatrix.copy(camera.projectionMatrix); back.near = camera.near; back.far = camera.far
    wet.matrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(back.projectionMatrix).multiply(back.matrixWorldInverse)
    // nothing below the road may be seen: the near plane of the camera is laid on the road
    const v = plane.clone().applyMatrix4(back.matrixWorldInverse), P = back.projectionMatrix.elements; clip.set(v.normal.x, v.normal.y, v.normal.z, v.constant); q.set((Math.sign(clip.x) + P[8]) / P[0], (Math.sign(clip.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); clip.multiplyScalar(2 / clip.dot(q)); P[2] = clip.x; P[6] = clip.y; P[10] = clip.z + 1; P[14] = clip.w; back.projectionMatrixInverse.copy(back.projectionMatrix).invert()
    const old = [renderer.getRenderTarget(), renderer.shadowMap.autoUpdate, renderer.xr.enabled, rain?.visible], hidden = hideInMirror.filter(o => o.visible); wet.on.value = 0; wet.mirror.value = null; busy = true
    for (const o of hidden) o.visible = false; if (rain) rain.visible = false; renderer.shadowMap.autoUpdate = false; renderer.xr.enabled = false; renderer.setRenderTarget(glass); renderer.state.buffers.depth.setMask(true); renderer.clear(); renderer.render(scene, back)
    renderer.setRenderTarget(old[0]); renderer.shadowMap.autoUpdate = old[1]; renderer.xr.enabled = old[2]; if (rain) rain.visible = old[3]; for (const o of hidden) o.visible = true; wet.on.value = 1; wet.mirror.value = glass.texture; busy = false
  }
  const mood = {
    light, weather: state, setHour, adopt, hideInMirror,
    get hour() { return clock }, get night() { return night },
    /** wet, rain and cloud go from 0 to 1. `wet` can change every frame, a change of `cloud` draws a new sky. */
    setWeather(w) { const c = state.cloud; Object.assign(state, w); if (state.cloud !== c) setHour(clock); else shine(); dirty = true },
    /** Something that throws a shadow has moved. */
    touch() { dirty = true }, lampsMoved: shineLamps,
    update(where, dt = 1 / 60) {
      if (busy) return
      where ? eye.copy(where) : camera.getWorldPosition(eye); frame++; wet.time.value = (wet.time.value + dt) % 3600; wet.wet.value = state.wet; wet.rain.value = state.rain
      if (Math.hypot(eye.x - at.x, eye.z - at.z) > 12 || at.x === Infinity) { at.copy(eye); light.target.position.copy(eye); light.position.copy(eye).addScaledVector(sun, 250); light.target.updateMatrixWorld(); light.updateMatrixWorld(); dirty = true; shineLamps() }
      if ((dirty || moving) && frame % 2 === 0 || drawn === null) { light.shadow.needsUpdate = true; dirty = false; drawn = frame }
      const blink = (wet.time.value * 1.1) % 1 < 0.55; for (const [m] of looks) if (m.name === 'amber') m.emissiveIntensity = blink ? 1 : 0.02
      if (own && Math.hypot(eye.x - seen.x, eye.z - seen.z) > 35 || seen.x === Infinity) look()
      const d = top(); if (own && d) { d.position.set(eye.x, 0, eye.z); if (d === heavy) d.material.uniforms.time.value = wet.time.value; d.updateMatrixWorld() }
      if (state.rain > 0 && !rain && !renderer.isWebGPURenderer) { rain = rainfall(); scene.add(rain) }
      if (rain) { const u = rain.material.uniforms; rain.visible = state.rain > 0; u.eye.value.copy(eye); u.time.value = wet.time.value; u.power.value = state.rain; u.tint.value.setRGB(0.75, 0.8, 0.95).multiplyScalar(0.25 + 1.2 * level) }
      mirrored()
    },
    dispose() {
      scene.remove(light, light.target, air, ...glow); for (const o of [dome, heavy, rain]) if (o) { scene.remove(o); o.geometry.dispose(); o.material.dispose() }
      light0?.dispose(); light1?.dispose(); maker?.dispose(); glass?.dispose(); light.dispose()
      if (own) { scene.environment = was.environment; scene.environmentIntensity = was.intensity; scene.background = was.background; scene.fog = was.fog }
    }
  }
  setHour(hour)
  return mood
}
const TURN = new THREE.Matrix4().makeScale(-1, 1, 1)
