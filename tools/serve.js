import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff': 'font/woff',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.csv': 'text/csv',
  '.txt': 'text/plain',
}
const port = Number(process.env.PORT || 4173)
createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost/')
    if (pathname === '/index.html') return res.writeHead(307, { location: '/' }).end()
    const file = pathname === '/' ? 'index.html' : pathname === '/repair' ? 'repair.html' : pathname.slice(1)
    if (!/^[a-zA-Z0-9._/-]+$/.test(file) || file.includes('..')) return res.writeHead(400).end()
    const data = await readFile('dist/' + file)
    res
      .writeHead(200, {
        'Content-Type': types[extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
      })
      .end(data)
  } catch {
    res.writeHead(404).end()
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
