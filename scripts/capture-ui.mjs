import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { setTimeout } from 'node:timers/promises'

// 只截取真实生产页面；前后两组使用相同视口、字体与缓存提示处理方式。
const phase = process.argv[2]
if (!['before', 'after'].includes(phase))
  throw new Error('请指定 before 或 after')
const output = `docs/ui-optimization/${phase}`
await mkdir(output, { recursive: true })
const baseURL = 'http://127.0.0.1:4180'
const server = spawn(
  process.execPath,
  [
    'node_modules/vite/bin/vite.js',
    'preview',
    '--host',
    '127.0.0.1',
    '--port',
    '4180',
    '--strictPort',
  ],
  { windowsHide: true, stdio: 'pipe' },
)
let serverError = ''
server.stderr.on('data', (chunk) => {
  serverError += chunk
})
let browser
try {
  let ready = false
  for (let attempt = 0; attempt < 40; attempt++) {
    if (server.exitCode !== null)
      throw new Error(serverError || '预览服务未能启动')
    try {
      ready = (await fetch(baseURL)).ok
    } catch {
      /* 服务尚未启动，短暂等待。 */
    }
    if (ready) break
    await setTimeout(250)
  }
  if (!ready) throw new Error('预览服务启动超时')
  browser = await chromium.launch()
  const results = []
  for (const [width, height] of [
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [320, 844],
    [390, 844],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    await page.goto(baseURL)
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
      await document.fonts.ready
    })
    await page
      .getByRole('button', { name: '知道了' })
      .waitFor({ timeout: 2000 })
      .catch(() => {})
    for (const route of ['/', '/library', '/records', '/settings', '/demo']) {
      await page.goto(`${baseURL}/#${route}`)
      await page.getByRole('heading', { level: 1 }).waitFor()
      await page.evaluate(() => document.fonts.ready)
      if (await page.getByRole('button', { name: '知道了' }).isVisible())
        await page.getByRole('button', { name: '知道了' }).click()
      const name = route === '/' ? 'home' : route.slice(1)
      const capture = async (suffix) => {
        await page.evaluate(() => {
          if (document.activeElement instanceof HTMLElement)
            document.activeElement.blur()
          window.scrollTo(0, 0)
          document.querySelector('main').scrollTo(0, 0)
        })
        await page.screenshot({
          path: `${output}/${width}x${height}-${suffix}.png`,
        })
        results.push(
          await page.evaluate(
            ({ name, width, height }) => ({
              page: name,
              width,
              height,
              documentHeight: document.documentElement.scrollHeight,
              documentWidth: document.documentElement.scrollWidth,
              mainScrollHeight: document.querySelector('main').scrollHeight,
              mainClientHeight: document.querySelector('main').clientHeight,
              contentBottom: Math.round(
                document
                  .querySelector('main')
                  .lastElementChild.getBoundingClientRect().bottom,
              ),
              navigationTop:
                document.querySelector('.bottom-nav')?.getBoundingClientRect()
                  .top ?? null,
            }),
            { name: suffix, width, height },
          ),
        )
      }
      await capture(name)
      if (width === 1366 && ['home', 'records'].includes(name))
        await page.screenshot({
          path: `${output}/${width}x${height}-${name}-full.png`,
          fullPage: true,
        })
      if (route === '/demo') {
        await page.getByRole('button', { name: '翻卡查看释义' }).click()
        await page.getByText('看看基础语法').click()
        await page.getByRole('button', { name: '还没记住' }).click()
        await capture('demo-back')
      }
    }
    await context.close()
  }
  await writeFile(
    `${output}/metrics.json`,
    JSON.stringify(results, null, 2) + '\n',
  )
  console.log(
    JSON.stringify(
      results.filter((item) => ['home', 'records'].includes(item.page)),
      null,
      2,
    ),
  )
} finally {
  await browser?.close()
  server.kill()
}
