import { chromium, expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { createServer } from 'node:http'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import path from 'node:path'
import type { LearningState } from '../src/domain/learning/model'
import type { GenderState } from '../src/domain/gender/model'
import { emptyGenderState } from '../src/domain/gender/model'
import type { StoredEvent } from '../src/domain/backup/model'

const legacy = process.env.WORTLY_V4_BUILD
const current = path.resolve('dist')
const time = new Date('2026-11-18T10:00:00.000Z')
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
}

async function snapshot(page: Page, scope: 'real' | 'demo' = 'real') {
  return page.evaluate(
    (scope) =>
      new Promise<{
        version: number
        state: LearningState
        events: StoredEvent[]
        gender: GenderState | undefined
        preferences: unknown
        level: unknown
        grammarAttempts: unknown[] | undefined
      }>((resolve, reject) => {
        const request = indexedDB.open(
          scope === 'real' ? 'wortly-learning-v1' : 'wortly-learning-demo-v1',
        )
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
          const db = request.result
          const tx = db.transaction([...db.objectStoreNames])
          const state = tx.objectStore('state').get('root')
          const events = tx.objectStore('events').getAll()
          const gender = tx.objectStore('gender').get('root')
          const preferences = tx.objectStore('preferences').get('root')
          const level = tx.objectStore('preferences').get('selectedLevel')
          const grammar = db.objectStoreNames.contains('grammar-attempts')
            ? tx.objectStore('grammar-attempts').getAll()
            : undefined
          tx.oncomplete = () => {
            resolve({
              version: db.version,
              state: state.result,
              events: events.result,
              gender: gender.result,
              preferences: preferences.result,
              level: level.result,
              grammarAttempts: grammar?.result,
            })
            db.close()
          }
          tx.onabort = () => {
            db.close()
            reject(tx.error)
          }
        }
      }),
    scope,
  )
}

type Snapshot = Awaited<ReturnType<typeof snapshot>>
function business({ state, events, gender, preferences, level }: Snapshot) {
  return {
    state: { ...state, revision: 0 },
    events,
    gender: { ...(gender ?? emptyGenderState(state.scope)), revision: 0 },
    preferences: preferences ?? {
      version: 1,
      ttsEnabled: false,
      voiceURI: null,
    },
    level: level ?? 'A1',
  }
}

async function ready(page: Page) {
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
}
async function finishOldGroup(page: Page) {
  for (let step = 0; step < 65; step++) {
    const before = (await snapshot(page)).state
    const session = before.session!
    if (session.phase === 'complete') return
    if (session.phase === 'introduce')
      await page.getByRole('button', { name: '直接测试', exact: true }).click()
    else if (session.phase === 'question')
      await page
        .locator('[data-choice-key="' + session.question!.correctKey + '"]')
        .click()
    else await page.getByRole('button', { name: '继续', exact: true }).click()
    await expect
      .poll(async () => (await snapshot(page)).state.revision)
      .toBeGreaterThan(before.revision)
  }
  throw Error('旧版学习组未在预期步骤内完成')
}
async function update(page: Page, entry: string, from: string) {
  await page.evaluate(async () =>
    (await navigator.serviceWorker.getRegistration())!.update(),
  )
  await expect
    .poll(() =>
      page.evaluate(
        async () =>
          (await navigator.serviceWorker.getRegistration())?.waiting?.state,
      ),
    )
    .toBe('installed')
  await expect(page.locator('script[type="module"]')).toHaveAttribute(
    'src',
    from,
  )
  const button = page.getByRole('button', { name: '更新', exact: true })
  await expect(button).toBeEnabled()
  await Promise.all([page.waitForEvent('load'), button.click()])
  await expect(page.locator('script[type="module"]')).toHaveAttribute(
    'src',
    entry,
  )
  await ready(page)
}
const entryOf = (html: string) =>
  html.match(/type="module"[^>]*src="([^"]+)"/)![1]!
const sha = (input: Buffer) => createHash('sha256').update(input).digest('hex')

async function serveBuilds(oldRoot: string) {
  let activeRoot = oldRoot
  const server = createServer(async (req, res) => {
    const route = new URL(req.url ?? '/', 'http://localhost').pathname
    if (route === '/__hold-v4.html') {
      res
        .writeHead(200, { 'Content-Type': types['.html']! })
        .end('<!doctype html><title>旧连接验收</title>')
      return
    }
    const file = path.resolve(
      activeRoot,
      '.' + (route === '/' ? '/index.html' : route),
    )
    if (!file.startsWith(activeRoot + path.sep)) {
      res.writeHead(403).end()
      return
    }
    try {
      const bytes = await readFile(file)
      res
        .writeHead(200, {
          'Content-Type':
            types[path.extname(file)] ?? 'application/octet-stream',
          'Cache-Control': 'no-store',
        })
        .end(bytes)
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('无法确定回环端口')
  const origin = 'http://127.0.0.1:' + address.port
  return {
    origin,
    use: (root: string) => {
      activeRoot = root
    },
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
      }),
  }
}

test('真实旧版生产 SW 更新，v4 双库升级、旧标签阻塞、离线重开与回退保护', async ({
  browserName,
}, testInfo) => {
  test.skip(
    !legacy || browserName !== 'chromium',
    '需指定 V3-02 检出构建后的目录并使用 Chromium',
  )
  test.setTimeout(360_000)
  const oldRoot = path.resolve(legacy!)
  const oldEntry = entryOf(
    await readFile(path.join(oldRoot, 'index.html'), 'utf8'),
  )
  const newEntry = entryOf(
    await readFile(path.join(current, 'index.html'), 'utf8'),
  )
  const oldWorker = sha(await readFile(path.join(oldRoot, 'sw.js')))
  const newWorker = sha(await readFile(path.join(current, 'sw.js')))
  expect(oldEntry).not.toBe(newEntry)
  expect(oldWorker).not.toBe(newWorker)
  const host = await serveBuilds(oldRoot)
  const { origin } = host
  const profile = await mkdtemp(path.join(tmpdir(), 'wortly-v4-v5-'))
  const openBrowser = () =>
    chromium.launchPersistentContext(profile, {
      channel: 'chrome',
      headless: true,
      serviceWorkers: 'allow',
      acceptDownloads: true,
    })
  let context: Awaited<ReturnType<typeof openBrowser>> | undefined
  const errors: string[] = []
  try {
    context = await openBrowser()
    // 先打开没有应用脚本的同源旧标签，再安装旧 SW。
    const blocker = await context.newPage()
    await blocker.goto(origin + '/__hold-v4.html')
    const page = await context.newPage()
    page.on('pageerror', (error) => errors.push(error.message))
    await page.clock.setFixedTime(time)
    await page.goto(origin + '/#/settings')
    await ready(page)
    await expect(page.locator('script[type="module"]')).toHaveAttribute(
      'src',
      oldEntry,
    )
    await page
      .getByRole('combobox', { name: '每日新词', exact: true })
      .selectOption('15')
    await expect.poll(async () => (await snapshot(page)).state.goal).toBe(15)
    await page
      .getByRole('combobox', { name: '主题', exact: true })
      .selectOption('dark')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect
      .poll(() =>
        page.evaluate(() => navigator.serviceWorker.controller?.state),
      )
      .toBe('activated')

    await page.goto(origin + '/#/learn')
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    await expect(
      page.getByRole('button', { name: '直接测试', exact: true }),
    ).toBeVisible()
    await finishOldGroup(page)
    await page.goto(origin + '/#/review')
    await page
      .getByRole('button', { name: '开始到期复习', exact: true })
      .click()
    await page
      .getByRole('button', { name: '翻卡查看释义', exact: true })
      .click()
    await page.getByRole('button', { name: /Good/ }).click()
    await expect
      .poll(async () => (await snapshot(page)).state.reviewSession?.phase)
      .toBe('rated')
    await page.goto(origin + '/#/gender')
    await page
      .getByRole('button', { name: '开始词性训练', exact: true })
      .click()
    await page.getByRole('button', { name: 'das', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: '这次选错了' }),
    ).toBeVisible()

    await page.goto(origin + '/#/')
    await page.getByRole('combobox', { name: '学习等级' }).click()
    await page.getByRole('option', { name: /^B2 / }).click()
    await expect.poll(async () => (await snapshot(page)).level).toBe('B2')
    await page.goto(origin + '/#/learn/demo')
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    await page.getByRole('button', { name: '直接测试', exact: true }).click()
    await expect(page.locator('.learning-question-panel')).toBeVisible()
    const oldDemo = await snapshot(page, 'demo')
    expect(oldDemo.version).toBe(4)
    expect(oldDemo.state.session?.phase).toBe('question')

    await page.goto(origin + '/#/settings')
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: '导出备份', exact: true }).click()
    const backup = await readFile((await (await download).path())!)
    expect(JSON.parse(backup.toString('utf8'))).toMatchObject({
      formatVersion: 3,
      storageVersion: 4,
    })
    const old = await snapshot(page)
    expect(old.version).toBe(4)
    expect(old.state.reviewLogs).toHaveLength(1)
    expect(old.gender?.session?.phase).toBe('feedback')
    expect(Object.keys(old.state.memoryCards)).toHaveLength(5)

    await blocker.evaluate(
      () =>
        new Promise<void>((resolve, reject) => {
          const open = indexedDB.open('wortly-learning-v1', 4)
          open.onsuccess = () => {
            const db = open.result
            window.addEventListener('wortly-test-release', () => db.close(), {
              once: true,
            })
            resolve()
          }
          open.onerror = () => reject(open.error)
        }),
    )
    host.use(current)
    await update(page, newEntry, oldEntry)
    await expect(page.getByText(/旧版Wortly页面/)).toBeVisible()
    await blocker.close()
    const retryButton = page.getByRole('button', { name: '重试读取' })
    if (await retryButton.isVisible()) await retryButton.click()
    await expect(page.getByRole('button', { name: '导出备份' })).toBeEnabled()
    const upgraded = await snapshot(page)
    expect(upgraded.version).toBe(6)
    expect(upgraded.grammarAttempts).toEqual([])
    expect(old.state.session?.phase).toBe('complete')
    const expectedBusiness = {
      ...business(old),
      state: {
        ...old.state,
        revision: 0,
        session: null,
        pausedNewSessions: { A1: old.state.session },
      },
    }
    expect(business(upgraded)).toEqual(expectedBusiness)
    expect(await page.evaluate(() => caches.keys())).not.toEqual([])
    const cached = await page.evaluate(async () =>
      (
        await Promise.all(
          (await caches.keys()).map(async (name) =>
            (await (await caches.open(name)).keys()).map(
              (entry) => new URL(entry.url).pathname,
            ),
          ),
        )
      ).flat(),
    )
    expect(cached).toContain(newEntry.replace(/^\./, ''))
    expect(cached).not.toContain(oldEntry.replace(/^\./, ''))

    await page.goto(origin + '/#/settings/demo')
    await page.getByLabel('选择JSON备份').setInputFiles({
      name: 'legacy-v4.json',
      mimeType: 'application/json',
      buffer: backup,
    })
    await expect(
      page.getByRole('alert').filter({ hasText: '模式不匹配' }),
    ).toBeVisible()
    const upgradedDemo = await snapshot(page, 'demo')
    expect(upgradedDemo.version).toBe(6)
    expect(business(upgradedDemo)).toEqual(business(oldDemo))
    await page.goto(origin + '/#/settings')
    await page.getByLabel('选择JSON备份').setInputFiles({
      name: 'legacy-v4.json',
      mimeType: 'application/json',
      buffer: backup,
    })
    await expect(page.getByText('旧版备份的语法记录恢复为空。')).toBeVisible()
    await page.getByLabel('我确认用此备份完整覆盖当前模式的数据').check()
    await page.getByRole('button', { name: '确认完整恢复' }).click()
    await expect(
      page.getByRole('status').filter({ hasText: '恢复完成' }),
    ).toBeVisible()
    const restored = await snapshot(page)
    expect(business(restored)).toEqual(expectedBusiness)
    expect(restored.state.revision).toBeGreaterThan(upgraded.state.revision)

    host.use(oldRoot)
    await update(page, oldEntry, newEntry)
    await expect(page.getByText(/当前应用早于本地数据库版本/)).toBeVisible()
    expect(await snapshot(page)).toEqual(restored)
    host.use(current)
    await update(page, newEntry, oldEntry)
    expect(await snapshot(page)).toEqual(restored)
    await context.close()
    context = await openBrowser()
    await context.setOffline(true)
    const reopened = await context.newPage()
    await reopened.clock.setFixedTime(time)
    await reopened.goto(origin + '/#/gender')
    await expect(
      reopened.getByRole('heading', { name: '这次选错了' }),
    ).toBeVisible()
    expect(await snapshot(reopened)).toEqual(restored)
    await reopened.goto(origin + '/#/learn/demo')
    await expect(reopened.locator('.learning-question-panel')).toBeVisible()
    expect(await snapshot(reopened, 'demo')).toEqual(upgradedDemo)
    await reopened.goto(origin + '/#/grammar/demo')
    await expect(
      reopened.getByRole('heading', { name: '语法学习 · 课程演示' }),
    ).toBeVisible()
    expect(errors).toEqual([])
    const report = testInfo.outputPath('upgrade-result.json')
    await writeFile(
      report,
      JSON.stringify(
        {
          oldWorker,
          newWorker,
          oldDb: old.version,
          newDb: restored.version,
          oldDemoDb: oldDemo.version,
          newDemoDb: upgradedDemo.version,
          fsrsRatings: restored.state.reviewLogs.length,
          retainedCards: Object.keys(restored.state.memoryCards).length,
          level: restored.level,
          blockedAndRetried: true,
          rollbackRejected: true,
          offlineRestart: true,
          backupRoundTrip: true,
          errors,
        },
        null,
        2,
      ),
    )
    await testInfo.attach('本机升级结果', {
      contentType: 'application/json',
      path: report,
    })
  } finally {
    await context?.close()
    await host.close()
  }
})

const betaThree = process.env.WORTLY_BETA3_BUILD

test('真实 Beta 3 到 Beta 4 升级、四级备份与关闭后离线重开', async ({
  browserName,
}, testInfo) => {
  test.skip(
    !betaThree || browserName !== 'chromium',
    '需要 Beta 3 发布包与 Windows Chrome',
  )
  test.setTimeout(180_000)
  const oldRoot = path.resolve(betaThree!)
  const oldRelease = JSON.parse(
    await readFile(path.join(oldRoot, 'release-info.json'), 'utf8'),
  )
  expect(oldRelease).toMatchObject({
    version: '3.0.0-beta.3',
    buildId: 'wortly-v3.0.0-beta.3-21e5991134',
  })
  const manifest = JSON.parse(
    await readFile(
      'docs/v3-beta3/verification/package-verification.json',
      'utf8',
    ),
  ) as {
    files: { file: string; sha256: string }[]
  }
  await Promise.all(
    manifest.files.map(async ({ file, sha256 }) => {
      expect(sha(await readFile(path.join(oldRoot, file))), file).toBe(sha256)
    }),
  )
  const oldEntry = entryOf(
    await readFile(path.join(oldRoot, 'index.html'), 'utf8'),
  )
  const newEntry = entryOf(
    await readFile(path.join(current, 'index.html'), 'utf8'),
  )
  expect(newEntry).not.toBe(oldEntry)
  const host = await serveBuilds(oldRoot)
  const { origin } = host
  const profile = await mkdtemp(path.join(tmpdir(), 'wortly-beta3-beta4-'))
  const open = () =>
    chromium.launchPersistentContext(profile, {
      channel: 'chrome',
      headless: true,
      acceptDownloads: true,
    })
  const errors: string[] = []
  const button = (page: Page, name: string) =>
    page.getByRole('button', { name, exact: true })
  async function select(page: Page, level: string) {
    const dropdown = page.getByRole('combobox', { name: '学习等级' })
    await dropdown.click()
    await page
      .getByRole('option', { name: new RegExp('^' + level + ' ') })
      .click()
    await expect(dropdown).toHaveText(level)
  }
  async function download(page: Page) {
    const pending = page.waitForEvent('download')
    await button(page, '导出备份').click()
    return readFile((await (await pending).path())!)
  }
  async function restore(page: Page, buffer: Buffer) {
    await page.getByLabel('选择JSON备份').setInputFiles({
      name: 'wortly-upgrade.json',
      mimeType: 'application/json',
      buffer,
    })
    await page.getByLabel('我确认用此备份完整覆盖当前模式的数据').check()
    await button(page, '确认完整恢复').click()
    await expect(
      page.getByRole('status').filter({ hasText: '恢复完成' }),
    ).toBeVisible()
  }
  let context: Awaited<ReturnType<typeof open>> | undefined
  try {
    context = await open()
    const page = await context.newPage()
    page.on('pageerror', (error) => errors.push(error.message))
    await page.clock.setFixedTime(time)
    await page.goto(origin + '/#/learn')
    await expect(page.locator('script[type="module"]')).toHaveAttribute(
      'src',
      oldEntry,
    )
    await button(page, '开始本组学习').click()
    await expect(button(page, '直接测试')).toBeVisible()
    await finishOldGroup(page)
    await page.goto(origin + '/#/review')
    await button(page, '开始到期复习').click()
    await button(page, '翻卡查看释义').click()
    await page.getByRole('button', { name: /Good/ }).click()
    await button(page, '暂停本组，保留进度').click()
    await page.goto(origin + '/#/grammar/present-conjugation/practice')
    await button(page, '开始练习').click()
    await page.getByRole('radio', { name: 'lernt', exact: true }).check()
    await button(page, '提交答案').click()
    await expect(
      page.locator('.grammar-question').getByRole('status'),
    ).toContainText('回答正确')
    await page.goto(origin + '/#/learn/demo')
    await button(page, '开始本组学习').click()
    await button(page, '直接测试').click()
    await expect(page.locator('.learning-question-panel')).toBeVisible()
    const demoBefore = await snapshot(page, 'demo')
    expect(demoBefore.version).toBe(5)
    await page.goto(origin + '/#/learn')
    await select(page, 'B2')
    await button(page, '学习下一组').click()
    await button(page, '直接测试').click()
    const question = page.locator('.learning-question-panel h2')
    await expect(question).toHaveText('Umsetzung')
    await select(page, 'A1')
    await expect(question).toHaveText('Umsetzung')
    await page.goto(origin + '/#/settings')
    await expect
      .poll(() =>
        page.evaluate(() => navigator.serviceWorker.controller?.state),
      )
      .toBe('activated')
    const old = await snapshot(page)
    expect(old.version).toBe(5)
    expect(old.state.reviewLogs).toHaveLength(1)
    expect(old.grammarAttempts).toHaveLength(1)
    const oldBackup = await download(page)
    expect(JSON.parse(oldBackup.toString())).toMatchObject({
      storageVersion: 5,
      payload: { selectedLevel: 'A1' },
    })

    host.use(current)
    await update(page, newEntry, oldEntry)
    await expect(button(page, '导出备份')).toBeEnabled()
    const migrated = await snapshot(page)
    expect(migrated.version).toBe(6)
    expect(business(migrated)).toEqual({
      ...business(old),
      state: {
        ...old.state,
        revision: 0,
        session: null,
        pausedNewSessions: { B2: old.state.session },
      },
    })
    expect(migrated.grammarAttempts).toEqual(old.grammarAttempts)
    await restore(page, oldBackup)
    const restored = await snapshot(page)
    expect(business(restored)).toEqual(business(migrated))
    expect(restored.grammarAttempts).toEqual(old.grammarAttempts)

    await page.goto(origin + '/#/learn')
    await expect(button(page, '开始本组学习')).toBeVisible()
    await select(page, 'B2')
    await expect(question).toHaveText('Umsetzung')
    expect((await snapshot(page)).state.session).toEqual(old.state.session)
    for (const level of ['A1', 'A2', 'B1']) {
      await select(page, level)
      await expect(page.locator('.word-card-meta').first()).toContainText(level)
      await button(page, '直接测试').click()
      await expect(question).toBeVisible()
    }
    const all = await snapshot(page)
    expect(Object.keys(all.state.pausedNewSessions ?? {}).sort()).toEqual([
      'A1',
      'A2',
      'B2',
    ])
    await page.goto(origin + '/#/settings')
    const currentBackup = await download(page)
    expect(JSON.parse(currentBackup.toString())).toMatchObject({
      storageVersion: 6,
      payload: { selectedLevel: 'B1' },
    })
    await restore(page, currentBackup)
    const roundtrip = await snapshot(page)
    expect(business(roundtrip)).toEqual(business(all))
    expect(roundtrip.grammarAttempts).toEqual(old.grammarAttempts)
    await page.goto(origin + '/#/settings/demo')
    await page.getByLabel('选择JSON备份').setInputFiles({
      name: 'real.json',
      mimeType: 'application/json',
      buffer: currentBackup,
    })
    await expect(
      page.getByRole('alert').filter({ hasText: '模式不匹配' }),
    ).toBeVisible()
    const demoAfter = await snapshot(page, 'demo')
    expect(demoAfter.version).toBe(6)
    expect(business(demoAfter)).toEqual(business(demoBefore))

    await context.close()
    context = await open()
    await context.setOffline(true)
    const reopened = await context.newPage()
    await reopened.clock.setFixedTime(time)
    await reopened.goto(origin + '/#/learn')
    await expect(reopened.locator('.learning-question-panel')).toBeVisible()
    expect(await snapshot(reopened)).toEqual(roundtrip)
    for (const level of ['B2', 'A2', 'A1', 'B1'] as const) {
      await select(reopened, level)
      const currentState = (await snapshot(reopened)).state
      expect(currentState.session).toEqual(
        level === 'B1'
          ? roundtrip.state.session
          : roundtrip.state.pausedNewSessions?.[level],
      )
    }
    expect(errors).toEqual([])
    await writeFile(
      testInfo.outputPath('beta3-upgrade.json'),
      JSON.stringify(
        {
          legacyBuild: oldRelease.buildId,
          filesVerified: manifest.files.length,
          databaseVersions: [old.version, migrated.version],
          fsrsCards: Object.keys(old.state.memoryCards).length,
          fsrsRatings: old.state.reviewLogs.length,
          grammarAttempts: old.grammarAttempts?.length,
          fourLevelsRestoredOffline: true,
          crossModeRejected: true,
        },
        null,
        2,
      ),
    )
  } finally {
    await context?.close()
    await host.close()
  }
})
