import { preview } from 'vite'
import fs from 'node:fs'

// 仅用于局域网 HTTP 的本地体验。浏览器在非安全上下文里不提供 randomUUID。
// 只改返回的 HTML，不改硬盘上的构建文件、离线包或学习逻辑。
const { directory } = JSON.parse(
  fs.readFileSync('.competition-local/releases/release-check.json'),
)
const host = process.argv[2]
if (!host) throw Error('请传入本机局域网地址')
const shim = `<script>
if (!crypto.randomUUID) crypto.randomUUID = function () {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  return Array.from(bytes, (b, i) => ([4,6,8,10].includes(i) ? '-' : '') + b.toString(16).padStart(2,'0')).join('')
}
</script>`
const html = fs
  .readFileSync(directory + '/index.html', 'utf8')
  .replace('<head>', '<head>' + shim)
const server = await preview({
  configFile: false,
  build: { outDir: directory },
  preview: { host, port: 4375, strictPort: true },
  plugins: [
    {
      name: 'wortly-lan',
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!['/', '/index.html'].includes(req.url.split('?')[0]))
            return next()
          res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
          })
          res.end(html)
        })
      },
    },
  ],
})
server.printUrls()
