import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
const candidates = JSON.parse(
  readFileSync('src/content/lexicon/candidates.json', 'utf8'),
) as { entries: { themeId: string; review: { status: string } }[] }

test('许可原文可从设置打开并在生产缓存后离线读取', async ({
  page,
  context,
}) => {
  await page.goto('/#/settings')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await context.setOffline(true)
  await page.getByRole('link', { name: '查看第三方软件与字体许可' }).click()
  await expect(page.locator('body')).toContainText('ts-fsrs 5.4.2')
  await expect(page.locator('body')).toContainText('SIL OPEN FONT LICENSE')
})

test('八主题200个稳定ID不重复；80已发布与120草稿预览隔离', async ({ page }) => {
  const ids = new Set<string>()
  for (const theme of [
    'greetings',
    'food',
    'family',
    'home',
    'city',
    'time',
    'life',
    'hobbies',
  ]) {
    await page.goto(`/#/library/${theme}`)
    const words = candidates.entries.filter((entry) => entry.themeId === theme)
    await expect(page.locator('.entry-list li')).toHaveCount(words.length)
    await expect(page.locator('.draft-badge')).toHaveCount(words.length)
    await expect(page.locator('.draft-badge')).toHaveText(
      words.map((word) =>
        word.review.status === 'published' ? 'published' : 'draft · 待正式确认',
      ),
    )
    for (const href of await page
      .locator('.entry-link')
      .evaluateAll((links) =>
        links.map((link) => link.getAttribute('href')!),
      )) {
      const id = href.match(/wl-\d{4}/)![0]
      expect(ids.has(id)).toBe(false)
      ids.add(id)
    }
  }
  expect(ids.size).toBe(200)
  await page.goto('/#/words/wl-0016')
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.getByText('看看基础语法').click()
  await expect(page.locator('.conjugation-grid dd')).toHaveText([
    'bin',
    'bist',
    'ist',
    'sind',
    'seid',
    'sind',
  ])
  await page.goto('/#/learn')
  await expect(
    page.getByRole('button', { name: '开始本组学习', exact: true }),
  ).toBeVisible()
  await page.goto('/#/review')
  await expect(
    page.getByText('目前没有到期复习', { exact: true }).first(),
  ).toBeVisible()
  await page.goto('/#/records')
  await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
})

for (const [width, height] of [
  [1366, 768],
  [320, 844],
] as const)
  test(`${width}px 新候选与主题实际截图、无横向溢出`, async ({ page }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const [route, name, back] of [
      ['/library/greetings', 'greetings', false],
      ['/words/wl-0016', 'sein', true],
      ['/words/wl-0022', 'milk-pending', true],
      ['/words/wl-0080', 'gern', true],
    ] as const) {
      await page.goto(`/#${route}`)
      await page.getByRole('heading', { level: 1 }).waitFor()
      if (await page.getByRole('button', { name: '知道了' }).isVisible())
        await page.getByRole('button', { name: '知道了' }).click()
      if (back) {
        await page.getByRole('button', { name: '翻卡查看释义' }).click()
        await page.getByText('看看基础语法').click()
      }
      await page.evaluate(() => document.fonts.ready)
      if (await page.getByRole('button', { name: '知道了' }).isVisible())
        await page.getByRole('button', { name: '知道了' }).click()
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector('main')!.scrollWidth <=
              document.querySelector('main')!.clientWidth,
        ),
      ).toBe(true)
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
            .analyze()
        ).violations,
      ).toEqual([])
      // 缓存提示可能在扫描期间异步出现，截图前再次关闭，不改应用状态。
      if (await page.getByRole('button', { name: '知道了' }).isVisible())
        await page.getByRole('button', { name: '知道了' }).click()
      await page.screenshot({
        path: `docs/phase05/screenshots/${width}-${name}.png`,
        fullPage: true,
      })
    }
  })
