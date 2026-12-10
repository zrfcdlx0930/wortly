import { a1ThemeCounts } from './beta-content'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import type { LearningState } from '../src/domain/learning/model'
import { createServer } from 'node:http'
import type { Server } from 'node:http'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

async function state(
  page: Page,
  scope: 'real' | 'demo' = 'real',
): Promise<LearningState> {
  return page.evaluate(
    async (scope) =>
      new Promise<LearningState>((resolve, reject) => {
        const r = indexedDB.open(
          scope === 'real' ? 'wortly-learning-v1' : 'wortly-learning-demo-v1',
        )
        r.onerror = () => reject(r.error)
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction('state'),
            q = tx.objectStore('state').get('root')
          tx.oncomplete = () => {
            db.close()
            resolve(q.result)
          }
          tx.onabort = () => reject(tx.error)
        }
      }),
    scope,
  )
}
async function ready(page: Page) {
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
}
async function finishNew(
  page: Page,
  scope: 'real' | 'demo',
  failGender = false,
) {
  let wrongWord: string | null = null,
    refreshed = false
  for (let guard = 0; guard < 150; guard++) {
    const current = await state(page, scope),
      s = current.session!
    if (s.phase === 'complete') return { current, wrongWord }
    if (s.phase === 'introduce') {
      if (!s.hasRevealed)
        await page.getByRole('button', { name: '翻卡查看释义' }).click()
      await page.getByRole('button', { name: '开始基础测验' }).click()
    } else if (s.phase === 'question') {
      const wrong =
        failGender && !wrongWord && s.question!.dimension === 'gender'
      if (wrong) wrongWord = s.task.wordId
      const choice = wrong
        ? s.question!.choices.find((c) => c.key !== s.question!.correctKey)!.key
        : s.question!.correctKey
      await page.locator(`[data-choice-key="${choice}"]`).click()
    } else {
      if (s.feedback && !s.feedback.correct)
        await expect(page.locator('.learning-answer-feedback')).toBeVisible()
      await page.getByRole('button', { name: '继续', exact: true }).click()
    }
    await expect
      .poll(async () => (await state(page, scope)).revision)
      .toBeGreaterThan(current.revision)
    if (!refreshed && wrongWord) {
      const saved = await state(page, scope)
      await page.reload()
      await ready(page)
      expect((await state(page, scope)).session).toEqual(saved.session)
      refreshed = true
    }
  }
  throw Error('正式学习未在有界步骤内结束')
}
async function finishReview(page: Page, scope: 'real' | 'demo') {
  for (let guard = 0; guard < 60; guard++) {
    const current = await state(page, scope),
      s = current.reviewSession!
    if (s.phase === 'complete') return current
    if (s.phase === 'recall')
      await page.getByRole('button', { name: '翻卡查看释义' }).click()
    else if (s.phase === 'revealed')
      await page.getByRole('button', { name: /Good/ }).click({ clickCount: 2 })
    else
      await page
        .getByRole('button', {
          name:
            s.index + 1 === s.wordIds.length ? '完成本组复习' : '下一个复习词',
          exact: true,
        })
        .click()
    await expect
      .poll(async () => (await state(page, scope)).revision)
      .toBeGreaterThan(current.revision)
  }
  throw Error('正式复习未在有界步骤内结束')
}

test('Beta 1 正式入口：5词、性别错题、刷新、真实FSRS、正式备份及演示隔离', async ({
  page,
  context,
}) => {
  test.setTimeout(120000)
  await page.clock.setFixedTime(new Date('2026-10-26T09:00:00Z'))
  await page.goto('/#/')
  await ready(page)
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect(page.locator('a[href$="/demo"]')).toHaveCount(0)
  await page.getByRole('link', { name: '开始学习', exact: true }).click()
  await page.getByRole('button', { name: '开始本组学习', exact: true }).click()
  const learned = await finishNew(page, 'real', true)
  expect(
    Object.values(learned.current.progress).filter(
      (item) => item.firstCompletedAt,
    ),
  ).toHaveLength(5)
  expect(learned.wrongWord).not.toBeNull()
  expect(
    learned.current.progress[learned.wrongWord!]!.dimensions.gender!.wrong,
  ).toBeGreaterThan(0)
  expect(
    Object.values(learned.current.memoryCards).every(
      (card) => card.card.reps === 0,
    ),
  ).toBe(true)
  await page.goto('/#/review')
  await page.getByRole('button', { name: '开始到期复习', exact: true }).click()
  const reviewed = await finishReview(page, 'real')
  expect(Object.values(reviewed.memoryCards)).toHaveLength(5)
  expect(
    Object.values(reviewed.memoryCards).every((card) => card.card.reps === 1),
  ).toBe(true)
  for (let round = 0; round < 2; round++) {
    await page.goto('/#/reinforce')
    await page
      .getByRole('button', {
        name: round ? '再进行一次独立强化' : '开始薄弱点强化',
        exact: true,
      })
      .click()
    for (let guard = 0; guard < 20; guard++) {
      const current = await state(page),
        reinforcement = current.reinforcementSession!
      if (reinforcement.phase === 'complete') break
      if (reinforcement.phase === 'question')
        await page
          .locator(`[data-choice-key="${reinforcement.question!.correctKey}"]`)
          .click()
      else
        await page
          .getByRole('button', { name: '继续强化', exact: true })
          .click()
      await expect
        .poll(async () => (await state(page)).revision)
        .toBeGreaterThan(current.revision)
    }
  }
  const reinforced = await state(page)
  expect(reinforced.weakness[learned.wrongWord!]!.gender!.active).toBe(false)
  expect(reinforced.memoryCards).toEqual(reviewed.memoryCards)
  await page.goto('/#/records')
  await expect(page.locator('.record-stats strong').first()).toHaveText('5')
  await page.goto('/#/settings')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出备份' }).click()
  const file = await download
  await mkdir('test-results/phase078', { recursive: true })
  await file.saveAs('test-results/phase078/real-backup.json')
  const backup = JSON.parse(
    await readFile('test-results/phase078/real-backup.json', 'utf8'),
  )
  expect(backup.scope).toBe('real')
  expect(
    Object.keys(backup.payload.state.progress).every((id) =>
      id.startsWith('wl-'),
    ),
  ).toBe(true)
  const beforeRestore = await state(page)
  await page
    .getByLabel('选择JSON备份')
    .setInputFiles('test-results/phase078/real-backup.json')
  await page.getByLabel('我确认用此备份完整覆盖当前模式的数据').check()
  await page.getByRole('button', { name: '确认完整恢复' }).click()
  await expect(page.getByText('恢复完成', { exact: false })).toBeVisible()
  await page.reload()
  await ready(page)
  const restored = await state(page)
  expect(restored.progress).toEqual(beforeRestore.progress)
  expect(restored.memoryCards).toEqual(beforeRestore.memoryCards)
  expect(restored.weakness).toEqual(beforeRestore.weakness)
  await page.goto('/#/learn/demo')
  await ready(page)
  await page.getByRole('button', { name: '开始本组学习', exact: true }).click()
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  expect((await state(page)).progress).toEqual(restored.progress)
  await page.goto('/#/settings/demo')
  await page
    .getByLabel('选择JSON备份')
    .setInputFiles('test-results/phase078/real-backup.json')
  await expect(page.getByRole('alert')).toContainText('模式')
  await page.goto('/#/records')
  await page.reload()
  await ready(page)
  await context.setOffline(true)
  await page.reload()
  await ready(page)
  await expect(page.locator('.record-stats strong').first()).toHaveText('5')
  await mkdir('docs/phase078/screenshots', { recursive: true })
  await page.screenshot({
    path: 'docs/phase078/screenshots/real-offline-records.png',
    fullPage: true,
  })
})

test('真实旧标准版→Beta 1：SW更新保留正式设置、演示FSRS及未完成会话', async ({
  browser,
}) => {
  test.setTimeout(150000)
  let active = path.resolve(
    '.competition-local/releases/phase078-previous-site',
  )
  const currentRoot = path.resolve('dist')
  const oldIndex = await readFile(path.join(active, 'index.html'), 'utf8')
  const newIndex = await readFile(path.join(currentRoot, 'index.html'), 'utf8')
  expect(oldIndex).not.toEqual(newIndex)
  const server: Server = createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(
        new URL(request.url ?? '/', 'http://localhost').pathname,
      )
      const file = path.resolve(
        active,
        '.' + (pathname === '/' ? '/index.html' : pathname),
      )
      if (!file.startsWith(active + path.sep)) {
        response.writeHead(403).end()
        return
      }
      const type =
        (
          {
            '.html': 'text/html',
            '.js': 'application/javascript',
            '.css': 'text/css',
            '.json': 'application/json',
            '.webmanifest': 'application/manifest+json',
            '.png': 'image/png',
            '.svg': 'image/svg+xml',
            '.woff2': 'font/woff2',
          } as Record<string, string>
        )[path.extname(file)] ?? 'text/plain'
      response.writeHead(200, {
        'Content-Type': type,
        'Cache-Control': 'no-cache',
      })
      response.end(await readFile(file))
    } catch {
      response.writeHead(404).end()
    }
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('本地升级端口无效')
  const origin = `http://127.0.0.1:${address.port}`
  const context = await browser.newContext({ serviceWorkers: 'allow' })
  try {
    const page = await context.newPage()
    await page.clock.setFixedTime(new Date('2026-10-26T09:00:00Z'))
    await page.goto(origin + '/#/settings')
    await ready(page)
    await page
      .getByRole('combobox', { name: '每日新词', exact: true })
      .selectOption('15')
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await page.goto(origin + '/#/learn/demo')
    await ready(page)
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    await finishNew(page, 'demo', true)
    await page.goto(origin + '/#/review/demo')
    await page
      .getByRole('button', { name: '开始到期复习', exact: true })
      .click()
    await finishReview(page, 'demo')
    await page.goto(origin + '/#/learn/demo')
    await page.getByRole('button', { name: '学习下一组', exact: true }).click()
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    const oldDemo = await state(page, 'demo'),
      oldReal = await state(page, 'real')
    expect(Object.keys(oldDemo.memoryCards).length).toBe(5)
    active = currentRoot
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration()
      await reg!.update()
    })
    await page.getByRole('button', { name: '更新', exact: true }).waitFor()
    await Promise.all([
      page.waitForEvent('load'),
      page.getByRole('button', { name: '更新', exact: true }).click(),
    ])
    await ready(page)
    const newDemo = await state(page, 'demo'),
      newReal = await state(page, 'real')
    expect(newDemo.session).toEqual(oldDemo.session)
    expect(newDemo.progress).toEqual(oldDemo.progress)
    expect(newDemo.memoryCards).toEqual(oldDemo.memoryCards)
    expect(newDemo.weakness).toEqual(oldDemo.weakness)
    expect(newReal.goal).toBe(oldReal.goal)
    // 更新提示可正常消失；按 Beta 1 的 A1 主题词量验证已加载新代码。
    await page.goto(origin + '/#/library')
    await expect(page.locator('.published-count')).toHaveText(
      Object.values(a1ThemeCounts).map((count) => `${count} 个可学习`),
    )
    await page.goto(origin + '/#/learn')
    await ready(page)
    await expect(
      page.getByRole('button', { name: '开始本组学习', exact: true }),
    ).toBeVisible()
    await page.goto(origin + '/#/learn/demo')
    await ready(page)
    await context.setOffline(true)
    await page.reload()
    await ready(page)
    expect((await state(page, 'demo')).session).toEqual(oldDemo.session)
    await mkdir('docs/phase078/screenshots', { recursive: true })
    await page.screenshot({
      path: 'docs/phase078/screenshots/old-version-upgraded-offline-session.png',
      fullPage: true,
    })
    await writeFile(
      'docs/phase078/update-verification.json',
      JSON.stringify(
        {
          sourceOld: '5aabca7',
          newPublished: 4000,
          realGoalPreserved: newReal.goal,
          demoProgressPreserved: true,
          demoFsrsPreserved: true,
          unfinishedSessionPreserved: true,
          offlineAfterUpdate: true,
          checkedAt: new Date().toISOString(),
          onlineDeploymentVerified: false,
        },
        null,
        2,
      ) + '\n',
    )
  } finally {
    await context.close().catch(() => {})
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    )
  }
})
