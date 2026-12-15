import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
const dir = process.argv[2] || '.'
const read = (file) => readFileSync(file, 'utf8')
const media = Object.fromEntries(
  readdirSync('dist/media').map((file) => {
    const ext = file.split('.').pop()
    const mime = ext === 'mp4' ? 'video/mp4' : 'image/' + ext
    return [file, 'data:' + mime + ';base64,' + readFileSync('dist/media/' + file).toString('base64')]
  }),
)
const licenses = read('node_modules/three/LICENSE')
let html = read('dist/index.html')
const jsPath = html.match(/<script[^>]+src="([^"]+)"/)[1]
const cssPath = html.match(/<link rel="stylesheet"[^>]+href="([^"]+)"/)[1]
const js = 'globalThis.skyMedia=' + JSON.stringify(media) + ';' + read('dist/' + jsPath)
html = html
  .replace(/<script type="module"[^>]+><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + read('dist/' + cssPath) + '</style>')
  .replace('./media/icon.png', media['icon.png'])
  .replace(
    '</body>',
    () =>
      '<!-- Three.js\n' +
      licenses +
      ' -->\n<script type="module">' +
      js.replaceAll('</script', '<\\/script') +
      '</script></body>',
  )
writeFileSync(resolve(dir, 'Skyclub-B-晴空群岛.html'), html)
