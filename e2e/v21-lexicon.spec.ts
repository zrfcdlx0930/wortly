import { test, expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

for (const width of [320, 390, 1366]) {
  test(`V2.1 ${width}px 新候选词卡、离线与正式统计隔离`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width, height: width > 1000 ? 768 : 844 })
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
    await page.goto('/#/words/wl-0081')
    await expect(
      page.getByRole('heading', { name: 'Adresse', exact: true }),
    ).toBeVisible()
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await expect(page.getByText('die Adressen', { exact: true })).toBeVisible()
    await expect(
      page.getByText('Meine Adresse steht hier.', { exact: true }),
    ).toBeVisible()
    await page.getByText('看看基础语法').click()
    await expect(page.locator('.grammar')).toHaveAttribute('open', '')
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await page.reload()
    await page.waitForFunction(() =>
      Boolean(navigator.serviceWorker.controller),
    )
    await context.setOffline(true)
    await page.goto('/#/words/wl-0200')
    await page.reload()
    await expect(
      page.getByRole('heading', { name: 'schwer', exact: true }),
    ).toBeVisible()
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await expect(
      page.getByText('Die Tasche ist schwer.', { exact: true }),
    ).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    await mkdir('docs/v21-lexicon/screenshots', { recursive: true })
    await page.screenshot({
      path: `docs/v21-lexicon/screenshots/balance-${width}-offline-adjective.png`,
      fullPage: true,
    })
    await page.goto('/#/words/wl-0231')
    await page.reload()
    await expect(
      page.getByRole('heading', { name: 'aufstehen', exact: true }),
    ).toBeVisible()
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByText('看看基础语法').click()
    await expect(page.locator('.conjugation-grid dd')).toHaveText([
      'stehe auf',
      'stehst auf',
      'steht auf',
      'stehen auf',
      'steht auf',
      'stehen auf',
    ])
    await expect(
      page.getByText('Ich stehe um sieben Uhr auf.', { exact: true }),
    ).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    await page.screenshot({
      path: `docs/v21-lexicon/screenshots/balance-${width}-offline-separable.png`,
      fullPage: true,
    })
    await context.setOffline(false)
    await page.goto('/#/records')
    await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
    await page.goto('/#/learn')
    await expect(
      page.getByRole('button', { name: '开始本组学习', exact: true }),
    ).toBeVisible()
  })
}
