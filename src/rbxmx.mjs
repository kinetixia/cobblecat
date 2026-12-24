// Writes a Roblox model file. Studio opens it with Insert from File; nothing is uploaded.
const MATERIAL = { SmoothPlastic: 272, Wood: 512, WoodPlanks: 528, Concrete: 816, Granite: 832, Brick: 848, Cobblestone: 880, Limestone: 820, Pavement: 836, Metal: 1088, Fabric: 1312, Asphalt: 1376, Glass: 1568, ClayRoofTiles: 2307, Plaster: 2310 }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
const f = v => String(+v.toFixed(5))
const attributes = o => {
  const b = [], u32 = n => { const x = Buffer.alloc(4); x.writeUInt32LE(n); b.push(x) }, str = s => { const x = Buffer.from(String(s)); u32(x.length); b.push(x) }
  u32(Object.keys(o).length)
  for (const [k, v] of Object.entries(o)) { str(k); b.push(Buffer.from([2])); str(v) }
  return Buffer.concat(b).toString('base64')
}
export class Model {
  constructor(scale) { this.k = scale; this.out = []; this.n = 0; this.parts = 0 }
  open(cls, props) { this.out.push(`<Item class="${cls}" referent="R${this.n++}"><Properties>${props}</Properties>`) }
  close() { this.out.push('</Item>') }
  group(cls, name, attrs, fill) { this.open(cls, `<string name="Name">${esc(name)}</string>${attrs ? `<BinaryString name="AttributesSerialize">${attributes(attrs)}</BinaryString>` : ''}`); fill(); this.close() }
  part(p) {
    const k = this.k, v = ([x, y, z]) => [x, z, -y], [X, Y, Z] = v(p.at).map(q => q * k), r = v(p.right), u = v(p.up), b = v(p.back), c = parseInt(p.color.slice(1), 16)
    if (!(p.material in MATERIAL)) throw new Error(`Unknown material ${p.material}`)
    const bool = (n, q) => `<bool name="${n}">${q}</bool>`
    this.parts++
    this.open(p.wedge ? 'WedgePart' : 'Part', `<string name="Name">${esc(p.name)}</string>${bool('Anchored', true)}${bool('CanCollide', p.collide !== false)}${bool('CanTouch', false)}${bool('CastShadow', p.shadow !== false)}` +
      `<CoordinateFrame name="CFrame"><X>${f(X)}</X><Y>${f(Y)}</Y><Z>${f(Z)}</Z>${[0, 1, 2].map(i => [r, u, b].map((q, j) => `<R${i}${j}>${f(q[i])}</R${i}${j}>`).join('')).join('')}</CoordinateFrame>` +
      `<Color3uint8 name="Color3uint8">${(0xff000000 + c) >>> 0}</Color3uint8><token name="Material">${MATERIAL[p.material]}</token>${p.reflect ? `<float name="Reflectance">${p.reflect}</float>` : ''}<token name="TopSurface">0</token><token name="BottomSurface">0</token>` +
      `<Vector3 name="size"><X>${f(p.size[0] * k)}</X><Y>${f(p.size[1] * k)}</Y><Z>${f(p.size[2] * k)}</Z></Vector3>`)
    if (p.text) {
      // Face 2 is Back, the side that looks away from the wall.
      this.open('SurfaceGui', `<string name="Name">Sign</string><token name="Face">2</token><token name="SizingMode">1</token><float name="PixelsPerStud">50</float><float name="LightInfluence">1</float>`)
      const light = parseInt(p.color.slice(1, 3), 16) > 150, q = light ? 0.12 : 0.92
      this.open('TextLabel', `<string name="Name">Text</string><string name="Text">${esc(p.text)}</string><bool name="TextScaled">true</bool><float name="BackgroundTransparency">1</float><Color3 name="TextColor3"><R>${q}</R><G>${q}</G><B>${q * 0.94}</B></Color3><UDim2 name="Position"><XS>0.05</XS><XO>0</XO><YS>0.14</YS><YO>0</YO></UDim2><UDim2 name="Size"><XS>0.9</XS><XO>0</XO><YS>0.72</YS><YO>0</YO></UDim2><Font name="FontFace"><Family><url>rbxasset://fonts/families/Merriweather.json</url></Family><Weight>700</Weight><Style>Normal</Style></Font>`)
      this.close(); this.close()
    }
    if (p.light) { this.open('PointLight', `<string name="Name">Light</string><bool name="Enabled">false</bool><float name="Range">${f(12 * k)}</float><float name="Brightness">1.2</float><Color3 name="Color"><R>1</R><G>0.86</G><B>0.66</B></Color3>`); this.close() }
    this.close()
  }
  toString() { return `<roblox version="4">${this.out.join('')}</roblox>\n` }
}
