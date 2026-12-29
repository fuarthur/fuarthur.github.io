import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const formats = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.csv': 'text/csv',
  '.txt': 'text/plain',
  '.sql': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
}

export function serve() {
  const base = fileURLToPath(new URL('./public', import.meta.url))
  return createServer(async (req, res) => {
    try {
      let name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      if (name.endsWith('/')) name += 'index.html'
      const path = resolve(base, '.' + name)
      if (!path.startsWith(base + sep) || name.includes('/.')) return res.writeHead(403).end()
      const data = await readFile(path)
      res.writeHead(200, {
        'Content-Type': formats[extname(path)] ?? 'application/octet-stream',
        'Content-Length': data.length,
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
      })
      res.end(data)
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found')
    }
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const site = serve()
  site.listen(0, '127.0.0.1', () => {
    console.log('Open http://127.0.0.1:' + site.address().port + '/')
  })
}
