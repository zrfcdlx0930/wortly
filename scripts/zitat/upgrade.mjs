import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const [base, latest] = process.argv.slice(2)
let root = base
const server = createServer(async (req, res) => {
  const file =
    new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html'
  if (!/^[\w./-]+$/.test(file) || file.includes('..'))
    return res.writeHead(404).end()
  const mime = {
    '.js': 'text/javascript',
    '.html': 'text/html',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.txt': 'text/plain',
    '.webmanifest': 'application/manifest+json',
  }
  const data = await readFile(path.join(root, file)).catch(() => null)
  if (!data) return res.writeHead(404).end()
  res
    .writeHead(200, {
      'Content-Type': mime[path.extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    .end(data)
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
const url = 'http://127.0.0.1:' + server.address().port
const browser = await chromium.launch()
try {
  const ctx = await browser.newContext()
  const p = await ctx.newPage()
  const snapshot = () =>
    p.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const req = indexedDB.open('wortly-learning-v1')
          req.onerror = () => reject(req.error)
          req.onsuccess = () => {
            const db = req.result
            const state = db
              .transaction('state')
              .objectStore('state')
              .get('root')
            state.onsuccess = () => resolve(state.result)
            db.close()
          }
        }),
    )
  await p.goto(url + '/#/learn')
  await p.evaluate(() => navigator.serviceWorker.ready)
  await p.reload()
  await p.getByRole('button', { name: '开始本组学习' }).click()
  await p.getByRole('button', { name: '直接测试' }).waitFor()
  const before = await snapshot()
  const entry = () =>
    p.locator('script[type=module][src]').first().getAttribute('src')
  const old = await entry()
  console.log('旧版进行中', old, before.revision, before.session.phase)
  root = latest
  await p.evaluate(async () => {
    const r = await navigator.serviceWorker.getRegistration()
    await r.update()
  })
  await p.getByRole('button', { name: '更新', exact: true }).click()
  await p.waitForFunction(
    (prev) =>
      document
        .querySelector('script[type=module][src]')
        ?.getAttribute('src') !== prev,
    old,
  )
  await p.getByRole('button', { name: '直接测试' }).waitFor()
  assert.deepEqual(await snapshot(), before)
  console.log('切换后进度相同', await entry())
  await ctx.setOffline(true)
  await p.reload()
  await p.getByRole('button', { name: '直接测试' }).waitFor()
  assert.deepEqual(await snapshot(), before)
  await p.goto(url + '/#/')
  await p.locator('.zitat-open').click()
  await p.locator('.zitat-sheet a').waitFor()
  assert.deepEqual(await snapshot(), before)
  console.log('断网重载并打开译注后，IndexedDB 学习快照逐字段一致')
} finally {
  await browser.close()
  server.close()
}
