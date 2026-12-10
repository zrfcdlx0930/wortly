import { chooseOption } from './select-option'
import { test, expect } from '@playwright/test'
import { createServer } from 'node:http'
import type { Server } from 'node:http'
import { readFile, mkdir, writeFile, mkdtemp } from 'node:fs/promises'
import path from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import type { LearningState } from '../src/domain/learning/model'

let server: Server, origin: string
test.use({ actionTimeout: 10000 })
test.beforeAll(async () => {
  const root = path.resolve('.competition-local/releases/friends-site')
  server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(
        new URL(request.url ?? '/', 'http://localhost').pathname,
      )
      const relative = pathname.startsWith('/wortly/')
        ? pathname.slice('/wortly'.length)
        : pathname
      const file = path.resolve(
        root,
        '.' + (relative === '/' ? '/index.html' : relative),
      )
      if (!file.startsWith(root + path.sep)) {
        response.writeHead(403).end()
        return
      }
      const mime: Record<string, string> = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.webmanifest': 'application/manifest+json',
        '.png': 'image/png',
        '.svg': 'image/svg+xml',
        '.woff2': 'font/woff2',
        '.txt': 'text/plain; charset=utf-8',
      }
      response
        .writeHead(200, {
          'Content-Type':
            mime[path.extname(file)] ?? 'application/octet-stream',
          'Cache-Control': 'no-cache',
          'X-Content-Type-Options': 'nosniff',
          'X-Robots-Tag': 'noindex, nofollow',
        })
        .end(await readFile(file))
    } catch {
      response.writeHead(404).end()
    }
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('本地端口不可用')
  origin = `http://127.0.0.1:${address.port}`
})
test.afterAll(async () => {
  if (server)
    await new Promise<void>((resolve) => {
      server.closeIdleConnections()
      server.close(() => resolve())
    })
})

test('朋友测试包：根目录与子路径直接访问、刷新、离线导航、清单与安装条件', async ({
  playwright,
}, info) => {
  test.setTimeout(60000)
  const parent = path.resolve('.competition-local/pwa-profiles')
  await mkdir(parent, { recursive: true })
  const profile = await mkdtemp(
    path.join(parent, 'compat-' + info.project.name + '-'),
  )
  // 安装能力必须用普通专用资料检查；无痕模式会被浏览器明确拒绝。
  const context = await playwright.chromium.launchPersistentContext(profile, {
    channel: info.project.name === 'chromium' ? undefined : info.project.name,
    headless: true,
    args: ['--disable-background-mode'],
  })
  const browser = context.browser()!,
    page = context.pages()[0] ?? (await context.newPage())
  try {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const prefix of ['/', '/wortly/']) {
      const url = origin + prefix
      await page.goto(url + '#/competition')
      await expect(
        page.getByRole('heading', { name: '比赛与开发演示' }),
      ).toBeVisible()
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready
      })
      await page.reload()
      await page.waitForFunction(() =>
        Boolean(navigator.serviceWorker.controller),
      )
      const cdp = await context.newCDPSession(page)
      const manifest = await cdp.send('Page.getAppManifest')
      expect(manifest.errors).toEqual([])
      expect(JSON.parse(manifest.data!)).toMatchObject({
        name: 'Wortly · 朋友测试版',
        id: './?edition=friends',
        start_url: './#/competition',
        scope: './',
      })
      expect(
        (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors,
      ).toEqual([])
      await cdp.detach()
      await context.setOffline(true)
      await page.goto(url + '#/words/wl-0001')
      await page.getByRole('button', { name: '翻卡查看释义' }).click()
      await expect(page.getByText('苹果', { exact: true })).toBeVisible()
      // APIRequest不经过SW；离线缓存由浏览器fetch验证。
      expect(
        await page.evaluate(
          async (href) => (await fetch(href)).text(),
          url + 'test-guide.txt',
        ),
      ).toContain('测试者代号')
      await page.goto(url + 'offline-fallback')
      await expect(page.locator('main')).toBeVisible()
      await context.setOffline(false)
      await page.goto(url + '#/learn')
      await expect(
        page.getByRole('button', { name: '开始本组学习', exact: true }),
      ).toBeVisible()
      await expect(page.locator('a[href$="/demo"]')).toHaveCount(0)
    }
    expect(errors).toEqual([])
    await mkdir('docs/phase073/browsers', { recursive: true })
    await writeFile(
      `docs/phase073/browsers/${info.project.name}-compatibility.json`,
      JSON.stringify(
        {
          browser: info.project.name,
          version: browser.version(),
          checkedAt: new Date().toISOString(),
          rootAndSubpath: true,
          offline: true,
          installabilityErrors: [],
          actualHttpsHostVerified: false,
          nativeMenuInstallVerified: false,
        },
        null,
        2,
      ) + '\n',
    )
  } finally {
    for (const item of context.pages()) {
      await item
        .evaluate(async () =>
          Promise.all(
            (await navigator.serviceWorker.getRegistrations()).map(
              (registration) => registration.unregister(),
            ),
          ),
        )
        .catch(() => undefined)
      await item.close()
    }
    await context.close()
  }
})

async function snapshot(
  page: Page,
  database = 'wortly-learning-demo-v1',
): Promise<LearningState> {
  return page.evaluate(
    (name) =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open(name)
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result,
            tx = db.transaction('state'),
            request = tx.objectStore('state').get('root')
          tx.oncomplete = () => {
            db.close()
            resolve(request.result)
          }
          tx.onabort = () => {
            db.close()
            reject(tx.error)
          }
        }
      }),
    database,
  )
}
test('朋友生产包缓存后离线完成5词、刷新恢复、FSRS评分，正式统计不受影响', async ({
  page,
  context,
}) => {
  test.setTimeout(90000)
  await page.goto(origin + '/#/competition')
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
  const formalBefore = await snapshot(page, 'wortly-learning-v1')
  await page.goto(origin + '/#/settings/demo')
  await chooseOption(
    page.getByRole('combobox', { name: '演示每日新词目标', exact: true }),
    '5 个词 / 天',
  )
  await expect(
    page.getByRole('combobox', { name: '演示每日新词目标', exact: true }),
  ).toBeEnabled()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await context.setOffline(true)
  await page.goto(origin + '/#/learn/demo')
  await page.getByRole('button', { name: '开始本组学习', exact: true }).click()
  let refreshed = false
  for (let guard = 0; guard < 100; guard++) {
    const current = await snapshot(page),
      session = current.session!
    if (session.phase === 'complete') break
    if (session.phase === 'introduce') {
      await page.getByRole('button', { name: '翻卡查看释义' }).click()
      await page.getByRole('button', { name: '开始基础测验' }).click()
    } else if (session.phase === 'question') {
      if (!refreshed) {
        await page.reload()
        await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
        refreshed = true
      }
      await page
        .locator(`[data-choice-key="${session.question!.correctKey}"]`)
        .click()
    } else await page.getByRole('button', { name: '继续', exact: true }).click()
    await expect
      .poll(async () => (await snapshot(page)).revision)
      .toBeGreaterThan(current.revision)
  }
  expect((await snapshot(page)).session!.phase).toBe('complete')
  expect(Object.keys((await snapshot(page)).progress)).toHaveLength(5)
  await page.goto(origin + '/#/review/demo')
  await page.getByRole('button', { name: '开始到期复习', exact: true }).click()
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.getByRole('button', { name: /Good/ }).click()
  await expect(page.getByText('已记录Good', { exact: false })).toBeVisible()
  expect((await snapshot(page)).reviewLogs).toHaveLength(1)
  await page.goto(origin + '/#/records')
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
  const formalAfter = await snapshot(page, 'wortly-learning-v1')
  // 从未操作的正式库可以没有root记录；比较完整快照也覆盖这种真实空状态。
  expect(formalAfter).toEqual(formalBefore)
  await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
})

test('首页先收到安装事件，切换设置后保留按钮；朋友入口键盘与响应式', async ({
  page,
}, info) => {
  await page.goto(origin + '/#/')
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
  await page.evaluate(() => {
    const event = Object.assign(
      new Event('beforeinstallprompt', { cancelable: true }),
      {
        prompt: async () => undefined,
        userChoice: Promise.resolve({ outcome: 'dismissed' }),
      },
    )
    window.dispatchEvent(event)
  })
  await page.getByRole('link', { name: '设置', exact: true }).click()
  await page.getByRole('button', { name: '安装Wortly' }).click()
  await expect(
    page.getByRole('status').filter({ hasText: '已取消安装' }),
  ).toBeVisible()
  const theme = page.getByRole('combobox', { name: '主题', exact: true })
  await expect(theme).toHaveText('浅色')
  await chooseOption(theme, '跟随系统')
  for (const width of [1366, 390, 320]) {
    await page.setViewportSize({ width, height: width > 400 ? 768 : 844 })
    await page.goto(origin + '/#/competition')
    await page.emulateMedia({ colorScheme: width === 390 ? 'dark' : 'light' })
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      width === 390 ? 'dark' : 'light',
    )
    await page.evaluate(async () => {
      await document.fonts.ready
      await new Promise(requestAnimationFrame)
      await Promise.all(
        document
          .getAnimations()
          .map((animation) => animation.finished.catch(() => undefined)),
      )
    })
    await expect(
      page.getByRole('link', { name: '隔离学习演示', exact: true }),
    ).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await mkdir('docs/phase073/screenshots', { recursive: true })
    await page.screenshot({
      path: `docs/phase073/screenshots/${info.project.name}-${width}-guide.png`,
      fullPage: true,
    })
  }
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: '下载测试说明与反馈模板' }).click()
  expect((await download).suggestedFilename()).toBe('test-guide.txt')
})
