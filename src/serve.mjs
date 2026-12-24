// A small server for this computer only. Browsers do not load models from a double-clicked file.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, sep } from 'node:path'

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.glb': 'model/gltf-binary' }
export async function serve(dir, port) {
  if (!(await stat(join(dir, 'index.html')).catch(() => null))) throw new Error('No web version yet. Run build --for web first.')
  const server = createServer(async (req, res) => {
    try {
      const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)), file = join(dir, path.endsWith(sep) ? 'index.html' : path), type = TYPES[extname(file)]
      if (!file.startsWith(dir + sep) || !type) throw new Error('no')
      const body = await readFile(file); res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body)
    } catch { res.writeHead(404); res.end('Not found') }
  })
  await new Promise((ok, no) => server.once('error', no).listen(port, '127.0.0.1', ok))
  if (!port) server.unref() // a test does not wait for it
  return `http://localhost:${server.address().port}/`
}
