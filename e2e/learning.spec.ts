import { chooseOption } from './select-option'
import { chromium, expect, test } from '@playwright/test'
import type { BrowserContext, Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import path from 'node:path'
import type { LearningState } from '../src/domain/learning/model'

const databaseNames = {
  real: 'wortly-learning-v1',
  demo: 'wortly-learning-demo-v1',
}
async function nativeRead<T>(
  page: Page,
  scope: 'real' | 'demo',
  store: 'state' | 'events' = 'state',
): Promise<T> {
  return page.evaluate(
    async ({ name, store }) =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open(name)
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          const tx = db.transaction(store)
          const request =
            store === 'state'
              ? tx.objectStore(store).get('root')
              : tx.objectStore(store).getAll()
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
    { name: databaseNames[scope], store },
  ) as Promise<T>
}
const snapshot = (page: Page) => nativeRead<LearningState>(page, 'demo')
async function ready(page: Page) {
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
}
async function start(page: Page) {
  await page.goto('/#/learn/demo')
  await ready(page)
  await page.getByRole('button', { name: '开始本组学习', exact: true }).click()
  await page.getByRole('button', { name: '翻卡查看释义' }).waitFor()
}
async function quiz(page: Page) {
  const current = await snapshot(page)
  if (!current.session!.hasRevealed)
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.getByRole('button', { name: '开始基础测验' }).click()
  await expect
    .poll(async () => (await snapshot(page)).session!.phase)
    .toBe('question')
}
async function finishGroup(page: Page) {
  for (let guard = 0; guard < 150; guard++) {
    const current = await snapshot(page)
    const session = current.session!
    if (session.phase === 'complete') return current
    if (session.phase === 'introduce') await quiz(page)
    else if (session.phase === 'question')
      await page
        .locator(`[data-choice-key="${session.question!.correctKey}"]`)
        .click()
    else await page.getByRole('button', { name: '继续', exact: true }).click()
    await expect
      .poll(async () => (await snapshot(page)).revision)
      .toBeGreaterThan(current.revision)
  }
  throw new Error('学习小组没有在有限步骤内结束')
}

for (const [scope, width, dark] of [
  ['real', 1366, false],
  ['demo', 320, false],
  ['demo', 390, true],
  ['demo', 1366, true],
] as const) {
  test(`${scope} ${width}px 即时纠正不改首次错误、事件或FSRS，刷新仍可恢复`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width < 1024 ? 844 : 768 })
    await page.emulateMedia({
      colorScheme: dark ? 'dark' : 'light',
      reducedMotion: 'reduce',
    })
    if (dark)
      await page.addInitScript(() =>
        localStorage.setItem('wortly-appearance-v1', 'dark'),
      )
    const read = () => nativeRead<LearningState>(page, scope)
    await page.goto(`/#/learn${scope === 'demo' ? '/demo' : ''}`)
    await ready(page)
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByRole('button', { name: '开始基础测验' }).click()
    const question = (await read()).session!.question!
    const wrong = question.choices.find(
      (choice) => choice.key !== question.correctKey,
    )!
    const correct = question.choices.find(
      (choice) => choice.key === question.correctKey,
    )!
    await page.getByRole('button', { name: wrong.label, exact: true }).click()
    const retry = page.getByRole('group', { name: '立即再选一次' })
    await expect(retry).toBeVisible()
    const original = await read()
    const events = await nativeRead(page, scope, 'events')
    await retry.getByRole('button', { name: wrong.label, exact: true }).click()
    await expect(retry.getByRole('status')).toContainText('还没选对')
    await retry
      .getByRole('button', { name: correct.label, exact: true })
      .focus()
    await page.keyboard.press('Enter')
    await expect(retry.getByRole('status')).toContainText('这次答对了')
    await expect(retry.getByRole('status')).toBeInViewport()
    expect(await read()).toEqual(original)
    expect(await nativeRead(page, scope, 'events')).toEqual(events)
    expect(
      original.progress[original.session!.task.wordId]!.dimensions[
        question.dimension
      ],
    ).toMatchObject({ attempts: 1, correct: 0, wrong: 1 })
    await expect(page.locator('.correct-answer')).toContainText(correct.label)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    const scan = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze()
    expect(scan.violations.map((issue) => issue.id)).toEqual([])
    await mkdir('docs/v2-answer-retry/screenshots', { recursive: true })
    await page.screenshot({
      path: `docs/v2-answer-retry/screenshots/${scope}-${width}-${dark ? 'dark' : 'light'}-corrected.png`,
      fullPage: true,
    })
    await page.reload()
    await expect(retry.getByRole('status')).toContainText('首次答错已记录')
    expect(await read()).toEqual(original)
    await page.getByRole('button', { name: '继续', exact: true }).click()
    await expect
      .poll(async () => (await read()).session!.phase)
      .toBe('question')
    expect((await read()).session!.question!.dimension).toBe('gender')
    if (scope === 'demo') {
      const complete = await finishGroup(page)
      expect(
        complete.progress[original.session!.task.wordId]!.dimensions.meaning,
      ).toMatchObject({ attempts: 2, wrong: 1, correct: 1, retryAttempts: 1 })
      expect(complete.reviewLogs).toEqual([])
      await page.goto('/#/records')
      await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
    }
  })
}

test('正式入口为空，目标切换真实持久化，演示目标不影响正式设置', async ({
  page,
}) => {
  await page.goto('/#/settings')
  const goal = page.getByRole('combobox', { name: '每日新词', exact: true })
  await chooseOption(goal, '15 个词 / 天')
  await expect(goal).toBeEnabled()
  await page.reload()
  await expect(goal).toHaveText('15 个词 / 天')
  await page.goto('/#/learn')
  await expect(
    page.getByRole('button', { name: '开始本组学习', exact: true }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: '开始本组学习' })).toHaveCount(
    1,
  )
  await expect(page.locator('a[href$="/demo"]')).toHaveCount(0)
  await page.goto('/#/competition')
  await page.getByRole('link', { name: '隔离学习演示', exact: true }).click()
  await page.getByText('学习设置与存储说明', { exact: true }).click()
  const demoGoal = page.getByRole('combobox', { name: '演示每日新词目标' })
  await expect(demoGoal).toHaveText('10 个词 / 天')
  await chooseOption(demoGoal, '5 个词 / 天')
  await expect(demoGoal).toBeEnabled()
  await page.reload()
  await page.getByText('学习设置与存储说明', { exact: true }).click()
  await expect(demoGoal).toHaveText('5 个词 / 天')
  await page.goto('/#/settings')
  await expect(goal).toHaveText('15 个词 / 天')
})

test('词义对但性别错、刷新恢复、间隔重练与两组首次学习闭环', async ({
  page,
}) => {
  test.setTimeout(120000)
  await start(page)
  await quiz(page)
  await page.getByRole('button', { name: '苹果', exact: true }).click()
  await page.getByRole('button', { name: '继续', exact: true }).click()
  await page.getByRole('button', { name: 'das（中性）', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: '再核对一遍。' }),
  ).toBeVisible()
  await page.reload()
  await expect(
    page.getByRole('heading', { name: '再核对一遍。' }),
  ).toBeVisible()
  const afterWrong = await snapshot(page)
  expect(
    afterWrong.progress['fixture-wl-0001']!.dimensions.meaning!.correct,
  ).toBe(1)
  expect(afterWrong.progress['fixture-wl-0001']!.dimensions.gender!.wrong).toBe(
    1,
  )
  await page.getByRole('button', { name: '继续', exact: true }).click()
  const complete = await finishGroup(page)
  expect(
    Object.values(complete.progress).filter((word) => word.firstCompletedAt),
  ).toHaveLength(5)
  expect(complete.progress['fixture-wl-0001']!.dimensions.gender).toMatchObject(
    { attempts: 2, correct: 1, wrong: 1, retryAttempts: 1 },
  )
  const history = complete.session!.history
  const first = history.indexOf('fixture-wl-0001')
  const repeated = history.indexOf('fixture-wl-0001', first + 1)
  expect(
    new Set(history.slice(first + 1, repeated)).size,
  ).toBeGreaterThanOrEqual(2)
  expect(complete.session!.extraUsed).toBeLessThanOrEqual(2)
  await expect(
    page.getByText('首次完成不代表长期掌握', { exact: false }),
  ).toBeVisible()
  await page.getByRole('button', { name: '学习下一组', exact: true }).click()
  const all = await finishGroup(page)
  expect(
    Object.values(all.progress).filter((word) => word.firstCompletedAt),
  ).toHaveLength(10)
  expect(all.progress['fixture-wl-0009']!.dimensions.case!.attempts).toBe(1)
  await page.goto('/#/records')
  await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
  await expect(page.getByText('暂无数据', { exact: true })).toHaveCount(3)
})

test('原生双击和另一页面同时作答，唯一事件和分数均只有一份', async ({
  page,
  context,
}) => {
  await start(page)
  await quiz(page)
  const other = await context.newPage()
  await other.goto('/#/learn/demo')
  await ready(other)
  await other.locator('[data-choice-key]').first().waitFor()
  const before = await snapshot(page)
  const selector = `[data-choice-key="${before.session!.question!.correctKey}"]`
  await Promise.all([
    page.locator(selector).evaluate((element) => {
      ;(element as HTMLButtonElement).click()
      ;(element as HTMLButtonElement).click()
    }),
    other
      .locator(selector)
      .evaluate((element) => (element as HTMLButtonElement).click()),
  ])
  await expect(
    page.getByRole('heading', { name: '回答正确，继续核对。' }),
  ).toBeVisible()
  await expect(
    other.getByRole('heading', { name: '回答正确，继续核对。' }),
  ).toBeVisible()
  expect(
    (await snapshot(page)).progress['fixture-wl-0001']!.dimensions.meaning!
      .attempts,
  ).toBe(1)
  const events = await nativeRead<Array<{ id: string; type: string }>>(
    page,
    'demo',
    'events',
  )
  expect(events.filter((event) => event.type === 'answer')).toHaveLength(1)
  expect(new Set(events.map((event) => event.id)).size).toBe(events.length)
})

for (const [width, height] of [
  [1366, 768],
  [320, 844],
  [390, 844],
] as const) {
  test(`${width}x${height} 学习状态截图、核心操作与可访问性`, async ({
    page,
  }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await start(page)
    const capture = async (name: string) => {
      await page.evaluate(() => document.fonts.ready)
      const scan = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      expect(
        scan.violations.map((issue) => ({
          id: issue.id,
          targets: issue.nodes.map((node) => node.target),
        })),
      ).toEqual([])
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
              document.documentElement.clientWidth &&
            document.querySelector('main')!.scrollWidth <=
              document.querySelector('main')!.clientWidth,
        ),
      ).toBe(true)
      if (await page.getByRole('button', { name: '知道了' }).isVisible())
        await page.getByRole('button', { name: '知道了' }).click()
      await page.evaluate(() => {
        document.querySelector('main')!.scrollTo(0, 0)
        window.scrollTo(0, 0)
        if (document.activeElement instanceof HTMLElement)
          document.activeElement.blur()
      })
      await page.mouse.move(0, 0)
      await page.screenshot({
        path: `docs/phase03/screenshots/${width}x${height}-${name}.png`,
        fullPage: width < 1024,
      })
    }
    await capture('intro')
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await expect(
      page.getByRole('button', { name: '开始基础测验' }),
    ).toBeEnabled()
    await capture('card-back')
    if (width >= 1024) {
      const box = await page
        .getByRole('button', { name: '开始基础测验' })
        .boundingBox()
      expect(box!.y + box!.height).toBeLessThan(height)
    }
    await quiz(page)
    await capture('question')
    const current = await snapshot(page)
    const wrong = current.session!.question!.choices.find(
      (choice) => choice.key !== current.session!.question!.correctKey,
    )!
    await page.locator(`[data-choice-key="${wrong.key}"]`).click()
    await expect(
      page.getByRole('heading', { name: '再核对一遍。' }),
    ).toBeVisible()
    await capture('wrong-feedback')
    await finishGroup(page)
    await capture('complete')
  })
}

test('持久配置关闭Chromium再打开，断网仍恢复原反馈和两个独立数据库', async ({
  baseURL,
}) => {
  test.setTimeout(120000)
  const root = path.resolve('test-results')
  await mkdir(root, { recursive: true })
  const profile = await mkdtemp(path.join(root, 'phase03-profile-'))
  let browserContext: BrowserContext | undefined
  try {
    browserContext = await chromium.launchPersistentContext(profile, {
      headless: true,
    })
    let page = await browserContext.newPage()
    await page.goto(`${baseURL}/#/settings`)
    await chooseOption(
      page.getByRole('combobox', { name: '每日新词', exact: true }),
      '15 个词 / 天',
    )
    await expect(
      page.getByRole('combobox', { name: '每日新词', exact: true }),
    ).toBeEnabled()
    await page.goto(`${baseURL}/#/learn/demo`)
    await page.getByRole('button', { name: '开始本组学习' }).click()
    await quiz(page)
    await page.getByRole('button', { name: '苹果', exact: true }).click()
    await page.getByRole('button', { name: '继续', exact: true }).click()
    await page.getByRole('button', { name: 'das（中性）', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: '再核对一遍。' }),
    ).toBeVisible()
    const before = await snapshot(page)
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await page.reload()
    await page.waitForFunction(() =>
      Boolean(navigator.serviceWorker.controller),
    )
    await browserContext.close()
    browserContext = await chromium.launchPersistentContext(profile, {
      headless: true,
    })
    await browserContext.setOffline(true)
    page = await browserContext.newPage()
    await page.goto(`${baseURL}/#/learn/demo`)
    await expect(
      page.getByRole('heading', { name: '再核对一遍。' }),
    ).toBeVisible()
    expect((await snapshot(page)).session).toEqual(before.session)
    expect(await page.evaluate(() => navigator.onLine)).toBe(false)
    await page.screenshot({
      path: 'docs/phase03/screenshots/offline-browser-reopened.png',
      fullPage: true,
    })
    await page.getByRole('button', { name: '继续', exact: true }).click()
    await expect(
      page.getByRole('button', { name: '翻卡查看释义' }),
    ).toBeVisible()
    await page.goto(`${baseURL}/#/records`)
    await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
    await page.goto(`${baseURL}/#/settings`)
    await expect(
      page.getByRole('combobox', { name: '每日新词', exact: true }),
    ).toHaveText('15 个词 / 天')
  } finally {
    await browserContext?.close()
    // 只清理本测试在当前项目test-results内创建的专用临时配置目录。
    const relative = path.relative(root, path.resolve(profile))
    if (
      !relative.startsWith('..') &&
      !path.isAbsolute(relative) &&
      path.basename(profile).startsWith('phase03-profile-')
    )
      await rm(profile, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 200,
      })
  }
})
