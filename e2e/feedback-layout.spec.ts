import { test, expect } from '@playwright/test'
import type { Page, Locator } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import type { LearningState } from '../src/domain/learning/model'

const phase =
  process.env.WORTLY_FEEDBACK_PHASE === 'before' ? 'before' : 'after'
const out = `docs/v2-feedback-layout/${phase}`
async function raw(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{
        state: LearningState
        events: unknown[]
        preferences: unknown
        gender: unknown
      }>((resolve, reject) => {
        const r = indexedDB.open('wortly-learning-v1')
        r.onerror = () => reject(r.error)
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction(['state', 'events', 'preferences', 'gender']),
            s = tx.objectStore('state').get('root'),
            e = tx.objectStore('events').getAll(),
            p = tx.objectStore('preferences').get('root'),
            g = tx.objectStore('gender').get('root')
          tx.oncomplete = () => {
            resolve({
              state: s.result,
              events: e.result,
              preferences: p.result ?? null,
              gender: g.result ?? null,
            })
            db.close()
          }
          tx.onabort = () => reject(tx.error)
        }
      }),
  )
}
async function top(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => {
    document.querySelector('main')?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  })
}
async function inside(page: Page, control: Locator) {
  await expect(control).toBeVisible()
  const box = (await control.boundingBox())!,
    main = (await page.locator('main').boundingBox())!
  expect(box.y).toBeGreaterThanOrEqual(main.y)
  expect(box.y + box.height).toBeLessThanOrEqual(main.y + main.height + 1)
}
for (const [width, height, theme] of [
  [1280, 720, 'light'],
  [1366, 768, 'light'],
  [1366, 768, 'dark'],
  [1920, 1080, 'light'],
  [320, 844, 'light'],
  [390, 844, 'dark'],
] as const) {
  test(`${width}x${height} ${theme} 首屏、纠正状态与词性反馈`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(
      (theme) => localStorage.setItem('wortly-appearance-v1', theme),
      theme,
    )
    await mkdir(out, { recursive: true })
    const metrics: Record<string, unknown> = { phase, width, height, theme }
    async function capture(name: string) {
      await top(page)
      metrics[name] = await page.evaluate(() => {
        const m = document.querySelector('main')!
        return {
          scrollTop: m.scrollTop,
          scrollHeight: m.scrollHeight,
          clientHeight: m.clientHeight,
          windowScrollY: scrollY,
        }
      })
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
    await expect(
      page.getByRole('complementary', { name: '应用缓存提示' }),
    ).toBeVisible()
    await capture('home')
    if (phase === 'after') {
      await expect(
        page.getByRole('heading', { name: '从生活里，认识德语' }),
      ).toHaveCount(0)
      await expect(page.locator('.theme-preview')).toHaveCount(0)
      await expect(page.locator('.home-gender-entry')).toHaveCount(1)
      const link = page
        .locator('.home-gender-entry')
        .getByRole('link', { name: '开始词性训练', exact: true })
      await expect(link).toHaveAttribute('href', '#/gender')
      if (width >= 1024) {
        await inside(page, link)
        expect(
          await page
            .locator('main')
            .evaluate((m) => m.scrollHeight <= m.clientHeight + 1),
        ).toBe(true)
      }
    }
    await page.locator('.daily-card > .button-primary').click()
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    await page.getByRole('button', { name: '直接测试', exact: true }).click()
    await page.locator('.learning-question-panel').waitFor()
    const question = (await raw(page)).state.session!.question!,
      wrong = question.choices.find((c) => c.key !== question.correctKey)!
    await page.getByRole('button', { name: wrong.label, exact: true }).click()
    const retry = page.getByRole('group', { name: '立即再选一次' })
    await expect(retry).toBeVisible()
    await capture('retry-wrong')
    if (phase === 'after' && width >= 1024) {
      for (const b of await retry.getByRole('button').all())
        await inside(page, b)
      await inside(
        page,
        page.getByRole('button', { name: '继续', exact: true }),
      )
    }
    const before = await raw(page)
    await retry
      .getByRole('button', {
        name: question.choices.find((c) => c.key === question.correctKey)!
          .label,
        exact: true,
      })
      .click()
    await expect(retry.getByRole('status')).toContainText('这次答对了')
    expect(await raw(page)).toEqual(before)
    await capture('retry-corrected')
    if (phase === 'after') {
      await expect(
        page.getByRole('heading', {
          name: '纠正成功，可以继续。',
          exact: true,
        }),
      ).toBeVisible()
      await expect(page.locator('.learning-feedback-panel')).toHaveClass(
        /corrected/,
      )
      if (width >= 1024) {
        await inside(page, retry)
        await inside(
          page,
          page.getByRole('button', { name: '继续', exact: true }),
        )
      }
    }
    await page.reload()
    await expect(
      page.getByRole('heading', { name: '再核对一遍。', exact: true }),
    ).toBeVisible()
    expect(await raw(page)).toEqual(before)
    await page
      .getByRole('link', { name: '返回首页，保留进度', exact: true })
      .click()
    if (phase === 'before')
      await page
        .getByRole('link', { name: 'Der / Die / Das 词性训练', exact: true })
        .click()
    else
      await page
        .locator('.home-gender-entry')
        .getByRole('link', { name: '开始词性训练', exact: true })
        .click()
    await page
      .getByRole('button', { name: '开始词性训练', exact: true })
      .click()
    const choices = page.getByRole('group', { name: '选择这个名词的冠词' })
    await expect(
      page.getByRole('heading', { name: 'Apfel', exact: true }),
    ).toBeVisible()
    await expect(choices.locator('[data-answer-state]')).toHaveCount(0)
    await choices.getByRole('button', { name: 'das', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: '这次选错了', exact: true }),
    ).toBeVisible()
    await capture('gender-wrong')
    const saved = await raw(page)
    expect(saved.state).toEqual(before.state)
    expect(saved.events).toEqual(before.events)
    if (phase === 'after') {
      await expect(page.locator('.gender-feedback')).toHaveAttribute(
        'data-result',
        'incorrect',
      )
      await expect(
        choices.locator('[data-answer-state="correct"]'),
      ).toContainText('der')
      await expect(
        choices.locator('[data-answer-state="wrong"]'),
      ).toContainText('das')
      if (width >= 1024) {
        await inside(page, choices)
        await inside(
          page,
          page.getByRole('button', { name: '下一题', exact: true }),
        )
      }
    }
    await page.getByRole('button', { name: '下一题', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: 'Buch', exact: true }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'das', exact: true }).click()
    await expect(
      page.getByRole('heading', { name: '回答正确', exact: true }),
    ).toBeVisible()
    await capture('gender-correct')
    if (phase === 'after') {
      await expect(page.locator('.gender-feedback')).toHaveAttribute(
        'data-result',
        'correct',
      )
      await expect(page.locator('.gender-feedback svg')).toBeVisible()
      if (width >= 1024)
        await inside(
          page,
          page.getByRole('button', { name: '下一题', exact: true }),
        )
    }
    const after = await raw(page)
    expect(after.state).toEqual(before.state)
    expect(after.events).toEqual(before.events)
    await writeFile(
      `${out}/${width}-${theme}-measurements.json`,
      JSON.stringify(metrics, null, 2) + '\n',
    )
  })
}
