import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { resolve, extname } from 'node:path'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { community } from './community.js'

// Serve the reviewed build alone, without the source tree or Vite middleware.
const root = resolve(import.meta.dirname, '..')
const port = Number(process.argv[3] || 8788)
const directory = resolve(process.env.SKYCLUB_DATA || resolve(root, '../.skyclub-review'))
const control = resolve(directory, 'preview-' + port + '.state')
if (process.argv[2] === '--stop') {
  if (existsSync(control)) writeFileSync(control, 'stop')
  console.log('LAN preview stop requested.')
  process.exit(0)
}
const local = Object.entries(networkInterfaces())
  .flatMap(([name, list]) => list.map((ip) => ({ ...ip, name })))
  .filter(
    (ip) =>
      !ip.internal && ip.family === 'IPv4' && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip.address),
  )
const card = process.argv[2]
  ? local.find((v) => v.address === process.argv[2])
  : local.find((v) => !/vEthernet|virtual|vmware|vpn|wsl|docker/i.test(v.name))
if (!card) throw Error('Private network address not found. Connect to your LAN first.')
const host = card.address,
  endpoint = host + ':' + port
const numeric = (ip) => ip.split('.').reduce((n, d) => (n << 8) + Number(d), 0)
const mask = numeric(card.netmask)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
}
const files = new Map()
function cache(path, prefix) {
  for (const item of readdirSync(path, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.isSymbolicLink()) continue
    const abs = resolve(path, item.name),
      key = prefix + '/' + item.name
    if (item.isDirectory()) cache(abs, key)
    else if (item.isFile() && types[extname(item.name)])
      files.set(key, { body: readFileSync(abs), type: types[extname(item.name)] })
  }
}
cache(resolve(root, 'dist'), '')
if (!files.has('/index.html')) throw Error('Run npm run build first.')
files.set('/', files.get('/index.html'))
mkdirSync(directory, { recursive: true })
const api = community(directory)
const server = createServer({ requestTimeout: 15000, headersTimeout: 10000 }, (req, res) => {
  const reject = (n) => {
    res.writeHead(n)
    res.end()
  }
  if (req.headers.host !== endpoint || (numeric(req.socket.remoteAddress) & mask) !== (numeric(host) & mask))
    return reject(403)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'same-origin')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Cache-Control', 'no-cache')
  const path = req.url.split('?')[0]
  if (path === '/api/community') return api(req, res, () => reject(404))
  if (!['GET', 'HEAD'].includes(req.method)) return reject(405)
  const file = files.get(path)
  if (!file) return reject(404)
  const { body, type } = file
  let first = 0,
    last = body.length - 1
  res.setHeader('Content-Type', type)
  res.setHeader('Accept-Ranges', 'bytes')
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range)
  if (range) {
    first = Number(range[1])
    if (range[2]) last = Math.min(last, Number(range[2]))
    if (first > last) return reject(416)
    res.statusCode = 206
    res.setHeader('Content-Range', `bytes ${first}-${last}/${body.length}`)
  }
  res.setHeader('Content-Length', last - first + 1)
  res.end(req.method === 'HEAD' ? undefined : body.subarray(first, last + 1))
})
server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? 'Preview already running on ' + endpoint : e.message)
  process.exit(1)
})
server.listen(port, host, () => {
  const token = randomUUID()
  writeFileSync(control, token)
  console.log('Skyclub LAN preview   http://' + endpoint + '/')
  console.log('Press Ctrl+C or run stop-lan.bat to stop.')
  // Local signal only. No HTTP route can control the server.
  const check = setInterval(() => {
    if (!existsSync(control) || readFileSync(control, 'utf8') !== token) {
      clearInterval(check)
      server.close()
      server.closeAllConnections()
    }
  }, 600)
  check.unref()
})
