// The page that lets you walk the street. Keys and mouse on a computer, two thumbs on a phone.
import * as THREE from 'three'
import { loadCity, DUSK_RAIN } from './city.js'
import { filmLook } from './film.js'

const rainy = new URLSearchParams(location.search).get('mood') === 'dusk'
const pl = document.documentElement.lang === 'pl', q = new URLSearchParams(location.search), say = document.querySelector('#say'), phone = matchMedia('(pointer: coarse)').matches
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(Number(new URLSearchParams(location.search).get('fov') ?? 68), 1, 0.1, 5000)
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = rainy ? 0.95 : 0.62
renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2)); document.body.prepend(renderer.domElement)
const size = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix() }
addEventListener('resize', size); size()
try {
  const city = await loadCity(document.body.dataset.city, { renderer, scene, camera, ...(rainy && { weather: DUSK_RAIN }), day: Number(q.get('day') ?? (rainy ? 357 : 160)), hour: Number(q.get('hour') ?? (rainy ? 15.9 : 10.5)), reflect: Number(q.get('reflect') ?? (phone ? 0.3 : 0.5)), mirror: q.get('mirror') !== '0', detail: phone ? 45 : 70, shadow: phone ? 2048 : 4096, onProgress: e => { if (e.total) say.textContent = `${Math.round((e.loaded / e.total) * 100)}%` } })
  document.querySelector('#credit').textContent = city.info.credit
  const film = rainy && q.get('film') !== '0' ? filmLook({ renderer, scene, camera, drops: Number(q.get('drops') ?? 0) }) : null
  const at = city.start.clone(), keys = new Set(), d = city.look.clone().sub(at), move = new THREE.Vector2(), stick = new THREE.Vector2()
  let yaw = Math.atan2(-d.x, -d.z), pitch = 0.06, y = city.groundAt(at.x, at.z)?.y ?? at.y, then = performance.now()
  const set = q.get('at')?.split(',').map(Number) // ?at=x,z,yaw,pitch,height for a picture from a fixed place
  if (set) { at.x = set[0]; at.z = set[1]; yaw = set[2] ?? yaw; pitch = set[3] ?? pitch; y = city.groundAt(at.x, at.z)?.y ?? y }
  const eye = set?.[4] ?? 1.7
  addEventListener('keydown', e => { keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault() }); addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear())
  const turn = (x, z, k) => { yaw -= x * k; pitch = Math.max(-1.4, Math.min(1.4, pitch - z * k)) }
  renderer.domElement.addEventListener('click', () => { if (!phone) renderer.domElement.requestPointerLock()?.catch?.(() => {}) })
  document.addEventListener('pointerlockchange', () => say.classList.toggle('off', !!document.pointerLockElement))
  document.addEventListener('mousemove', e => { if (document.pointerLockElement) turn(e.movementX, e.movementY, 0.0022) })
  const fingers = new Map()
  addEventListener('touchstart', e => { for (const t of e.changedTouches) fingers.set(t.identifier, { x: t.clientX, y: t.clientY, walk: t.clientX < innerWidth / 2 }); say.classList.add('off') })
  addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { const f = fingers.get(t.identifier); if (!f) continue; if (f.walk) stick.set(t.clientX - f.x, t.clientY - f.y).divideScalar(60).clampLength(0, 1); else { turn(t.clientX - f.x, t.clientY - f.y, 0.005); f.x = t.clientX; f.y = t.clientY } } }, { passive: false })
  const up = e => { for (const t of e.changedTouches) { if (fingers.get(t.identifier)?.walk) stick.set(0, 0); fingers.delete(t.identifier) } }
  addEventListener('touchend', up); addEventListener('touchcancel', up)
  say.textContent = pl ? (phone ? 'Lewy kciuk idzie, prawy się rozgląda' : 'Kliknij, potem WASD i mysz. Shift to bieg') : phone ? 'Left thumb walks, right thumb looks' : 'Click, then WASD and mouse. Shift to run'
  if (set) say.classList.add('off')
  const frame = () => {
    const now = performance.now(), dt = Math.min(0.1, (now - then) / 1000), on = (...k) => (k.some(c => keys.has(c)) ? 1 : 0); then = now
    move.set(on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp')).clampLength(0, 1).add(stick)
    const v = dt * (keys.has('ShiftLeft') ? 6 : 2.4), s = Math.sin(yaw), c = Math.cos(yaw), next = { x: at.x + (move.x * c + move.y * s) * v, z: at.z + (-move.x * s + move.y * c) * v }
    if (!set) city.pushOut(next)
    const g = city.groundAt(next.x, next.z)
    if (g && (set || g.y - y < 0.6)) { at.x = next.x; at.z = next.z; y += (g.y - y) * Math.min(1, dt * 14) }
    camera.position.set(at.x, y + eye, at.z); camera.rotation.set(pitch, yaw, 0, 'YXZ')
    city.update(dt); film ? film.render(dt) : renderer.render(scene, camera)
  }
  renderer.setAnimationLoop(frame)
  window.cobblecat = { city, film, renderer, scene, camera, frame, at }
} catch (e) { say.textContent = `${pl ? 'Nie udało się wczytać ulicy' : 'The street did not load'}: ${e.message}`; throw e }
