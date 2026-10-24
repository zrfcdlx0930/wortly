import { chromium, expect, test } from '@playwright/test'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import path from 'node:path'

test('Windows独立临时浏览器资料：真实PWA安装、独立窗口、离线重开与卸载', async ({
  browserName,
}, info) => {
  expect(browserName).toBe('chromium')
  test.skip(process.platform !== 'win32', '本项只验证Windows安装')
  test.setTimeout(120000)
  const parent = path.resolve('.competition-local/pwa-profiles')
  await mkdir(parent, { recursive: true })
  const profile = await mkdtemp(path.join(parent, info.project.name + '-'))
  const context = await chromium.launchPersistentContext(profile, {
    channel: info.project.name,
    headless: false,
  })
  const browser = context.browser()!
  const cdp = await browser.newBrowserCDPSession()
  const url = `http://127.0.0.1:${process.env.WORTLY_FRIENDS_PORT ?? 43183}/`
  const manifestId = url + '?edition=friends'
  let installed = false
  const result: Record<string, unknown> = {
    browser: info.project.name,
    version: browser.version(),
    origin: url,
    checkedAt: new Date().toISOString(),
    method: '独立临时资料 + CDP安装、选择独立窗口、启动与卸载；非菜单人工点击',
    httpsHostVerified: false,
  }
  try {
    const page = context.pages()[0] ?? (await context.newPage())
    await page.goto(url + '#/competition')
    await expect(
      page.getByRole('heading', { name: '比赛与开发演示' }),
    ).toBeVisible()
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await page.reload()
    await page.waitForFunction(() =>
      Boolean(navigator.serviceWorker.controller),
    )
    await cdp.send('PWA.install', { manifestId, installUrlOrBundleUrl: url })
    installed = true
    result.osState = await cdp.send('PWA.getOsAppState', { manifestId })
    await cdp.send('PWA.changeAppUserSettings', {
      manifestId,
      displayMode: 'standalone',
    })
    result.explicitWindowPreference = 'standalone'
    await cdp.send('PWA.launch', { manifestId })
    async function standalone() {
      for (const item of context.pages()) {
        if (
          !item.isClosed() &&
          (await item
            .evaluate(() => matchMedia('(display-mode: standalone)').matches)
            .catch(() => false))
        )
          return item
      }
      return undefined
    }
    await expect
      .poll(async () => Boolean(await standalone()), { timeout: 15000 })
      .toBe(true)
    const app = (await standalone())!
    await expect(
      app.getByRole('heading', { name: '比赛与开发演示' }),
    ).toBeVisible()
    result.installedAndStandalone = true
    await context.setOffline(true)
    await app.close()
    await cdp.send('PWA.launch', { manifestId })
    await expect
      .poll(async () => Boolean(await standalone()), { timeout: 15000 })
      .toBe(true)
    const reopened = (await standalone())!
    await expect(
      reopened.getByRole('heading', { name: '比赛与开发演示' }),
    ).toBeVisible()
    await reopened.goto(url + '#/words/wl-0001')
    await reopened.getByRole('button', { name: '翻卡查看释义' }).click()
    await expect(reopened.getByText('苹果', { exact: true })).toBeVisible()
    result.offlineReopened = true
    await mkdir('docs/phase073/screenshots', { recursive: true })
    await reopened.screenshot({
      path: `docs/phase073/screenshots/${info.project.name}-installed-offline.png`,
      fullPage: true,
    })
    await cdp.send('PWA.uninstall', { manifestId })
    installed = false
    await expect(cdp.send('PWA.launch', { manifestId })).rejects.toThrow()
    result.uninstalled = true
  } finally {
    try {
      result.observedPages = await Promise.all(
        context.pages().map(async (item) => ({
          url: item.url(),
          standalone: await item
            .evaluate(() => matchMedia('(display-mode: standalone)').matches)
            .catch(() => null),
        })),
      )
      if (installed) {
        await cdp.send('PWA.uninstall', { manifestId })
        result.cleanedUpAfterFailure = true
      }
      await mkdir('docs/phase073/browsers', { recursive: true })
      await writeFile(
        `docs/phase073/browsers/${info.project.name}-native.json`,
        JSON.stringify(result, null, 2) + '\n',
      )
    } finally {
      await context.close()
    }
  }
})
