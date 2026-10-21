import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import type { LearningState } from '../src/domain/learning/model'
import AxeBuilder from '@axe-core/playwright'

async function mockSpeech(page: Page, german = true) {
  // 只模拟当前测试页的设备声音；验证UI与调用参数，不冒充实体听音验收。
  await page.addInitScript((german) => {
    const target = window as unknown as {
      speechCalls: { text: string; lang: string; voice: string }[]
    }
    target.speechCalls = []
    const voices = [
      { name: '测试中文', voiceURI: 'zh', lang: 'zh-CN', localService: true },
      ...(german
        ? [
            {
              name: '测试奥地利德语',
              voiceURI: 'at',
              lang: 'de-AT',
              localService: true,
            },
            {
              name: '测试德国德语',
              voiceURI: 'de',
              lang: 'de-DE',
              localService: true,
            },
          ]
        : []),
    ]
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class {
        text: string
        constructor(text: string) {
          this.text = text
        }
      },
    })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => voices,
        cancel: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        speak: (utterance: SpeechSynthesisUtterance) => {
          target.speechCalls.push({
            text: utterance.text,
            lang: utterance.lang,
            voice: utterance.voice?.lang ?? '',
          })
          queueMicrotask(() => utterance.onend?.({} as SpeechSynthesisEvent))
        },
      },
    })
  }, german)
}
async function snapshot(page: Page) {
  return page.evaluate(
    () =>
      new Promise<{
        state: LearningState
        events: unknown[]
        preferences: { ttsEnabled: boolean } | null
      }>((resolve, reject) => {
        const request = indexedDB.open('wortly-learning-demo-v1')
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
          const db = request.result,
            tx = db.transaction(['state', 'events', 'preferences'])
          const state = tx.objectStore('state').get('root')
          const events = tx.objectStore('events').getAll()
          const preferences = tx.objectStore('preferences').get('root')
          tx.oncomplete = () => {
            db.close()
            resolve({
              state: state.result,
              events: events.result,
              preferences: preferences.result ?? null,
            })
          }
          tx.onabort = () => {
            db.close()
            reject(tx.error)
          }
        }
      }),
  )
}
async function nextLearningStep(page: Page) {
  const before = await snapshot(page),
    session = before.state.session!
  if (session.phase === 'introduce') {
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByRole('button', { name: '开始基础测验' }).click()
  } else if (session.phase === 'question') {
    await page
      .locator(`[data-choice-key="${session.question!.correctKey}"]`)
      .click()
  } else if (session.phase === 'feedback') {
    await page.getByRole('button', { name: '继续', exact: true }).click()
  }
  await expect
    .poll(async () => (await snapshot(page)).state.revision)
    .toBeGreaterThan(before.state.revision)
}
for (const width of [1366, 320, 390]) {
  test(`${width}px 从study演示进入Wasser：默认可朗读、键盘、刷新与存储隔离`, async ({
    page,
  }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 844 })
    await page.clock.setFixedTime(new Date('2026-10-21T09:00:00Z'))
    await mockSpeech(page)
    await page.goto('/#/study/demo')
    await page.getByRole('link', { name: '进入新词学习', exact: true }).click()
    await page.getByRole('button', { name: '开始本组学习' }).click()
    for (let guard = 0; guard < 50; guard++) {
      const state = (await snapshot(page)).state
      if (
        state.session?.phase === 'introduce' &&
        state.session.task.wordId === 'fixture-wl-0004'
      )
        break
      await nextLearningStep(page)
    }
    const button = page.getByRole('button', { name: '朗读德语：das Wasser' })
    await expect(button).toBeVisible()
    const before = await snapshot(page)
    expect(before.preferences?.ttsEnabled ?? false).toBe(false)
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(button).toBeEnabled()
    const calls = await page.evaluate(
      () => (window as unknown as { speechCalls: unknown[] }).speechCalls,
    )
    expect(calls).toEqual([
      { text: 'das Wasser', lang: 'de-DE', voice: 'de-DE' },
    ])
    expect(await snapshot(page)).toEqual(before)
    await expect(page.locator('.lexicon-word-card')).toHaveAttribute(
      'data-face',
      'front',
    )
    await page.reload()
    await expect(button).toBeVisible()
    expect(await snapshot(page)).toEqual(before)
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: `docs/phase06/tts-fix/screenshots/${width}-wasser.png`,
      fullPage: true,
    })
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    if (width === 1366) {
      for (let guard = 0; guard < 70; guard++) {
        if ((await snapshot(page)).state.session?.phase === 'complete') break
        await nextLearningStep(page)
      }
      await page.goto('/#/review/demo')
      await page.getByRole('button', { name: '开始到期复习' }).click()
      const speech = page.getByRole('button', { name: /^朗读德语/ })
      await expect(speech).toBeVisible()
      const recall = await snapshot(page)
      await speech.click()
      await expect(speech).toBeEnabled()
      expect(await snapshot(page)).toEqual(recall)
      expect(recall.state.reviewLogs).toHaveLength(0)
      await page.getByRole('button', { name: '翻卡查看释义' }).click()
      await expect(page.getByRole('button', { name: /Good/ })).toBeVisible()
      const revealed = await snapshot(page)
      await speech.click()
      await expect(speech).toBeEnabled()
      expect(await snapshot(page)).toEqual(revealed)
    }
    await page.goto('/#/records')
    await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
  })
}
test('无德语声音与生产缓存后离线均友好降级，不调用中文声音', async ({
  page,
  context,
}) => {
  await mockSpeech(page, false)
  await page.goto('/#/words/wl-0004')
  const button = page.getByRole('button', { name: '朗读德语：das Wasser' })
  await button.click()
  await expect(
    page.getByRole('status').filter({ hasText: '未找到可用的德语声音' }),
  ).toBeVisible()
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true)
  await context.setOffline(true)
  await page.reload()
  await button.click()
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: '离线时没有可用的本地德语声音' }),
  ).toBeVisible()
  expect(
    await page.evaluate(
      () => (window as unknown as { speechCalls: unknown[] }).speechCalls,
    ),
  ).toEqual([])
  await expect(page.locator('.lexicon-word-card')).toHaveAttribute(
    'data-face',
    'front',
  )
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await expect(page.getByText('水', { exact: true })).toBeVisible()
})
