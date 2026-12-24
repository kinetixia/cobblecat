// The two small pieces of the PMTiles format that are needed to find one tile.
// Position of a tile along the curve that orders tiles in a PMTiles file.
export function tileId(z, x, y) {
  let id = (4 ** z - 1) / 3
  for (let s = 2 ** (z - 1); s >= 1; s /= 2) {
    const rx = x >= s ? 1 : 0, ry = y >= s ? 1 : 0
    id += s * s * ((3 * rx) ^ ry); x -= rx * s; y -= ry * s
    if (!ry) [x, y] = rx ? [s - 1 - y, s - 1 - x] : [y, x]
  }
  return id
}
export function directory(bytes) {
  let at = 0
  const num = () => { let v = 0, k = 1, b; do { b = bytes[at++]; v += (b & 127) * k; k *= 128 } while (b > 127); return v }
  const n = num(), out = Array.from({ length: n }, () => ({}))
  let id = 0
  for (const e of out) e.id = id += num()
  for (const e of out) e.run = num()
  for (const e of out) e.length = num()
  out.forEach((e, i) => { const v = num(); e.offset = v ? v - 1 : out[i - 1].offset + out[i - 1].length })
  return out
}
