import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import type { LearningState } from '../src/domain/learning/model'

// before仅用于在改动前记录真实基线；默认回归总是验证after的要求。
const phase = process.env.WORTLY_UX_PHASE === 'before' ? 'before' : 'after'
const out = `docs/v2-ux-refinement/${phase}`
async function state(page: Page): Promise<LearningState> {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const r = indexedDB.open('wortly-learning-v1')
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction('state'),
            q = tx.objectStore('state').get('root')
          tx.oncomplete = () => {
            db.close()
            resolve(q.result)
          }
          tx.onabort = () => reject(tx.error)
        }
        r.onerror = () => reject(r.error)
      }),
  )
}
async function font(page: Page, selector: string) {
  return page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const s = getComputedStyle(el),
        r = el.getBoundingClientRect()
      return {
        size: parseFloat(s.fontSize),
        lineHeight: parseFloat(s.lineHeight),
        color: s.color,
        background: s.backgroundColor,
        width: r.width,
        height: r.height,
        text: el.textContent,
      }
    })
}
async function top(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  const dismiss = page.getByRole('button', { name: '知道了', exact: true })
  if (await dismiss.isVisible()) await dismiss.click()
  await page.evaluate(() => window.scrollTo(0, 0))
}
for (const [width, height] of [
  [320, 844],
  [390, 844],
  [1366, 768],
] as const)
  for (const theme of ['light', 'dark'] as const) {
    test(`${width} ${theme} 原位指引、字体、反馈和主要入口`, async ({
      page,
    }) => {
      test.setTimeout(120000)
      await page.setViewportSize({ width, height })
      await page.addInitScript(
        (theme) => localStorage.setItem('wortly-appearance-v1', theme),
        theme,
      )
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await mkdir(out, { recursive: true })
      const metrics: Record<string, unknown> = { phase, width, height, theme }
      async function capture(name: string, selectors: Record<string, number>) {
        await top(page)
        const measured: Record<string, unknown> = {}
        for (const [selector, minimum] of Object.entries(selectors)) {
          const value = await font(page, selector)
          measured[selector] = value
          if (phase === 'after') {
            expect(value.size, selector).toBeGreaterThanOrEqual(minimum)
            expect(
              value.lineHeight / value.size,
              selector,
            ).toBeGreaterThanOrEqual(1.5)
          }
        }
        metrics[name] = measured
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true)
        expect(
          (
            await new AxeBuilder({ page })
              .withTags(['wcag2a', 'wcag2aa'])
              .analyze()
          ).violations,
        ).toEqual([])
        await page.screenshot({
          path: `${out}/${width}-${theme}-${name}.png`,
          fullPage: true,
        })
      }
      await page.goto('/')
      const primary = page.locator('.daily-card > .button-primary')
      await expect(primary).toHaveText(/开始学习/)
      await top(page)
      await expect(primary).toBeInViewport({ ratio: 1 })
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await capture('home', {
        '.daily-description': 15,
        '.demo-caption': 14,
        '.initial-state-notice': 14,
        ...(phase === 'before'
          ? { '.home-learning-links': 14 }
          : { '.home-library-entry p': 15 }),
      })
      if (phase === 'after') {
        await expect(page.locator('.daily-description')).toContainText(
          '基础检测',
        )
        expect(
          (await page
            .getByRole('link', {
              name: /^主题词库/,
            })
            .boundingBox())!.height,
        ).toBeGreaterThanOrEqual(44)
      }
      await primary.click()
      await expect(
        page.getByRole('button', { name: '开始本组学习', exact: true }),
      ).toBeEnabled()
      await capture('learn-start', {
        '.learning-start-panel > p': 15,
        '.learning-rail > p': 15,
        '.learning-retention-note': 14,
      })
      await page
        .getByRole('button', { name: '开始本组学习', exact: true })
        .click()
      const direct = page.getByRole('button', { name: '直接测试', exact: true })
      await expect(direct).toBeEnabled()
      await capture('learn-card', {
        '.learning-rail > p': 15,
        '.card-front span': 14,
        '.back-link': 14,
      })
      if (phase === 'after')
        await expect(direct).toHaveAccessibleDescription(/跳过翻卡/)
      await direct.click()
      await page.locator('.learning-question-panel').waitFor()
      const q = (await state(page)).session!.question!
      await page
        .getByRole('button', {
          name: q.choices.find((c) => c.key !== q.correctKey)!.label,
          exact: true,
        })
        .click()
      const retry = page.getByRole('group', { name: '立即再选一次' })
      await expect(retry).toBeVisible()
      await capture('retry', {
        '.answer-retry p': 15,
        '.learning-answer-feedback > p': 15,
      })
      const before = await state(page)
      await retry
        .getByRole('button', {
          name: q.choices.find((c) => c.key === q.correctKey)!.label,
          exact: true,
        })
        .click()
      await expect(retry.getByRole('status')).toContainText('这次答对了')
      expect(await state(page)).toEqual(before)
      for (let guard = 0; guard < 150; guard++) {
        const s = await state(page),
          session = s.session!
        if (session.phase === 'complete') break
        if (session.phase === 'introduce') {
          await page
            .getByRole('button', { name: '翻卡查看释义', exact: true })
            .click()
          await page
            .getByRole('button', { name: '开始基础测验', exact: true })
            .click()
        } else if (session.phase === 'question')
          await page
            .locator(`[data-choice-key="${session.question!.correctKey}"]`)
            .click()
        else
          await page.getByRole('button', { name: '继续', exact: true }).click()
        await expect
          .poll(async () => (await state(page)).revision)
          .toBeGreaterThan(s.revision)
      }
      await expect(
        page.getByRole('heading', { name: '本组首次学习完成', exact: true }),
      ).toBeVisible()
      await page.goto('/#/review')
      await page
        .getByRole('button', { name: '开始到期复习', exact: true })
        .click()
      await page
        .getByRole('button', { name: '翻卡查看释义', exact: true })
        .click()
      await expect(page.locator('.rating-buttons')).toBeVisible()
      await capture('review', {
        '.rating-buttons small': 14,
        '.learning-rail > p': 15,
        '.review-time-note': 14,
      })
      if (width >= 1024)
        await expect(page.getByRole('button', { name: /Good/ })).toBeInViewport(
          { ratio: 1 },
        )
      await page.goto('/#/gender')
      await expect(
        page.getByRole('button', { name: '开始词性训练', exact: true }),
      ).toBeEnabled()
      const back = page.getByRole('link', { name: /返回名词与冠词/ })
      await expect(back).toBeVisible()
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await capture('gender', { '.gender-summary > p': 15 })
      await page
        .getByRole('button', { name: '开始词性训练', exact: true })
        .click()
      await expect(
        page.getByRole('heading', { name: 'Apfel', exact: true }),
      ).toBeVisible()
      await capture('gender-question', { '.learning-rail > p': 15 })
      await writeFile(
        `${out}/${width}-${theme}-measurements.json`,
        JSON.stringify(metrics, null, 2) + '\n',
      )
    })
  }
for (const [width, height, fontPercent] of [
  [683, 384, 100],
  [320, 844, 150],
] as const) {
  test(`${width} 字体${fontPercent}% 说明与操作仍可到达`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/#/gender')
    await page.evaluate(
      (percent) => (document.documentElement.style.fontSize = `${percent}%`),
      fontPercent,
    )
    await page
      .getByRole('button', { name: '开始词性训练', exact: true })
      .click()
    const answer = page.getByRole('button', { name: 'der', exact: true })
    await answer.scrollIntoViewIfNeeded()
    await expect(answer).toBeInViewport({ ratio: 1 })
    await answer.click()
    await expect(
      page.getByRole('heading', { name: '回答正确', exact: true }),
    ).toBeVisible()
    const next = page.getByRole('button', { name: '下一题', exact: true })
    await next.scrollIntoViewIfNeeded()
    await expect(next).toBeInViewport({ ratio: 1 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    await mkdir(out, { recursive: true })
    await page.screenshot({
      path: `${out}/zoom-${width}-${fontPercent}.png`,
      fullPage: true,
    })
  })
}
