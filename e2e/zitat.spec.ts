import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { dailyIndex } from '../src/features/zitat/edition'
const lines = readFileSync('src/content/zitat/zitat-lines.txt', 'utf8')
  .trim()
  .split('\n')
  .map((s) => JSON.parse(s))
test('本地午夜轮换、同日刷新、断网首次读译注、键盘与焦点', async ({
  page,
  context,
}) => {
  const requested: string[] = []
  page.on('request', (request) => requested.push(request.url()))
  await page.clock.install({ time: new Date(2028, 1, 28, 23, 59, 50) })
  await page.goto('/')
  const line = page.locator('.zitat-words')
  await expect(line).toHaveText(lines[dailyIndex('2028-02-28')].de)
  await page.evaluate(() => navigator.serviceWorker.ready)
  expect(
    requested.filter((url) => /zitat-notes|\/notes-|\.mp3/.test(url)),
  ).toEqual([])
  await context.setOffline(true)
  await page.clock.fastForward(16000)
  await expect(line).toHaveText(lines[dailyIndex('2028-02-29')].de)
  await page.reload()
  await expect(line).toHaveText(lines[dailyIndex('2028-02-29')].de)
  const button = page.locator('.zitat-open')
  await button.press('Enter')
  await expect(page.locator('.zitat-sheet blockquote')).toHaveText(
    lines[dailyIndex('2028-02-29')].de,
  )
  await expect(page.locator('.zitat-sheet a')).toHaveAttribute(
    'href',
    /^https:\/\/www.gutenberg.org\//,
  )
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()
  await page.locator('.daily-card .button').click()
  await expect(page).toHaveURL(/#\/learn/)
})
test('原句资源失效仍能启动学习', async ({ page }) => {
  await page.route('**/zitat-lines-*.txt', (route) => route.abort())
  await page.goto('/')
  await page.locator('.daily-card .button').click()
  await expect(page.getByRole('button', { name: '开始本组学习' })).toBeVisible()
})
for (const [width, height, day, dark] of [
  [320, 700, 33, true],
  [390, 844, 0, false],
  [390, 844, 4, true],
  [1366, 768, 0, false],
  [1440, 900, 33, true],
] as const) {
  test(
    width + ' × ' + height + ' 书签与译注 ' + day,
    async ({ browser }, info) => {
      const ctx = await browser.newContext({
        hasTouch: width < 500,
        viewport: { width, height },
        reducedMotion: 'reduce',
      })
      const page = await ctx.newPage()
      await page.clock.setFixedTime(new Date(2026, 11, 19 + day, 11))
      if (dark)
        await page.addInitScript(() =>
          localStorage.setItem('wortly-appearance-v1', 'dark'),
        )
      await page.goto('/')
      await expect(page.locator('html')).toHaveAttribute(
        'data-theme',
        dark ? 'dark' : 'light',
      )
      await expect(page.locator('.zitat-words')).toHaveText(lines[day].de)
      await page.evaluate(() => navigator.serviceWorker.ready)
      await page.getByRole('button', { name: '知道了' }).waitFor()
      await page.evaluate(() => document.fonts.ready)
      const nav = await page.locator('nav').boundingBox()
      const start = await page.locator('.daily-card .button').boundingBox()
      expect(start!.y + start!.height).toBeLessThanOrEqual(nav!.y)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      await page.screenshot({ path: info.outputPath('home.png') })
      const button = page.locator('.zitat-open')
      if (width < 500) await button.tap()
      else await button.click()
      await expect(page.locator('blockquote')).toHaveText(lines[day].de)
      await expect(page.locator('.zitat-zh')).toBeVisible()
      expect(
        await page
          .locator('.zitat-sheet')
          .evaluate((e) => e.scrollWidth <= e.clientWidth),
      ).toBe(true)
      const scan = await new AxeBuilder({ page })
        .include('.atlas-sheet')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      expect(scan.violations.map((v) => v.id)).toEqual([])
      await page.screenshot({ path: info.outputPath('read.png') })
      await page.getByRole('button', { name: '关闭', exact: true }).click()
      await expect(button).toBeFocused()
      await ctx.close()
    },
  )
}
