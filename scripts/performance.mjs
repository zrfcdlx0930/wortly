import { chromium } from 'playwright'
import fs from 'node:fs'
const [url, name] = process.argv.slice(2)
const browser = await chromium.launch()
const results = []
for (const slow of [false, true]) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
  })
  await ctx.addInitScript(() => {
    const now = () => Math.round(performance.now())
    const m = (window.measures = { cls: 0, opens: [], long: [] })
    for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask'])
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (type === 'layout-shift') {
            if (!e.hadRecentInput) m.cls += e.value
          } else if (type === 'longtask')
            m.long.push([Math.round(e.startTime), e.duration])
          else m.lcp = Math.round(e.startTime)
        }
      }).observe({ type, buffered: true })
    const open = indexedDB.open.bind(indexedDB)
    indexedDB.open = (...a) => {
      const t = now(),
        req = open(...a)
      req.addEventListener('success', () => m.opens.push([t, now() - t]))
      return req
    }
    const sw = navigator.serviceWorker,
      reg = sw.register.bind(sw)
    sw.register = async (...args) => {
      m.reg = now()
      const r = await reg(...args)
      m.registered = now()
      sw.ready.then(() => (m.cached = now()))
      return r
    }
    function frame() {
      if (document.querySelector('#startup-splash')) m.splash ??= now()
      else if (m.splash) m.gone ??= now()
      if (document.querySelector('main[aria-busy=false]')) m.main ??= now()
      const el = document.querySelector('main a[href],main button:enabled')
      if (
        m.main &&
        el &&
        el.getBoundingClientRect().width &&
        getComputedStyle(el).visibility === 'visible'
      ) {
        const rect = el.getBoundingClientRect()
        if (
          el.contains(
            document.elementFromPoint(
              rect.x + rect.width / 2,
              rect.y + rect.height / 2,
            ),
          )
        )
          m.interactive ??= now()
      }
      if (!m.interactive || document.querySelector('#startup-splash'))
        requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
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
    await p.waitForSelector('main[aria-busy=false]', { timeout: 90000 })
    await p.waitForTimeout(1300)
    const data = await p.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0],
        res = performance
          .getEntriesByType('resource')
          .filter((e) => e.name.startsWith('http'))
      return {
        ...window.measures,
        dns: n.domainLookupEnd - n.domainLookupStart,
        tcp: (n.secureConnectionStart || n.connectEnd) - n.connectStart,
        tls: n.secureConnectionStart
          ? n.connectEnd - n.secureConnectionStart
          : 0,
        ttfb: n.responseStart,
        fcp: performance.getEntriesByName('first-contentful-paint')[0]
          ?.startTime,
        requests: res.length + 1,
        bytes: [n, ...res].reduce((s, e) => s + e.transferSize, 0),
        files: res.map((e) => [
          new URL(e.name).pathname,
          Math.round(e.startTime),
          Math.round(e.duration),
          e.transferSize,
          e.encodedBodySize,
        ]),
      }
    })
    const metrics = (await cdp.send('Performance.getMetrics')).metrics
    data.scriptMs =
      metrics.find((x) => x.name === 'ScriptDuration').value * 1000
    data.compileMs =
      metrics.find((x) => x.name === 'V8CompileDuration')?.value * 1000
    if (mode === 'cold' || slow)
      await p
        .waitForFunction(() => window.measures.cached, null, { timeout: 60000 })
        .catch(() => {})
    Object.assign(data, await p.evaluate(() => window.measures))
    results.push({ mode, ...data })
    console.log(mode, data.interactive, data.bytes, data.cached)
    fs.writeFileSync(
      'docs/performance/' + name + '.json',
      JSON.stringify(results, null, 2) + '\n',
    )
    await p.close()
  }
  await ctx.close()
}
await browser.close()
