// World-space XZ walls. u,v is the unit tangent from x,z. nx,nz points outside.
export function front(f, p) {
  return (p.x - f.x) * f.nx + (p.z - f.z) * f.nz
}

export function facadeView(THREE, { columns = 320, maxBlockers = 18 } = {}) {
  if (!Number.isInteger(columns) || columns < 1 || columns > 8192) throw new RangeError('columns')
  const bounds = () => new THREE.Box3(),
    eye3 = new THREE.Vector3(),
    blockers = []
  let lensFrustum
  // An opaque wall may hide a box only when all eight corner rays hit the
  // interior of the same rectangle before they reach the box.
  function hidden(box, cam, id) {
    for (const w of blockers) {
      if (w.id === id) continue
      const f = w.f
      let covered = true
      for (let i = 0; i < 4; i++) {
        const x = (i & 1 ? box.min.x : box.max.x) - cam.x,
          z = (i & 2 ? box.min.z : box.max.z) - cam.z
        const depth = -(x * f.nx + z * f.nz)
        if (depth <= w.d + 0.08) {
          covered = false
          break
        }
        const t = w.d / depth,
          h = w.h + t * (x * f.u + z * f.v)
        if (h < 0.12 || h > f.l - 0.12 || cam.y + (box.max.y - cam.y) * t > w.top || cam.y + (box.min.y - cam.y) * t < w.base) {
          covered = false
          break
        }
      }
      if (covered) return true
    }
    return false
  }
  // Classify packed triangles once, including windows and trim with different normals.
  // Store vertex ranges by supporting facade. Only visible ranges enter the GL index.
  function partition(m, h) {
    const geo = m.geometry
    if (
      geo.index ||
      !geo.attributes.normal ||
      geo.attributes.position.itemSize !== 3 ||
      geo.attributes.position.isInterleavedBufferAttribute ||
      geo.attributes.position.count % 3
    )
      throw new TypeError('Expected non-indexed triangle positions and normals')
    const a = geo.attributes.position.array,
      N = a.length / 3,
      Index = N >= 65535 ? Uint32Array : Uint16Array
    const groups = h.faces.map((f) => ({ f, box: bounds(), ids: [], on: false }))
    const free = { f: null, box: bounds(), ids: [], on: false }
    groups.push(free)
    const slopes = new Map()
    for (let i = 0; i < a.length; i += 9) {
      const x = (a[i] + a[i + 3] + a[i + 6]) / 3,
        z = (a[i + 2] + a[i + 5] + a[i + 8]) / 3
      let best = 1.36,
        g = free
      const roof = Math.min(a[i + 1], a[i + 4], a[i + 7]) >= h.top - 0.5
      for (let j = 0; j < h.faces.length; j++) {
        const f = h.faces[j],
          dx = x - f.x,
          dz = z - f.z,
          t = dx * f.u + dz * f.v
        if (t < -0.65 || t > f.l + 0.65) continue
        const offset = dx * f.nx + dz * f.nz
        if (offset < -0.38) continue
        const cost = Math.abs(offset) + Math.max(-t, t - f.l, 0)
        if (cost >= best) continue
        let spread = 0
        for (let k = i; k < i + 9; k += 3) spread = Math.max(spread, Math.abs((a[k] - x) * f.nx + (a[k + 2] - z) * f.nz))
        if (spread > (roof ? 0.025 : 1.05) || (roof && cost > 0.18)) continue
        best = cost
        g = groups[j]
      }
      if (roof && g === free) {
        const normals = geo.attributes.normal
        let nx = normals.getX(i / 3),
          ny = normals.getY(i / 3),
          nz = normals.getZ(i / 3)
        if (Math.abs(ny) > 0.12) {
          const key = [nx, ny, nz].join('/')
          if (!slopes.has(key)) {
            const q = { f: null, box: bounds(), ids: [], on: false, plane: { nx, ny, nz, d: -Infinity } }
            slopes.set(key, q)
            groups.push(q)
          }
          g = slopes.get(key)
          g.plane.d = Math.max(g.plane.d, -(a[i] * nx + a[i + 1] * ny + a[i + 2] * nz))
        }
      }
      for (let k = i; k < i + 9; k += 3) {
        g.ids.push(k / 3)
        g.box.expandByPoint(eye3.set(a[k], a[k + 1], a[k + 2]))
      }
    }
    const parts = groups.filter((g) => g.ids.length)
    for (const g of parts) {
      g.ids = new Index(g.ids)
      g.box.expandByScalar(0.03)
    }
    const idx = new THREE.BufferAttribute(new Index(N), 1).setUsage(THREE.DynamicDrawUsage)
    geo.setIndex(idx)
    geo.setDrawRange(0, 0)
    return { m, idx, parts, N }
  }
  // Horizontal angular depth buffer: a column is occluded only if a solid
  // wall covers both column edges and the full vertical interval of the box.
  const loY = new Float32Array(columns),
    hiY = new Float32Array(columns),
    deep = new Float32Array(columns)
  let ux, uz, scale, canMask
  function resetMask(cam) {
    const a = cam.matrixWorld.elements,
      flat = Math.hypot(a[8], a[10])
    canMask = flat > 0.92
    ux = -a[8] / flat
    uz = -a[10] / flat
    scale = columns / (2 * Math.max(1.3, cam.aspect * 1.35))
    deep.fill(Infinity)
  }
  function wallMask(f, p, bottom, top) {
    const x = f.x - p.x,
      z = f.z - p.z,
      ex = f.u * f.l,
      ez = f.v * f.l
    const d = x * ux + z * uz,
      e = d + ex * ux + ez * uz
    if (d < 0.6 || e < 0.6) return
    const a = columns / 2 + ((z * ux - x * uz) * scale) / d,
      b = columns / 2 + (((z + ez) * ux - (x + ex) * uz) * scale) / e
    const start = Math.max(0, Math.ceil(Math.min(a, b) + 0.15)),
      end = Math.min(columns, Math.floor(Math.max(a, b) - 0.15))
    const t = top - p.y,
      l = bottom - p.y,
      depth = Math.max(d, e) + 0.1,
      high = Math.min(t / d, t / e),
      low = Math.max(l / d, l / e)
    if (high <= low) return
    for (let i = start; i < end; i++)
      if (depth < deep[i]) {
        deep[i] = depth
        hiY[i] = high
        loY[i] = low
      }
  }
  function masked(box, p) {
    if (!canMask) return false
    let left = Infinity,
      right = -Infinity,
      near = Infinity,
      far = 0
    for (let i = 0; i < 4; i++) {
      const x = (i & 1 ? box.min.x : box.max.x) - p.x,
        z = (i & 2 ? box.min.z : box.max.z) - p.z,
        d = x * ux + z * uz
      if (d < 1) return false
      const u = columns / 2 + ((z * ux - x * uz) * scale) / d
      left = Math.min(left, u)
      right = Math.max(right, u)
      near = Math.min(near, d)
      far = Math.max(far, d)
    }
    if (left < 0 || right >= columns) return false
    const a = box.max.y - p.y,
      b = box.min.y - p.y,
      hi = Math.max(a / near, a / far),
      lo = Math.min(b / near, b / far)
    for (let i = Math.floor(left); i <= right; i++) if (deep[i] >= near || hiY[i] <= hi || loY[i] >= lo) return false
    return true
  }

  function begin(cam, frustum) {
    blockers.length = 0
    lensFrustum = frustum
    resetMask(cam)
  }
  function visible(g, p, id, inside = false, exact = true) {
    if (g.f && !inside && front(g.f, p) <= 0.001) return false
    const s = g.plane || g
    if (s.ny && !inside && s.nx * p.x + s.ny * p.y + s.nz * p.z + s.d < -0.12) return false
    return lensFrustum.intersectsBox(g.box) && !masked(g.box, p) && (!exact || !hidden(g.box, p, id))
  }
  function commit(h, p) {
    if (h.shop) return
    for (const f of h.shown) {
      const d = front(f, p)
      if (d <= 0.2) continue
      if (canMask && h.d < 230) wallMask(f, p, h.b.y + 0.12, h.top - 0.45)
      if (h.d < 90 && d > 0.32 && f.l > 3 && blockers.length < maxBlockers)
        blockers.push({ id: h.id, f, d, h: (p.x - f.x) * f.u + (p.z - f.z) * f.v, base: h.b.y + 0.15, top: h.top - 0.55 })
    }
  }
  function select(model, h, cam, counts, inside = false) {
    let total = 0
    h.shown.length = 0
    for (const q of model.meshes) {
      let dirty = false,
        n = 0
      for (const g of q.parts) {
        const on = visible(g, cam, h.id, inside)
        if (on !== g.on) {
          dirty = true
          g.on = on
        }
        if (on) {
          n += g.ids.length
          if (g.f) {
            counts.facades++
            h.shown.push(g.f)
          }
        } else if (g.f) counts.rejected++
      }
      if (dirty && n) {
        let j = 0
        for (const g of q.parts)
          if (g.on) {
            q.idx.array.set(g.ids, j)
            j += g.ids.length
          }
        q.idx.clearUpdateRanges()
        q.idx.addUpdateRange(0, n)
        q.idx.needsUpdate = true
      }
      q.m.geometry.setDrawRange(0, n)
      q.m.visible = n > 0
      counts.triangles += n / 3
      counts.skipped += (q.N - n) / 3
      total += n
    }
    for (const s of model.signs) s.visible = front(s.userData.edge, cam) > 0 && lensFrustum.intersectsObject(s)
    return total > 0
  }

  return { begin, commit, visible, partition, select, hidden, masked }
}

// Pavement quads run from the outer cross-section to the house. Explicit
// entrances are owned by the caller and should not be passed through inference.
export function entranceIndex(pavements) {
  const paths = new Map()
  for (const path of pavements) {
    if (!path || path.length !== 8 || !path.every(Number.isFinite)) continue
    const x = (path[2] + path[4]) / 2,
      z = (path[3] + path[5]) / 2,
      dx = (path[0] + path[6]) / 2 - x,
      dz = (path[1] + path[7]) / 2 - z,
      D = Math.hypot(dx, dz)
    if (D < 1.6) continue
    const key = Math.floor(x / 16) + ',' + Math.floor(z / 16)
    if (!paths.has(key)) paths.set(key, [])
    paths.get(key).push([x, z, dx / D, dz / D])
  }
  /** @param {{blocked?: (i:number)=>boolean, clear?: (x:number,z:number,nx:number,nz:number,i:number)=>boolean, entrances?: number[][], tolerance?: number}} [options] */
  return function entrance(ring, current, { blocked = () => false, clear = () => true, entrances = [], tolerance = 0.8 } = {}) {
    if (!Array.isArray(ring) || ring.length < 3 || !ring.every(p=>Number.isFinite(p?.[0]) && Number.isFinite(p[1]))) return { face:-1, source:'invalid', along:0.5 }
    let measured, gapBest = Infinity
    let best = 2.6,
      face = -1,
      longest = 0,
      alt = -1,
      valid = false,
      along = 0.5
    const area = ring.reduce((s, p, i) => {
      const q = ring[(i + 1) % ring.length]
      return s + p[0] * q[1] - p[1] * q[0]
    }, 0)
    if (Math.abs(area) < 1e-6) return { face: -1, source: 'invalid', along }
    const sign = Math.sign(area)
    ring.forEach(([x0, z0], i) => {
      const [x1, z1] = ring[(i + 1) % ring.length],
        l = Math.hypot(x1 - x0, z1 - z0)
      if (l < 2.2 || blocked(i)) return
      const u = (x1 - x0) / l,
        v = (z1 - z0) / l,
        nx = sign * v,
        nz = -sign * u
      // Project host-supplied entrance coordinates onto this building only.
      for (const point of entrances) {
        if (!point || !Number.isFinite(point[0]) || !Number.isFinite(point[1])) continue
        const dx = point[0] - x0, dz = point[1] - z0
        const offset = dx*u + dz*v, gap = Math.abs(dx*nx + dz*nz)
        if (!(gap <= tolerance) || gap >= gapBest || offset < 0.75 || offset > l - 0.75) continue
        if (!clear(x0 + u*offset, z0 + v*offset, nx, nz, i)) continue
        measured = { face:i, along:offset/l, source:'mapped' }
        gapBest = gap
      }
      if (measured) return
      const mx = (x0 + x1) / 2,
        mz = (z0 + z1) / 2
      if (clear(mx, mz, nx, nz, i)) {
        if (i === current) valid = true
        if (l >= 2.8 && l > longest) {
          longest = l
          alt = i
        }
      }
      const a = Math.floor(mx / 16),
        b = Math.floor(mz / 16),
        radius = Math.ceil((l / 2 + 3) / 16)
      if (radius > 128) return
      for (let j = a - radius; j <= a + radius; j++)
        for (let k = b - radius; k <= b + radius; k++)
          for (const [x, z, dx, dz] of paths.get(j + ',' + k) || []) {
            const offset = (x - x0) * u + (z - z0) * v,
              gap = (x - x0) * nx + (z - z0) * nz,
              dot = dx * nx + dz * nz
            if (dot < 0.78 || gap < -0.45 || offset < 0.75 || offset > l - 0.75) continue
            const score = Math.abs(gap) + 0.09 * Math.abs(offset - l / 2) + 2 * (1 - dot)
            if (score < best && clear(x0 + u * offset, z0 + v * offset, nx, nz, i)) {
              best = score
              face = i
              along = offset / l
            }
          }
    })
    if (measured) return measured
    if (face >= 0) return { face, along, source: 'path' }
    return { face: valid ? current : alt, along: 0.5, source: valid ? 'existing' : alt >= 0 ? 'fallback' : 'blocked' }
  }
}
