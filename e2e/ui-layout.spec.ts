import { a1ThemeCounts } from './beta-content'
import { expect, test } from '@playwright/test'

test('完成演示并刷新后，正常页面仍是未开始状态', async ({ page }) => {
  await page.goto('/#/demo')
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByRole('button', { name: '记住了', exact: true }).click()
    await page
      .getByRole('button', { name: i === 2 ? '完成演示' : '下一个词' })
      .click()
  }
  await page.getByRole('link', { name: '返回学习首页' }).first().click()
  await expect(page.locator('.daily-count strong')).toHaveText('0')
  await expect(page.locator('.review-card strong')).toHaveText('0')
  await expect(page.locator('.streak-title strong')).toHaveText('0')
  await page.getByRole('link', { name: '学习记录', exact: true }).click()
  await page.reload()
  await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
  await expect(page.getByText('暂无数据', { exact: true })).toHaveCount(3)
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await page.getByRole('link', { name: '词汇学习', exact: true }).click()
  await page.getByRole('link', { name: /^主题词库/ }).click()
  await expect(page.locator('.published-count')).toHaveCount(8)
  await expect(page.locator('.published-count')).toHaveText(
    Object.values(a1ThemeCounts).map((count) => `${count} 个可学习`),
  )
})

for (const [width, height] of [
  [1366, 768],
  [1440, 900],
  [1920, 1080],
] as const) {
  test(`${width}x${height} 首页与记录核心信息完整处于首屏`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    for (const route of ['/', '/records']) {
      await page.goto(`/#${route}`)
      await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
      // 缓存提示异步出现；必须在它占位后验证首屏，不能靠时序漏测。
      await expect(
        page.getByRole('complementary', { name: '应用缓存提示' }),
      ).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      if (route === '/')
        await expect(page.locator('.daily-card > div').first()).toHaveCSS(
          'display',
          'flex',
        )
      const bounds = await page.evaluate(() => {
        const main = document.querySelector('main')!
        return {
          scroll: main.scrollHeight,
          available: main.clientHeight,
          contentBottom: main.lastElementChild!.getBoundingClientRect().bottom,
          mainBottom: main.getBoundingClientRect().bottom,
          navTop: document.querySelector('nav')!.getBoundingClientRect().top,
        }
      })
      expect(bounds.scroll).toBeLessThanOrEqual(bounds.available + 1)
      expect(bounds.contentBottom).toBeLessThanOrEqual(bounds.mainBottom)
      expect(bounds.navTop).toBeGreaterThanOrEqual(bounds.mainBottom)
      if (width === 1366)
        await page.screenshot({
          path: `docs/phase06/screenshots/1366-cache-notice-${route === '/' ? 'home' : 'records'}-after-fix.png`,
        })
    }
  })
}

test('低窗口、200% 等效视口与放大字体下保留完整可滚动内容', async ({
  page,
}) => {
  // 683×384 CSS 视口等效于 1366×768 屏幕在 200% 页面缩放时的布局空间。
  for (const scenario of [
    { width: 1366, height: 500, font: 100 },
    { width: 683, height: 384, font: 100 },
    { width: 1366, height: 768, font: 150 },
  ]) {
    await page.setViewportSize(scenario)
    for (const route of ['/', '/library', '/records', '/settings', '/demo']) {
      await page.goto(`/#${route}`)
      await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
      await page.evaluate((font) => {
        document.documentElement.style.fontSize = `${font}%`
      }, scenario.font)
      await page.evaluate(() => document.fonts.ready)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      if (route === '/' || route === '/records') {
        if (await page.getByRole('button', { name: '知道了' }).isVisible())
          await page.getByRole('button', { name: '知道了' }).click()
        await page.screenshot({
          path: `docs/ui-optimization/after/${scenario.width}x${scenario.height}-font${scenario.font}-${route === '/' ? 'home' : 'records'}.png`,
        })
      }
      const main = page.getByRole('main')
      // 滚动到末尾后，最后一段内容应能完全到达可见区域，且不被导航遮住。
      await main.evaluate((el) => {
        el.scrollTop = el.scrollHeight
        window.scrollTo(0, document.documentElement.scrollHeight)
      })
      const tail =
        route === '/demo'
          ? page.locator('.demo-bottom-note')
          : route === '/settings'
            ? page.locator('.offline-info p').last()
            : route === '/records'
              ? page.locator('.panel-footnote')
              : route === '/library'
                ? page.locator('.inline-callout')
                : page.locator('.home-library-entry')
      await tail.scrollIntoViewIfNeeded()
      const bounds = await tail.boundingBox()
      expect(bounds).not.toBeNull()
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(
        scenario.height + 1,
      )
      if (scenario.width >= 1024) {
        const mainBounds = await main.boundingBox()
        expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(
          mainBounds!.y + mainBounds!.height + 1,
        )
      } else if (route !== '/demo') {
        const navigation = await page
          .getByRole('navigation', { name: '主导航' })
          .boundingBox()
        expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(navigation!.y)
      }
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = ''
    })
  }
})
