import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'

for (const [width, height] of [
  [320, 844],
  [390, 844],
  [1280, 720],
  [1366, 768],
  [1920, 1080],
] as const) {
  test(`${width}x${height} 首页与目录：双主题、首屏主操作、触控与长标题`, async ({
    page,
  }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await mkdir('docs/ui-structure/screenshots', { recursive: true })
    for (const mode of ['light', 'dark'] as const) {
      await page.goto('/#/settings')
      await page
        .getByRole('combobox', { name: '主题', exact: true })
        .selectOption(mode)
      await page.goto('/#/')
      await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
      await expect(
        page.getByRole('complementary', { name: '应用缓存提示' }),
      ).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const start = page.getByRole('link', { name: '开始学习', exact: true })
      await expect(start).toHaveAttribute('href', '#/learn')
      const button = await start.boundingBox()
      const nav = await page
        .getByRole('navigation', { name: '主导航' })
        .boundingBox()
      expect(button!.y).toBeGreaterThanOrEqual(0)
      expect(button!.y + button!.height).toBeLessThanOrEqual(nav!.y)
      expect(button!.height).toBeGreaterThanOrEqual(44)
      expect(
        await page
          .locator('.home-today')
          .evaluate((el) => getComputedStyle(el).backgroundColor),
      ).toBe('rgba(0, 0, 0, 0)')
      await expect(page.locator('.home-progress-copy strong')).toHaveCSS(
        'font-size',
        '16px',
      )
      const shortcuts = page
        .getByRole('region', { name: '按主题浏览' })
        .getByRole('link')
      await expect(shortcuts).toHaveCount(4)
      await expect(shortcuts.nth(2)).toHaveAttribute('href', '#/library/food')
      await page.screenshot({
        path: `docs/ui-structure/screenshots/${width}-${mode}-home.png`,
        fullPage: true,
      })
      await page.screenshot({
        path: `docs/ui-structure/screenshots/${width}-${mode}-home-viewport.png`,
      })
      await shortcuts.nth(2).click()
      await expect(page).toHaveURL(/#\/library\/food$/)
      await expect(page.locator('.entry-list > li')).toHaveCount(10)
      await page.goto('/#/library')
      const directory = page.getByRole('list', { name: '主题目录' })
      const rows = directory.getByRole('link')
      await expect(rows).toHaveCount(8)
      await expect(page.locator('.theme-word-count')).toHaveText(
        Array(8).fill('10 词'),
      )
      expect(
        await rows.evaluateAll((elements) =>
          elements.every((el) => el.getBoundingClientRect().height >= 44),
        ),
      ).toBe(true)
      await rows.first().focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      await expect(rows.first()).toBeFocused()
      await expect(rows.first()).toHaveCSS('outline-style', 'solid')
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('main')!.scrollWidth <=
              document.querySelector('main')!.clientWidth,
        ),
      ).toBe(true)
      await page.screenshot({
        path: `docs/ui-structure/screenshots/${width}-${mode}-library.png`,
        fullPage: true,
      })
      await page.screenshot({
        path: `docs/ui-structure/screenshots/${width}-${mode}-library-viewport.png`,
      })
      // 仅在测试DOM注入压力文本，不改词库或主题数据。
      await page
        .locator('.theme-name-de')
        .first()
        .evaluate((el) => {
          el.textContent =
            'EinsehrlangesdeutschesThemenwort mit weiteren Wörtern'
        })
      await page
        .locator('.theme-name-zh')
        .first()
        .evaluate((el) => {
          el.textContent = '用于验证换行的很长中文主题标题'
        })
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('main')!.scrollWidth <=
              document.querySelector('main')!.clientWidth,
        ),
      ).toBe(true)
      await rows.last().scrollIntoViewIfNeeded()
      const tail = await rows.last().boundingBox()
      const bottomNav = await page
        .getByRole('navigation', { name: '主导航' })
        .boundingBox()
      expect(tail!.y + tail!.height).toBeLessThanOrEqual(bottomNav!.y)
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/#\/library\/greetings$/)
      await expect(page.locator('.entry-list > li')).toHaveCount(10)
    }
  })
}
