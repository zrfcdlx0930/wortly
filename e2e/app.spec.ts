import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'

test('三个主导航、设置与返回', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Hallo，今天也见面了。' }),
  ).toBeVisible()
  await page.getByRole('link', { name: /^主题词库/ }).click()
  await expect(page.getByRole('article')).toHaveCount(8)
  await expect(
    page.getByRole('link', { name: '词汇学习', exact: true }),
  ).toHaveAttribute('aria-current', 'page')
  await page.getByRole('link', { name: '语法学习', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: '语法学习', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: '语法学习', exact: true }),
  ).toHaveAttribute('aria-current', 'page')
  await page.getByRole('link', { name: '学习记录', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: '累计学习词汇' }),
  ).toBeVisible()
  await page.getByRole('link', { name: '设置', exact: true }).click()
  await expect(
    page.getByRole('combobox', { name: '每日新词', exact: true }),
  ).toBeEnabled()
  await expect(
    page.getByRole('combobox', { name: '每日新词', exact: true }),
  ).toHaveText('10 个词 / 天')
  await expect(page.getByRole('button', { name: '导出备份' })).toBeEnabled()
  await page.getByRole('link', { name: '返回学习首页' }).click()
  await expect(page.locator('a[href$="/demo"]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('词卡完整流程、键盘交互与减少动效', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/demo')
  const flip = page.getByRole('button', { name: '翻卡查看释义' })
  await flip.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('die Äpfel')).toBeVisible()
  const grammar = page.getByText('看看基础语法')
  await grammar.focus()
  await page.keyboard.press('Space')
  await expect(page.locator('details')).toHaveAttribute('open', '')
  await page.keyboard.press('Space')
  await expect(page.locator('details')).not.toHaveAttribute('open', '')
  await page.getByRole('button', { name: '还没记住' }).click()
  await expect(
    page.getByRole('status').filter({ hasText: '没关系' }),
  ).toBeVisible()
  await page.getByRole('button', { name: '下一个词' }).click()
  for (let i = 1; i < 3; i++) {
    await flip.click()
    await page.getByRole('button', { name: '记住了', exact: true }).click()
    await expect(
      page.getByRole('status').filter({ hasText: '答对了' }),
    ).toBeVisible()
    await page
      .getByRole('button', { name: i === 2 ? '完成演示' : '下一个词' })
      .click()
  }
  await expect(
    page.getByRole('heading', { name: '一小步，完成了！' }),
  ).toBeVisible()
  await expect(page.getByRole('progressbar')).toHaveAttribute(
    'aria-valuenow',
    '3',
  )
  await page.getByRole('button', { name: '再体验一次' }).click()
  await expect(page.getByRole('heading', { name: 'Apfel' })).toBeVisible()
  expect(
    await page
      .getByRole('button', { name: '翻卡查看释义' })
      .evaluate((el) => getComputedStyle(el).transitionDuration),
  ).toBe('0s')
  await page.reload()
  await expect(page.getByRole('progressbar')).toHaveAttribute(
    'aria-valuenow',
    '0',
  )
})

for (const [width, height] of [
  [320, 844],
  [390, 844],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
] as const) {
  test(`${width}x${height} 页面布局、可访问性与真实截图`, async ({ page }) => {
    // 此用例连续检查五页及词卡反馈，预算覆盖完整扫描，不省略任何断言。
    test.setTimeout(90000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await mkdir('test-results/ui-checks', { recursive: true })
    for (const route of ['/', '/library', '/records', '/settings', '/demo']) {
      await page.goto(`/#${route}`)
      await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
      await page.evaluate(() => document.fonts.ready)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      if (await page.getByRole('button', { name: '知道了' }).isVisible())
        await page.getByRole('button', { name: '知道了' }).click()
      const dimensions = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }))
      expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client)
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      expect
        .soft(
          result.violations.map(({ id, nodes }) => ({
            id,
            targets: nodes.map((node) => node.target),
          })),
        )
        .toEqual([])
      await page.screenshot({
        path: `test-results/ui-checks/${width}-${route === '/' ? 'home' : route.slice(1)}.png`,
        fullPage: true,
      })
    }
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByText('看看基础语法').click()
    await page.getByRole('button', { name: '还没记住' }).click()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(result.violations).toEqual([])
    await page.screenshot({
      path: `test-results/ui-checks/${width}-demo-back.png`,
      fullPage: true,
    })
  })
}

test('生产 PWA：缓存完成后断网，重载所有页面并操作词卡', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  const manifest = await page.request.get('/manifest.webmanifest')
  expect(manifest.ok()).toBe(true)
  const json = await manifest.json()
  expect(json.display).toBe('standalone')
  expect(json.icons).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ sizes: '192x192' }),
      expect.objectContaining({ sizes: '512x512', purpose: 'maskable' }),
    ]),
  )
  expect(
    await page.evaluate(async () => (await caches.keys()).length),
  ).toBeGreaterThan(0)
  await context.setOffline(true)
  for (const route of ['/', '/library', '/records', '/settings', '/demo']) {
    await page.goto(`/#${route}`)
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.evaluate(() => navigator.onLine)).toBe(false)
    expect(
      await page
        .locator('.brand img')
        .evaluate((img) => (img as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(0)
  }
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await expect(page.getByText('die Äpfel')).toBeVisible()
  await page.getByText('看看基础语法').click()
  await expect(page.locator('details')).toHaveAttribute('open', '')
  await page.screenshot({
    path: 'test-results/ui-checks/offline-demo.png',
    fullPage: true,
  })
})
