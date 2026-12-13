import { expect, test } from '@playwright/test'

test('全站返回入口沿用语法按钮样式和各自的链接目标', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/grammar/modules/nouns?level=A1')
  const grammar = page.getByRole('link', { name: '返回语法中心', exact: true })
  const secondary = await grammar.evaluate((link) => {
    const css = getComputedStyle(link)
    return {
      background: css.backgroundColor,
      radius: css.borderRadius,
      weight: css.fontWeight,
    }
  })
  expect(secondary.background).not.toBe('rgba(0, 0, 0, 0)')

  for (const [route, name, destination] of [
    ['/grammar/modules/nouns?level=A1', '返回语法中心', '/grammar?level=A1'],
    ['/settings', '返回学习首页', '/'],
    ['/review', '返回今日安排，保留进度', '/study'],
    ['/review/demo', '返回今日安排，保留进度', '/study/demo'],
    ['/learn', '返回首页，保留进度', '/'],
    ['/library/all', '返回主题词库', '/library'],
    ['/words/wl-0001', '返回词汇列表', '/library/all'],
    ['/words/no-such-entry', '返回主题词库', '/library'],
  ]) {
    await page.goto('/#' + route)
    const link = page.getByRole('link', { name, exact: true })
    await expect(link).toHaveAttribute('href', '#' + destination)
    await expect(link.locator('svg[aria-hidden="true"]')).toHaveCount(1)
    await expect(link).toHaveCSS('background-color', secondary.background)
    await expect(link).toHaveCSS('border-radius', secondary.radius)
    await expect(link).toHaveCSS('font-weight', secondary.weight)
    const box = await link.boundingBox()
    expect(box!.height).toBeGreaterThanOrEqual(44)
    expect(box!.x + box!.width).toBeLessThanOrEqual(320)
    await link.focus()
    await expect(link).toBeFocused()
    await link.press('Enter')
    await expect.poll(() => new URL(page.url()).hash).toBe('#' + destination)
  }
})
