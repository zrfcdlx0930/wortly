import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir, readFile } from 'node:fs/promises'
import type { GenderState } from '../src/domain/gender/model'
import type { LearningBackup } from '../src/domain/backup/model'
import candidates from '../src/content/lexicon/candidates.json' with { type: 'json' }
import fixtures from '../src/content/lexicon/demo-fixtures.json' with { type: 'json' }

type Scope = 'real' | 'demo'
async function raw(page: Page, scope: Scope) {
  return page.evaluate(
    async (scope) =>
      new Promise<{
        state: unknown
        events: unknown[]
        preferences: unknown
        gender: GenderState
      }>((resolve, reject) => {
        const r = indexedDB.open(
          scope === 'real' ? 'wortly-learning-v1' : 'wortly-learning-demo-v1',
        )
        r.onerror = () => reject(r.error)
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction(['state', 'events', 'preferences', 'gender']),
            state = tx.objectStore('state').get('root'),
            events = tx.objectStore('events').getAll(),
            preferences = tx.objectStore('preferences').get('root'),
            gender = tx.objectStore('gender').get('root')
          tx.oncomplete = () => {
            resolve({
              state: state.result ?? null,
              events: events.result,
              preferences: preferences.result ?? null,
              gender: gender.result,
            })
            db.close()
          }
          tx.onabort = () => reject(tx.error)
        }
      }),
    scope,
  )
}
const words = (scope: Scope) =>
  (scope === 'real' ? candidates : fixtures).entries
function correctArticle(scope: Scope, id: string) {
  const word = words(scope).find(
    (w) => (scope === 'demo' ? `fixture-${w.id}` : w.id) === id,
  )!
  if (word.partOfSpeech !== 'noun') throw Error('测试队列包含非名词')
  return (word.grammar as { article: { value: string } }).article.value
}
const path = (scope: Scope) => `/#/gender${scope === 'demo' ? '/demo' : ''}`
for (const [scope, width, dark] of [
  ['real', 1366, false],
  ['real', 320, true],
  ['real', 390, false],
  ['demo', 390, true],
] as const) {
  test(`${scope} ${width}词性训练：首次答案、防重、恢复、弱项与数据隔离`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width, height: width < 1024 ? 844 : 768 })
    if (dark)
      await page.addInitScript(() =>
        localStorage.setItem('wortly-appearance-v1', 'dark'),
      )
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(path(scope))
    const start = page.getByRole('button', {
      name: '开始词性训练',
      exact: true,
    })
    await expect(start).toBeEnabled()
    await expect(
      page.getByRole('button', { name: '强化弱项', exact: true }),
    ).toBeDisabled()
    await expect(
      page.getByText('暂无词性弱项，可以开始正常训练。'),
    ).toBeVisible()
    const initial = await raw(page, scope)
    await start.click()
    await expect(
      page.getByRole('heading', { name: 'Apfel', exact: true }),
    ).toBeVisible()
    const group = page.getByRole('group', { name: '选择这个名词的冠词' })
    await expect(group.getByRole('button')).toHaveText(['der', 'die', 'das'])
    for (const label of await group.locator('button > span[lang="de"]').all()) {
      // 320px下三个冠词必须保持单行，不能被继承的选项装饰挤成逐字换行。
      expect(
        await label.evaluate((el) => el.getBoundingClientRect().height),
      ).toBeLessThanOrEqual(36)
    }
    await expect(page.getByText('苹果', { exact: true })).toBeVisible()
    await expect(page.getByText(/正确冠词/)).toHaveCount(0)
    if (width >= 1024)
      await expect(
        group.getByRole('button', { name: 'das', exact: true }),
      ).toBeInViewport({ ratio: 1 })
    await mkdir('docs/v2-gender-training/screenshots', { recursive: true })
    await page.screenshot({
      path: `docs/v2-gender-training/screenshots/${scope}-${width}-${dark ? 'dark' : 'light'}-question.png`,
      fullPage: true,
    })
    await group
      .getByRole('button', { name: 'das', exact: true })
      .evaluate((button) => {
        ;(button as HTMLButtonElement).click()
        ;(button as HTMLButtonElement).click()
      })
    await expect(
      page.getByRole('heading', { name: '这次选错了' }),
    ).toBeVisible()
    await expect(
      page.locator('.gender-page').getByRole('status'),
    ).toContainText('正确冠词：der Apfel')
    const wrong = await raw(page, scope)
    expect(wrong.gender.events).toHaveLength(1)
    expect(wrong.gender.events[0]).toMatchObject({
      selected: 'das',
      article: 'der',
    })
    expect(wrong.state).toEqual(initial.state)
    expect(wrong.events).toEqual(initial.events)
    expect(wrong.preferences).toEqual(initial.preferences)
    await page.reload()
    await expect(
      page.getByRole('heading', { name: '这次选错了' }),
    ).toBeVisible()
    expect((await raw(page, scope)).gender).toEqual(wrong.gender)
    await page.getByRole('link', { name: /返回.*保留训练/ }).click()
    await page.goto(path(scope))
    await expect(
      page.getByRole('heading', { name: '这次选错了' }),
    ).toBeVisible()
    for (let guard = 0; guard < 25; guard++) {
      const before = (await raw(page, scope)).gender,
        s = before.session!
      if (s.phase === 'complete') break
      if (s.phase === 'question') {
        const answer = page.getByRole('button', {
          name: correctArticle(scope, s.wordIds[s.index]!),
          exact: true,
        })
        await answer.focus()
        await page.keyboard.press('Enter')
      } else
        await page
          .getByRole('button', {
            name: s.index + 1 === s.wordIds.length ? '查看训练结果' : '下一题',
            exact: true,
          })
          .click()
      await expect
        .poll(async () => (await raw(page, scope)).gender.revision)
        .toBeGreaterThan(before.revision)
    }
    await expect(
      page.getByRole('heading', { name: '本轮词性训练完成' }),
    ).toBeVisible()
    const count = scope === 'real' ? 10 : 4
    await expect(
      page.locator('.gender-page').getByRole('status'),
    ).toContainText(`共${count}题 · 首次答对${count - 1}题`)
    const finished = await raw(page, scope)
    expect(finished.gender.events).toHaveLength(count)
    expect(new Set(finished.gender.events.map((e) => e.wordId)).size).toBe(
      count,
    )
    expect(finished.state).toEqual(initial.state)
    expect(finished.events).toEqual(initial.events)
    await expect(
      page.getByRole('button', { name: '再次训练', exact: true }),
    ).toBeEnabled()
    await expect(page.getByText(/你的选择 das → 正确 der/)).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze())
        .violations,
    ).toEqual([])
    await page.screenshot({
      path: `docs/v2-gender-training/screenshots/${scope}-${width}-${dark ? 'dark' : 'light'}-result.png`,
      fullPage: true,
    })
    await page
      .getByRole('button', { name: '强化弱项（1词）', exact: true })
      .click()
    await expect(page.getByText('弱项强化', { exact: true })).toBeVisible()
    const reinforcement = (await raw(page, scope)).gender
    expect(reinforcement.session!.wordIds[0]).toBe(
      scope === 'real' ? 'wl-0001' : 'fixture-wl-0001',
    )
    expect(new Set(reinforcement.session!.wordIds).size).toBe(
      reinforcement.session!.wordIds.length,
    )
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await context.setOffline(true)
    await page.reload()
    await expect(
      page.getByRole('heading', { name: 'Apfel', exact: true }),
    ).toBeVisible()
    expect((await raw(page, scope)).gender).toEqual(reinforcement)
    await context.setOffline(false)
    await page.goto('/#/records')
    await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
    if (scope === 'demo')
      expect((await raw(page, 'real')).gender?.events ?? []).toEqual([])
  })
}
async function download(page: Page) {
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出备份', exact: true }).click()
  const file = await (await pending).path()
  return JSON.parse(await readFile(file!, 'utf8')) as LearningBackup
}
async function restore(page: Page, backup: unknown) {
  await page.getByLabel('选择JSON备份').setInputFiles({
    name: 'training-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup)),
  })
  await expect(page.getByRole('region', { name: '备份恢复预览' })).toBeVisible()
  await page.getByLabel('我确认用此备份完整覆盖当前模式的数据').check()
  await page.getByRole('button', { name: '确认完整恢复', exact: true }).click()
  await expect(
    page.getByRole('status').filter({ hasText: '恢复完成' }),
  ).toBeVisible()
}
test('真实设置页导出恢复词性会话，旧备份兼容，正式文件不能导入演示', async ({
  page,
}) => {
  await page.goto('/#/gender')
  await page.getByRole('button', { name: '开始词性训练', exact: true }).click()
  await page.getByRole('button', { name: 'das', exact: true }).click()
  await expect(page.getByRole('heading', { name: '这次选错了' })).toBeVisible()
  const before = await raw(page, 'real')
  await page.goto('/#/settings')
  const backup = await download(page)
  expect(backup.formatVersion).toBe(3)
  expect(backup.payload.gender.events).toEqual(before.gender.events)
  await page.goto('/#/gender')
  await page.getByRole('button', { name: '下一题', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'Buch', exact: true }),
  ).toBeVisible()
  await page.goto('/#/settings')
  await restore(page, backup)
  await page.goto('/#/gender')
  await page.reload()
  await expect(page.getByRole('heading', { name: '这次选错了' })).toBeVisible()
  const actual = await raw(page, 'real')
  expect(actual.gender.events).toEqual(before.gender.events)
  expect(actual.gender.session).toEqual(before.gender.session)
  // 旧协议夹具省略整个gender字段；恢复预览应明确说明词性记录将为空。
  const {
    gender: omitted,
    grammar,
    selectedLevel,
    ...oldPayload
  } = backup.payload
  expect(grammar.attempts).toEqual([])
  expect(selectedLevel).toBe('A1')
  expect(omitted.events).toHaveLength(1)
  const legacy = {
    ...backup,
    catalog: [],
    formatVersion: 1,
    storageVersion: 3,
    payload: oldPayload,
  }
  expect(oldPayload.events).toEqual([])
  expect(oldPayload.state.progress).toEqual({})
  await page.goto('/#/settings')
  await restore(page, legacy)
  await page.goto('/#/gender')
  await expect(
    page.getByRole('button', { name: '开始词性训练', exact: true }),
  ).toBeVisible()
  const empty = await raw(page, 'real')
  expect(empty.gender.events).toEqual([])
  expect(empty.gender.session).toBeNull()
  await page.goto('/#/settings/demo')
  await page.getByLabel('选择JSON备份').setInputFiles({
    name: 'wrong-scope.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup)),
  })
  await expect(page.getByRole('alert')).toContainText('模式')
  expect((await raw(page, 'real')).gender).toEqual(empty.gender)
})
