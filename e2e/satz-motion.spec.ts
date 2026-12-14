import { expect, test } from '@playwright/test'

test('键盘重播只影响海报，切级独立，减少动态效果立即停下', async ({ page }) => {
  await page.goto('/#/')
  const replay = page.getByRole('button', { name: '重播柏林列车进站动画' })
  const arrival = page.locator('.arrival')
  await expect(replay).toBeVisible()
  await page.getByRole('combobox', { name: '学习等级' }).click()
  await page.getByRole('option', { name: /^B2 / }).click()
  await expect(page.locator('.train text')).toHaveText('B2')
  await replay.press('Enter')
  await expect(replay).toBeFocused()
  await expect(arrival).toHaveCSS('animation-name', 'train-arrival')
  await expect(page.locator('.train text')).toHaveText('B2')
  await expect(page.getByRole('progressbar')).toHaveAttribute(
    'aria-valuenow',
    '0',
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(replay).toBeHidden()
  await expect(arrival).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.train')).toHaveCSS(
    'transform',
    'matrix(1, 0, 0, 1, 230, 0)',
  )
  await expect(page.locator('.ticket-stamp')).toHaveCSS(
    'animation-name',
    'none',
  )
  await page.getByRole('link', { name: '语法学习' }).click()
  await expect(page.locator('.type-sample').first()).toHaveCSS(
    'animation-name',
    'none',
  )
})

test.describe('柏林版画触控', () => {
  test.use({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 620 },
  })
  test('横拖后回到原站，快速点按重播，纵向手势仍可滚动', async ({
    page,
    context,
  }) => {
    await page.addInitScript(() =>
      localStorage.setItem('wortly-appearance-v1', 'dark'),
    )
    await page.goto('/#/')
    await page.getByRole('button', { name: '知道了' }).tap()
    const replay = page.locator('.replay-sky')
    const frame = (await replay.boundingBox())!
    const x = Math.round(frame.x + 30),
      y = Math.round(frame.y + frame.height * 0.7)
    const client = await context.newCDPSession(page)
    const arrival = page.locator('.arrival')
    await expect(arrival).toHaveCSS('transform', 'none')
    const pos = () =>
      arrival.evaluate((el) => parseFloat(getComputedStyle(el).translate))
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    })
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + 70, y }],
    })
    await expect.poll(pos).toBeGreaterThan(90)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    await expect.poll(pos).toBe(0)
    await expect(page.locator('.train text')).toHaveText('A1')
    await expect(arrival).toHaveCSS('transform', 'none')
    await replay.tap()
    await replay.tap()
    await expect
      .poll(() =>
        arrival.evaluate(
          (el) =>
            el.getAnimations().filter((a) => a.playState === 'running').length,
        ),
      )
      .toBe(1)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    })
    for (const d of [20, 55, 95])
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y: y - d }],
      })
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(0)
  })
})
