import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
const candidates = JSON.parse(
  readFileSync('src/content/lexicon/candidates.json', 'utf8'),
) as { entries: { themeId: string }[] }

for (const [width, height] of [
  [320, 844],
  [390, 844],
  [1280, 720],
  [1366, 768],
  [1920, 1080],
] as const) {
  test(`${width}x${height} 普鲁士蓝：双主题、主操作、词性入口与词库导航`, async ({
    page,
  }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await mkdir('docs/public-release/screenshots', { recursive: true })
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
      // 切换路由后鼠标可能正落在新页面按钮上，先退出悬停再检查基础配色。
      await page.mouse.move(1, 1)
      await expect(
        page.getByRole('heading', { name: 'Hallo，今天也见面了。' }),
      ).toBeVisible()
      await expect(page.locator('.daily-card')).toHaveCount(1)
      await expect(page.locator('.streak-card')).toHaveCount(1)
      await expect(page.locator('html')).toHaveCSS(
        'background-color',
        mode === 'light' ? 'rgb(245, 246, 244)' : 'rgb(16, 25, 35)',
      )
      const start = page.getByRole('link', { name: '开始学习', exact: true })
      await expect(start).toHaveAttribute('href', '#/learn')
      await expect(start).toHaveCSS(
        'background-color',
        mode === 'light' ? 'rgb(4, 50, 83)' : 'rgb(155, 198, 230)',
      )
      await expect(start).toHaveCSS(
        'color',
        mode === 'light' ? 'rgb(255, 255, 255)' : 'rgb(16, 34, 52)',
      )
      await start.hover()
      await expect(start).toHaveCSS(
        'background-color',
        mode === 'light' ? 'rgb(11, 70, 110)' : 'rgb(179, 215, 239)',
      )
      await page.mouse.move(1, 1)
      await expect(start).toHaveCSS(
        'background-color',
        mode === 'light' ? 'rgb(4, 50, 83)' : 'rgb(155, 198, 230)',
      )
      const button = await start.boundingBox(),
        nav = await page
          .getByRole('navigation', { name: '主导航' })
          .boundingBox()
      expect(button!.y + button!.height).toBeLessThanOrEqual(nav!.y)
      expect(button!.height).toBeGreaterThanOrEqual(44)
      await expect(page.locator('.theme-preview')).toHaveCount(0)
      const training = page
        .locator('.home-gender-entry')
        .getByRole('link', { name: '开始词性训练', exact: true })
      await expect(training).toHaveAttribute('href', '#/gender')
      expect((await training.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      await page.screenshot({
        path: `docs/public-release/screenshots/${width}-${mode}-home.png`,
      })
      await training.click()
      await expect(page).toHaveURL(/#\/gender$/)
      await expect(
        page.getByRole('button', { name: '开始词性训练', exact: true }),
      ).toBeVisible()
      await page
        .getByRole('link', { name: '返回学习首页，保留训练', exact: true })
        .click()
      await page
        .getByRole('navigation', { name: '主导航' })
        .getByRole('link', { name: '主题词库', exact: true })
        .click()
      await expect(page.locator('.theme-card')).toHaveCount(8)
      await page.locator('.theme-content-link[href="#/library/food"]').click()
      await expect(page).toHaveURL(/#\/library\/food$/)
      await expect(page.locator('.entry-list > li')).toHaveCount(
        candidates.entries.filter((entry) => entry.themeId === 'food').length,
      )
      await page.goto('/#/library')
      await expect(page.locator('.theme-card')).toHaveCount(8)
      await expect(page.locator('.published-count')).toHaveText(
        [
          'greetings',
          'food',
          'family',
          'home',
          'city',
          'time',
          'life',
          'hobbies',
        ].map(
          (theme) =>
            `${candidates.entries.filter((entry) => entry.themeId === theme).length} 个已发布`,
        ),
      )
      expect(
        await page
          .locator('.theme-content-link')
          .evaluateAll((es) =>
            es.every((e) => e.getBoundingClientRect().height >= 44),
          ),
      ).toBe(true)
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('main')!.scrollWidth <=
              document.querySelector('main')!.clientWidth,
        ),
      ).toBe(true)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      await page.screenshot({
        path: `docs/public-release/screenshots/${width}-${mode}-library.png`,
      })
      const last = page.locator('.theme-content-link').last()
      await last.scrollIntoViewIfNeeded()
      const box = await last.boundingBox(),
        bottom = await page
          .getByRole('navigation', { name: '主导航' })
          .boundingBox()
      expect(box!.y + box!.height).toBeLessThanOrEqual(bottom!.y)
      await last.focus()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/#\/library\/hobbies$/)
    }
  })
}
