import { chooseOption } from './select-option'
import { test, expect, chromium } from '@playwright/test'
import { mkdtemp, mkdir } from 'node:fs/promises'
import path from 'node:path'
import AxeBuilder from '@axe-core/playwright'

test('主应用加载前正确应用浅色默认与既有选择，非法值回退浅色', async ({
  browser,
  baseURL,
}) => {
  for (const [saved, expected] of [
    [null, 'light'],
    ['light', 'light'],
    ['dark', 'dark'],
    ['system', 'dark'],
    ['invalid', 'light'],
  ] as const) {
    const context = await browser.newContext({ baseURL, colorScheme: 'dark' })
    try {
      await context.addInitScript((value) => {
        if (value !== null) localStorage.setItem('wortly-appearance-v1', value)
      }, saved)
      await context.route('**/assets/index-*.js', (route) => route.abort())
      const page = await context.newPage()
      await page.goto('/')
      await expect(page.locator('html')).toHaveAttribute('data-theme', expected)
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
        'content',
        expected === 'dark' ? '#101923' : '#F5F6F4',
      )
    } finally {
      await context.close()
    }
  }
})

test('关闭Chromium再打开仍保持主题选择', async ({ baseURL }) => {
  await mkdir('test-results', { recursive: true })
  const profile = await mkdtemp(path.resolve('test-results/appearance-'))
  let context = await chromium.launchPersistentContext(profile, {
    baseURL,
    colorScheme: 'light',
  })
  try {
    let page = await context.newPage()
    await page.goto('/#/settings')
    await chooseOption(
      page.getByRole('combobox', { name: '主题', exact: true }),
      '深色',
    )
    await context.close()
    context = await chromium.launchPersistentContext(profile, {
      baseURL,
      colorScheme: 'light',
    })
    page = await context.newPage()
    await page.goto('/#/settings')
    await expect(
      page.getByRole('combobox', { name: '主题', exact: true }),
    ).toHaveText('深色')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  } finally {
    await context.close()
  }
})

test('首次浅色、主动跟随系统、手动优先、刷新/新页持久化和离线', async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/#/settings')
  const select = page.getByRole('combobox', { name: '主题', exact: true })
  await expect(select).toHaveText('浅色')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(
    await page.evaluate(() => localStorage.getItem('wortly-appearance-v1')),
  ).toBeNull()
  await chooseOption(select, '跟随系统')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await chooseOption(select, '深色')
  await page.reload()
  await expect(select).toHaveText('深色')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    'content',
    '#101923',
  )
  const other = await context.newPage()
  await other.emulateMedia({ colorScheme: 'light' })
  await other.goto('/#/settings')
  await expect(other.locator('html')).toHaveAttribute('data-theme', 'dark')
  await chooseOption(
    other.getByRole('combobox', { name: '主题', exact: true }),
    '浅色',
  )
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await chooseOption(select, '深色')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  // ready表示已有活动注册，不保证此前打开的文档已经受控；先由活动SW加载文档再断网。
  await page.reload()
  await expect(select).toHaveText('深色')
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true)
  await context.setOffline(true)
  await page.reload()
  await expect(select).toHaveText('深色')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await context.setOffline(false)
  await other.close()
})

for (const width of [1366, 320, 390])
  test(`${width}px 深色全站对比度、3D及正式入口`, async ({ page }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 844 })
    await page.addInitScript(() =>
      localStorage.setItem('wortly-appearance-v1', 'dark'),
    )
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    const issues: { page: string; id: string; targets: unknown[] }[] = []
    const scan = async (name: string) => {
      const result = await new AxeBuilder({ page }).analyze()
      issues.push(
        ...result.violations.map((v) => ({
          page: name,
          id: v.id,
          targets: v.nodes.map((n) => n.target),
        })),
      )
    }
    for (const [route, name] of [
      ['/', 'home'],
      ['/library', 'library'],
      ['/records', 'records'],
      ['/settings', 'settings'],
      ['/learn', 'empty'],
      ['/review', 'review-empty'],
      ['/study', 'study'],
      ['/competition', 'competition'],
    ]) {
      await page.goto('/#' + route)
      await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      if (route !== '/competition')
        await expect(page.locator('a[href$="/demo"]')).toHaveCount(0)
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      await scan(name!)
      await page.screenshot({
        path: `docs/phase072-dark/screenshots/${width}-${name}.png`,
        fullPage: width < 1024,
      })
    }
    await page.goto('/#/words/wl-0005')
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByText('看看基础语法').click()
    await expect(page.locator('.grammar')).toHaveAttribute('open', '')
    await scan('word-back')
    await page.screenshot({
      path: `docs/phase072-dark/screenshots/${width}-word-back.png`,
      fullPage: width < 1024,
    })
    await page.goto('/#/learn/demo')
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByRole('button', { name: '开始基础测验' }).click()
    await scan('question')
    await page.screenshot({
      path: `docs/phase072-dark/screenshots/${width}-question.png`,
      fullPage: width < 1024,
    })
    await page.goto('/#/settings/demo')
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: '导出备份' }).click()
    const file = await (await download).path()
    await page.getByLabel('选择JSON备份', { exact: true }).setInputFiles(file!)
    await expect(
      page.getByRole('region', { name: '备份恢复预览' }),
    ).toBeVisible()
    await scan('restore-preview')
    await page.screenshot({
      path: `docs/phase072-dark/screenshots/${width}-restore-preview.png`,
      fullPage: width < 1024,
    })
    expect(issues).toEqual([])
  })

test('深色3D恢复原有旋转与柔和光泽，安装资源与应用身份一致', async ({
  page,
  request,
}) => {
  await page.emulateMedia({
    colorScheme: 'dark',
    reducedMotion: 'no-preference',
  })
  await page.addInitScript(() =>
    localStorage.setItem('wortly-appearance-v1', 'dark'),
  )
  await page.goto('/#/words/wl-0001')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(
    await page
      .locator('.flip3d-face')
      .first()
      .evaluate((e) => getComputedStyle(e, '::after').backgroundImage),
  ).toContain('radial-gradient')
  const card = page.locator('.flip3d-card'),
    box = await card.boundingBox()
  await page.mouse.move(box!.x + box!.width - 30, box!.y + 30)
  await expect
    .poll(() => card.evaluate((e) => e.style.getPropertyValue('--shine')))
    .toBe('1')
  // 在真实动画创建时暂停取帧，避免跨进程读取错过短动画。
  await page.locator('.flip3d-rotor').evaluate((element) => {
    const nativeAnimate = element.animate.bind(element)
    element.animate = (frames, options) => {
      const animation = nativeAnimate(frames, options)
      element.animate = nativeAnimate
      animation.pause()
      animation.currentTime = 95
      return animation
    }
  })
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.locator('.flip3d-rotor').evaluate((element) => {
    const animation = element.getAnimations()[0]
    if (!animation) throw Error('深色翻转动画未运行')
    animation.pause()
    animation.currentTime = 95
  })
  await page.screenshot({
    path: 'docs/phase072-dark/screenshots/desktop-dark-mid-flip.png',
  })
  await page
    .locator('.flip3d-rotor')
    .evaluate((element) =>
      element.getAnimations().forEach((animation) => animation.finish()),
    )
  await expect(page.locator('.flip3d-rotor')).toHaveCSS(
    'transform-style',
    'preserve-3d',
  )
  await expect(page.getByRole('button', { name: '回到正面' })).toBeVisible()
  const manifest = await (await request.get('/manifest.webmanifest')).json()
  expect(manifest.short_name).toBe('Wortly')
  expect(manifest.id).toBe('./')
  for (const icon of manifest.icons) {
    const res = await request.get('/' + icon.src)
    expect(res.ok()).toBe(true)
    expect(res.headers()['content-type']).toContain('image/png')
  }
  expect((await request.get('/appearance-init.js')).ok()).toBe(true)
})
