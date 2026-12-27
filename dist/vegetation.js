export const plantCrops = ({ THREE, F, scene, height, model, col, cone, ball, PM, small }) => {
  const { sin, cos, PI, floor, ceil, round, hypot, min, max } = Math,
    NEAR = 1.5,
    FAR = 3,
    CELL = 12,
    R1 = small ? 18 : 34,
    R2 = small ? 80 : 150,
    K = F.kinds
  let s = 7
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647,
    dark = (c, f) => c.map((v) => v * f)
  // a leaf that rises, bends over and hangs: three triangles
  const leaf = (g, x, z, y, a, l, up, w, k) => {
    const d = [cos(a), sin(a)],
      P = (t, h, e) => [x + d[0] * l * t - d[1] * w * e, y + h, z + d[1] * l * t + d[0] * w * e],
      c = col(k)
    g.tri(P(0, 0, 0.5), P(0, 0, -0.5), P(0.5, up, 1), dark(c, 0.6))
    g.tri(P(0.5, up, 1), P(0, 0, -0.5), P(0.5, up, -1), dark(c, 0.85))
    g.tri(P(0.5, up, 1), P(0.5, up, -1), P(1, up * 0.55, 0), c)
  }
  const stalk = (g, x, z, h, lean, a, w, k) => {
    const X = x + cos(a) * lean,
      Z = z + sin(a) * lean,
      c = col(k),
      n = [-sin(a) * w, cos(a) * w]
    g.tri([x + n[0], 0, z + n[1]], [x - n[0], 0, z - n[1]], [X, h, Z], c)
    g.tri([x + n[1], 0, z - n[0]], [x - n[1], 0, z + n[0]], [X, h, Z], dark(c, 0.8))
    return [X, Z]
  }
  const spread = (nx, nz, j, fn) => {
    for (let i = 0; i < nx; i++)
      for (let k = 0; k < nz; k++)
        fn(-NEAR / 2 + ((i + 0.5) * NEAR) / nx + (rnd() - 0.5) * j, -NEAR / 2 + ((k + 0.5) * NEAR) / nz + (rnd() - 0.5) * j * 0.4)
  } // x runs along the row
  const corn = (h, ear, a, b, n) => (g) =>
    spread(n, 7, 0.16, (x, z) => {
      const t = rnd() * 6.28,
        H = h * (0.88 + rnd() * 0.22),
        [X, Z] = stalk(g, x, z, H, 0.05 + rnd() * 0.09, t, 0.007, a)
      cone(g, X, H - 0.02, Z, 0.013, 0.005, ear, 4, b)
      if (rnd() < 0.4) leaf(g, x, z, H * 0.3, t + 2, 0.22, 0.16, 0.008, a)
    })
  const ridge = (g, z, w, h, k) => {
    const c = col(k),
      d = dark(c, 0.72),
      A = NEAR / 2
    for (let i = 0; i < 5; i++) {
      const x0 = -A + (i * NEAR) / 5,
        x1 = x0 + NEAR / 5,
        y = (e) => h * (0.8 + 0.2 * sin(e * 9 + z * 5))
      g.quad([x0, -0.04, z + w], [x1, -0.04, z + w], [x1, y(x1), z], [x0, y(x0), z], c)
      g.quad([x1, -0.04, z - w], [x0, -0.04, z - w], [x0, y(x0), z], [x1, y(x1), z], d)
    }
  }
  const near = {
    wheat: corn(0.86, 0.1, 0xc9a552, 0xdcb75f, 7),
    rye: corn(1.28, 0.12, 0xb9a868, 0xc9b678, 6),
    maize: (g) => {
      for (const z of [-0.375, 0.375])
        for (let i = 0; i < 4; i++) {
          const x = -0.56 + i * 0.375 + (rnd() - 0.5) * 0.08,
            h = 2.05 + rnd() * 0.35,
            t = rnd() * 6.28
          cone(g, x, 0, z, 0.017, 0.009, h, 4, 0x6f8f3c)
          for (let j = 0; j < 8; j++)
            leaf(g, x, z, 0.25 + j * 0.22, t + j * 2.7, 0.62 - j * 0.03, 0.26, 0.038, [0x5d8c35, 0x6d9a3d, 0x54802f][j % 3])
          for (let j = 0; j < 4; j++) stalkUp(g, x, h - 0.03, z, t + j * 1.6)
          if (i % 2) cone(g, x + 0.05, 1.02, z, 0.03, 0.018, 0.24, 5, 0xa9b45c)
        }
    },
    beet: (g) => {
      for (const z of [-0.5, 0, 0.5])
        for (let i = 0; i < 5; i++) {
          const x = -0.6 + i * 0.3,
            t = rnd() * 6.28
          for (let j = 0; j < 8; j++)
            leaf(
              g,
              x,
              z,
              0.02,
              t + j * 0.8,
              0.23 + rnd() * 0.08,
              0.24 + (j % 3) * 0.06,
              0.06,
              [0x4c8436, 0x5a9440, 0x41762f][j % 3]
            )
        }
    },
    potato: (g) => {
      for (const z of [-0.375, 0.375]) {
        ridge(g, z, 0.3, 0.2, 0x7a5f42)
        for (let i = 0; i < 4; i++) {
          const x = -0.56 + i * 0.375,
            t = rnd() * 6.28
          for (let j = 0; j < 12; j++)
            leaf(
              g,
              x,
              z,
              0.15 + (j % 3) * 0.08,
              t + j * 2.4,
              0.24,
              0.16 + (j % 4) * 0.05,
              0.05,
              [0x4a7a34, 0x5b8c3f, 0x3f6c2d][j % 3]
            )
          if (rnd() < 0.5)
            for (let j = 0; j < 3; j++) ball(g, x + (rnd() - 0.5) * 0.2, 0.52, z + (rnd() - 0.5) * 0.2, 0.022, 0xf0eef4, 5)
        }
      }
    },
    cabbage: (g) => {
      for (const z of [-0.375, 0.375])
        for (let i = 0; i < 3; i++) {
          const x = -0.5 + i * 0.5,
            t = rnd() * 6.28
          ball(g, x, 0.15, z, 0.13, 0x9dbb77, 7)
          for (let j = 0; j < 8; j++) leaf(g, x, z, 0.02, t + j * 0.79, 0.3, 0.17, 0.1, j % 2 ? 0x64904f : 0x7aa35c)
        }
    },
    stubble: (g) =>
      spread(12, 7, 0.1, (x, z) => {
        stalk(g, x, z, 0.13 + rnd() * 0.07, 0.02, rnd() * 6, 0.007, 0xcdb06a)
      }),
    soil: (g) => {
      for (const z of [-0.56, -0.19, 0.19, 0.56]) ridge(g, z, 0.2, 0.13, 0x6b5240)
    },
    rape: (g) =>
      spread(5, 5, 0.22, (x, z) => {
        const t = rnd() * 6.28,
          h = 1.05 + rnd() * 0.25
        stalk(g, x, z, h, 0.05, t, 0.01, 0x6f9445)
        for (let j = 0; j < 3; j++) leaf(g, x, z, 0.3 + j * 0.2, t + j * 2.2, 0.2, 0.1, 0.03, 0x5d8a48)
        for (let j = 0; j < 7; j++) {
          const a = t + j * 2.4,
            r = 0.03 + j * 0.014
          cone(g, x + cos(a) * r, h - 0.16 + (j % 4) * 0.06, z + sin(a) * r, 0.026, 0.012, 0.04, 4, j % 3 ? 0xf0cf1f : 0xe2bd12)
        }
      }),
  }
  // what only grows in gardens
  Object.assign(near, {
    tomato: (g) => {
      for (const z of [-0.375, 0.375])
        for (let i = 0; i < 3; i++) {
          const x = -0.5 + i * 0.5,
            t = rnd() * 6.28
          cone(g, x + 0.05, 0, z, 0.012, 0.012, 1.45, 4, 0xa98a5a)
          for (let j = 0; j < 12; j++)
            leaf(g, x, z, 0.12 + j * 0.09, t + j * 2.4, 0.24 - j * 0.007, 0.1, 0.06, [0x4f8238, 0x5f9444, 0x44732f][j % 3])
          for (let j = 0; j < 6; j++)
            ball(
              g,
              x + cos(t + j * 2.1) * 0.13,
              0.28 + j * 0.14,
              z + sin(t + j * 2.1) * 0.13,
              0.042,
              j % 3 ? 0xcc3420 : 0xd9902b,
              6
            )
        }
    },
    carrot: (g) => {
      for (const z of [-0.56, -0.19, 0.19, 0.56])
        for (let i = 0; i < 8; i++) {
          const x = -0.66 + i * 0.19,
            t = rnd() * 6.28
          for (let j = 0; j < 5; j++) leaf(g, x, z, 0, t + j * 1.26, 0.13, 0.26, 0.014, j % 2 ? 0x5fa03e : 0x74b04e)
        }
    },
    onion: (g) => {
      for (const z of [-0.56, -0.19, 0.19, 0.56])
        for (let i = 0; i < 7; i++) {
          const x = -0.64 + i * 0.21,
            t = rnd() * 6.28
          ball(g, x, 0.02, z, 0.035, 0xc99a5a, 5)
          for (let j = 0; j < 4; j++) stalk(g, x, z, 0.34 + rnd() * 0.1, 0.1, t + j * 1.6, 0.012, 0x6f9f62)
        }
    },
    bean: (g) => {
      for (let i = 0; i < 2; i++)
        for (const z of [-0.36, 0.36]) {
          const x = -0.37 + i * 0.75
          for (let j = 0; j < 3; j++) {
            const t = j * 2.1 + i
            stalk(g, x + cos(t) * 0.2, z + sin(t) * 0.2, 2.1, 0.2, t + PI, 0.014, 0x9a7a4e)
          }
          for (let j = 0; j < 22; j++) {
            const y = 0.1 + j * 0.085,
              r = 0.2 * (1 - y / 2.3) + 0.03,
              t = j * 2.4
            leaf(g, x + cos(t) * r, z + sin(t) * r, y, t, 0.17, 0.05, 0.065, [0x4f8a3a, 0x639c48, 0x437a32][j % 3])
            if (j % 5 === 0) ball(g, x + cos(t) * (r + 0.05), y + 0.1, z + sin(t) * (r + 0.05), 0.022, 0xd8452f, 4)
          }
        }
    },
    dahlia: (g) => {
      for (const z of [-0.45, 0, 0.45])
        for (let i = 0; i < 5; i++) {
          const x = -0.6 + i * 0.3,
            t = rnd() * 6.28,
            h = 0.5 + rnd() * 0.35,
            k = [0xd9486f, 0xe8743a, 0xf0c63a, 0xf2f0ea, 0xa04fb0, 0xc0282f][(i * 2 + round(z * 4) + 8) % 6]
          stalk(g, x, z, h, 0.03, t, 0.008, 0x55803c)
          for (let j = 0; j < 4; j++) leaf(g, x, z, 0.06 + j * 0.1, t + j * 1.7, 0.17, 0.08, 0.04, 0x4f8238)
          cone(g, x, h - 0.02, z, 0.025, 0.085, 0.035, 7, k)
          cone(g, x, h + 0.015, z, 0.06, 0.02, 0.03, 7, k)
          cone(g, x, h + 0.04, z, 0.022, 0.01, 0.014, 5, 0xe8c23a)
        }
    },
  })
  const stalkUp = (g, x, y, z, a) => {
    const c = col(0xc7b068),
      q = [x + cos(a) * 0.11, y + 0.24, z + sin(a) * 0.11]
    g.tri([x + 0.008, y, z], [x - 0.008, y, z], q, c)
    g.tri([x, y, z + 0.008], [x, y, z - 0.008], q, dark(c, 0.8))
  }
  // far away: one closed blanket over the square, a ridge for every row and a dark furrow between, with sides down to the ground for the edge of the field
  const LOOK = {
    wheat: [0.84, 0x8c6f35, 0xc6a24f, 4],
    rye: [1.22, 0x7c7040, 0xb5a367, 4],
    maize: [2.2, 0x35551f, 0x6f973d, 4],
    beet: [0.36, 0x3a5a28, 0x558d3c, 6],
    potato: [0.48, 0x4a4026, 0x55853a, 4],
    cabbage: [0.26, 0x41552f, 0x7da260, 4],
    stubble: [0.15, 0xa98d50, 0xcfb36c, 6],
    soil: [0.12, 0x4f3c2e, 0x6d5442, 6],
    rape: [1.15, 0x4f7434, 0xecca22, 4],
    tomato: [1.2, 0x3f5f2c, 0x5f8f42, 4],
    carrot: [0.24, 0x3f6a2c, 0x6faa4a, 8],
    onion: [0.34, 0x4f7a48, 0x7fae70, 8],
    bean: [1.9, 0x3f6a2e, 0x5f9444, 4],
    dahlia: [0.62, 0x4f7a3a, 0xc86a58, 6],
  }
  const far =
    ([h, a, b, rows]) =>
    (g) => {
      const A = col(a),
        B = col(b),
        N = 4,
        R = FAR / 2,
        side = B.map((v, e) => v * 0.55 + A[e] * 0.3),
        dip = h > 0.3 ? 0.8 : 0.35,
        X = (i) => -R + (i * FAR) / N,
        Z = (r) => -R + (r * FAR) / rows / 2,
        H = Array.from({ length: N + 1 }, (_, i) =>
          Array.from(
            { length: rows * 2 + 1 },
            (_, r) => h * (r % 2 ? 1 : dip) * (i && i < N && r && r < rows * 2 ? 0.9 + rnd() * 0.14 : 0.95)
          )
        ),
        P = (i, r) => [X(i), H[i][r], Z(r)],
        F = (q) => [q[0], -0.1, q[2]]
      for (let i = 0; i < N; i++)
        for (let r = 0; r < rows * 2; r++) {
          const k = B.map((v, e) => v * 0.8 + A[e] * 0.2).map((v) => v * ((i * 3 + r) % 4 ? 1 : 0.93))
          g.quad(P(i, r + 1), P(i + 1, r + 1), P(i + 1, r), P(i, r), k)
        }
      for (let r = 0; r < rows * 2; r++) {
        g.quad(F(P(0, r)), F(P(0, r + 1)), P(0, r + 1), P(0, r), side)
        g.quad(F(P(N, r + 1)), F(P(N, r)), P(N, r), P(N, r + 1), side)
      }
      for (const [r, s] of [
        [0, 1],
        [rows * 2, 0],
      ])
        for (let i = 0; i < N; i++) {
          const [p, q] = s ? [P(i + 1, r), P(i, r)] : [P(i, r), P(i + 1, r)]
          g.quad(F(p), F(q), q, p, side)
        }
    }
  // ---------- which strips touch a square of ground
  const B = 48,
    grid = new Map(),
    list = F.list.map(([k, a, p]) => {
      let x0 = 1e9,
        x1 = -1e9,
        z0 = 1e9,
        z1 = -1e9
      const q = new Float32Array(p.length)
      for (let i = 0; i < p.length; i += 2) {
        q[i] = p[i] / 10
        q[i + 1] = p[i + 1] / 10
        x0 = min(x0, q[i])
        x1 = max(x1, q[i])
        z0 = min(z0, q[i + 1])
        z1 = max(z1, q[i + 1])
      }
      return { k, c: cos(a), s: sin(a), a, q, box: [x0, x1, z0, z1] }
    })
  for (const f of list)
    for (let i = floor(f.box[0] / B); i <= floor(f.box[1] / B); i++)
      for (let j = floor(f.box[2] / B); j <= floor(f.box[3] / B); j++) {
        const n = i * 4096 + j
        grid.has(n) || grid.set(n, [])
        grid.get(n).push(f)
      }
  const within = (f, x, z) => {
    let on = false
    const q = f.q,
      n = q.length
    for (let i = 0, j = n - 2; i < n; j = i, i += 2)
      if (q[i + 1] > z !== q[j + 1] > z && x < ((q[j] - q[i]) * (z - q[i + 1])) / (q[j + 1] - q[i + 1]) + q[i]) on = !on
    return on
  }
  const at = (x, z) => grid.get(floor(x / B) * 4096 + floor(z / B))?.find((f) => within(f, x, z)) || null // the strip you stand in
  const hash = (a, b) => {
    const n = sin(a * 127.1 + b * 311.7) * 43758.5453
    return n - floor(n)
  }
  const fill = (I, J, step) => {
    const x0 = I * CELL,
      z0 = J * CELL,
      out = K.map(() => []),
      seen = new Set()
    for (const [a, b] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ])
      for (const f of grid.get(floor((x0 + a * CELL) / B) * 4096 + floor((z0 + b * CELL) / B)) || []) {
        if (seen.has(f)) continue
        seen.add(f)
        const mx = x0 + CELL / 2,
          mz = z0 + CELL / 2,
          u = mx * f.c + mz * f.s,
          v = mz * f.c - mx * f.s,
          r = CELL * 0.71
        for (let i = ceil((u - r) / step); i * step <= u + r; i++)
          for (let j = ceil((v - r) / step); j * step <= v + r; j++) {
            const U = i * step,
              V = j * step,
              x = U * f.c - V * f.s,
              z = U * f.s + V * f.c
            if (x < x0 || z < z0 || x >= x0 + CELL || z >= z0 + CELL || !within(f, x, z)) continue
            if ((f.k < 2 || f.k === 8) && ((V % 21) + 21) % 21 < step * 0.9) continue // the lanes the sprayer drives in
            const y = height(x, z),
              dx = height(x + f.c, z + f.s) - y,
              dz = height(x - f.s, z + f.c) - y,
              n = hash(i, j),
              h = 0.88 + n * 0.24,
              t = 0.9 + 0.2 * hash(j, i)
            out[f.k].push(f.c, dx, f.s, 0, 0, h, 0, 0, -f.s, dz, f.c, 0, x, y - 0.03, z, 1, t * (0.97 + 0.06 * n), t, t * 0.97)
          }
      }
    return out.map((o) => (o.length ? new Float32Array(o) : null))
  }
  const mesh = (geo, cap, cast) => {
    const m = new THREE.InstancedMesh(geo, PM, cap)
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3)
    m.count = 0
    m.visible = false
    m.frustumCulled = false
    m.matrixAutoUpdate = false
    m.receiveShadow = true
    m.castShadow = cast
    m.cap = cap
    scene.add(m)
    return m
  }
  const NM = K.map((k) =>
      mesh(model(near[k]), ceil(((PI * (R1 + CELL) ** 2) / NEAR ** 2) * 1.05), ['maize', 'rape', 'rye'].includes(k))
    ),
    FM = K.map((k) => mesh(model(far(LOOK[k])), ceil(((PI * (R2 + CELL) ** 2) / FAR ** 2) * 1.02), false))
  const kept = [new Map(), new Map()],
    my = {
      reach: 1,
      get cells() {
        return kept.map((m) => m.size)
      },
      get plants() {
        return [...NM, ...FM].reduce((s, m) => s + m.count, 0)
      },
    }
  let ax = 1e9,
    was = 1,
    az = 1e9,
    todo = false
  const update = (x, z, up, ms) => {
    const on = up < 60
    if (!on) {
      if (ax < 1e8) {
        for (const m of [...NM, ...FM]) m.visible = false
        ax = 1e9
      }
      return false
    }
    if (!todo && hypot(x - ax, z - az) < 5 && was === my.reach) return false
    was = my.reach
    ax = x
    az = z
    todo = false
    const until = ms ? performance.now() + ms : Infinity
    for (const [lv, M, r0, r1, step] of [
      [0, NM, 0, R1 * was, NEAR],
      [1, FM, R1 * was, R2 * was, FAR],
    ]) {
      const keep = kept[lv],
        want = [],
        n = M.map(() => 0),
        I = floor(x / CELL),
        J = floor(z / CELL),
        c = ceil(r1 / CELL)
      for (let i = -c; i <= c; i++)
        for (let j = -c; j <= c; j++) {
          const d = hypot((I + i + 0.5) * CELL - x, (J + j + 0.5) * CELL - z)
          if (d < r1 && d >= r0) want.push([d, I + i, J + j])
        }
      want.sort((a, b) => a[0] - b[0])
      for (const [d, i, j] of want) {
        const key = i * 8192 + j
        let q = keep.get(key)
        if (!q) {
          if (performance.now() > until) {
            todo = true
            continue
          }
          q = fill(i, j, step)
        } else keep.delete(key)
        keep.set(key, q)
        const low = lv ? 1 - max(0, min(1, (d - r1 * 0.72) / (r1 * 0.28))) ** 2 : 1
        q.forEach((o, k) => {
          if (!o) return
          const m = M[k],
            A = m.instanceMatrix.array,
            C = m.instanceColor.array
          for (let e = 0; e < o.length && n[k] < m.cap; e += 19) {
            const b = n[k]++
            A.set(o.subarray(e, e + 16), b * 16)
            A[b * 16 + 5] *= low
            C.set(o.subarray(e + 16, e + 19), b * 3)
          }
        })
      }
      for (const key of keep.keys()) {
        if (keep.size <= want.length * 1.6 + 40) break
        keep.delete(key)
      } // squares left behind are forgotten, the oldest first
      M.forEach((m, k) => {
        m.count = n[k]
        m.visible = n[k] > 0
        if (n[k])
          for (const [b, s] of [
            [m.instanceMatrix, 16],
            [m.instanceColor, 3],
          ]) {
            b.clearUpdateRanges()
            b.addUpdateRange(0, n[k] * s)
            b.needsUpdate = true
          }
      })
    }
    return true
  }
  const bed = Object.fromEntries(
    ['cabbage', 'potato', 'tomato', 'carrot', 'onion', 'bean', 'dahlia', 'beet'].map((k) => [
      k,
      [
        [K.includes(k) ? NM[K.indexOf(k)].geometry : model(near[k]), 0, 50, true],
        [
          (K.includes(k) ? FM[K.indexOf(k)].geometry.clone() : model(far(LOOK[k]))).scale(NEAR / FAR, 1, NEAR / FAR),
          50,
          190,
          false,
        ],
      ],
    ])
  ) // the same plants for the garden beds, in squares of 1.5 m
  return Object.assign(my, { update, at, bed, kinds: K })
}
export const plantNature = ({
  THREE,
  X,
  T,
  B,
  field,
  put,
  mk,
  model,
  col,
  cone,
  ball,
  height,
  free,
  nearest,
  off,
  edgeOf,
  V2,
  pip,
  rnd,
  pick,
  onPath,
  waters,
  trees,
  PM,
  homes,
}) => {
  const { sin, cos, PI, hypot, abs, floor, ceil, max, min, round } = Math,
    W = 0xffffff,
    at = (k, x, z, s, c = [1, 1, 1], y = height(x, z), sy = s) => put(k, x, z, mk(x, y, z, rnd() * 6.283, s, sy), c)
  // ---------- models
  const blade = (g, a, r, h, lean, w, k, x0 = 0, z0 = 0) => {
    const d = [cos(a), sin(a)],
      n = [-d[1] * w, d[0] * w],
      P = (t, s) => [
        x0 + d[0] * (r + lean * t * t) + n[0] * s,
        h * (t - t * t * lean * 0.28),
        z0 + d[1] * (r + lean * t * t) + n[1] * s,
      ],
      A = col(k).map((v) => v * 0.5),
      M = col(k),
      Z = col(k).map((v) => min(1, v * 1.25))
    g.tri(P(0, 1), P(0, -1), P(0.55, 0.75), A)
    g.tri(P(0.55, 0.75), P(0, -1), P(0.55, -0.75), M)
    g.tri(P(0.55, 0.75), P(0.55, -0.75), P(1, 0), Z)
  }
  const petals = (g, x, y, z, r, n, k, cup = 0.3, turn = 0) => {
    for (let i = 0; i < n; i++) {
      const a = turn + (i / n) * 2 * PI,
        q = (e, R, h) => [x + cos(a + e) * R, y + h, z + sin(a + e) * R]
      g.tri([x, y, z], q(-0.42, r * 0.8, r * cup), q(0, r, r * cup * 1.3), k)
      g.tri([x, y, z], q(0, r, r * cup * 1.3), q(0.42, r * 0.8, r * cup), k)
    }
  }
  const M = {
    tall: model((g) => {
      for (let i = 0; i < 26; i++)
        blade(
          g,
          i * 2.4,
          0.02 + (i % 5) * 0.05,
          0.45 + ((i * 7) % 6) * 0.09,
          0.16 + (i % 3) * 0.09,
          0.013,
          [0x7d9a45, 0x8fa653, 0x6d8c3c, 0xa8ad62][i % 4]
        )
      for (let i = 0; i < 6; i++) {
        const a = i * 1.7,
          x = cos(a) * 0.12,
          z = sin(a) * 0.12,
          h = 0.85 + (i % 3) * 0.09
        blade(g, a, 0.1, h, 0.1, 0.006, 0xa8a765)
        cone(g, x * 1.7, h * 0.86, z * 1.7, 0.012, 0.004, 0.16, 4, 0xbfae74)
      }
    }),
    reed: model((g) => {
      for (let i = 0; i < 24; i++)
        blade(
          g,
          i * 2.4,
          0.03 + (i % 6) * 0.07,
          1.25 + ((i * 5) % 7) * 0.13,
          0.22 + (i % 4) * 0.12,
          0.02,
          [0x6f8f45, 0x86a052, 0x5f8040, 0x9ba65c][i % 4]
        )
      for (let i = 0; i < 5; i++) {
        const a = i * 2.2,
          r = 0.08 + i * 0.055,
          x = cos(a) * r,
          z = sin(a) * r,
          h = 1.5 + ((i * 3) % 4) * 0.14
        cone(g, x, 0, z, 0.012, 0.009, h, 4, 0x7d8f4c)
        cone(g, x, h, z, 0.036, 0.032, 0.22, 6, 0x5a3820)
        cone(g, x, h + 0.22, z, 0.007, 0.003, 0.16, 3, 0x8d7a4a)
      }
    }),
    fern: model((g) => {
      for (let f = 0; f < 11; f++) {
        const a = f * 2.4,
          L = 0.62 + (f % 3) * 0.14,
          H = 0.5 - (f % 4) * 0.07,
          d = [cos(a), sin(a)],
          P = (t) => [d[0] * L * t, H * sin(t * 2.2) + 0.03, d[1] * L * t],
          k = col([0x5c8a3a, 0x6b9a43, 0x4d7a34][f % 3])
        for (let i = 0; i < 8; i++) {
          const t = (i + 0.6) / 8.6,
            p = P(t),
            q = P(min(1, t + 0.1)),
            w = 0.19 * sin(min(1, t * 1.15 + 0.12) * PI) + 0.02
          for (const s of [-1, 1])
            g.tri(p, q, [p[0] - d[1] * w * s + d[0] * w * 0.45, p[1] - 0.03, p[2] + d[0] * w * s + d[1] * w * 0.45], k)
        }
      }
    }),
    wild: model((g) => {
      for (let i = 0; i < 9; i++) blade(g, i * 2.4, 0.05, 0.3 + (i % 3) * 0.08, 0.14, 0.012, 0x6f9440)
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          r = 0.05 + i * 0.04,
          x = cos(a) * r,
          z = sin(a) * r,
          h = 0.34 + ((i * 5) % 4) * 0.08
        cone(g, x, 0, z, 0.006, 0.005, h, 3, 0x5f8a3a)
        petals(g, x, h, z, 0.055, 5, col(W), 0.35, i)
        cone(g, x, h, z, 0.014, 0.01, 0.02, 5, 0x3a3320)
      }
    }),
    petals: model((g) => {
      for (let i = 0; i < 44; i++) {
        const t = (i + 0.5) / 44,
          y = 0.12 + 0.86 * t,
          r = 0.56 * Math.sqrt(max(0, 1 - ((y - 0.5) / 0.56) ** 2)),
          a = i * 2.39996,
          p = [cos(a) * r, y, sin(a) * r],
          n = [cos(a) * r, y - 0.42, sin(a) * r],
          l = hypot(...n),
          u = [-sin(a), 0, cos(a)],
          v = [
            (n[1] / l) * u[2] - (n[2] / l) * u[1],
            (n[2] / l) * u[0] - (n[0] / l) * u[2],
            (n[0] / l) * u[1] - (n[1] / l) * u[0],
          ],
          R = 0.042 + (i % 3) * 0.008,
          q = (b) => p.map((c, k) => c + (n[k] / l) * 0.03 + (u[k] * cos(b) + v[k] * sin(b)) * R),
          k = col(i % 4 ? W : 0xe6e6e6)
        for (let j = 0; j < 5; j++) g.tri(p, q(j * 1.257 - 0.5), q(j * 1.257 + 0.5), k)
      }
    }),
    lily: model((g) => {
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4,
          r = i * 0.24,
          x = cos(a) * r,
          z = sin(a) * r,
          R = 0.26 + (i % 3) * 0.05,
          k = col([0x4f8a45, 0x5f9a4c, 0x44793d][i % 3])
        for (let j = 0; j < 9; j++) {
          const b = a + 0.25 + j * 0.64,
            q = (e) => [x + cos(e) * R, 0.012 + i * 0.003, z + sin(e) * R]
          g.tri([x, 0.012 + i * 0.003, z], q(b + 0.64), q(b), k)
        }
        if (i % 3 === 1) {
          petals(g, x, 0.03, z, 0.13, 8, col(W), 0.5)
          petals(g, x, 0.05, z, 0.085, 6, col(0xfff2f4), 0.95, 0.3)
          cone(g, x, 0.05, z, 0.03, 0.02, 0.05, 6, 0xf0c63a)
        }
      }
    }),
    rock: model((g) => {
      const r = (i, j) => 0.5 * (0.78 + 0.34 * abs(sin(i * 2.7 + j * 4.1 + 1))),
        q = (i, j) => {
          const a = ((i % 8) / 8) * 2 * PI,
            t = (j / 4) * PI,
            R = r(i % 8, j === 0 || j === 4 ? 0 : j)
          return [cos(a) * sin(t) * R * 1.25, cos(t) * R * 0.72 + 0.16, sin(a) * sin(t) * R]
        }
      g.use('concrete')
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 4; j++) {
          const k = col(j < 2 ? 0xa7a39a : 0x86827a)
          g.tri(q(i, j), q(i + 1, j + 1), q(i, j + 1), k)
          g.tri(q(i, j), q(i + 1, j), q(i + 1, j + 1), k)
        }
    }),
    log: model((g) => {
      g.use('bark')
      const q = (t, x, r) => [x, r * 0.85 + sin(t) * r, cos(t) * r],
        n = 9
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * PI,
          b = ((i + 1) / n) * 2 * PI
        g.quad(q(a, -1.6, 0.2), q(b, -1.6, 0.2), q(b, 1.6, 0.16), q(a, 1.6, 0.16), col(sin(a) > 0.4 ? 0x8d9a63 : 0x9a8670))
        for (const [x, r] of [
          [-1.6, 0.2],
          [1.6, 0.16],
        ])
          g.tri([x, r * 0.85, 0], q(a, x, r), q(b, x, r), col(i % 2 ? 0xc9a676 : 0xb99466))
      }
    }),
    stump: model((g) => {
      cone(g, 0, -0.1, 0, 0.32, 0.22, 0.5, 9, 0x8f7c68, 0, false, 'bark')
      cone(g, 0, 0.39, 0, 0.22, 0.22, 0.012, 9, 0xcdab7c)
      cone(g, 0, 0.403, 0, 0.12, 0.12, 0.006, 9, 0xb08c5e)
      for (let i = 0; i < 4; i++)
        cone(g, cos(i * 1.7) * 0.32, -0.1, sin(i * 1.7) * 0.32, 0.12, 0.03, 0.22, 5, 0x8f7c68, 0, false, 'bark')
    }),
    shroom: model((g) => {
      for (const [x, z, s, k] of [
        [0, 0, 1, 0xc4372a],
        [0.17, 0.08, 0.7, 0xc4372a],
        [-0.1, 0.19, 0.55, 0x9a6a3c],
      ]) {
        cone(g, x, 0, z, 0.03 * s, 0.022 * s, 0.14 * s, 6, 0xeee6d6)
        cone(g, x, 0.12 * s, z, 0.09 * s, 0.055 * s, 0.035 * s, 8, k)
        cone(g, x, 0.155 * s, z, 0.055 * s, 0.01, 0.025 * s, 8, k)
      }
    }),
  }
  const FAR = { tall: 32, reed: 55, fern: 32, wild: 35, petals: 46, lily: 58, rock: 70, log: 75, stump: 65, shroom: 19 }
  for (const k in M) field.kind(k, [[M[k], 0, FAR[k], ['rock', 'log'].includes(k)]], PM)
  // ---------- benches, bins and flower tubs on the wide pavements of the town
  for (const [h, , w, soft, q] of T.roads) {
    if (soft || !['secondary', 'tertiary', 'residential'].includes(h)) continue
    const p = V2(q)
    let s0 = 20
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1],
        b = p[i],
        l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]
      let s = s0
      for (; s < l; s += 70) {
        const c = [a[0] + u[0] * s, a[1] + u[1] * s]
        if (hypot(c[0], c[1]) > 900 || hypot(c[0] - 40, c[1]) < 90) continue
        const e = rnd() < 0.5 ? 1 : -1,
          P = (o, t = 0) => [c[0] - u[1] * o * e + u[0] * t, c[1] + u[0] * o * e + u[1] * t],
          m = P(w / 2 + 2.3)
        if (free(...m) || !free(...P(w / 2 + 3.6)) || nearest(...m)[0] < 1.6) continue
        const f = Math.atan2(u[0] * e, -u[1] * e) - PI / 2,
          r = P(w / 2 + 2.35, 1.4),
          y = height(...m) + 0.15
        put('bench', ...m, mk(m[0], y, m[1], -f + PI, 1), [1, 1, 1])
        put('bin', ...r, mk(r[0], height(...r) + 0.15, r[1], -f, 0.7), [0.25, 0.32, 0.28])
      }
      s0 = s - l
    }
  }
}

// Keep the inner patch when looking down. Other slices follow the horizontal view cone.
export function grassPatch(step, inner, outer, blades = 2) {
  if (!(step > 0 && inner >= 0 && outer > inner && outer / step <= 512 && Number.isInteger(blades) && blades > 0 && blades <= 16))
    throw new RangeError('Grass dimensions')
  const positions = [],
    indices = [],
    slices = Array.from({ length: 13 }, () => [])
  const shape = inner
    ? [
        [-1, 0],
        [1, 0],
        [0, 1],
      ]
    : [
        [-1, 0],
        [1, 0],
        [-0.64, 0.6],
        [0.64, 0.6],
        [0, 1],
      ]
  for (let b = 0; b < blades; b++) {
    const start = positions.length / 3
    for (const [x, y] of shape) positions.push(x, y, b)
    for (let i = 0; i < shape.length - 2; i++) {
      const n = start + i
      if (i % 2) indices.push(n, n + 2, n + 1)
      else indices.push(n, n + 1, n + 2)
    }
  }
  const n = Math.ceil(outer / step)
  for (let x = -n; x <= n; x++)
    for (let z = -n; z <= n; z++) {
      const d = Math.hypot(x, z) * step
      if (d >= outer || d < inner - step) continue
      const k = d < 5 ? 12 : Math.floor(((Math.atan2(z, x) + Math.PI) * 6) / Math.PI) % 12
      slices[k].push(x, z)
    }
  return { positions, indices, slices }
}
export function faceGrass(rings, cam, heading) {
  const fwd = cam.getWorldDirection(heading),
    k = Math.min(1, Math.hypot(fwd.x, fwd.z))
  const margin = Math.atan(Math.tan((cam.fov * Math.PI) / 360) * Math.max(1, cam.aspect)) + Math.acos(k) + 0.53
  const cutoff = Math.cos(Math.min(Math.PI, margin)) * k
  for (const ring of rings)
    if (ring.userData?.aim) ring.userData.aim(fwd, cutoff)
    else
      for (const m of ring.children) {
        const dir = m.userData.dir
        m.visible = !dir || dir[0] * fwd.x + dir[1] * fwd.z >= cutoff
      }
}

// Concatenate only sectors in front of the camera into a single draw per ring.
export function grassRing(T, geometry, material, slices) {
  const cells = new T.InstancedBufferAttribute(new Int16Array(slices.reduce((n, a) => n + a.length, 0)), 2).setUsage(
    T.DynamicDrawUsage
  )
  geometry.setAttribute('cell', cells)
  geometry.instanceCount = 0
  const m = new T.Mesh(geometry, material)
  // Shader moves the patch in world space. Static geometry bounds would be wrong.
  m.frustumCulled = m.matrixAutoUpdate = false
  m.receiveShadow = true
  const parts = slices.map((v, i) => {
    const a = ((i + 0.5) * Math.PI) / 6 - Math.PI
    return { data: new Int16Array(v), x: Math.cos(a), z: Math.sin(a) }
  })
  let last = -1
  m.userData.aim = (dir, cutoff) => {
    let mask = 0,
      n = 0
    parts.forEach((s, i) => {
      if (i === 12 || s.x * dir.x + s.z * dir.z >= cutoff) mask |= 1 << i
    })
    if (mask === last) return
    last = mask
    parts.forEach((s, i) => {
      if (mask & (1 << i)) {
        cells.array.set(s.data, n)
        n += s.data.length
      }
    })
    geometry.instanceCount = n / 2
    cells.clearUpdateRanges()
    if (n) {
      cells.addUpdateRange(0, n)
      cells.needsUpdate = true
    }
  }
  return m
}
