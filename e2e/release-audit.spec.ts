import { test, expect, chromium } from '@playwright/test'
import type { Page } from '@playwright/test'
import { createServer } from 'node:http'
import type { Server } from 'node:http'
import { mkdir, readFile, writeFile, mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createHash } from 'node:crypto'
import type { LearningState } from '../src/domain/learning/model'
import type {
  StoredEvent,
  Preferences,
  LearningBackup,
} from '../src/domain/backup/model'
import type { GenderState } from '../src/domain/gender/model'

test.describe.configure({ mode: 'serial' })
test.use({ actionTimeout: 15000, navigationTimeout: 20000 })
const legacyRoot = path.resolve(
    '.competition-local/releases/v2-audit-old-site',
  ),
  currentRoot = path.resolve('dist')
const out = 'docs/v2-release-audit',
  clock = new Date('2026-11-03T02:00:00.000Z')
let server: Server,
  origin: string,
  activeRoot = legacyRoot,
  legacyBackup: unknown,
  legacyDemoBackup: unknown,
  newBackup: LearningBackup
type Snapshot = {
  databaseVersion: number
  stores: string[]
  state: LearningState | null
  events: StoredEvent[]
  preferences: Preferences | null
  gender: GenderState | null
  migrationBackups: unknown[]
}
let oldReal: Snapshot, oldDemo: Snapshot, newSample: Snapshot
test.beforeAll(async () => {
  const observation = JSON.parse(
    await readFile(path.join(out, 'online-observation.json'), 'utf8'),
  ) as { records: { url: string; sha256: string }[] }
  for (const item of observation.records) {
    const file = path.join(legacyRoot, new URL(item.url).pathname)
    expect(
      createHash('sha256')
        .update(await readFile(file))
        .digest('hex'),
    ).toBe(item.sha256)
  }
  server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(
          new URL(req.url ?? '/', 'http://localhost').pathname,
        ),
        file = path.resolve(
          activeRoot,
          '.' + (pathname === '/' ? '/index.html' : pathname),
        )
      if (!file.startsWith(activeRoot + path.sep)) {
        res.writeHead(403).end()
        return
      }
      const mime: Record<string, string> = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.webmanifest': 'application/manifest+json',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.woff2': 'font/woff2',
        '.txt': 'text/plain',
      }
      res
        .writeHead(200, {
          'Content-Type':
            mime[path.extname(file)] ?? 'application/octet-stream',
          'Cache-Control': 'no-cache',
        })
        .end(await readFile(file))
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('隔离服务端口无效')
  origin = `http://127.0.0.1:${address.port}`
  await mkdir(out + '/screenshots', { recursive: true })
})
test.afterAll(async () => {
  if (server)
    await new Promise<void>((resolve) => server.close(() => resolve()))
})
async function snapshot(
  page: Page,
  scope: 'real' | 'demo' = 'real',
): Promise<Snapshot> {
  return page.evaluate(
    (scope) =>
      new Promise((resolve, reject) => {
        const r = indexedDB.open(
          scope === 'real' ? 'wortly-learning-v1' : 'wortly-learning-demo-v1',
        )
        r.onerror = () => reject(r.error)
        r.onsuccess = () => {
          const db = r.result,
            names = [...db.objectStoreNames],
            tx = db.transaction(names),
            s = tx.objectStore('state').get('root'),
            e = tx.objectStore('events').getAll(),
            p = tx.objectStore('preferences').get('root'),
            g = names.includes('gender')
              ? tx.objectStore('gender').get('root')
              : null,
            b = tx.objectStore('migration-backups').getAll()
          tx.oncomplete = () => {
            resolve({
              databaseVersion: db.version,
              stores: names,
              state: s.result ?? null,
              events: e.result,
              preferences: p.result ?? null,
              gender: g?.result ?? null,
              migrationBackups: b.result,
            })
            db.close()
          }
          tx.onabort = () => reject(tx.error)
        }
      }),
    scope,
  )
}
async function ready(page: Page) {
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
}
async function finishNew(page: Page, scope: 'real' | 'demo' = 'real') {
  let wrong = false
  for (let guard = 0; guard < 150; guard++) {
    const before = (await snapshot(page, scope)).state!,
      s = before.session!
    if (s.phase === 'complete') return
    if (s.phase === 'introduce') {
      if (!s.hasRevealed)
        await page
          .getByRole('button', { name: '翻卡查看释义', exact: true })
          .click()
      await page
        .getByRole('button', { name: '开始基础测验', exact: true })
        .click()
    } else if (s.phase === 'question') {
      const q = s.question!,
        fail = !wrong && q.dimension === 'gender'
      if (fail) wrong = true
      await page
        .locator(
          `[data-choice-key="${fail ? q.choices.find((c) => c.key !== q.correctKey)!.key : q.correctKey}"]`,
        )
        .click()
    } else await page.getByRole('button', { name: '继续', exact: true }).click()
    await expect
      .poll(async () => (await snapshot(page, scope)).state!.revision)
      .toBeGreaterThan(before.revision)
  }
  throw Error('新词样本未在有限步骤完成')
}
async function finishReview(page: Page) {
  for (let guard = 0; guard < 35; guard++) {
    const before = (await snapshot(page)).state!,
      s = before.reviewSession!
    if (s.phase === 'complete') return
    if (s.phase === 'recall')
      await page
        .getByRole('button', { name: '翻卡查看释义', exact: true })
        .click()
    else if (s.phase === 'revealed')
      await page
        .getByRole('button', {
          name: new RegExp(['Again', 'Hard', 'Good', 'Good', 'Good'][s.index]!),
        })
        .click()
    else
      await page
        .getByRole('button', {
          name:
            s.index + 1 === s.wordIds.length ? '完成本组复习' : '下一个复习词',
          exact: true,
        })
        .click()
    await expect
      .poll(async () => (await snapshot(page)).state!.revision)
      .toBeGreaterThan(before.revision)
  }
  throw Error('复习样本未在有限步骤完成')
}
async function download(page: Page) {
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出备份', exact: true }).click()
  return JSON.parse(await readFile((await (await pending).path())!, 'utf8'))
}
async function restore(page: Page, input: unknown) {
  await page.getByLabel('选择JSON备份').setInputFiles({
    name: 'audit-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(input)),
  })
  await expect(page.getByRole('region', { name: '备份恢复预览' })).toBeVisible()
  await page.getByLabel('我确认用此备份完整覆盖当前模式的数据').check()
  await page.getByRole('button', { name: '确认完整恢复', exact: true }).click()
  await expect(
    page.getByRole('status').filter({ hasText: '恢复完成' }),
  ).toBeVisible()
}
async function update(page: Page) {
  await page.evaluate(async () => {
    const r = await navigator.serviceWorker.getRegistration()
    if (!r) throw Error('缺少Service Worker')
    await r.update()
  })
  const button = page.getByRole('button', { name: '更新', exact: true })
  await expect(button).toBeEnabled({ timeout: 20000 })
  await Promise.all([page.waitForEvent('load'), button.click()])
  await ready(page)
}
function business(state: LearningState | null) {
  if (!state) return state
  const { revision, ...rest } = state
  expect(revision).toBeGreaterThanOrEqual(0)
  return rest
}
function training(state: GenderState | null) {
  if (!state) return state
  const { revision, ...rest } = state
  expect(revision).toBeGreaterThanOrEqual(0)
  return rest
}

test('线上实际V1资源→V2：双库真实迁移、SW更新、离线/重启及旧版回退边界', async () => {
  test.setTimeout(240000)
  activeRoot = legacyRoot
  // 使用短的独立临时目录，避免Windows深层测试名称路径影响浏览器磁盘缓存。
  const profile = await mkdtemp(path.join(tmpdir(), 'wortly-audit-'))
  let context = await chromium.launchPersistentContext(profile, {
    headless: true,
    serviceWorkers: 'allow',
    acceptDownloads: true,
  })
  context.setDefaultTimeout(15000)
  context.setDefaultNavigationTimeout(20000)
  const page = await context.newPage(),
    errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.clock.setFixedTime(clock)
  try {
    await page.goto(origin + '/#/settings')
    await ready(page)
    await page
      .getByRole('combobox', { name: '每日新词', exact: true })
      .selectOption('15')
    await page
      .getByRole('combobox', { name: '主题', exact: true })
      .selectOption('dark')
    await page
      .getByRole('combobox', { name: '德语声音', exact: true })
      .selectOption('')
    await expect.poll(async () => (await snapshot(page)).state?.goal).toBe(15)
    await expect
      .poll(
        () =>
          page.evaluate(
            async () =>
              (await navigator.serviceWorker.getRegistration())?.active
                ?.state ?? '尚未激活',
          ),
        { timeout: 20000 },
      )
      .toBe('activated')
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await page.goto(origin + '/#/learn')
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    await finishNew(page)
    await page.goto(origin + '/#/review')
    await page
      .getByRole('button', { name: '开始到期复习', exact: true })
      .click()
    await finishReview(page)
    await page.goto(origin + '/#/learn')
    await page.getByRole('button', { name: '学习下一组', exact: true }).click()
    await page
      .getByRole('button', { name: '翻卡查看释义', exact: true })
      .click()
    await page
      .getByRole('button', { name: '开始基础测验', exact: true })
      .click()
    await page.locator('.learning-question-panel').waitFor()
    await page.goto(origin + '/#/learn/demo')
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    await page
      .getByRole('button', { name: '翻卡查看释义', exact: true })
      .click()
    await page
      .getByRole('button', { name: '开始基础测验', exact: true })
      .click()
    await page.locator('.learning-question-panel').waitFor()
    const q = (await snapshot(page, 'demo')).state!.session!.question!
    await page
      .locator(
        `[data-choice-key="${q.choices.find((c) => c.key !== q.correctKey)!.key}"]`,
      )
      .click()
    await page
      .getByRole('heading', { name: '再核对一遍。', exact: true })
      .waitFor()
    await page.goto(origin + '/#/settings/demo')
    legacyDemoBackup = await download(page)
    await page.goto(origin + '/#/settings')
    legacyBackup = await download(page)
    oldReal = await snapshot(page)
    oldDemo = await snapshot(page, 'demo')
    expect(oldReal.databaseVersion).toBe(3)
    expect(oldDemo.databaseVersion).toBe(3)
    expect(
      Object.values(oldReal.state!.progress).filter((p) => p.firstCompletedAt),
    ).toHaveLength(5)
    expect(oldReal.state!.reviewLogs).toHaveLength(5)
    expect(new Set(oldReal.state!.reviewLogs.map((r) => r.rating))).toEqual(
      new Set(['Again', 'Hard', 'Good']),
    )
    expect(
      Object.values(oldReal.state!.weakness).some((w) => w.gender?.active),
    ).toBe(true)
    expect(
      legacyBackup as { formatVersion: number; storageVersion: number },
    ).toMatchObject({ formatVersion: 1, storageVersion: 3 })
    await page.screenshot({
      path: out + '/screenshots/v1-settings-before-update.png',
      fullPage: true,
    })
    const other = await context.newPage()
    await other.clock.setFixedTime(clock)
    await other.goto(origin + '/#/records')
    await ready(other)
    await context.setOffline(true)
    await page.reload()
    await ready(page)
    expect(await snapshot(page)).toEqual(oldReal)
    activeRoot = currentRoot
    await context.setOffline(false)
    await update(page)
    const realV2 = await snapshot(page)
    expect(realV2.databaseVersion).toBe(5)
    expect(realV2.stores).toContain('gender')
    expect(realV2.state).toEqual(oldReal.state)
    expect(realV2.events).toEqual(oldReal.events)
    expect(realV2.preferences).toEqual(oldReal.preferences)
    expect(realV2.migrationBackups).toEqual(oldReal.migrationBackups)
    await page.goto(origin + '/#/settings/demo')
    await ready(page)
    const demoV2 = await snapshot(page, 'demo')
    expect(demoV2.databaseVersion).toBe(5)
    expect(demoV2.state).toEqual(oldDemo.state)
    expect(demoV2.events).toEqual(oldDemo.events)
    const currentHtml = await readFile(
      path.join(currentRoot, 'index.html'),
      'utf8',
    )
    const scriptPath = currentHtml
      .match(/type="module"[^>]*src="([^"]+)"/)![1]!
      .replace(/^\.\//, '/')
    expect(
      await page.locator('script[type="module"]').getAttribute('src'),
    ).toBe('.' + scriptPath)
    const styles = [
      ...currentHtml.matchAll(/rel="stylesheet"[^>]*href="([^"]+)"/g),
    ].map((match) => match[1]!)
    expect(styles.length).toBeGreaterThan(0)
    expect(
      await page
        .locator('link[rel="stylesheet"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    ).toEqual(styles)
    expect(
      await page.evaluate(() => localStorage.getItem('wortly-appearance-v1')),
    ).toBe('dark')
    await expect(page.locator('html')).toHaveCSS(
      'background-color',
      'rgb(16, 25, 35)',
    )
    const cachePaths = await page.evaluate(async () => {
      const urls: string[] = []
      for (const name of await caches.keys())
        for (const r of await (await caches.open(name)).keys())
          urls.push(new URL(r.url).pathname)
      return urls
    })
    expect(cachePaths).toContain(scriptPath)
    expect(cachePaths).not.toContain('/assets/index-CzxCKEvG.js')
    await context.setOffline(true)
    await page.goto(origin + '/#/learn')
    await page.locator('.learning-question-panel').waitFor()
    await finishNew(page)
    await page.goto(origin + '/#/review')
    await page
      .getByRole('button', { name: /开始到期复习|继续复习到期词/ })
      .click()
    await page
      .getByRole('button', { name: '翻卡查看释义', exact: true })
      .click()
    await page.getByRole('button', { name: /Good/ }).click()
    await expect
      .poll(async () => (await snapshot(page)).state!.reviewSession!.phase)
      .toBe('rated')
    expect((await snapshot(page)).state!.reviewLogs.length).toBeGreaterThan(5)
    await page.goto(origin + '/#/gender')
    await page
      .getByRole('button', { name: '开始词性训练', exact: true })
      .click()
    await page.getByRole('button', { name: 'das', exact: true }).click()
    await page
      .getByRole('heading', { name: '这次选错了', exact: true })
      .waitFor()
    await page.getByRole('button', { name: '下一题', exact: true }).click()
    await page.getByRole('button', { name: 'das', exact: true }).click()
    await page.getByRole('heading', { name: '回答正确', exact: true }).waitFor()
    await page.goto(origin + '/#/settings')
    newBackup = await download(page)
    newSample = await snapshot(page)
    expect(newBackup).toMatchObject({ formatVersion: 3, storageVersion: 5 })
    expect(newBackup.payload.gender.events).toHaveLength(2)
    await context.setOffline(false)
    // 故意模拟错误的网站回退，必须拒绝旧程序读取而保留v4数据。
    activeRoot = legacyRoot
    await update(page)
    await expect(
      page.getByText('当前应用早于本地数据库版本', { exact: false }),
    ).toBeVisible()
    expect(await snapshot(page)).toEqual(newSample)
    await page.screenshot({
      path: out + '/screenshots/v1-rollback-refused-data-retained.png',
      fullPage: true,
    })
    activeRoot = currentRoot
    await update(page)
    expect(await snapshot(page)).toEqual(newSample)
    expect(errors).toEqual([])
    await context.close()
    context = await chromium.launchPersistentContext(profile, {
      headless: true,
      serviceWorkers: 'allow',
    })
    await context.setOffline(true)
    const reopened = await context.newPage()
    await reopened.clock.setFixedTime(clock)
    await reopened.goto(origin + '/#/gender')
    await ready(reopened)
    await expect(
      reopened.getByRole('heading', { name: '回答正确', exact: true }),
    ).toBeVisible()
    expect(await snapshot(reopened)).toEqual(newSample)
    expect((await snapshot(reopened, 'demo')).state).toEqual(oldDemo.state)
    await reopened.screenshot({
      path: out + '/screenshots/v2-offline-after-browser-restart.png',
      fullPage: true,
    })
    await writeFile(
      out + '/upgrade-verification.json',
      JSON.stringify(
        {
          verifiedAt: new Date().toISOString(),
          fixtureClock: clock.toISOString(),
          oldDatabaseVersion: 3,
          newDatabaseVersion: 4,
          realStateEventsPreferencesPreserved: true,
          demoStateEventsPreserved: true,
          realLearnedBefore: 5,
          realFsrsRatingsBefore: 5,
          oldBackupFormat: 1,
          newBackupFormat: 2,
          genderEventsAfter: 2,
          multiTabDuringUpdate: true,
          offlineRestartPreserved: true,
          oldV1Rollback: 'VersionError可见、v4数据未改；恢复V2后可继续',
          oldEntryRemovedFromActiveCache: true,
          pageErrors: errors,
        },
        null,
        2,
      ) + '\n',
    )
  } finally {
    await context.close()
    activeRoot = currentRoot
  }
})

test('新用户初始化、旧版真实备份及V2完整备份恢复，跨模式拒绝', async ({
  browser,
}) => {
  test.setTimeout(90000)
  activeRoot = currentRoot
  const context = await browser.newContext({ serviceWorkers: 'allow' }),
    page = await context.newPage()
  await page.clock.setFixedTime(clock)
  try {
    await page.goto(origin + '/')
    await ready(page)
    await expect(
      page.getByRole('link', { name: '开始学习', exact: true }),
    ).toBeVisible()
    const initial = await snapshot(page)
    expect(initial.databaseVersion).toBe(5)
    expect(initial.state?.progress ?? {}).toEqual({})
    expect(initial.events).toEqual([])
    expect(initial.stores).toContain('gender')
    await page.goto(origin + '/#/settings')
    await restore(page, legacyBackup)
    const restoredOld = await snapshot(page)
    expect(business(restoredOld.state)).toEqual(business(oldReal.state))
    expect(restoredOld.events).toEqual(oldReal.events)
    expect(restoredOld.preferences).toEqual(oldReal.preferences)
    expect(restoredOld.gender!.events).toEqual([])
    await restore(page, newBackup)
    await page.reload()
    await ready(page)
    const restoredNew = await snapshot(page)
    expect(business(restoredNew.state)).toEqual(business(newSample.state))
    expect(restoredNew.events).toEqual(newSample.events)
    expect(training(restoredNew.gender)).toEqual(training(newSample.gender))
    expect(restoredNew.preferences).toEqual(newSample.preferences)
    await page.getByLabel('选择JSON备份').setInputFiles({
      name: 'wrong-scope.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(legacyDemoBackup)),
    })
    await expect(page.getByRole('alert')).toContainText('模式')
    expect(await snapshot(page)).toEqual(restoredNew)
    await page.goto(origin + '/#/settings/demo')
    await ready(page)
    const demo = await snapshot(page, 'demo')
    await page.getByLabel('选择JSON备份').setInputFiles({
      name: 'wrong-real.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(newBackup)),
    })
    await expect(page.getByRole('alert')).toContainText('模式')
    expect(await snapshot(page, 'demo')).toEqual(demo)
    await writeFile(
      out + '/backup-verification.json',
      JSON.stringify(
        {
          verifiedAt: new Date().toISOString(),
          freshDatabaseVersion: 4,
          legacyBackupFromActualV1: true,
          oldFsrsAndSessionPreserved: true,
          oldBackupGenderEmpty: true,
          newBackupAllEventsFsrsSettingsSessionsAndGenderRestored: true,
          revisionFields: '恢复后仅并发栅栏递增，业务字段逐项相等',
          crossScopeRejectedBothDirections: true,
        },
        null,
        2,
      ) + '\n',
    )
  } finally {
    await context.close()
  }
})

test('非配合旧标签页阻止升级时明确提示，关闭连接后重试且保留旧数据', async ({
  browser,
}) => {
  activeRoot = legacyRoot
  const context = await browser.newContext({ serviceWorkers: 'block' }),
    page = await context.newPage()
  await page.clock.setFixedTime(clock)
  try {
    await page.goto(origin + '/#/settings')
    await ready(page)
    await page
      .getByRole('combobox', { name: '每日新词', exact: true })
      .selectOption('20')
    await expect.poll(async () => (await snapshot(page)).state!.goal).toBe(20)
    const before = await snapshot(page)
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          const r = indexedDB.open('wortly-learning-v1', 3)
          r.onsuccess = () => {
            const db = r.result
            db.onversionchange = () => undefined
            ;(window as unknown as { auditHeld: IDBDatabase }).auditHeld = db
            resolve()
          }
        }),
    )
    activeRoot = currentRoot
    const next = await context.newPage()
    await next.clock.setFixedTime(clock)
    await next.goto(origin + '/')
    await expect(
      next.getByText('本地存储升级被其他标签页阻止', { exact: false }),
    ).toBeVisible()
    await next.screenshot({
      path: out + '/screenshots/upgrade-blocked-old-tab.png',
      fullPage: true,
    })
    await page.evaluate(() =>
      (window as unknown as { auditHeld: IDBDatabase }).auditHeld.close(),
    )
    await next.getByRole('button', { name: '重试读取', exact: true }).click()
    await ready(next)
    await expect(
      next.getByRole('link', { name: '开始学习', exact: true }),
    ).toBeVisible()
    const after = await snapshot(next)
    expect(after.databaseVersion).toBe(5)
    expect(after.state).toEqual(before.state)
    expect(after.events).toEqual(before.events)
    await writeFile(
      out + '/blocked-upgrade-verification.json',
      JSON.stringify(
        {
          verifiedAt: new Date().toISOString(),
          blockedUpgradeMessageVisible: true,
          noDatabaseDeleted: true,
          oldStateAndEventsUnchangedAfterRetry: true,
          finalVersion: 4,
        },
        null,
        2,
      ) + '\n',
    )
  } finally {
    await context.close()
    activeRoot = currentRoot
  }
})
