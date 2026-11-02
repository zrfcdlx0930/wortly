import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'
import type { LearningState } from '../src/domain/learning/model'

async function read(page: Page, scope: 'real' | 'demo', store = 'state') {
  return page.evaluate(
    async ({ scope, store }) =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open(
          scope === 'real' ? 'wortly-learning-v1' : 'wortly-learning-demo-v1',
        )
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
          const db = request.result,
            tx = db.transaction(store)
          const value =
            store === 'state'
              ? tx.objectStore(store).get('root')
              : tx.objectStore(store).getAll()
          tx.oncomplete = () => {
            db.close()
            resolve(value.result)
          }
          tx.onabort = () => reject(tx.error)
        }
      }),
    { scope, store },
  )
}
const state = (page: Page, scope: 'real' | 'demo') =>
  read(page, scope) as Promise<LearningState>
const route = (scope: 'real' | 'demo') =>
  `/#/learn${scope === 'demo' ? '/demo' : ''}`

for (const [scope, width, dark] of [
  ['real', 1366, false],
  ['demo', 320, true],
  ['demo', 390, false],
  ['demo', 1366, true],
] as const) {
  test(`${scope} ${width} 直接检测：不泄题、恢复、即时纠正、完整小组与离线`, async ({
    page,
    context,
  }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height: width < 1024 ? 844 : 768 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    if (dark)
      await page.addInitScript(() =>
        localStorage.setItem('wortly-appearance-v1', 'dark'),
      )
    await page.goto(route(scope))
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    const direct = page.getByRole('button', { name: '直接测试', exact: true })
    await expect(direct).toBeEnabled()
    await expect(
      page.getByRole('button', { name: '开始基础测验' }),
    ).toBeDisabled()
    const front = page.getByRole('group', { name: '词卡正面' })
    await expect(front.locator('.article')).toHaveCount(0)
    await expect(
      page.getByRole('heading', { name: '苹果', exact: true }),
    ).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: '朗读德语：der Apfel' }),
    ).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: '朗读德语：Apfel' }),
    ).toBeVisible()
    await mkdir('docs/v2-direct-quiz/screenshots', { recursive: true })
    if (width >= 1024) await expect(direct).toBeInViewport({ ratio: 1 })
    await page.screenshot({
      path: `docs/v2-direct-quiz/screenshots/${scope}-${width}-${dark ? 'dark' : 'light'}-entry.png`,
      fullPage: true,
    })
    await direct.evaluate((element) => {
      ;(element as HTMLButtonElement).click()
      ;(element as HTMLButtonElement).click()
    })
    await expect
      .poll(async () => (await state(page, scope)).session!.phase)
      .toBe('question')
    const questionState = await state(page, scope),
      q = questionState.session!.question!
    expect(questionState.session!.hasRevealed).toBe(false)
    expect(questionState.progress).toEqual({})
    expect(questionState.memoryCards).toEqual({})
    const events = (await read(page, scope, 'events')) as {
      type: string
      command: { direct?: boolean }
    }[]
    expect(events.filter((e) => e.type === 'quiz')).toHaveLength(1)
    expect(events.find((e) => e.type === 'quiz')!.command.direct).toBe(true)
    expect(events.filter((e) => e.type === 'flip')).toHaveLength(0)
    await page.getByRole('link', { name: '返回首页，保留进度' }).click()
    await page.goto(route(scope))
    await expect(page.locator('.learning-question-panel')).toBeVisible()
    expect((await state(page, scope)).session).toEqual(questionState.session)
    await page.reload()
    await expect(page.locator('.learning-question-panel')).toBeVisible()
    expect((await state(page, scope)).session).toEqual(questionState.session)
    const wrong = q.choices.find((c) => c.key !== q.correctKey)!
    await page.getByRole('button', { name: wrong.label, exact: true }).click()
    const retry = page.getByRole('group', { name: '立即再选一次' })
    await expect(retry).toBeVisible()
    const firstError = await state(page, scope),
      firstEvents = await read(page, scope, 'events')
    await retry
      .getByRole('button', {
        name: q.choices.find((c) => c.key === q.correctKey)!.label,
        exact: true,
      })
      .click()
    await expect(retry.getByRole('status')).toContainText('这次答对了')
    expect(await state(page, scope)).toEqual(firstError)
    expect(await read(page, scope, 'events')).toEqual(firstEvents)
    expect(
      firstError.progress[firstError.session!.task.wordId]!.dimensions.meaning,
    ).toMatchObject({ attempts: 1, wrong: 1, correct: 0 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze())
        .violations,
    ).toEqual([])
    await mkdir('docs/v2-direct-quiz/screenshots', { recursive: true })
    await page.screenshot({
      path: `docs/v2-direct-quiz/screenshots/${scope}-${width}-${dark ? 'dark' : 'light'}-retry.png`,
      fullPage: true,
    })
    for (let guard = 0; guard < 150; guard++) {
      const before = await state(page, scope),
        session = before.session!
      if (session.phase === 'complete') break
      if (session.phase === 'introduce')
        await page
          .getByRole('button', { name: '直接测试', exact: true })
          .click()
      else if (session.phase === 'question')
        await page
          .locator(`[data-choice-key="${session.question!.correctKey}"]`)
          .click()
      else await page.getByRole('button', { name: '继续', exact: true }).click()
      await expect
        .poll(async () => (await state(page, scope)).revision)
        .toBeGreaterThan(before.revision)
    }
    const complete = await state(page, scope)
    expect(complete.session!.phase).toBe('complete')
    expect(Object.keys(complete.memoryCards)).toHaveLength(5)
    expect(
      Object.values(complete.memoryCards).every((m) => m.card.reps === 0),
    ).toBe(true)
    expect(complete.reviewLogs).toEqual([])
    expect(
      complete.progress[firstError.session!.task.wordId]!.dimensions.meaning,
    ).toMatchObject({ attempts: 2, wrong: 1, correct: 1 })
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await context.setOffline(true)
    await page.reload()
    await expect(
      page.getByRole('heading', { name: '本组首次学习完成' }),
    ).toBeVisible()
    expect(await state(page, scope)).toEqual(complete)
    await context.setOffline(false)
    if (scope === 'demo') {
      await page.goto('/#/records')
      await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
    }
  })
}

test('正常翻卡仍可完整学习，直接测试首次答对也只完成一次', async ({ page }) => {
  await page.goto('/#/learn')
  await page.getByRole('button', { name: '开始本组学习' }).click()
  const direct = page.getByRole('button', { name: '直接测试' })
  await direct.focus()
  await expect(direct).toBeFocused()
  await page.keyboard.press('Enter')
  await page.getByRole('button', { name: '苹果', exact: true }).click()
  await page.getByRole('button', { name: '继续', exact: true }).click()
  await page.getByRole('button', { name: 'der（阳性）' }).click()
  await page.getByRole('button', { name: '继续', exact: true }).click()
  await expect(page.getByRole('button', { name: '翻卡查看释义' })).toBeVisible()
  const saved = await state(page, 'real')
  expect(Object.keys(saved.memoryCards)).toHaveLength(1)
  expect(saved.progress['wl-0001']!.dimensions.meaning).toMatchObject({
    attempts: 1,
    correct: 1,
    wrong: 0,
  })
  expect(saved.progress['wl-0001']!.dimensions.gender).toMatchObject({
    attempts: 1,
    correct: 1,
    wrong: 0,
  })
  expect(saved.reviewLogs).toEqual([])
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await expect(page.getByRole('button', { name: '直接测试' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: '开始基础测验' })).toBeEnabled()
  await page.getByRole('button', { name: '开始基础测验' }).click()
  await expect(page.locator('.learning-question-panel')).toBeVisible()
})
