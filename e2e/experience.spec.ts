import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import type { LearningState } from '../src/domain/learning/model'

// 新阶段可另存对比图，避免浏览器回归覆盖旧阶段证据。
const captureRoot = process.env.WORTLY_UI_CAPTURE_DIR ?? 'docs/phase035/after'

async function snapshot(page: Page): Promise<LearningState> {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('wortly-learning-demo-v1')
        open.onerror = () => reject(open.error)
        open.onsuccess = () => {
          const db = open.result
          const tx = db.transaction('state')
          const request = tx.objectStore('state').get('root')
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
  )
}
async function start(page: Page) {
  await page.goto('/#/learn/demo')
  await page.getByRole('button', { name: '开始本组学习', exact: true }).click()
  await page.getByRole('button', { name: '翻卡查看释义' }).waitFor()
}
async function finish(page: Page) {
  for (let guard = 0; guard < 150; guard++) {
    const current = await snapshot(page)
    if (current.session!.phase === 'complete') {
      await page.getByRole('heading', { name: /这组.*个新词/ }).waitFor()
      return
    }
    if (current.session!.phase === 'introduce') {
      if (!current.session!.hasRevealed)
        await page.getByRole('button', { name: '翻卡查看释义' }).click()
      await page.getByRole('button', { name: '开始基础测验' }).click()
    } else if (current.session!.phase === 'question') {
      await page
        .locator(`[data-choice-key="${current.session!.question!.correctKey}"]`)
        .click()
    } else await page.getByRole('button', { name: '继续', exact: true }).click()
    await expect
      .poll(async () => (await snapshot(page)).revision)
      .toBeGreaterThan(current.revision)
  }
  throw Error('小组没有在有限步骤内完成')
}
async function top(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  const toast = page.getByRole('button', { name: '知道了' })
  if (await toast.isVisible()) await toast.click()
  await page.evaluate(() => {
    document.querySelector('main')!.scrollTo(0, 0)
    window.scrollTo(0, 0)
  })
}
async function withinViewport(page: Page, locator: Locator) {
  await expect(locator).toBeVisible()
  const box = await locator.boundingBox()
  expect(box!.y).toBeGreaterThanOrEqual(0)
  expect(box!.y + box!.height).toBeLessThanOrEqual(page.viewportSize()!.height)
}

for (const [width, height] of [
  [1280, 720],
  [1366, 768],
  [1920, 1080],
  [320, 844],
  [390, 844],
] as const) {
  test(`${width}x${height} 全站核心操作、折叠统计与改版后截图`, async ({
    page,
  }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await mkdir(captureRoot, { recursive: true })
    const measurements: unknown[] = []
    const capture = async (name: string, core?: Locator) => {
      await top(page)
      if (width >= 1024 && core) await withinViewport(page, core)
      if (width >= 1024 && name === 'library') {
        const lastTheme = page.locator('.theme-directory-link').last()
        await withinViewport(page, lastTheme)
        const main = await page.locator('main').boundingBox()
        const last = await lastTheme.boundingBox()
        expect(last!.y + last!.height).toBeLessThanOrEqual(
          main!.y + main!.height,
        )
      }
      const measurement = await page.evaluate(() => ({
        documentScroll: document.documentElement.scrollHeight,
        viewport: innerHeight,
        mainScroll: document.querySelector('main')!.scrollHeight,
        mainClient: document.querySelector('main')!.clientHeight,
        horizontal:
          document.documentElement.scrollWidth > innerWidth ||
          document.querySelector('main')!.scrollWidth >
            document.querySelector('main')!.clientWidth,
      }))
      expect(measurement.horizontal).toBe(false)
      if (width >= 1024)
        expect(measurement.documentScroll).toBeLessThanOrEqual(height + 1)
      const scan = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      expect(
        scan.violations.map((v) => ({
          id: v.id,
          targets: v.nodes.map((n) => n.target),
        })),
      ).toEqual([])
      measurements.push({ name, ...measurement })
      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement)
          document.activeElement.blur()
      })
      await page.mouse.move(0, 0)
      await page.screenshot({
        path: `${captureRoot}/${width}x${height}-${name}.png`,
        fullPage: width < 1024,
      })
    }
    for (const [route, name, selector] of [
      ['/', 'home', '.home-actions .button'],
      ['/library', 'library', '.library-page > .page-heading .button'],
      ['/records', 'records', '.record-empty .button'],
      ['/settings', 'settings', '#daily-goal'],
      ['/demo', 'legacy-demo', '.flip-button'],
      ['/words/wl-0001', 'word-front', '.preview-controls .button:last-child'],
    ]) {
      await page.goto(`/#${route}`)
      await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
      await capture(name!, page.locator(selector!))
    }
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByRole('button', { name: '回到正面' }).waitFor()
    await capture('word-back', page.getByRole('button', { name: '回到正面' }))
    if (width >= 1024)
      await withinViewport(page, page.getByRole('link', { name: '下一个词' }))
    await start(page)
    await capture(
      'learning-front',
      page.getByRole('button', { name: '翻卡查看释义' }),
    )
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByRole('button', { name: '回到正面' }).waitFor()
    await capture(
      'learning-back',
      page.getByRole('button', { name: '开始基础测验' }),
    )
    if (width >= 1024)
      await withinViewport(page, page.getByRole('button', { name: '回到正面' }))
    await page.getByRole('button', { name: '开始基础测验' }).click()
    await page.locator('[data-choice-key]').first().waitFor()
    await capture('question', page.locator('[data-choice-key]').last())
    const q = (await snapshot(page)).session!.question!
    await page
      .locator(
        `[data-choice-key="${q.choices.find((c) => c.key !== q.correctKey)!.key}"]`,
      )
      .click()
    await page.getByRole('heading', { name: '再核对一遍。' }).waitFor()
    await capture(
      'wrong-feedback',
      page.getByRole('button', { name: '继续', exact: true }),
    )
    await finish(page)
    await expect(page.locator('.completion-details')).not.toHaveAttribute(
      'open',
    )
    await expect(page.locator('.dimension-list')).not.toBeVisible()
    await capture(
      'complete',
      page.getByRole('button', { name: '学习下一组', exact: true }),
    )
    const saved = await snapshot(page)
    const summary = page.locator('.completion-details > summary')
    await summary.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.dimension-list')).toBeVisible()
    expect(await snapshot(page)).toEqual(saved)
    await capture('complete-expanded')
    await summary.click()
    await expect(page.locator('.completion-details')).not.toHaveAttribute(
      'open',
    )
    expect(await snapshot(page)).toEqual(saved)
    await page.reload()
    await expect(
      page.getByRole('heading', { name: /这组.*个新词/ }),
    ).toBeVisible()
    await expect(page.locator('.completion-details')).not.toHaveAttribute(
      'open',
    )
    expect(await snapshot(page)).toEqual(saved)
    await writeFile(
      `${captureRoot}/${width}x${height}-measurements.json`,
      JSON.stringify(measurements, null, 2) + '\n',
    )
    await page.goto('/#/records')
    await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
  })
}

test('短时反馈、按下状态、键盘焦点及减少动效', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await start(page)
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  const back = page.locator('.card-back')
  await expect(back).toBeVisible()
  expect(await back.evaluate((e) => getComputedStyle(e).animationName)).toBe(
    'none',
  )
  await expect(page.locator('.flip3d-rotor')).toHaveCSS(
    'transform-style',
    'preserve-3d',
  )
  await page.getByRole('button', { name: '开始基础测验' }).click()
  const choice = page.locator('[data-choice-key]').first()
  await choice.waitFor()
  await page.keyboard.press('Tab')
  await choice.focus()
  expect(
    await choice.evaluate((e) => getComputedStyle(e).outlineStyle),
  ).not.toBe('none')
  const box = await choice.boundingBox()
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2)
  await page.mouse.down()
  expect(await choice.evaluate((e) => getComputedStyle(e).boxShadow)).not.toBe(
    'none',
  )
  await page.mouse.up()
  await expect(page.locator('.learning-answer-feedback')).toBeVisible()
  await expect(page.locator('.learning-feedback-panel > svg')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(
    await page
      .locator('.learning-answer-feedback')
      .evaluate((e) => getComputedStyle(e).animationName),
  ).toBe('none')
  expect(
    await page
      .locator('.progress > span')
      .evaluate((e) => getComputedStyle(e).transitionDuration),
  ).toBe('0s')
})

test('小高度、放大字体与等效缩放下展开内容仍可到达', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(120000)
  for (const [width, height, font] of [
    [1280, 500, 100],
    [640, 360, 100],
    [1280, 720, 150],
  ]) {
    const context = await browser.newContext({
      baseURL,
      viewport: { width: width!, height: height! },
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    await start(page)
    await page.evaluate((f) => {
      document.documentElement.style.fontSize = `${f}%`
    }, font)
    await finish(page)
    await page.locator('.completion-details > summary').click()
    await page.locator('.learning-options > summary').click()
    await page
      .getByRole('button', { name: '重置演示进度' })
      .scrollIntoViewIfNeeded()
    const box = await page
      .getByRole('button', { name: '重置演示进度' })
      .boundingBox()
    expect(box!.y + box!.height).toBeLessThanOrEqual(height!)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    await page.screenshot({
      path: `${captureRoot}/${width}x${height}-font${font}-expanded.png`,
      fullPage: width! < 1024,
    })
    await context.close()
  }
})
