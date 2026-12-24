// Puts glTF content and its numbers into one binary file.
export function pack(content, bin, size) {
  const json = Buffer.from(JSON.stringify(content)), j = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]), head = Buffer.alloc(20), mid = Buffer.alloc(8), total = 20 + j.length + (size ? 8 + size : 0)
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(total, 8); head.writeUInt32LE(j.length, 12); head.writeUInt32LE(0x4e4f534a, 16); mid.writeUInt32LE(size, 0); mid.writeUInt32LE(0x004e4942, 4)
  return Buffer.concat(size ? [head, j, mid, ...bin] : [head, j])
}
