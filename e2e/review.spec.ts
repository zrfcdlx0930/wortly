import { chromium, expect, test } from '@playwright/test'
import type { BrowserContext, Page, Locator } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import type {
  LearningState,
  LegacyLearningState,
} from '../src/domain/learning/model'

// 浏览器测试不通过Node直接导入Vite的JSON模块；只在临时上下文构造v1夹具。
const testNow = new Date('2026-10-20T10:00:00Z')
const candidateData = JSON.parse(
  readFileSync(
    new URL('../src/content/lexicon/demo-fixtures.json', import.meta.url),
    'utf8',
  ),
) as { entries: Array<{ id: string; contentVersion: string }> }

async function read(
  page: Page,
  scope: 'real' | 'demo' = 'demo',
): Promise<LearningState | undefined> {
  return page.evaluate(
    ({ name }) =>
      new Promise((resolve, reject) => {
        const r = indexedDB.open(name)
        r.onerror = () => reject(r.error)
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction('state'),
            q = tx.objectStore('state').get('root')
          tx.oncomplete = () => {
            db.close()
            resolve(q.result)
          }
          tx.onabort = () => {
            db.close()
            reject(tx.error)
          }
        }
      }),
    {
      name: scope === 'real' ? 'wortly-learning-v1' : 'wortly-learning-demo-v1',
    },
  )
}
async function seedLegacy(page: Page, weak = true) {
  await page.clock.setFixedTime(testNow)
  await page.goto('/')
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
  const pool = candidateData.entries
    .slice(0, 5)
    .map((entry) => ({ ...entry, id: `fixture-${entry.id}` }))
  const old: LegacyLearningState = {
    schemaVersion: 1,
    scope: 'demo',
    revision: 0,
    goal: 10,
    plans: {},
    progress: Object.fromEntries(
      pool.map((word) => [
        word.id,
        {
          wordId: word.id,
          contentVersion: word.contentVersion,
          firstCompletedAt: '2026-10-20T09:00:00.000Z',
          firstCompletedDay: '2026-10-20',
          dimensions: {
            meaning: { attempts: 1, correct: 1, wrong: 0, retryAttempts: 0 },
          },
        },
      ]),
    ),
    activityDays: [],
    session: null,
    groups: [],
  }
  if (weak)
    old.progress[pool[0]!.id]!.dimensions.gender = {
      attempts: 1,
      correct: 0,
      wrong: 1,
      retryAttempts: 0,
    }
  const oldEvent = {
    id: 'e2e-legacy-answer',
    scope: 'demo',
    at: '2026-10-20T09:00:00.000Z',
    type: 'answer',
    wordId: pool[0]!.id,
    feedback: { dimension: weak ? 'gender' : 'meaning', correct: !weak },
  }
  // 在专用浏览器上下文内创建真实v1数据库，生产词条及用户浏览器不变。
  await page.evaluate(
    ({ old, event }) =>
      new Promise<void>((resolve, reject) => {
        const r = indexedDB.open('wortly-learning-demo-v1', 1)
        r.onupgradeneeded = () => {
          r.result.createObjectStore('state')
          r.result.createObjectStore('events', { keyPath: 'id' })
        }
        r.onerror = () => reject(r.error)
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction(['state', 'events'], 'readwrite')
          tx.objectStore('state').put(old, 'root')
          tx.objectStore('events').add(event)
          tx.oncomplete = () => {
            db.close()
            resolve()
          }
          tx.onabort = () => {
            db.close()
            reject(tx.error)
          }
        }
      }),
    { old, event: oldEvent },
  )
  return { old, oldEvent }
}
async function beginReview(page: Page) {
  await page.goto('/#/review/demo')
  await page.getByRole('button', { name: '开始到期复习', exact: true }).click()
  await page.getByRole('button', { name: '翻卡查看释义' }).waitFor()
}
async function finishReview(page: Page) {
  for (let guard = 0; guard < 50; guard++) {
    const state = (await read(page))!,
      s = state.reviewSession!
    if (s.phase === 'complete') {
      await page.getByRole('heading', { name: '本组到期复习完成' }).waitFor()
      return state
    }
    if (s.phase === 'recall')
      await page.getByRole('button', { name: '翻卡查看释义' }).click()
    else if (s.phase === 'revealed')
      await page.getByRole('button', { name: /Good/ }).click()
    else
      await page
        .getByRole('button', {
          name:
            s.index + 1 === s.wordIds.length ? '完成本组复习' : '下一个复习词',
          exact: true,
        })
        .click()
    await expect
      .poll(async () => (await read(page))!.revision)
      .toBeGreaterThan(state.revision)
  }
  throw Error('FSRS小组没有在有限步骤内结束')
}
async function finishNew(page: Page) {
  for (let guard = 0; guard < 150; guard++) {
    const state = (await read(page))!,
      s = state.session!
    if (s.phase === 'complete') {
      await page.getByRole('heading', { name: '本组首次学习完成' }).waitFor()
      return state
    }
    if (s.phase === 'introduce') {
      if (!s.hasRevealed)
        await page.getByRole('button', { name: '翻卡查看释义' }).click()
      await page.getByRole('button', { name: '开始基础测验' }).click()
    } else if (s.phase === 'question') {
      const q = s.question!
      const key =
        s.task.wordId === 'fixture-wl-0001' &&
        s.task.kind === 'initial' &&
        q.dimension === 'gender'
          ? q.choices.find((c) => c.key !== q.correctKey)!.key
          : q.correctKey
      await page.locator(`[data-choice-key="${key}"]`).click()
    } else await page.getByRole('button', { name: '继续', exact: true }).click()
    await expect
      .poll(async () => (await read(page))!.revision)
      .toBeGreaterThan(state.revision)
  }
  throw Error('新词小组没有结束')
}
async function readyTop(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  const notice = page.getByRole('button', { name: '知道了' })
  if (await notice.isVisible()) await notice.click()
  await page.evaluate(() => {
    document.querySelector('main')!.scrollTo(0, 0)
    window.scrollTo(0, 0)
  })
}
test('正式空状态、真实首次学习建卡、FSRS评分与两次独立强化闭环', async ({
  page,
}) => {
  test.setTimeout(120000)
  await page.clock.setFixedTime(testNow)
  await page.goto('/#/review')
  await expect(
    page.getByRole('heading', { name: '目前没有到期复习' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: /Good/ })).toHaveCount(0)
  const real = await read(page, 'real')
  await page.goto('/#/learn/demo')
  await page.getByRole('button', { name: '开始本组学习' }).click()
  const first = await finishNew(page)
  expect(Object.values(first.memoryCards)).toHaveLength(5)
  expect(Object.values(first.memoryCards).every((m) => m.card.reps === 0)).toBe(
    true,
  )
  expect(first.reviewLogs).toHaveLength(0)
  expect(first.weakness['fixture-wl-0001']!.gender!.active).toBe(true)
  await beginReview(page)
  for (const grade of ['Again', 'Hard', 'Good', 'Good', 'Good']) {
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByRole('button', { name: new RegExp(grade) }).click()
    await expect(
      page.getByText(`已记录${grade}，本次只更新一次调度。`),
    ).toBeVisible()
    const s = (await read(page))!.reviewSession!
    await page
      .getByRole('button', {
        name:
          s.index + 1 === s.wordIds.length ? '完成本组复习' : '下一个复习词',
        exact: true,
      })
      .click()
  }
  await expect(
    page.getByRole('heading', { name: '本组到期复习完成' }),
  ).toBeVisible()
  const graded = (await read(page))!
  expect(graded.reviewLogs).toHaveLength(5)
  expect(
    Object.values(graded.memoryCards).every((m) => m.card.reps === 1),
  ).toBe(true)
  expect(
    graded.weakness['fixture-wl-0001']!.gender!.successSessionIds,
  ).toHaveLength(0)
  await page.goto('/#/reinforce/demo')
  await page.getByRole('button', { name: '开始薄弱点强化' }).click()
  await page.getByRole('button', { name: 'der（阳性）', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: '此维度回答正确。' }),
  ).toBeVisible()
  await page.reload()
  await expect(
    page.getByRole('heading', { name: '此维度回答正确。' }),
  ).toBeVisible()
  expect(
    (await read(page))!.weakness['fixture-wl-0001']!.gender!.successSessionIds,
  ).toHaveLength(1)
  await page.getByRole('button', { name: '继续强化' }).click()
  await page.getByRole('button', { name: '再进行一次独立强化' }).click()
  await page.getByRole('button', { name: 'der（阳性）', exact: true }).click()
  await expect
    .poll(
      async () =>
        (await read(page))!.weakness['fixture-wl-0001']!.gender!.active,
    )
    .toBe(false)
  expect((await read(page))!.memoryCards).toEqual(graded.memoryCards)
  expect((await read(page))!.reviewLogs).toEqual(graded.reviewLogs)
  expect(await read(page, 'real')).toEqual(real)
  await page.goto('/#/records')
  await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
})
test('浏览器v1迁移、双击和多页同事件去重、跨天刷新、暂停跳过积压', async ({
  page,
  context,
}) => {
  test.setTimeout(120000)
  const { old, oldEvent } = await seedLegacy(page)
  await beginReview(page)
  const migrated = (await read(page))!
  expect(migrated.progress).toEqual(old.progress)
  const raw = await page.evaluate(
    () =>
      new Promise<{
        version: number
        backups: Array<{ rawState: unknown }>
        events: Array<{ id: string }>
      }>((resolve, reject) => {
        const r = indexedDB.open('wortly-learning-demo-v1')
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction(['events', 'migration-backups']),
            e = tx.objectStore('events').getAll(),
            b = tx.objectStore('migration-backups').getAll()
          tx.oncomplete = () => {
            resolve({
              version: db.version,
              events: e.result,
              backups: b.result,
            })
            db.close()
          }
        }
        r.onerror = () => reject(r.error)
      }),
  )
  expect(raw.version).toBe(4)
  expect(raw.backups[0]!.rawState).toEqual(old)
  expect(raw.events.some((e) => e.id === oldEvent.id)).toBe(true)
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  const second = await context.newPage()
  await second.clock.setFixedTime(testNow)
  await second.goto('/#/review/demo')
  await second.getByRole('button', { name: /Good/ }).waitFor()
  await Promise.all([
    page.getByRole('button', { name: /Good/ }).evaluate((e) => {
      ;(e as HTMLButtonElement).click()
      ;(e as HTMLButtonElement).click()
    }),
    second
      .getByRole('button', { name: /Good/ })
      .evaluate((e) => (e as HTMLButtonElement).click()),
  ])
  await expect(page.getByText('已记录Good，本次只更新一次调度。')).toBeVisible()
  const after = (await read(page))!
  expect(after.reviewLogs).toHaveLength(1)
  await page.reload()
  await expect(page.getByText('已记录Good，本次只更新一次调度。')).toBeVisible()
  expect((await read(page))!.reviewLogs).toEqual(after.reviewLogs)
  await second.close()
  await page.clock.setFixedTime(new Date('2026-10-21T10:00:00Z'))
  await page.reload()
  await page.getByRole('button', { name: '下一个复习词' }).click()
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.getByRole('button', { name: /Hard/ }).click()
  await expect.poll(async () => (await read(page))!.reviewLogs.length).toBe(2)
  expect((await read(page))!.reviewLogs[1]!.day).toBe('2026-10-21')
  await page.getByRole('button', { name: '暂停本组，保留进度' }).click()
  await page
    .getByRole('heading', { name: '本组已暂停，进度已保存。' })
    .waitFor()
  await page.getByRole('link', { name: '跳过积压，继续新词' }).click()
  await page.getByRole('button', { name: '开始本组学习' }).click()
  await page.getByRole('button', { name: '翻卡查看释义' }).waitFor()
  const resumed = (await read(page))!
  expect(resumed.reviewSession!.paused).toBe(true)
  expect(resumed.reviewLogs).toHaveLength(2)
})
test('演示推进时间只改变演示时钟，系统倒退阻止评分且可恢复', async ({
  page,
}) => {
  await seedLegacy(page, false)
  await beginReview(page)
  const graded = await finishReview(page)
  await page.goto('/#/study/demo')
  await page.getByText('学习设置与存储说明', { exact: true }).click()
  await page.getByRole('button', { name: '演示时间推进24小时' }).click()
  await expect.poll(async () => (await read(page))!.demoOffsetMs).toBe(86400000)
  expect((await read(page))!.memoryCards).toEqual(graded.memoryCards)
  expect(await page.evaluate(() => new Date().toISOString())).toBe(
    testNow.toISOString(),
  )
  await page.goto('/#/review/demo')
  await page.getByRole('button', { name: '继续复习到期词' }).click()
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.clock.setFixedTime(new Date('2026-10-19T10:00:00Z'))
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('本机时间早于')
  await expect(page.getByRole('button', { name: /Good/ })).toBeDisabled()
  expect((await read(page))!.reviewLogs).toEqual(graded.reviewLogs)
  await page.clock.setFixedTime(testNow)
  await page.reload()
  await expect(page.getByRole('button', { name: /Good/ })).toBeEnabled()
  await page.getByRole('button', { name: /Good/ }).click()
  await expect.poll(async () => (await read(page))!.reviewLogs.length).toBe(6)
  expect((await read(page))!.reviewLogs.at(-1)!.log.review).toBe(
    '2026-10-21T10:00:00.000Z',
  )
})
for (const [width, height] of [
  [1280, 720],
  [1366, 768],
  [1920, 1080],
  [320, 844],
  [390, 844],
] as const) {
  test(`${width}x${height} 复习与强化核心操作、键盘、减少动效和截图`, async ({
    page,
  }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await mkdir('docs/phase04/screenshots', { recursive: true })
    await seedLegacy(page)
    const shot = async (name: string, core?: Locator) => {
      await readyTop(page)
      if (width >= 1024 && core) {
        const box = await core.boundingBox()
        expect(box!.y).toBeGreaterThanOrEqual(0)
        expect(box!.y + box!.height).toBeLessThanOrEqual(height)
      }
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('main')!.scrollWidth <=
              document.querySelector('main')!.clientWidth,
        ),
      ).toBe(true)
      const scan = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      expect(
        scan.violations.map((v) => ({
          id: v.id,
          targets: v.nodes.map((n) => n.target),
        })),
      ).toEqual([])
      await page.screenshot({
        path: `docs/phase04/screenshots/${width}x${height}-${name}.png`,
        fullPage: width < 1024,
      })
    }
    await page.goto('/#/study/demo')
    await expect(
      page.getByRole('heading', { name: '隔离复习与强化演示' }),
    ).toBeVisible()
    await shot(
      'plan',
      page.getByRole('link', { name: '进入到期复习', exact: true }),
    )
    await beginReview(page)
    await shot('recall', page.getByRole('button', { name: '翻卡查看释义' }))
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByRole('button', { name: /Good/ }).waitFor()
    await shot('rating', page.getByRole('button', { name: /Good/ }))
    await page.getByRole('button', { name: /Good/ }).focus()
    await page.keyboard.press('Enter')
    await expect(
      page.getByText('已记录Good，本次只更新一次调度。'),
    ).toBeVisible()
    await shot('graded', page.getByRole('button', { name: '下一个复习词' }))
    await finishReview(page)
    await shot(
      'review-complete',
      page.getByRole('link', { name: '前往新词学习', exact: true }),
    )
    await page.goto('/#/reinforce/demo')
    await page.getByRole('button', { name: '开始薄弱点强化' }).click()
    await shot(
      'weak-question',
      page.getByRole('button', { name: 'der（阳性）', exact: true }),
    )
    await page.getByRole('button', { name: 'der（阳性）', exact: true }).click()
    await page.getByRole('heading', { name: '此维度回答正确。' }).waitFor()
    await shot('weak-feedback', page.getByRole('button', { name: '继续强化' }))
    await page.getByRole('button', { name: '继续强化' }).click()
    await page.getByRole('heading', { name: '本组薄弱点强化完成' }).waitFor()
    await shot(
      'weak-complete',
      page.getByRole('button', { name: '再进行一次独立强化' }),
    )
  })
}
test('关闭Chromium后断网重开恢复已评分复习，不追加评分', async ({
  baseURL,
}) => {
  test.setTimeout(120000)
  const root = path.resolve('test-results')
  await mkdir(root, { recursive: true })
  const profile = await mkdtemp(path.join(root, 'phase04-profile-'))
  let context: BrowserContext | undefined
  try {
    context = await chromium.launchPersistentContext(profile, {
      headless: true,
    })
    let page = await context.newPage()
    await page.clock.setFixedTime(testNow)
    await page.goto(`${baseURL}/#/learn/demo`)
    await page.getByRole('button', { name: '开始本组学习' }).click()
    await finishNew(page)
    await page.goto(`${baseURL}/#/review/demo`)
    await page.getByRole('button', { name: '开始到期复习' }).click()
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByRole('button', { name: /Hard/ }).click()
    await expect(
      page.getByText('已记录Hard，本次只更新一次调度。'),
    ).toBeVisible()
    const before = (await read(page))!
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await page.reload()
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await context.close()
    context = await chromium.launchPersistentContext(profile, {
      headless: true,
    })
    await context.setOffline(true)
    page = await context.newPage()
    await page.clock.setFixedTime(testNow)
    await page.goto(`${baseURL}/#/review/demo`)
    await expect(
      page.getByText('已记录Hard，本次只更新一次调度。'),
    ).toBeVisible()
    expect((await read(page))!.reviewLogs).toEqual(before.reviewLogs)
    expect((await read(page))!.reviewSession).toEqual(before.reviewSession)
    expect(await page.evaluate(() => navigator.onLine)).toBe(false)
    await page.screenshot({
      path: 'docs/phase04/screenshots/offline-review-restored.png',
      fullPage: true,
    })
    await page.getByRole('button', { name: '下一个复习词' }).click()
    await expect(
      page.getByRole('button', { name: '翻卡查看释义' }),
    ).toBeVisible()
  } finally {
    await context?.close()
    const relative = path.relative(root, path.resolve(profile))
    // 仅移除本测试在项目test-results内创建的专用临时浏览器配置。
    if (
      !relative.startsWith('..') &&
      !path.isAbsolute(relative) &&
      path.basename(profile).startsWith('phase04-profile-')
    )
      await rm(profile, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 200,
      })
  }
})
