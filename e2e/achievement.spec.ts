import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import type { LearningState } from '../src/domain/learning/model'

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true })
const ticket = (page: Page) => page.locator('.arrival-ticket')

// 只读已提交的真实快照，所有学习行为都经由界面完成。
function snapshot(page: Page): Promise<LearningState> {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('wortly-learning-v1')
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          const request = db
            .transaction('state')
            .objectStore('state')
            .get('root')
          request.onsuccess = () => resolve(request.result)
          request.onerror = () => reject(request.error)
          db.close()
        }
      }),
  )
}

async function finish(page: Page) {
  for (let i = 0; i < 70; i++) {
    const state = await snapshot(page)
    const s = state.session!
    if (s.phase === 'complete') return state
    if (s.phase === 'introduce') await button(page, '直接测试').click()
    else if (s.phase === 'question')
      await page
        .locator('[data-choice-key="' + s.question!.correctKey + '"]')
        .click()
    else
      await button(page, '继续').evaluate((node) => {
        const next = node as HTMLButtonElement
        next.click()
        next.click()
      })
    await expect
      .poll(async () => (await snapshot(page)).revision, {
        intervals: [15, 35, 80],
      })
      .toBeGreaterThan(state.revision)
  }
  throw Error('新词组未结束')
}

async function checkLayout(page: Page) {
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.querySelector('main')!.scrollWidth <=
          document.querySelector('main')!.clientWidth,
    ),
  ).toBe(true)
  await expect(ticket(page)).toBeInViewport({ ratio: 0.95 })
  const scan = await new AxeBuilder({ page })
    .include('.arrival-ticket')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze()
  expect(scan.violations.map((v) => v.id)).toEqual([])
}

test('两组新词、目标和到期复习：双击、跨页同步、断网与回看', async ({
  page,
  context,
}, info) => {
  test.setTimeout(90000)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/#/learn')
  await page.evaluate(() => navigator.serviceWorker.ready)
  if (await button(page, '知道了').isVisible())
    await button(page, '知道了').click()
  const peer = await context.newPage()
  await peer.goto('/#/learn')
  await expect(button(peer, '开始本组学习')).toBeVisible()
  await button(page, '开始本组学习').click()
  await button(page, '直接测试').waitFor()
  const first = await finish(page)
  expect(first.groups).toHaveLength(1)
  await expect(ticket(page)).toHaveAttribute('data-fresh', 'true')
  await expect(ticket(page)).toContainText('这组 5 个新词')
  await expect(page.locator('.arrival-words li')).toHaveCount(
    first.session!.wordIds.length,
  )
  await expect(page.locator('.arrival-words')).toContainText('der Apfel')
  await expect(ticket(peer)).toHaveAttribute('data-fresh', 'false')
  await peer.close()
  await checkLayout(page)
  await page.waitForTimeout(950)
  await expect(page.locator('.arrival-copy h2')).toBeFocused()
  await page.screenshot({ path: info.outputPath('first.png') })
  await button(page, '学习下一组').press('Enter')
  await button(page, '直接测试').waitFor()
  await context.setOffline(true)
  await page.reload()
  await button(page, '直接测试').waitFor()
  await expect(ticket(page)).toHaveCount(0)
  const second = await finish(page)
  expect(second.groups).toHaveLength(2)
  expect(Object.keys(second.memoryCards)).toHaveLength(10)
  await expect(ticket(page)).toHaveAttribute('data-milestone', 'true')
  await expect(ticket(page)).toContainText('今天学了 10 个新词')
  await expect(page.locator('.arrival-words li')).toHaveCount(5)
  await page.waitForTimeout(960)
  await page.screenshot({ path: info.outputPath('goal.png') })
  await button(page, '切换深浅外观').click()
  await page.setViewportSize({ width: 390, height: 844 })
  await checkLayout(page)
  await page.screenshot({
    path: info.outputPath('goal-dark.png'),
    fullPage: true,
  })
  await page.reload()
  await expect(ticket(page)).toHaveAttribute('data-fresh', 'false')
  await expect(ticket(page)).toContainText('Rückblick')
  expect(
    await ticket(page).evaluate(
      (n) => n.getAnimations({ subtree: true }).length,
    ),
  ).toBe(0)
  expect(await snapshot(page)).toEqual(second)
  await page.getByRole('link', { name: /先复习到期词/ }).click()
  await button(page, '开始到期复习').click()
  for (let i = 0; i < 10; i++) {
    await page.getByRole('button', { name: /翻卡查看释义/ }).click()
    await page.getByRole('button', { name: /Good/ }).click()
    await button(page, i === 9 ? '完成本组复习' : '下一个复习词').click()
  }
  await expect(ticket(page)).toHaveAttribute('data-fresh', 'true')
  await expect(ticket(page)).toContainText(
    '这组复习了 10 个词。当前到期词已全部复习。',
  )
  await checkLayout(page)
  await page.waitForTimeout(960)
  await page.screenshot({ path: info.outputPath('review.png'), fullPage: true })
  await page.reload()
  await expect(ticket(page)).toHaveAttribute('data-fresh', 'false')
  expect((await snapshot(page)).reviewLogs).toHaveLength(10)
})

test.describe('手机触控和减少动效', () => {
  test.use({
    viewport: { width: 320, height: 740 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  test('语法提前结束只展示结果，完整五题后盖章，选题返回不重播', async ({
    page,
  }, info) => {
    await page.goto('/#/grammar/perfect-participle?level=A2')
    await page.getByRole('link', { name: '直接练习' }).tap()
    await button(page, '开始练习').tap()
    await button(page, '结束本组').tap()
    await expect(page.getByText('首答正确 0 题，已作答 0 题。')).toBeVisible()
    await expect(ticket(page)).toHaveCount(0)
    await page.getByRole('link', { name: '再练一组' }).tap()
    await button(page, '开始练习').tap()
    for (const [i, answer] of [
      'gespielt',
      'studiert',
      'angerufen',
      'gekauft',
      'gearbeitet',
    ].entries()) {
      if (i < 3)
        await page.getByRole('radio', { name: answer, exact: true }).check()
      else await page.getByRole('textbox').fill(answer)
      await button(page, '提交答案').tap()
      await button(page, i === 4 ? '完成本组' : '下一题').tap()
    }
    await expect(ticket(page)).toContainText('首答正确 5 题，已作答 5 题。')
    await expect(ticket(page)).toHaveAttribute('data-fresh', 'true')
    expect(
      await ticket(page).evaluate(
        (n) => n.getAnimations({ subtree: true }).length,
      ),
    ).toBe(0)
    await checkLayout(page)
    await page.screenshot({
      path: info.outputPath('grammar.png'),
      fullPage: true,
    })
    await page.getByRole('link', { name: '再练一组' }).tap()
    await button(page, '开始练习').waitFor()
    await page.goBack()
    await expect(ticket(page)).toHaveAttribute('data-fresh', 'false')
  })
  test('词性训练按首答反馈，刷新不再触发', async ({ page }, info) => {
    await page.goto('/#/gender')
    await button(page, '开始词性训练').tap()
    for (let i = 0; i < 10; i++) {
      await button(page, 'der').tap()
      await button(page, i === 9 ? '查看训练结果' : '下一题').tap()
    }
    await expect(ticket(page)).toHaveAttribute('data-fresh', 'true')
    const wrong = await page
      .locator('.gender-summary > .gender-errors li')
      .count()
    await expect(ticket(page)).toContainText(
      '共10题 · 首次答对' + (10 - wrong) + '题',
    )
    await checkLayout(page)
    await page.screenshot({
      path: info.outputPath('gender.png'),
      fullPage: true,
    })
    await page.reload()
    await expect(ticket(page)).toHaveAttribute('data-fresh', 'false')
  })
})
