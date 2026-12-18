import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import test from 'node:test'
import { chromium } from 'playwright'
import lock from '../docs/achievement/release/lock.json' with { type: 'json' }

// 在正式构建完成后运行，直接检查待交付的文件。
const root = path.resolve('dist')
const worker = fs.readFileSync(path.join(root, 'sw.js'), 'utf8')
test('旧脚本可按原地址读取，新离线包仅包含当前资源', () => {
  assert.equal(Object.keys(lock.previous.assets).length, 9)
  for (const [file, hash] of Object.entries(lock.previous.assets)) {
    const bytes = fs.readFileSync(path.join(root, file))
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash)
    assert.equal(worker.includes(file), false)
  }
  assert.equal(Object.keys(lock.renewed).length, 12)
  for (const [url, revision] of Object.entries(lock.renewed)) {
    const digest = createHash('sha256')
      .update(fs.readFileSync(path.join(root, url)))
      .digest()
    assert.equal(digest.toString('hex'), revision)
    assert.ok(
      worker.includes(
        JSON.stringify({
          url,
          revision,
          integrity: 'sha256-' + digest.toString('base64'),
        }),
      ),
      url,
    )
  }
})

test(
  '词库误返回首页时拒绝安装，恢复正常后可断网学习',
  { timeout: 60000 },
  async (t) => {
    let broken = true
    const vocabulary = lock.order.find((file) =>
      file.startsWith('assets/beta-vocabulary-'),
    )
    const server = http.createServer((req, res) => {
      const file = new URL(req.url, 'http://localhost').pathname.slice(1)
      if (file === 'probe')
        return res
          .writeHead(200, { 'Content-Type': 'text/html' })
          .end('<title>缓存校验</title>')
      if (!file || file.includes('..') || !/^[\w./-]+$/.test(file))
        return res.writeHead(404).end()
      const target = path.join(
        root,
        broken && file === vocabulary ? 'index.html' : file,
      )
      const types = {
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.html': 'text/html',
        '.woff2': 'font/woff2',
        '.svg': 'image/svg+xml',
      }
      fs.readFile(target, (error, bytes) => {
        if (error) return res.writeHead(404).end()
        res
          .writeHead(200, {
            'Content-Type':
              types[path.extname(target)] ?? 'application/octet-stream',
            'Cache-Control': 'no-store',
          })
          .end(bytes)
      })
    })
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    t.after(() => server.close())
    const origin = 'http://127.0.0.1:' + server.address().port
    const browser = await chromium.launch()
    t.after(() => browser.close())
    const page = await browser.newPage()
    await page.goto(origin + '/probe')
    const install = () =>
      page.evaluate(async () => {
        const registration = await navigator.serviceWorker.register('/sw.js')
        const sw = registration.installing ?? registration.active
        return new Promise((resolve) => {
          function check() {
            if (sw.state === 'activated' || sw.state === 'redundant')
              resolve(sw.state)
          }
          sw.addEventListener('statechange', check)
          check()
        })
      })
    assert.equal(await install(), 'redundant')
    broken = false
    assert.equal(await install(), 'activated')
    await page.context().setOffline(true)
    await page.goto(origin + '/#/learn')
    await page.getByRole('button', { name: '开始本组学习' }).click()
    await page.getByRole('button', { name: '直接测试' }).waitFor()
  },
)
