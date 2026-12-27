// One draw per static mesh. Two levels of bounding boxes preserve source order.
// Call before the first render, with exclusive ownership of this geometry.
export function packetize(T, mesh, { occluded = null, minTriangles = 1000, batch = 32 } = {}) {
  const g = mesh.geometry, a = g?.attributes.position, old = g?.index
  if (!a || !mesh.isMesh || mesh.isInstancedMesh || mesh.isSkinnedMesh || mesh.castShadow ||
    g.groups.length || g.morphAttributes.position || Array.isArray(mesh.material) || mesh.material?.transparent) return null
  const total = old ? old.count : a.count
  if (total < minTriangles * 3 || total % 3 || g.drawRange.start || g.drawRange.count !== Infinity) return null
  if (!Number.isInteger(batch) || batch < 1) throw new RangeError('batch')
  const Index = a.count < 65535 ? Uint16Array : Uint32Array
  const draw = new T.BufferAttribute(new Index(total), 1).setUsage(T.DynamicDrawUsage)
  const point = new T.Vector3(), lens = new T.Frustum(), vp = new T.Matrix4(), local = new T.Matrix4()
  const groups = []
  let group
  for (let start = 0; start < total; start += batch * 3) {
    if (!group || group.parts.length === 16) {
      group = { box: new T.Box3(), parts: [], offset: -1 }
      groups.push(group)
    }
    const box = new T.Box3(), end = Math.min(start + batch * 3, total)
    for (let i = start; i < end; i++) box.expandByPoint(point.fromBufferAttribute(a, old ? old.array[i] : i))
    box.expandByScalar(0.03)
    group.box.union(box)
    group.parts.push({ start, end, box, offset: -1 })
  }
  g.setIndex(draw)
  const previous = mesh.onBeforeRender
  let lastCount = 0
  function select(renderer, scene, camera, geometry, material, materialGroup) {
    previous.call(mesh, renderer, scene, camera, geometry, material, materialGroup)
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    lens.setFromProjectionMatrix(local.multiplyMatrices(vp, mesh.matrixWorld), camera.coordinateSystem, camera.reversedDepth)
    let n = 0, from = total, to = 0
    for (const group of groups) {
      if (!lens.intersectsBox(group.box)) {
        group.offset = -1
        continue
      }
      const moved = group.offset !== n
      group.offset = n
      for (const part of group.parts) {
        if (!lens.intersectsBox(part.box) || occluded?.(part.box, camera)) {
          part.offset = -1
          continue
        }
        const size = part.end - part.start
        if (moved || part.offset !== n) {
          from = Math.min(from, n)
          to = n + size
          if (old) draw.array.set(old.array.subarray(part.start, part.end), n)
          else for (let j = 0; j < size; j++) draw.array[n + j] = part.start + j
          part.offset = n
        }
        n += size
      }
    }
    g.setDrawRange(0, n)
    lastCount = n
    if (to > from) {
      draw.clearUpdateRanges()
      draw.addUpdateRange(from, to - from)
      draw.needsUpdate = true
    }
  }
  mesh.onBeforeRender = select
  return {
    get triangles() { return lastCount / 3 },
    restore() {
      if (mesh.onBeforeRender !== select) return
      mesh.onBeforeRender = previous
      g.dispose()
      g.setIndex(old)
      g.setDrawRange(0, Infinity)
    },
  }
}
