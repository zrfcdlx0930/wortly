import { preview } from 'vite'
import { chromium, expect } from '@playwright/test'
import fs from 'node:fs'
const outDir = '.competition-local/app-audio'
const host = await preview({
  configFile: false,
  publicDir: false,
  build: { outDir },
  preview: { host: '127.0.0.1', port: 4255, strictPort: true },
})
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  let requests = 0
  page.on('request', (r) => {
    if (r.url().endsWith('.mp3')) requests++
  })
  const origin = 'http://127.0.0.1:4255/'
  await page.goto(origin + '#/words/wl-0001')
  const word = page.getByRole('button', {
    name: '朗读德语：der Apfel',
    exact: true,
  })
  await expect(word).toBeVisible()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  expect(requests).toBe(0)
  await word.click()
  await expect(word).toHaveAttribute('data-state', 'playing')
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  const back = page.getByRole('group', { name: '词卡背面' })
  const sentences = back.locator('.word-example button')
  for (const button of await sentences.all()) {
    await button.click()
    await expect(button).toHaveAttribute('data-state', 'playing')
  }
  expect(requests).toBe(3)
  await page.context().setOffline(true)
  await page.reload()
  await word.click()
  await expect(word).toHaveAttribute('data-state', 'playing')
  expect(requests).toBe(3)
  await page.getByRole('link', { name: '设置', exact: true }).click()
  await expect(page.locator('.flip3d-card')).toHaveCount(0)
  fs.writeFileSync(
    'docs/v3-beta4/audio/app-check.json',
    JSON.stringify(
      {
        browser: browser.version(),
        entry: 'wl-0001',
        requests,
        initialAudioRequests: 0,
        offlineAfterReload: true,
        provider: 'de_DE-thorsten-medium',
      },
      null,
      2,
    ) + '\n',
  )
} finally {
  await browser.close()
  await host.close()
}
