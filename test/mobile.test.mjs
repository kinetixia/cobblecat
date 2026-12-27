import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { packetize } from '../web/city.js'
test('static packets restore visible indices after camera reversals and disposal', () => {
  for (const indexed of [true,false]) {
    const g = new T.BufferGeometry()
    const vertices = []
    for (let i = 0; i < 40; i++) {
      const z = i < 20 ? -3 : 3
      vertices.push(0,0,z, 1,0,z, 0,1,z)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    if (indexed) g.setIndex(Array.from({length:120},(_,i)=>i))
    const old = g.index, m = new T.Mesh(g), c = new T.PerspectiveCamera(70,1,.1,10)
    const p = packetize(T,m,{batch:1,minTriangles:1})
    for (const y of [0,Math.PI,0]) {
      c.rotation.y=y
      c.updateMatrixWorld()
      m.onBeforeRender(null,null,c)
      assert.equal(p.triangles,20)
      assert.equal(g.index.array[0],y===0?0:60)
    }
    p.restore()
    assert.equal(g.index,old)
    assert.equal(g.drawRange.count,Infinity)
  }
})

import { readOrtho, roofSurvey, PHOTOS } from '../src/air.mjs'
import jpeg from 'jpeg-js'
test('orthophoto: ridge, canopy, clipped bounds and coarse satellite pixels', () => {
  const data = Buffer.alloc(40*40*4)
  for(let y=0;y<40;y++)for(let x=0;x<40;x++){
    data.set(x<7?[30,130,45,255]:y<20?[190,110,65,255]:[120,68,35,255], (y*40+x)*4)
  }
  const bytes=jpeg.encode({data,width:40,height:40},97).data
  const p=readOrtho(bytes,16), b={id:'a',ring:[[1,1],[39,1],[39,39],[1,39]]}
  const scan=(pic,at=q=>q)=>roofSurvey(pic,[b],at).a
  const found=scan(p)
  assert.equal(found.edge,0)
  assert.match(found.color,/^#[a-f0-9]{6}$/)
  assert.ok(found.coverage<100)
  assert.equal(scan(p,([x,y])=>[x+20,y]),undefined)
  assert.equal(scan({...p,m:10}),undefined)
  p.px.fill(15)
  assert.equal(scan(p),undefined)
  assert.ok(PHOTOS.length>=3)
})

import { map, get } from './street.mjs'
import { plan } from '../src/plan.mjs'
test('survey axis reaches the planner, explicit cards still win', () => {
  const roofs={a:{color:'#776655',edge:1}}
  const a=get(plan(map(),{roofs}),'a')
  assert.equal(a.ridgeEdge,1)
  assert.equal(a.style.roofColor,'#776655')
  const b=get(plan(map(),{roofs,cards:{a:{roof:'flat',roofColor:'#123456',source:'site'}}}),'a')
  assert.equal(b.ridgeEdge,undefined)
  assert.equal(b.style.roofColor,'#123456')
})
