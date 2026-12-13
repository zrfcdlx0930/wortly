import { chooseOption } from './select-option'
import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import type { Server } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { learningStorageVersion } from '../src/domain/backup/model'
test.describe.configure({ mode: 'serial' })

const parent = path.resolve('test-results/phase06-isolated-builds')
let server: Server, url: string, activeRoot: string, indexB: string
test.beforeAll(async () => {
  test.setTimeout(120000)
  const vite = path.resolve('node_modules/vite/bin/vite.js')
  for (const version of ['A', 'B']) {
    const out = path.join(parent, version)
    const result = spawnSync(
      process.execPath,
      [
        vite,
        'build',
        '--config',
        'tests/pwa-fixture.config.ts',
        '--outDir',
        out,
      ],
      {
        cwd: process.cwd(),
        env: { ...process.env, VITE_APP_BUILD: `isolated-${version}` },
        encoding: 'utf8',
        windowsHide: true,
      },
    )
    if (result.status !== 0)
      throw new Error('隔离生产夹具构建失败：' + result.stdout + result.stderr)
  }
  indexB = readFileSync(path.join(parent, 'B/index.html'), 'utf8').match(
    /<script\b(?=[^>]*\btype="module")[^>]*\bsrc="([^"]+)"/,
  )![1]!
  const indexA = readFileSync(path.join(parent, 'A/index.html'), 'utf8').match(
    /<script\b(?=[^>]*\btype="module")[^>]*\bsrc="([^"]+)"/,
  )![1]!
  if (indexA === indexB) throw new Error('双版本构建未产生真实资源差异')
  activeRoot = path.join(parent, 'A')
  server = createServer(async (request, response) => {
    try {
      const route = decodeURIComponent(
        new URL(request.url ?? '/', 'http://localhost').pathname,
      )
      const file = path.resolve(
        activeRoot,
        `.${route === '/' ? '/index.html' : route}`,
      )
      if (!file.startsWith(activeRoot + path.sep)) {
        response.writeHead(403).end()
        return
      }
      const data = await readFile(file)
      const mime: Record<string, string> = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.webmanifest': 'application/manifest+json',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.txt': 'text/plain; charset=utf-8',
        '.woff2': 'font/woff2',
      }
      response
        .writeHead(200, {
          'Content-Type':
            mime[path.extname(file)] ?? 'application/octet-stream',
          'Cache-Control': 'no-store',
        })
        .end(data)
    } catch {
      response.writeHead(404).end()
    }
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('临时端口不可用')
  url = `http://127.0.0.1:${address.port}`
})
test.afterAll(async () => {
  if (server)
    await new Promise<void>((resolve) => server.close(() => resolve()))
})
async function dismiss(page: Page) {
  const button = page.getByRole('button', { name: '知道了' })
  if (await button.isVisible()) await button.click()
}
async function snapshot(page: Page, databaseName = 'wortly-learning-v1') {
  return page.evaluate(
    (name) =>
      new Promise<{
        state: Record<string, unknown>
        events: unknown[]
        preferences: unknown
      }>((resolve, reject) => {
        const r = indexedDB.open(name)
        r.onerror = () => reject(r.error)
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction(['state', 'events', 'preferences'])
          const s = tx.objectStore('state').get('root'),
            e = tx.objectStore('events').getAll(),
            p = tx.objectStore('preferences').get('root')
          tx.oncomplete = () => {
            db.close()
            resolve({
              state: s.result,
              events: e.result,
              preferences: p.result,
            })
          }
        }
      }),
    databaseName,
  )
}

test('独立生产构建：离线已发布结构夹具学习/复习→完整备份恢复→真实SW双版本更新', async ({
  browser,
}) => {
  test.setTimeout(150000)
  const context = await browser.newContext({
      serviceWorkers: 'allow',
      acceptDownloads: true,
    }),
    page = await context.newPage()
  await page.clock.setFixedTime(new Date('2026-10-21T10:00:00Z'))
  await page.goto(url + '/#/learn')
  await expect(
    page.getByText('隔离自动测试夹具', { exact: false }),
  ).toBeVisible()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await dismiss(page)
  await context.setOffline(true)
  await page.reload()
  await dismiss(page)
  await page.getByRole('button', { name: '开始本组学习', exact: true }).click()
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.getByRole('button', { name: '开始基础测验' }).click()
  await page.getByRole('button', { name: '苹果', exact: true }).click()
  await page.getByRole('button', { name: '继续', exact: true }).click()
  await page.getByRole('button', { name: 'die（阴性）', exact: true }).click()
  await page.getByRole('button', { name: '继续', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: '本组首次学习完成', exact: true }),
  ).toBeVisible()
  await page.goto(url + '/#/review')
  await dismiss(page)
  await page.getByRole('button', { name: '开始到期复习' }).click()
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.getByRole('button', { name: /Good/ }).click()
  await expect(page.getByText('已记录Good', { exact: false })).toBeVisible()
  await page.goto(url + '/#/settings')
  await dismiss(page)
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出备份', exact: true }).click()
  const download = await downloadPromise,
    backupFile = path.join(parent, 'download.json')
  await download.saveAs(backupFile)
  const original = JSON.parse(await readFile(backupFile, 'utf8'))
  expect(original.scope).toBe('real')
  expect(original.payload.state.reviewLogs).toHaveLength(1)
  expect(original.payload.state.weakness['wl-9901'].gender.active).toBe(true)
  await chooseOption(
    page.getByRole('combobox', { name: '每日新词', exact: true }),
    '20 个词 / 天',
  )
  await page.getByLabel('选择JSON备份').setInputFiles(backupFile)
  await expect(page.getByRole('region', { name: '备份恢复预览' })).toBeVisible()
  await expect(
    page.getByRole('button', { name: '确认完整恢复' }),
  ).toBeDisabled()
  await page.getByLabel('我确认用此备份完整覆盖当前模式的数据').check()
  await page.getByRole('button', { name: '确认完整恢复' }).dblclick()
  await expect(page.getByText('恢复完成', { exact: false })).toBeVisible()
  await page.reload()
  await dismiss(page)
  const restored = await snapshot(page)
  expect({
    ...restored.state,
    revision: original.payload.state.revision,
  }).toEqual(original.payload.state)
  expect(restored.events).toEqual(original.payload.events)
  await page.goto(url + '/#/records')
  await dismiss(page)
  await expect(page.locator('.record-stats strong')).toHaveText(['1', '1'])
  await mkdir('docs/phase06/screenshots', { recursive: true })
  await page.screenshot({
    path: 'docs/phase06/screenshots/offline-restored-records.png',
    fullPage: true,
  })
  await context.setOffline(false)
  activeRoot = path.join(parent, 'B')
  await page.evaluate(async () => {
    const r = await navigator.serviceWorker.getRegistration()
    await r?.update()
  })
  await expect(
    page.getByRole('button', { name: '更新', exact: true }),
  ).toBeVisible({ timeout: 30000 })
  await page.getByRole('button', { name: '更新', exact: true }).click()
  await expect(page.locator('script[type="module"]')).toHaveAttribute(
    'src',
    indexB,
    { timeout: 30000 },
  )
  await expect(page.locator('.record-stats strong')).toHaveText(['1', '1'])
  expect(await snapshot(page)).toEqual(restored)
  await page.screenshot({
    path: 'docs/phase06/screenshots/updated-records.png',
    fullPage: true,
  })
  // 原生未来数据库版本模拟旧程序遇到新Schema：明确拒绝，不能删库重建。
  await page.evaluate(
    (futureVersion) =>
      new Promise<void>((resolve, reject) => {
        const r = indexedDB.open('wortly-learning-v1', futureVersion)
        r.onsuccess = () => {
          r.result.close()
          resolve()
        }
        r.onerror = () => reject(r.error)
      }),
    learningStorageVersion + 1,
  )
  await page.reload()
  await expect(
    page.getByText('当前应用早于本地数据库版本', { exact: false }),
  ).toBeVisible()
  expect(await snapshot(page)).toEqual(restored)
  // 测试专用词条不能导入正常生产构建：未知ID校验保证不污染真实80词。
  const normal = await browser.newContext(),
    normalPage = await normal.newPage()
  await normalPage.goto(
    new URL('/#/settings', test.info().project.use.baseURL).href,
  )
  await dismiss(normalPage)
  await normalPage.getByLabel('选择JSON备份').setInputFiles(backupFile)
  await expect(normalPage.getByRole('alert')).toContainText('未知')
  await normal.close()
  await context.close()
})

test('正常生产构建：演示备份恢复与正式文件/统计隔离，异常JSON拒绝', async ({
  page,
}) => {
  await page.goto('/#/study/demo')
  await dismiss(page)
  await page.getByRole('link', { name: '演示备份与设置' }).click()
  const goal = page.getByRole('combobox', {
    name: '演示每日新词目标',
    exact: true,
  })
  await chooseOption(goal, '5 个词 / 天')
  await expect(goal).toBeEnabled()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出备份' }).click()
  const download = await downloadPromise,
    file = path.join(parent, 'demo-download.json')
  await download.saveAs(file)
  const backup = JSON.parse(await readFile(file, 'utf8'))
  expect(backup.scope).toBe('demo')
  expect(backup.payload.state.goal).toBe(5)
  await chooseOption(goal, '20 个词 / 天')
  await expect(goal).toBeEnabled()
  await page.getByLabel('选择JSON备份').setInputFiles(file)
  await page.getByLabel('我确认用此备份完整覆盖当前模式的数据').check()
  const beforeFailure = await snapshot(page, 'wortly-learning-demo-v1')
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.add
    IDBObjectStore.prototype.add = function (
      this: IDBObjectStore,
      value: unknown,
      key?: IDBValidKey,
    ) {
      if (this.name === 'events') {
        IDBObjectStore.prototype.add = original
        throw new DOMException('模拟恢复写入失败', 'QuotaExceededError')
      }
      return original.call(this, value, key)
    }
  })
  await page.getByRole('button', { name: '确认完整恢复' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  expect(await snapshot(page, 'wortly-learning-demo-v1')).toEqual(beforeFailure)
  await page.screenshot({
    path: 'docs/phase06/screenshots/restore-failure-rollback.png',
    fullPage: true,
  })
  await page.getByRole('button', { name: '确认完整恢复' }).click()
  await expect(page.getByText('恢复完成', { exact: false })).toBeVisible()
  await page.reload()
  await expect(goal).toHaveText('5 个词 / 天')
  await page.goto('/#/settings')
  await dismiss(page)
  await page.getByLabel('选择JSON备份').setInputFiles(file)
  await expect(page.getByRole('alert')).toContainText('模式')
  await page.getByLabel('选择JSON备份').setInputFiles({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{broken'),
  })
  await expect(page.getByRole('alert')).toContainText('JSON')
  await expect(
    page.getByRole('combobox', { name: '每日新词', exact: true }),
  ).toHaveText('10 个词 / 天')
  await page.goto('/#/records')
  await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
})

for (const width of [320, 390])
  test(`${width}px 恢复预览、长错误文本与键盘确认`, async ({ page }) => {
    test.setTimeout(45000)
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/settings/demo')
    await dismiss(page)
    await expect(page.getByRole('button', { name: '导出备份' })).toBeEnabled()
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: '导出备份' }).click()
    const download = await downloadPromise,
      file = path.join(parent, `mobile-${width}.json`)
    await download.saveAs(file)
    const backup = JSON.parse(await readFile(file, 'utf8'))
    await page.getByLabel('选择JSON备份').setInputFiles({
      name: 'bad-reference.json',
      mimeType: 'application/json',
      buffer: Buffer.from(
        JSON.stringify({
          ...backup,
          catalog: [{ id: 'x'.repeat(180), contentVersion: '0.1.0' }],
        }),
      ),
    })
    await expect(page.getByRole('alert')).toBeVisible()
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.querySelector('main')!.scrollWidth <=
            document.querySelector('main')!.clientWidth,
      ),
    ).toBe(true)
    await page.getByLabel('选择JSON备份').setInputFiles(file)
    await expect(
      page.getByRole('region', { name: '备份恢复预览' }),
    ).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze()
      ).violations,
    ).toEqual([])
    await dismiss(page)
    await page.screenshot({
      path: `docs/phase06/screenshots/${width}-restore-preview.png`,
      fullPage: true,
    })
    const confirm = page.getByLabel('我确认用此备份完整覆盖当前模式的数据')
    await confirm.scrollIntoViewIfNeeded()
    await confirm.focus()
    await page.keyboard.press('Space')
    await page.getByRole('button', { name: '确认完整恢复' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByText('恢复完成', { exact: false })).toBeVisible()
  })
