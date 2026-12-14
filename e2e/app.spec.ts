import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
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

async function observePageEntrances(page: Page, pauseOn = '') {
  await page.addInitScript((pausedPage) => {
    const paths: string[] = []
    Object.assign(window, { entrancePaths: paths })
    const original = Element.prototype.animate
    Element.prototype.animate = function (frames, options) {
      const animation = original.call(this, frames, options)
      if (animation.id === 'page-entrance') {
        const path = window.location.hash.split('?')[0]!
        paths.push(path)
        if (path === pausedPage) {
          animation.pause()
          animation.currentTime = 70
        }
      }
      return animation
    }
  }, pauseOn)
  return () =>
    page.evaluate(() => Reflect.get(window, 'entrancePaths') as string[])
}

test.describe('站内页面转场', () => {
  test.use({ serviceWorkers: 'block' })

  test('页面转场等待懒加载，覆盖导航、内页和历史，筛选保持当前页', async ({
    page,
  }, testInfo) => {
    const played = await observePageEntrances(page, '#/grammar')
    let releaseChunk!: () => void
    const loading = new Promise<void>((resolve) => {
      releaseChunk = resolve
    })
    await page.route('**/assets/GrammarPage-*.js', async (route) => {
      await loading
      await route.continue()
    })
    await page.goto('/#/')
    const nav = page.getByRole('navigation', { name: '主导航' })
    await expect(
      page.getByRole('heading', { name: 'Hallo，今天也见面了。' }),
    ).toBeVisible()
    expect(await played()).toEqual([])
    const fetched = page.waitForRequest(/\/assets\/GrammarPage-.*\.js$/)
    await nav.getByRole('link', { name: '语法学习' }).press('Enter')
    await fetched
    expect(await played()).toEqual([])
    releaseChunk()

    await expect(
      page.getByRole('heading', { name: '语法学习', exact: true }),
    ).toBeVisible()
    await expect.poll(played).toEqual(['#/grammar'])
    const content = page.locator('.route-content')
    const frame = await content.evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        opacity: Number(style.opacity),
        y: new DOMMatrixReadOnly(style.transform).m42,
      }
    })
    expect(frame.opacity).toBeGreaterThan(0.3)
    expect(frame.opacity).toBeLessThan(1)
    expect(frame.y).toBeGreaterThan(0)
    await page.screenshot({
      path: testInfo.outputPath('grammar-page-entering.png'),
    })
    await content.evaluate((element) =>
      element
        .getAnimations()
        .find((animation) => animation.id === 'page-entrance')
        ?.finish(),
    )

    const filter = page.getByRole('button', { name: 'A1', exact: true })
    await filter.click()
    await expect(filter).toHaveAttribute('aria-pressed', 'true')
    expect(await played()).toEqual(['#/grammar'])
    const verbs = page
      .getByRole('region', { name: '语法模块' })
      .getByRole('link', { name: /^动词与变位/ })
    await verbs.click()
    await expect.poll(played).toEqual(['#/grammar', '#/grammar/modules/verbs'])
    await page.goBack()
    await expect
      .poll(played)
      .toEqual(['#/grammar', '#/grammar/modules/verbs', '#/grammar'])
    await content.evaluate((element) =>
      element
        .getAnimations()
        .find((animation) => animation.id === 'page-entrance')
        ?.finish(),
    )
    await page.goForward()
    await expect
      .poll(played)
      .toEqual([
        '#/grammar',
        '#/grammar/modules/verbs',
        '#/grammar',
        '#/grammar/modules/verbs',
      ])
    await page.getByRole('link', { name: '设置', exact: true }).click()
    await expect.poll(played).toContain('#/settings')
    await expect(page.locator('#main-content')).toBeFocused()
  })

  test('窄屏演示转场保留进度入口并及时响应减少动态效果', async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 740 })
    await page.addInitScript(() =>
      localStorage.setItem('wortly-appearance-v1', 'dark'),
    )
    const played = await observePageEntrances(page, '#/learn/demo')
    await page.goto('/#/competition')
    await page.getByRole('link', { name: '隔离学习演示' }).click()
    await expect(page).toHaveURL(/#\/learn\/demo$/)
    await expect(
      page.getByRole('button', { name: '开始本组学习' }),
    ).toBeVisible()
    await expect.poll(played).toEqual(['#/learn/demo'])
    await page.screenshot({
      path: testInfo.outputPath('demo-page-entering-dark.png'),
    })

    await page.emulateMedia({ reducedMotion: 'reduce' })
    const content = page.locator('.route-content')
    await expect(content).toHaveCSS('transform', 'none')
    await expect(content).toHaveCSS('opacity', '1')
    await page.getByRole('button', { name: '开始本组学习' }).click()
    await expect(
      page.getByRole('button', { name: '翻卡查看释义' }),
    ).toBeVisible()
    expect(await played()).toEqual(['#/learn/demo'])
    await page.goBack()
    await expect(
      page.getByRole('heading', { name: '比赛与开发演示' }),
    ).toBeVisible()
    expect(await played()).toEqual(['#/learn/demo'])
    await expect(content).toHaveCSS('opacity', '1')
  })
})
test('底栏胶囊随路由拉伸、回弹和浏览器历史定位', async ({ page }) => {
  await page.goto('/#/library')
  const nav = page.getByRole('navigation', { name: '主导航' })
  const thumb = nav.locator('.bottom-nav-thumb')
  const words = nav.getByRole('link', { name: '词汇学习' })
  const records = nav.getByRole('link', { name: '学习记录' })
  await expect(words).toHaveAttribute('aria-current', 'page')
  expect(await thumb.evaluate((el) => el.getAnimations().length)).toBe(0)

  await records.click()
  await expect(records).toHaveAttribute('aria-current', 'page')
  const peak = await thumb.evaluate((el) => {
    const animation = el.getAnimations()[0]
    const frame = (animation?.effect as KeyframeEffect | undefined)
      ?.getKeyframes()
      .find((item) => item.offset === 0.36)
    return frame?.transform
  })
  expect(peak).toContain('scaleX(3)')
  await expect
    .poll(() => thumb.evaluate((el) => el.getAnimations().length))
    .toBe(0)
  const finalBox = await thumb.boundingBox()
  const linkBox = await records.boundingBox()
  expect(finalBox!.x).toBeCloseTo(linkBox!.x, 0)
  expect(finalBox!.width).toBeCloseTo(linkBox!.width, 0)

  await page.goBack()
  await expect(words).toHaveAttribute('aria-current', 'page')
  await page.goForward()
  await expect(records).toHaveAttribute('aria-current', 'page')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const grammar = nav.getByRole('link', { name: '语法学习' })
  await grammar.press('Enter')
  await expect(grammar).toHaveAttribute('aria-current', 'page')
  expect(await thumb.evaluate((el) => el.getAnimations().length)).toBe(0)
  expect((await thumb.boundingBox())!.x).toBeCloseTo(
    (await grammar.boundingBox())!.x,
    0,
  )
})

test.describe('窄屏深色底栏', () => {
  test.use({
    viewport: { width: 320, height: 740 },
    isMobile: true,
    hasTouch: true,
  })

  test('手指可拖动胶囊，松手才切换页面', async ({
    page,
    context,
  }, testInfo) => {
    await page.addInitScript(() =>
      localStorage.setItem('wortly-appearance-v1', 'dark'),
    )
    await page.goto('/#/grammar')
    const nav = page.getByRole('navigation', { name: '主导航' })
    const grammar = nav.getByRole('link', { name: '语法学习' })
    const records = nav.getByRole('link', { name: '学习记录' })
    await expect(grammar).toHaveAttribute('aria-current', 'page')
    const from = (await grammar.boundingBox())!
    const to = (await records.boundingBox())!
    const y = Math.round(from.y + from.height / 2)
    const x = Math.round(from.x + from.width / 2)
    const client = await context.newCDPSession(page)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    })
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + 18, y }],
    })
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: Math.round(to.x + to.width / 2), y }],
    })
    await expect(grammar).toHaveAttribute('aria-current', 'page')
    const thumb = nav.locator('.bottom-nav-thumb')
    expect(Math.abs((await thumb.boundingBox())!.x - to.x)).toBeLessThan(2)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    await expect(records).toHaveAttribute('aria-current', 'page')
    await expect(page).toHaveURL(/#\/records$/)
    await expect
      .poll(() => thumb.evaluate((el) => el.getAnimations().length))
      .toBe(0)
    await expect(thumb).toHaveCSS('background-color', 'rgb(255, 218, 119)')
    await nav.screenshot({
      path: testInfo.outputPath('bottom-nav-dark-mobile.png'),
    })
    await nav.getByRole('link', { name: '词汇学习' }).tap()
    await expect(page).toHaveURL(/#\/$/)
  })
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
