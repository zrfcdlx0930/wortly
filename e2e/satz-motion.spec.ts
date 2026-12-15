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

test('主按钮内的箭头跟随鼠标、离开回位，键盘入口保持原位', async ({ page }) => {
  await page.goto('/#/')
  await page.getByRole('button', { name: '知道了' }).click()
  const action = page.getByRole('link', { name: '开始学习', exact: true })
  const arrow = action.locator('svg')
  const original = (await action.boundingBox())!
  await page.mouse.move(original.x + 20, original.y + 28)
  await expect
    .poll(() =>
      arrow.evaluate((el) => parseFloat(getComputedStyle(el).translate)),
    )
    .toBeLessThan(-4)
  await page.mouse.move(original.x + original.width - 20, original.y + 28)
  await expect
    .poll(() =>
      arrow.evaluate((el) => parseFloat(getComputedStyle(el).translate)),
    )
    .toBeGreaterThan(4)
  expect(await action.boundingBox()).toEqual(original)
  await page.mouse.move(1, 1)
  await expect
    .poll(() =>
      arrow.evaluate((el) =>
        Math.abs(parseFloat(getComputedStyle(el).translate) || 0),
      ),
    )
    .toBeLessThan(0.1)
  await action.press('Enter')
  const start = page.getByRole('button', { name: '开始本组学习', exact: true })
  await start.press('Enter')
  const quiz = page.getByRole('button', { name: '开始基础测验', exact: true })
  await expect(quiz).toBeDisabled()
  expect(
    await quiz.evaluate((el) => getComputedStyle(el, '::before').display),
  ).toBe('none')
  const flip = page.locator('.flip-button')
  await flip.press('Enter')
  await expect(flip).toHaveAttribute('aria-expanded', 'true')
  await expect(flip.locator('svg')).toHaveCSS('rotate', '180deg')
  await expect(quiz).toBeEnabled()
})

test.describe('触控墨圈', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  test('墨圈从触点扩散，松手只切换一次，减少动效关闭墨圈', async ({
    page,
    context,
  }) => {
    await page.goto('/#/grammar')
    await page.getByRole('button', { name: '知道了' }).tap()
    const level = page.getByRole('button', { name: 'A2', exact: true })
    await level.scrollIntoViewIfNeeded()
    const box = (await level.boundingBox())!
    const client = await context.newCDPSession(page)
    const x = Math.round(box.x + 11),
      y = Math.round(box.y + 20)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    })
    const ink = () =>
      level.evaluate((el) => getComputedStyle(el, '::before').clipPath)
    await expect.poll(ink).toContain('18px')
    expect(
      await level.evaluate((el) =>
        parseFloat(getComputedStyle(el).getPropertyValue('--ink-x')),
      ),
    ).toBeCloseTo(x - box.x, 0)
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    await expect(level).toHaveAttribute('aria-pressed', 'true')
    await expect.poll(ink).toContain('125%')
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    })
    await expect(level).toHaveAttribute('data-ink-press', '')
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchCancel',
      touchPoints: [],
    })
    await expect(level).not.toHaveAttribute('data-ink-press', '')
    await expect.poll(ink).toContain('125%')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect.poll(ink).toBe('none')
    await page.getByRole('button', { name: 'B1', exact: true }).tap()
    await expect(
      page.getByRole('button', { name: 'B1', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
  })
})
