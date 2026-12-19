import { chromium } from 'playwright'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'

const [target, name, dir = 'dist', baseline] = process.argv.slice(2)
const browser = await chromium.launch()
const info = await browser.newBrowserCDPSession()
const files = fs
  .readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
const bytes = (items) =>
  items.reduce((n, f) => n + fs.statSync(f.parentPath + '/' + f.name).size, 0)
const report = {
  version: browser.version(),
  time: new Date(),
  build: JSON.parse(fs.readFileSync(dir + '/release-info.json')).buildId,
  total: bytes(files),
  noAudio: bytes(files.filter((f) => !f.name.endsWith('.mp3'))),
  runs: [],
  samples: [],
}
function save() {
  fs.writeFileSync(
    'docs/zitat/' + name + '.json',
    JSON.stringify(report, null, 2) + '\n',
  )
}
async function memory(cdp) {
  await cdp.send('HeapProfiler.collectGarbage')
  const { usedSize } = await cdp.send('Runtime.getHeapUsage')
  const { nodes, jsEventListeners } = await cdp.send('Memory.getDOMCounters')
  // 唯一页面的渲染进程合计，包含浏览器的预备渲染进程。
  const ids = (await info.send('SystemInfo.getProcessInfo')).processInfo
    .filter((p) => p.type === 'renderer')
    .map((p) => p.id)
  const values = execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      'Get-Process -Id ' +
        ids.join(',') +
        ' -ErrorAction SilentlyContinue | ForEach-Object { $_.WorkingSet64 }',
    ],
    { windowsHide: true, encoding: 'utf8' },
  )
  return {
    usedSize,
    nodes,
    jsEventListeners,
    renderers: ids.length,
    workingSet: values
      .trim()
      .split(/\s+/)
      .reduce((a, b) => a + Number(b), 0),
  }
}
// 指定对照站点时逐轮交换顺序，复核启动时间，驻留测试仍在单版模式进行。
if (baseline)
  report.baseline = (
    await (await fetch(baseline + '/release-info.json')).json()
  ).buildId
for (let round = 0; round < 5; round++) {
  const order = baseline ? [baseline, target] : [target]
  for (const url of round % 2 ? order.reverse() : order) {
    for (const slow of [false, true]) {
      const ctx = await browser.newContext({
        viewport: { width: 390, height: 844 },
      })
      await ctx.addInitScript(() => {
        const m = (window.timings = { cls: 0 })
        for (const type of ['largest-contentful-paint', 'layout-shift'])
          new PerformanceObserver((list) => {
            for (const e of list.getEntries())
              if (type === 'layout-shift') {
                if (!e.hadRecentInput) m.cls += e.value
              } else m.lcp = e.startTime
          }).observe({ type, buffered: true })
        function tick() {
          const el = document.querySelector(
            'main[aria-busy=false] .daily-card .button',
          )
          if (el) {
            const r = el.getBoundingClientRect()
            if (
              el.contains(
                document.elementFromPoint(
                  r.x + r.width / 2,
                  r.y + r.height / 2,
                ),
              )
            ) {
              m.ready = performance.now()
              return
            }
          }
          requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
      for (const mode of slow ? ['slow'] : ['cold', 'warm', 'offline']) {
        const p = await ctx.newPage(),
          cdp = await ctx.newCDPSession(p)
        await cdp.send('Performance.enable')
        if (slow)
          await cdp.send('Network.emulateNetworkConditions', {
            offline: false,
            latency: 150,
            downloadThroughput: 200000,
            uploadThroughput: 90000,
          })
        if (mode === 'offline') await ctx.setOffline(true)
        await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 })
        await p.waitForFunction(() => window.timings.ready, null, {
          timeout: 90000,
        })
        await p.waitForTimeout(1500)
        const record = await p.evaluate(() => {
          const all = [
            ...performance.getEntriesByType('navigation'),
            ...performance
              .getEntriesByType('resource')
              .filter((e) => e.name.startsWith('http')),
          ]
          const early = all.filter((e) => e.startTime <= window.timings.ready)
          const sum = (items) => items.reduce((a, e) => a + e.transferSize, 0)
          return {
            ...window.timings,
            fcp: performance.getEntriesByName('first-contentful-paint')[0]
              ?.startTime,
            requests: early.length,
            bytes: sum(early),
            totalRequests: all.length,
            transfer: sum(all),
            files: all.map((e) => [
              new URL(e.name).pathname,
              Math.round(e.startTime),
              e.transferSize,
            ]),
          }
        })
        const metrics = (await cdp.send('Performance.getMetrics')).metrics
        record.js =
          1000 * metrics.find((x) => x.name === 'ScriptDuration').value
        record.heap = metrics.find((x) => x.name === 'JSHeapUsedSize').value
        await p.evaluate(() => navigator.serviceWorker.ready)
        const usage = await cdp.send('Storage.getUsageAndQuota', {
          origin: new URL(url).origin,
        })
        record.cache = usage.usageBreakdown.find(
          (x) => x.storageType === 'cache_storage',
        )?.usage
        report.runs.push({
          round,
          mode,
          ...(baseline
            ? { variant: url === baseline ? 'before' : 'final' }
            : {}),
          ...record,
          ...(baseline ? {} : await memory(cdp)),
        })
        console.log(round, mode, record.ready, record.cache)
        save()
        if (!baseline && round === 4 && mode === 'offline') {
          const start = Date.now()
          const sample = async (trips) => {
            report.samples.push({
              trips,
              elapsed: Date.now() - start,
              ...(await memory(cdp)),
            })
            save()
          }
          await sample(0)
          for (let n = 1; n <= 30; n++) {
            const quote = p.locator('.zitat-open')
            if (await quote.count()) {
              await quote.click()
              await p.locator('.zitat-sheet a').waitFor()
              await p.keyboard.press('Escape')
            }
            await p.locator('.home-library-entry').click()
            await p.locator('.published-count').first().waitFor()
            await p.goBack()
            await p.locator('.daily-card').waitFor()
            await p.waitForTimeout(350)
            if (n % 10 === 0) await sample(n)
          }
          for (let i = 0; i < 5; i++) {
            await p.waitForTimeout(60000)
            await sample(30)
          }
        }
        await p.close()
      }
      await ctx.close()
    }
  }
}
await browser.close()
