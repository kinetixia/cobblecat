import { map, at } from './street.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { facadeView, entranceIndex, grassRing, grassPatch, faceGrass } from '../web/city.js'
import { sources, photo } from '../src/air.mjs'
import { layout, frontFirst } from '../src/layout.mjs'

test('opaque facade covers full boxes, never partial silhouettes, glass shops or a reversed view', () => {
  const view = facadeView(T),
    cam = new T.PerspectiveCamera(70, 1, 0.1, 100)
  const f = { x: -3, z: -5, u: 1, v: 0, l: 6, nx: 0, nz: 1 }
  const h = { shown: [f], id: 'a', d: 5, b: { y: -3 }, top: 3 }
  const box = new T.Box3(new T.Vector3(-1, -1, -12), new T.Vector3(1, 1, -10))
  const p = cam.position
  const setup = () => {
    cam.updateMatrixWorld()
    view.begin(
      cam,
      new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
    )
  }
  setup()
  assert.ok(view.visible({ box }, p, 'b'))
  assert.equal(view.visible({ box, f: { ...f, nz: -1 } }, p, 'b'), false)
  view.commit({ ...h, shop: true }, p)
  assert.ok(view.visible({ box }, p, 'b'))
  view.commit(h, p)
  assert.equal(view.visible({ box }, p, 'b'), false)
  assert.ok(view.hidden(box, p, 'b'))
  assert.equal(view.hidden(box, p, 'a'), false)
  box.max.y = 12
  assert.equal(view.masked(box, p), false)
  cam.rotation.y = Math.PI
  setup()
  assert.equal(view.visible({ box }, p, 'b'), false)
})
test('entrance inference follows the path regardless of winding, respects blocked walls and card overrides', () => {
  const ring = [
    [0, 0],
    [10, 0],
    [10, 8],
    [0, 8],
  ]
  const choose = entranceIndex([[3, -5, 3, -0.4, 5, -0.4, 5, -5]])
  assert.equal(choose(ring, 1).face, 0)
  assert.equal(choose([...ring].reverse(), 0).face, 2)
  assert.equal(choose(ring, 1, { blocked: (i) => i === 0 }).face, 1)
  assert.equal(choose(ring, 0, { clear: () => false }).face, -1)
  const near = { L: 7, away: 4, free: 26 },
    far = { L: 15, away: 24, free: 26 }
  assert.ok(frontFirst(near, far) < 0)
  assert.ok(frontFirst(near, { ...far, first: 2 }) > 0)
})
test('grass sectors partition cells once and preserve the inner patch', () => {
  const { positions, indices, slices } = grassPatch(0.5, 0, 10)
  const ids = new Set()
  for (const s of slices)
    for (let i = 0; i < s.length; i += 2) {
      const id = s[i] + ',' + s[i + 1]
      assert.ok(!ids.has(id))
      ids.add(id)
    }
  assert.ok(slices.every((s) => s.length > 0))
  assert.ok(Math.max(...indices) < positions.length / 3)
  const children = [[0, -1], [0, 1], null].map((dir) => ({ userData: { dir } }))
  faceGrass([{ children }], new T.PerspectiveCamera(70, 1, 0.1, 100), new T.Vector3())
  assert.deepEqual(
    children.map((o) => o.visible),
    [true, false, true]
  )
  assert.throws(() => grassPatch(0, 0, 10))
})
test('viewers do not provide import layers', async () => {
  const area = [18.28, 52.07, 18.3, 52.08],
    list = sources(area)
  assert.deepEqual(
    list.filter((p) => p.mode === 'wms').map((p) => p.id),
    ['pl']
  )
  assert.ok(list.some((p) => p.mode === 'view-only' && p.name === 'Google Earth' && !p.layer))
  await assert.rejects(photo(area, { provider: 'Google Earth' }), /Unknown import/)
  await assert.rejects(photo(area, { provider: 'nl' }), /Outside provider/)
})
test('a surveyed 18 cm doorstep is preserved without extra decorations', () => {
  const town = map()
  town.building[0].geometry.coordinates[0].splice(1, 0, at(-16, 8), at(-16, 8.18), at(-10, 8.18), at(-10, 8))
  const b = layout(town).buildings.find((b) => b.id === 'a')
  assert.equal(b.ring.length, 8)
  assert.ok(b.ring.some((p) => Math.abs(p[1] - 8.18) < 0.001))
})
test('consolidated grass ring updates only on sector changes', () => {
  const slices = Array.from({ length: 13 }, (_, i) => [i, i])
  const ring = grassRing(T, new T.InstancedBufferGeometry(), new T.MeshBasicMaterial(), slices)
  const cam = new T.PerspectiveCamera(60, 1, 0.1, 80),
    heading = new T.Vector3()
  faceGrass([ring], cam, heading)
  const attr = ring.geometry.attributes.cell,
    v = attr.version,
    n = ring.geometry.instanceCount
  assert.ok(n > 1 && n < 13)
  assert.equal(attr.array[2 * n - 1], 12)
  faceGrass([ring], cam, heading)
  assert.equal(v, attr.version)
  cam.rotation.y = Math.PI
  faceGrass([ring], cam, heading)
  assert.equal(attr.version, v + 1)
})
test('mapped off-centre doors outrank paths, except blocked or unrelated entrances',()=>{
 const choose=entranceIndex([[3,-5,3,-.4,5,-.4,5,-5]])
 const ring=[[0,0],[10,0],[10,8],[0,8]]
 const entrances=[[10.1,2],[5,30]]
 assert.deepEqual(choose(ring,0,{entrances}),{source:'mapped',face:1,along:.25})
 assert.equal(choose(ring,0,{entrances,blocked:i=>i===1}).source,'path')
 assert.equal(choose(ring,0,{entrances,clear:x=>x<9}).source,'path')
 assert.equal(choose(ring,0,{entrances,tolerance:.01}).source,'path')
 assert.equal(choose([[0,0],[0,NaN],[1,1]],0).source,'invalid')
})
