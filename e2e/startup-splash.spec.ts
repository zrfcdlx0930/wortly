import { expect, test } from '@playwright/test'

const splash = '#startup-splash'
const frame = '.startup-splash__frame'
const appReady = '#main-content[aria-busy="false"]'

for (const [theme, width, height, color] of [
  ['light', 1440, 900, 'rgb(245, 246, 244)'],
  ['dark', 320, 568, 'rgb(16, 25, 35)'],
] as const) {
  test(`应用脚本未到达时，${width}px ${theme} 开屏按时退出`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height })
    await page.addInitScript((choice) => {
      localStorage.setItem('wortly-appearance-v1', choice)
    }, theme)
    await page.route('**/assets/index-*.js', (route) => route.abort())
    await page.goto('/', { waitUntil: 'domcontentloaded' })

    const layer = page.locator(frame)
    await expect(layer).toHaveCSS('background-color', color)
    await expect(page.locator(splash)).toHaveCSS('pointer-events', 'none')
    await expect(layer).toHaveCSS('animation-duration', '1.24s')
    await expect(layer.locator('img')).toHaveJSProperty('naturalWidth', 512)
    await layer.evaluate(async (element) => {
      await document.fonts.ready
      for (const animation of element.getAnimations({ subtree: true })) {
        animation.pause()
        animation.currentTime =
          580 - Number(animation.effect?.getTiming().delay)
      }
    })
    await expect(layer).toHaveCSS('opacity', '1')
    expect(
      await layer.evaluate(() =>
        document.fonts.check('900 32px "Nunito Sans Variable"', 'Wortly.'),
      ),
    ).toBe(true)
    await page.screenshot({ path: testInfo.outputPath('brand.png') })

    await layer.evaluate((element) => {
      for (const animation of element.getAnimations({ subtree: true })) {
        animation.play()
      }
    })
    await expect(page.locator(splash)).toHaveCount(0, { timeout: 1600 })
    await expect(page.locator(appReady)).toHaveCount(0)
  })
}

test('正式首页就绪即交接，切级、站内导航与演示学习不重播', async ({ page }) => {
  await page.addInitScript(() => {
    const startup = { appeared: 0, ready: 0, handedOff: false }
    Object.assign(window, { startup })
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof HTMLElement && node.id === 'startup-splash') {
            startup.appeared++
          }
        }
        if (
          record.target instanceof HTMLElement &&
          record.target.id === 'startup-splash' &&
          record.target.classList.contains('startup-splash--ready')
        ) {
          startup.handedOff = true
        }
      }
      if (
        !startup.ready &&
        document.querySelector('#main-content[aria-busy="false"]')
      ) {
        startup.ready = performance.now()
      }
    })
    observer.observe(document, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'aria-busy'],
    })
  })

  await page.goto('/')
  await expect(page.locator(appReady)).toBeVisible()
  const level = page.getByRole('combobox', { name: '学习等级' })
  await level.click()
  await page.getByRole('option', { name: /^A2 / }).click()
  await expect(level).toHaveText('A2')
  await page.getByRole('link', { name: '语法学习' }).click()
  await expect(page).toHaveURL(/#\/grammar$/)
  await page.goto('/#/competition')
  await page.getByRole('link', { name: '隔离学习演示' }).click()
  await page.getByRole('button', { name: '开始本组学习' }).click()
  await expect(page.getByRole('button', { name: '翻卡查看释义' })).toBeVisible()
  await expect(page.locator(splash)).toHaveCount(0)
  const startup = await page.evaluate(() => Reflect.get(window, 'startup'))
  expect(startup).toMatchObject({ appeared: 1, handedOff: true })
  console.log(`生产首页就绪 ${Math.round(startup.ready)} ms`)
})

test.describe('不依赖缓存的减少动效路径', () => {
  test.use({ serviceWorkers: 'block' })

  test('减少动态效果直接打开深链，运行时开启减少效果也立即结束', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/#/records')
    await expect(page.locator(appReady)).toBeVisible()
    await expect(page.locator(splash)).toHaveCount(0)

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.route('**/assets/index-*.js', (route) => route.abort())
    await page.reload({ waitUntil: 'domcontentloaded' })
    await expect(page.locator(frame)).toBeVisible()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator(splash)).toHaveCount(0)
  })
})

test('冷启动过程中离开文档或使用键盘会结束开屏', async ({ page }) => {
  await page.route('**/assets/index-*.js', (route) => route.abort())
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator(frame)).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.locator(splash)).toHaveCount(0)

  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.locator(frame)).toBeVisible()
  await page.evaluate(() => {
    window.dispatchEvent(
      new PageTransitionEvent('pagehide', { persisted: true }),
    )
    window.dispatchEvent(
      new PageTransitionEvent('pageshow', { persisted: true }),
    )
  })
  await expect(page.locator(splash)).toHaveCount(0)
})

test('已缓存后断网，新标签冷启动正式和演示深链', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await context.setOffline(true)
  for (const [route, heading] of [
    ['/records', '每一步，都留下印记。'],
    ['/learn/demo', '隔离学习演示'],
  ] as const) {
    const offline = await context.newPage()
    await offline.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        Object.assign(window, {
          coldMarkup: Boolean(document.querySelector('#startup-splash')),
        })
      })
    })
    try {
      await offline.goto('/#' + route)
      await expect(offline.locator(appReady)).toBeVisible()
      await expect(
        offline.getByRole('heading', { name: heading, exact: true }),
      ).toBeVisible()
      expect(
        await offline.evaluate(() => Reflect.get(window, 'coldMarkup')),
      ).toBe(true)
      await expect(offline.locator(splash)).toHaveCount(0)
    } finally {
      await offline.close()
    }
  }

  const cachesReady = await page.evaluate(async () => ({
    logo: Boolean(
      await caches.match(new URL('icons/wortly.svg', location.href), {
        ignoreSearch: true,
      }),
    ),
    latinFont: (
      await Promise.all(
        (await caches.keys()).map(async (name) =>
          (await caches.open(name)).keys(),
        ),
      )
    )
      .flat()
      .some(({ url }) => /nunito-sans-latin-wght-.*\.woff2/.test(url)),
  }))
  expect(cachesReady).toEqual({ logo: true, latinFont: true })
  expect(
    await page.evaluate(async () =>
      (await indexedDB.databases()).map(({ name }) => name).sort(),
    ),
  ).toEqual(['wortly-learning-demo-v1', 'wortly-learning-v1'])
})
