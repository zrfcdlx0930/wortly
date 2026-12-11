import { expect, test } from '@playwright/test'

test('窄屏可选每天 100 词，刷新保留，正式与演示目标独立', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/#/settings')
  const goal = page.getByRole('combobox', { name: '每日新词', exact: true })
  await expect(goal).toHaveText('10 个词 / 天')
  await goal.press('End')
  const menu = page.getByRole('listbox', { name: '每日新词', exact: true })
  await expect(menu.getByRole('option')).toHaveText(
    [5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100].map(
      (count) => count + ' 个词 / 天',
    ),
  )
  const last = menu.getByRole('option', { name: '100 个词 / 天', exact: true })
  await expect(last).toBeInViewport({ ratio: 1 })
  await last.click()
  await expect(goal).toHaveText('100 个词 / 天')
  await page.reload()
  await expect(goal).toHaveText('100 个词 / 天')
  await page.goto('/#/settings/demo')
  await expect(
    page.getByRole('combobox', { name: '演示每日新词目标' }),
  ).toHaveText('10 个词 / 天')
  await page.goto('/#/settings')
  await expect(goal).toHaveText('100 个词 / 天')
})
