import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('跨级查词不切级，键盘进入词卡，遮译逐句揭开', async ({ page }) => {
  await page.goto('/')
  await page.locator('.home-page').waitFor()
  await page.keyboard.press('/')
  const panel = page.getByRole('dialog')
  const input = panel.getByRole('searchbox')
  await expect(input).toBeFocused()
  const word = panel.locator('.quick-lemma strong')
  const old = await word.innerText()
  await panel.getByRole('button', { name: '换一个' }).click()
  await expect(word).not.toHaveText(old)
  await input.fill('不存在的例子123')
  await expect(panel.getByRole('status')).toContainText('没有匹配')
  await input.fill('Umsetzung')
  const item = panel.getByRole('link').first()
  await expect(item).toContainText('Umsetzung')
  await expect(item).toContainText('B2')
  await input.press('ArrowDown')
  await expect(item).toBeFocused()
  await item.press('ArrowUp')
  await input.press('Enter')
  await expect(panel).toHaveCount(0)
  await expect(page.locator('.level-tag')).toContainText('A1')
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.getByRole('button', { name: '遮住译文' }).click()
  await expect(page.locator('.reveal-line:visible')).toHaveCount(2)
  await page.getByRole('button', { name: '揭开第1句译文' }).click()
  await expect(page.locator('.reveal-line:visible')).toHaveCount(1)
  await page.getByRole('button', { name: '显示译文' }).click()
  await expect(page.locator('.reveal-line:visible')).toHaveCount(0)
  const initial = page.url()
  await page.keyboard.press('ArrowRight')
  await expect(page).not.toHaveURL(initial)
  await page.keyboard.press('ArrowLeft')
  await expect(page).toHaveURL(initial)
  await page.keyboard.press('/')
  await input.fill('苹果')
  await expect(panel.getByRole('link').first()).toContainText('Apfel')
  await input.press('Escape')
  await expect(panel).toHaveCount(0)
  await page.goto('/#/learn')
  await expect(page.locator('.lookup-trigger')).toHaveCount(0)
  await page.keyboard.press('/')
  await expect(panel).toHaveCount(0)
})

for (const w of [320, 390, 1366]) {
  test.describe(w + ' 城市与学习工具', () => {
    test.use({
      hasTouch: true,
      isMobile: w < 600,
      viewport: { width: w, height: w === 1366 ? 768 : 844 },
      reducedMotion: 'reduce',
    })
    test('四景切换、外观、日历、搜索、目录与无障碍', async ({ page }) => {
      test.setTimeout(90000)
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto('/#/')
      await page.getByRole('button', { name: '知道了' }).tap()
      for (const name of ['Hamburg', 'Köln', 'München', 'Berlin']) {
        await page.locator('.station').tap()
        await expect(page.locator('.station b')).toHaveText(name)
        await expect(page.locator('.train text')).toHaveText('A1')
      }
      await page.locator('.theme-switch').tap()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      await page.locator('.calendar-trigger').tap()
      const d = page.getByRole('dialog')
      await expect(d).toBeVisible()
      await expect(d.getByRole('button', { name: '下个月' })).toBeDisabled()
      const today = await d
        .locator('[aria-pressed=true]')
        .getAttribute('aria-label')
      await d.getByRole('button', { name: '上个月' }).tap()
      await expect(d.getByRole('button', { name: '下个月' })).toBeEnabled()
      await d.getByRole('button', { name: '回到今天' }).tap()
      await expect(d.locator('[aria-pressed=true]')).toHaveAttribute(
        'aria-label',
        today!,
      )
      const check = async () => {
        const report = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze()
        expect(
          report.violations.map((v) => [
            v.id,
            v.nodes.map((n) => [n.target, n.failureSummary]),
          ]),
        ).toEqual([])
      }
      await check()
      await d.getByRole('button', { name: '关闭' }).tap()
      await page.locator('.lookup-trigger').tap()
      await check()
      await d.getByRole('searchbox').fill('名词词性')
      await d.locator('a[href="#/grammar/noun-gender"]').tap()
      await expect(page.locator('.grammar-explanation')).toBeVisible()
      if (w < 600) await page.locator('.index-toggle').tap()
      const target = page.locator('.chapter-items button').nth(2)
      await target.tap()
      const text = page.locator('.grammar-explanation h2').nth(2)
      await expect(text).toBeInViewport()
      await expect(text).toBeFocused()
      await expect(target).toHaveAttribute('aria-current', 'location')
      await check()
      await page.getByRole('link', { name: '学习记录', exact: true }).tap()
      await expect(page.locator('.records-page')).toBeVisible()
      expect(errors).toEqual([])
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
    })
  })
}
test('浏览词卡左右滑动换词，点按仍能翻卡', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/words/wl-0001')
  await page.getByRole('button', { name: '知道了' }).click()
  const client = await context.newCDPSession(page)
  const face = page.locator('.flip3d-face:visible').first()
  for (const sign of [-1, 1]) {
    await expect(face).toBeVisible()
    const box = (await face.boundingBox())!
    const x = box.x + box.width / 2,
      y = box.y + 40
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    })
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + sign * 104, y }],
    })
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    await expect(page).toHaveURL(sign === -1 ? /wl-0002$/ : /wl-0001$/)
  }
  await face.click({ position: { x: 30, y: 32 } })
  await expect(page.locator('.preview-layout')).not.toHaveAttribute(
    'data-swiping',
    '',
  )
  await expect(page.locator('.flip3d-card')).toHaveAttribute(
    'data-face',
    'back',
  )
})
