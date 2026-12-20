import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const p = await browser.newPage({ serviceWorkers: 'block' })
  const cdp = await p.context().newCDPSession(p)
  await cdp.send('Network.enable')
  let priority
  cdp.on('Network.requestWillBeSent', (e) => {
    if (e.request.url.includes('zitat-lines-'))
      priority = e.request.initialPriority
  })
  let start, finish
  const started = new Promise((r) => (start = r)),
    gate = new Promise((r) => (finish = r))
  await p.route('**/zitat-lines-*.txt', async (route) => {
    start()
    await gate
    await route.abort()
  })
  await p.goto(process.argv[2], { waitUntil: 'domcontentloaded' })
  await Promise.race([
    started,
    new Promise((_, r) => {
      const t = setTimeout(() => r(Error('没有收到原句请求')), 15000)
      t.unref()
    }),
  ])
  assert.equal(await p.locator('.zitat-words').count(), 0)
  await p.locator('.daily-card .button').click()
  await p.getByRole('button', { name: '开始本组学习' }).click()
  await p.getByRole('button', { name: '直接测试' }).waitFor()
  assert.equal(priority, 'Low')
  console.log('原句持续挂起时已进入第一张词卡。请求优先级', priority)
  finish()
  await p.waitForTimeout(100)
} finally {
  await browser.close()
}
