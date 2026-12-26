// The last step of the picture: glow around lights, motion blur, cold shadows and warm lamps, grain, drops on the windscreen.
//   const film = filmLook({ renderer, scene, camera, drops: 1 })
//   every frame, instead of renderer.render(scene, camera): film.render(dt)
// Do not add another bloom. Lights brighter than 1 glow, so give headlamps an emissiveIntensity of 4 to 8.
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

const LOOK = {
  uniforms: { tDiffuse: { value: null }, wipe: { value: 0 }, damage: { value: 0 }, time: { value: 0 }, drops: { value: 0 }, blur: { value: 0 }, centre: { value: new THREE.Vector2(0.5, 0.5) }, grade: { value: 1 }, grain: { value: 0.035 }, ratio: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float wipe, damage, time, drops, blur, grade, grain, ratio; uniform vec2 centre; varying vec2 vUv;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Drops sit still on the glass, some of them slowly run down. xy: how the light bends, z: the dark rim.
vec3 bead(vec2 p, float cells, float seed, float many) {
  vec2 q = p * cells, i = floor(q), f = fract(q) - 0.5; float n = hash(i + seed), life = fract(time * 0.03 * (0.4 + n) + n * 7.0);
  if (fract(n * 13.7) > many) return vec3(0.0);
  vec2 c = (vec2(fract(n * 57.0), fract(n * 91.0)) - 0.5) * 0.55; float r = (0.07 + 0.2 * fract(n * 23.0)) * smoothstep(0.0, 0.08, life) * (1.0-smoothstep(0.9, 1.0, life));
  vec2 d = (f - c) * vec2(1.0, 0.72 + 0.2 * fract(n * 5.0)); d.x += 0.12 * r * sin(d.y / max(r, 1e-3) * 2.0 + n * 40.0); float l = length(d) / max(r, 1e-3);
  return l > 1.0 ? vec3(0.0) : vec3(-d / max(r, 1e-3) * l * 0.055, smoothstep(0.55, 1.0, l) * (0.35 + 0.65 * smoothstep(-0.4, 0.9, d.y / max(r, 1e-3))));
}
void main() {
  vec2 uv = vUv, p = vec2(uv.x * ratio, uv.y); vec3 w = vec3(0.0);
  if (drops > 0.0) { float up = mix(0.35, 1.0, smoothstep(0.35, 0.95, uv.y)); w = bead(p, 19.0, 1.0, 0.34 * drops * up); if (w.z == 0.0 && w.x == 0.0) w = bead(p + 0.37, 37.0, 5.0, 0.3 * drops * up); if (w.z == 0.0 && w.x == 0.0) w = bead(p + 0.11, 64.0, 9.0, 0.16 * drops * up); }
  float blade = 0.0;
  if (wipe > 0.0) {
    vec2 d = vec2((uv.x-.43)*ratio,uv.y+.07);
    float a=atan(d.x,d.y), r=length(d), phase=fract(time*wipe);
    float sweep=-1.24+2.55*(.5-.5*cos(phase*6.283185));
    float arc=step(.16,r)*step(r,1.04)*step(-1.24,a)*step(a,1.31);
    float hit=acos(clamp(1.0-2.0*(a+1.24)/2.55,-1.0,1.0))/6.283185;
    float age=min(fract(phase-hit),fract(phase+hit));
    w*=mix(1.0,smoothstep(.04,1.15,age),arc);
    blade=arc*(1.0-smoothstep(.004,.01,abs(a-sweep)*r));
  }
  uv = clamp(uv + w.xy, 0.001, 0.999);
  vec3 c = vec3(0.0); vec2 away = (uv - centre) * blur * smoothstep(0.08, 0.6, length((uv - centre) * vec2(ratio, 1.0))); float j = hash(gl_FragCoord.xy + time);
  if (blur > 0.0005) { for (int k = 0; k < 8; k++) c += texture2D(tDiffuse, uv - away * ((float(k) + j) / 8.0)).rgb; c /= 8.0; } else c = texture2D(tDiffuse, uv).rgb;
  c *= 1.0 - 0.6 * w.z; float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  vec3 g = mix(vec3(l), c, 1.06); g += (1.0 - smoothstep(0.0, 0.5, l)) * vec3(-0.012, -0.004, 0.022) + smoothstep(0.55, 1.0, l) * vec3(0.02, 0.006, -0.016); g = mix(g, g * g * (3.0 - 2.0 * g), 0.22);
  c = mix(c, g, grade); vec2 e = vUv - 0.5; c *= 1.0 - grade * 0.75 * pow(dot(e, e) * 1.55, 1.25);
  c += (hash(gl_FragCoord.xy + fract(time * 7.3) * 611.0) - 0.5) * grain * (1.0 - 0.6 * l);
  if (damage > .0) {
    vec2 q=(vUv-vec2(.72,.49))*vec2(ratio,1.0);
    float r=length(q), a=atan(q.y,q.x);
    float spoke=abs(sin(a*6.0+sin(r*93.0)*.13))*r;
    float ring=abs(sin(68.0*r+sin(a*7.0)*.45));
    float mask=(1.0-smoothstep(.03,.38*damage+.04,r));
    c+=vec3(.55,.65,.71)*mask*(1.0-smoothstep(.0008,.003,min(spoke,ring*.036)));
  }
  gl_FragColor = vec4(mix(c,vec3(.022),blade), 1.0);
}`
}
export function filmLook({ renderer, scene, camera, glow = 0.45, drops = 0, grade = 1, grain = 0.035, motion = 1, samples = 4, wipe = 0, damage = 0, lite = false }) {
  const size = renderer.getSize(new THREE.Vector2()), composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: lite ? THREE.UnsignedByteType : THREE.HalfFloatType, samples })), bloom = lite ? null : new UnrealBloomPass(size.clone(), glow, 0.65, 1), look = new ShaderPass(LOOK), u = look.uniforms, last = new THREE.Vector3(NaN), at = new THREE.Vector3(), v = new THREE.Vector3()
  composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(size.x, size.y)
  for (const p of [new RenderPass(scene, camera), bloom, new OutputPass(), look]) if(p) composer.addPass(p)
  const film = {
    composer, drops, glow, grade, grain, motion, wipe, damage,
    render(dt = 1 / 60) {
      const s = renderer.getSize(v); if (s.x !== size.x || s.y !== size.y) { size.set(s.x, s.y); film.setSize(s.x, s.y) }
      camera.getWorldPosition(at); let k = 0
      // Things rush away from the point the camera moves to, like on a dashboard camera.
      if (last.x === last.x && dt > 0) { const speed = at.distanceTo(last) / dt; if (speed > 1 && speed < 120) { v.copy(at).addScaledVector(last.subVectors(at, last).normalize(), 40).project(camera); if (v.z < 1 && Math.abs(v.x) < 2 && Math.abs(v.y) < 2) { u.centre.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5); k = Math.min(0.09, speed * 0.0035) * film.motion } } }
      last.copy(at); u.blur.value += (k - u.blur.value) * Math.min(1, dt * 8); u.time.value = (u.time.value + dt) % 600; u.drops.value = film.drops; u.grade.value = film.grade; u.grain.value = film.grain; u.ratio.value = size.x / size.y; u.wipe.value=film.wipe; u.damage.value=film.damage; if(bloom)bloom.strength = film.glow
      composer.render(dt)
    },
    setSize(w, h) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h) },
    dispose() { for (const p of composer.passes) p.dispose?.(); composer.dispose() }
  }
  return film
}
