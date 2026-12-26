import * as T from 'three'

// Local coordinates. A separate scene keeps the exterior out of the draw list.
export function room(place) {
  const scene = new T.Scene(),
    obstacles = []
  const width = Math.max(5, Math.min(14, Math.sqrt(place.area || 64))),
    w = width / 2
  const mesh = new T.BoxGeometry(),
    parts = []
  const box = (x, y, z, a, b, c, color, solid = false) => {
    parts.push({ x, y, z, a, b, c, color })
    if (solid) obstacles.push({ x, z, a: a / 2 + 0.32, c: c / 2 + 0.32 })
  }
  box(0, -0.1, 0, width, 0.2, width, 0x816451)
  box(0, 3.3, 0, width, 0.2, width, 0xeee6d4)
  for (const s of [-1, 1]) {
    box(w * s, 1.6, 0, 0.14, 3.2, width, 0x527378)
    box(0, 1.6, w * s, width, 3.2, 0.14, 0xd1bd96)
    if (place.kind === 'bank') {
      box(s * (w - 0.38), 0.95, 0, 0.64, 1.9, 1.1, 0x353c49, true)
      box(s * (w - 0.7), 1.4, 0, 0.08, 0.56, 0.77, 0x75b5c3)
      box(s * (w - 0.74), 1, 0, 0.18, 0.1, 0.48, 0xb7af97)
      continue
    }
    if (place.kind === 'home') {
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 5; i++) {
          box(s * (w - 0.16), 0.84 + j * 0.29, (i - 2) * 0.41, 0.2, 0.26, 0.38, 0x476066, true)
          box(s * (w - 0.27), 0.87 + j * 0.29, (i - 2) * 0.41, 0.025, 0.04, 0.27, 0xd7b779)
        }
      continue
    }
    box(s * (w - 0.54), 1, 0, 0.85, 2, width * 0.57, 0x30271e, true)
    for (let i = 0; i < 5; i++) {
      box(s * (w - 0.5), 0.44 * i, 0, 1, 0.05, width * 0.57, 0xad8064)
      for (let j = -4; j <= 4; j++)
        box(
          s * (w - 0.8),
          0.44 * i + 0.2,
          j * width * 0.058,
          0.46,
          0.32,
          0.23,
          [0xd3a963, 0x839781, 0xb85f44][(j + 4 + i) % 3]
        )
    }
  }
  box(0, 1.1, w - 0.08, 1.32, 2.2, 0.12, 0x4c3730)
  if (place.kind === 'home') {
    for (let i = 0; i < 10; i++) {
      const y = (i + 1) * 0.165
      box(0, y / 2, -w + 0.2 + (9 - i) * 0.26, 1.7, y, 0.27, 0x857867)
    }
  } else {
    box(0, 0.51, -w + 1.35, width * 0.53, 1.02, 0.65, 0x4b3938, true)
    box(0, 1.05, -w + 1.35, width * 0.55, 0.08, 0.72, 0xcc955b)
  }
  const furniture = new T.InstancedMesh(mesh, new T.MeshStandardMaterial({ roughness: 0.72 }), parts.length)
  const mat = new T.Matrix4(),
    color = new T.Color()
  parts.forEach(({ x, y, z, a, b, c, color: tint }, i) => {
    furniture.setMatrixAt(i, mat.makeScale(a, b, c).setPosition(x, y, z))
    furniture.setColorAt(i, color.setHex(tint))
  })
  scene.add(furniture)
  const lamp = new T.PointLight(0xffdfae, 55, 18)
  lamp.position.set(0, 2.8, 0)
  scene.add(lamp, new T.HemisphereLight(0xfff0da, 0xa39da2, 1.25))
  return {
    scene,
    start: new T.Vector3(0, 1.65, w - 1),
    height(x, z) {
      if (place.kind !== 'home' || Math.abs(x) > 0.85) return 0
      const stair = Math.round((z + w - 0.2) / 0.26)
      return stair >= 0 && stair < 10 ? (10 - stair) * 0.165 : 0
    },
    canMove(x, z) {
      return (
        Math.max(Math.abs(x), Math.abs(z)) < w - 0.4 &&
        !obstacles.some((o) => Math.abs(o.x - x) < o.a && Math.abs(o.z - z) < o.c)
      )
    },
    dispose() {
      furniture.dispose()
      mesh.dispose()
      scene.traverse((o) => o.material?.dispose())
    },
  }
}
