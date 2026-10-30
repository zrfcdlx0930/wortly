// 只在独立临时浏览器中操作真实生产版本；不接触个人浏览器或篡改业务状态。
import { chromium, expect } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { spawn, execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'

const materialRef =
  process.env.WORTLY_MATERIAL_REF ||
  execFileSync('git', ['rev-parse', 'HEAD'], {
    encoding: 'utf8',
    windowsHide: true,
  }).trim()
const root = process.cwd(),
  out = path.join(root, 'submission/evidence/screenshots')
const project = process.env.WORTLY_CAPTURE_PROJECT
  ? path.resolve(process.env.WORTLY_CAPTURE_PROJECT)
  : path.join(root, '.competition-local/inbox/pre-guidance-repro/project')
const npm = path.join(
  path.dirname(process.execPath),
  'node_modules/npm/bin/npm-cli.js',
)
const origin = 'http://127.0.0.1:4201',
  actions = [],
  shots = []
fs.mkdirSync(out, { recursive: true })
const hash = (b) => createHash('sha256').update(b).digest('hex')
const server = spawn(
  process.execPath,
  [npm, 'run', 'preview', '--', '--port', '4201', '--strictPort'],
  { cwd: project, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] },
)
let log = ''
server.stdout.on('data', (b) => {
  log += b
})
server.stderr.on('data', (b) => {
  log += b
})
let browser
try {
  for (let i = 0; i < 100; i++) {
    try {
      const r = await fetch(origin)
      if (r.ok) break
    } catch {
      /* 服务尚未就绪，继续等待。 */
    }
    if (i === 99) throw Error('生产预览未启动：' + log)
    await new Promise((r) => setTimeout(r, 200))
  }
  browser = await chromium.launch()
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  const ready = async () => {
    await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
    await page.evaluate(() => document.fonts.ready)
  }
  const load = async (route) => {
    await page.goto(origin + '/#' + route)
    await ready()
    actions.push({ at: new Date().toISOString(), action: '导航', route })
  }
  const shot = async (name, route, caption, selector) => {
    const file = path.join(out, name + '.png')
    if (selector) await page.locator(selector).screenshot({ path: file })
    else await page.screenshot({ path: file })
    shots.push({
      file: 'evidence/screenshots/' + name + '.png',
      route,
      caption,
      sha256: hash(fs.readFileSync(file)),
      source: '干净源码构建，独立临时Chromium自动化点击产生；非真人学习成果',
      businessHead: materialRef,
      deviceScaleFactor: 2,
    })
  }
  const state = () =>
    page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const r = indexedDB.open('wortly-learning-v1')
          r.onerror = () => reject(r.error)
          r.onsuccess = () => {
            const db = r.result,
              tx = db.transaction('state'),
              q = tx.objectStore('state').get('root')
            tx.oncomplete = () => {
              db.close()
              resolve(q.result)
            }
            tx.onerror = () => reject(tx.error)
          }
        }),
    )
  const click = async (locator) => {
    const before = await state()
    await locator.click()
    await expect
      .poll(async () => (await state()).revision)
      .toBeGreaterThan(before.revision)
  }
  await load('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  const notice = page.getByRole('button', { name: '知道了', exact: true })
  await expect(notice).toBeVisible()
  await notice.click()
  actions.push({ action: '正常关闭一次性缓存提示' })
  await shot('home-desktop', '/', '当前稳定版首页；未开始状态')
  await load('/library')
  await shot('library-desktop', '/library', '8主题卡片与80个已发布词条')
  await load('/words/wl-0001?theme=food')
  await page.getByRole('button', { name: '翻卡查看释义', exact: true }).click()
  await page.getByText('看看基础语法', { exact: true }).click()
  await shot(
    'word-apfel',
    '/words/wl-0001?theme=food',
    'der Apfel词条、双语例句与原位语法',
    '.lexicon-word-card',
  )
  await load('/learn')
  await page.getByRole('button', { name: '开始本组学习', exact: true }).click()
  await expect(
    page.getByRole('button', { name: '翻卡查看释义', exact: true }),
  ).toBeVisible()
  await shot(
    'learning-front',
    '/learn',
    '正式学习词卡；测试浏览器，非个人学习记录',
  )
  await click(page.getByRole('button', { name: '翻卡查看释义', exact: true }))
  await click(page.getByRole('button', { name: '开始基础测验', exact: true }))
  await shot('quiz', '/learn', '按词性数据构建的基础客观测验')
  let s = await state()
  const q = s.session.question
  await click(
    page.locator(
      '[data-choice-key="' +
        q.choices.find((x) => x.key !== q.correctKey).key +
        '"]',
    ),
  )
  await shot(
    'wrong-feedback',
    '/learn',
    '真实答错后的正确答案与本地解释；自动化测试数据',
  )
  for (let i = 0; i < 150; i++) {
    s = await state()
    if (s.session.phase === 'complete') break
    if (s.session.phase === 'introduce') {
      if (!s.session.hasRevealed)
        await click(
          page.getByRole('button', { name: '翻卡查看释义', exact: true }),
        )
      await click(
        page.getByRole('button', { name: '开始基础测验', exact: true }),
      )
    } else if (s.session.phase === 'question')
      await click(
        page.locator(
          '[data-choice-key="' + s.session.question.correctKey + '"]',
        ),
      )
    else await click(page.getByRole('button', { name: '继续', exact: true }))
  }
  s = await state()
  if (s.session.phase !== 'complete') throw Error('学习未在上限内结束')
  await shot(
    'learning-complete',
    '/learn',
    '一组5词首次学习完成；不是长期掌握判定',
  )
  await load('/review')
  await page.getByRole('button', { name: /开始.*复习/ }).click()
  await expect(
    page.getByRole('button', { name: '翻卡查看释义', exact: true }),
  ).toBeVisible()
  await shot('review-recall', '/review', '先主动回忆，翻面前没有提交FSRS评分')
  await click(page.getByRole('button', { name: '翻卡查看释义', exact: true }))
  await shot(
    'review-rating',
    '/review',
    '翻面核对后由用户选择Again、Hard或Good',
  )
  await click(page.getByRole('button', { name: /^Good/ }))
  await shot(
    'review-scheduled',
    '/review',
    '真实评分后的下次复习时间；测试事件',
  )
  await load('/records')
  await shot(
    'records',
    '/records',
    '来源于本测试会话的统计，不冒充真实用户成果',
  )
  await load('/settings')
  await shot('settings', '/settings', '每日目标、外观、TTS及备份恢复入口')
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  const mobile = await phone.newPage()
  await mobile.goto(origin + '/#/')
  await expect(mobile.locator('main')).toHaveAttribute('aria-busy', 'false')
  await mobile.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  const n = mobile.getByRole('button', { name: '知道了', exact: true })
  if (await n.isVisible()) await n.click()
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') {
      await mobile.goto(origin + '/#/settings')
      await mobile
        .getByRole('combobox', { name: '主题', exact: true })
        .selectOption('dark')
      await mobile.goto(origin + '/#/')
    }
    await mobile.screenshot({
      path: path.join(out, 'home-mobile-' + mode + '.png'),
    })
    shots.push({
      file: 'evidence/screenshots/home-mobile-' + mode + '.png',
      route: '/',
      caption: '390px独立空记录上下文，' + mode + '外观',
      sha256: hash(
        fs.readFileSync(path.join(out, 'home-mobile-' + mode + '.png')),
      ),
      businessHead: materialRef,
      source: '实际生产版截图，非设计稿',
    })
  }
  await phone.close()
  await context.close()
  // 只读核验用户提供的网址；成功访问不等于已部署本轮代码。
  const online = {
    url: 'https://wortly.pages.dev/',
    checkedAt: new Date().toISOString(),
    source: '2026-10-29负责人提供',
    webTool: '直接读取未成功，改用独立Chromium核验',
  }
  const oc = await browser.newContext()
  const op = await oc.newPage()
  try {
    const r = await op.goto(online.url, {
      waitUntil: 'domcontentloaded',
      timeout: 20000,
    })
    online.httpStatus = r?.status()
    online.title = await op.title()
    await op
      .getByRole('heading', { level: 1 })
      .first()
      .waitFor({ timeout: 12000 })
    online.firstHeading = await op
      .getByRole('heading', { level: 1 })
      .first()
      .innerText()
    const manifest = await op.request.get(
      new URL('manifest.webmanifest', online.url).href,
    )
    if (manifest.ok()) online.manifest = await manifest.json()
    online.reachable = true
    online.localPaletteMatches = online.manifest?.theme_color === '#F5F6F4'
    online.version = '未取得线上Git提交标识，不推测具体提交'
  } catch (e) {
    online.reachable = false
    online.error = String(e).split('\n')[0]
    online.limit = '本环境未成功核验，不否定负责人表示该网址可访问'
  }
  await oc.close()
  fs.writeFileSync(
    path.join(root, 'submission/evidence/online-access.json'),
    JSON.stringify(online, null, 2) + '\n',
  )
  fs.writeFileSync(
    path.join(root, 'submission/evidence/screenshots.json'),
    JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        businessHead: materialRef,
        productionBuild: '干净源码npm ci和npm run build后的dist',
        browser: '独立Chromium上下文；未读取个人资料',
        reducedMotion: true,
        shots,
        actions,
      },
      null,
      2,
    ) + '\n',
  )
  console.log(
    JSON.stringify(
      {
        screenshots: shots.length,
        formalGroupCompleted: true,
        fsrsScored: true,
        online,
      },
      null,
      2,
    ),
  )
} finally {
  if (browser) await browser.close()
  try {
    if (process.platform === 'win32')
      execFileSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], {
        windowsHide: true,
        stdio: 'ignore',
      })
    else server.kill()
  } catch {
    /* 测试服务可能已经退出。 */
  }
}
