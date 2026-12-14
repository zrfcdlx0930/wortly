import { chooseOption } from './select-option'
import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import type { LearningState } from '../src/domain/learning/model'
import AxeBuilder from '@axe-core/playwright'

async function mockSpeech(page: Page, german = true, delayed = false) {
  // 只模拟当前测试页的设备声音；验证UI与调用参数，不冒充实体听音验收。
  await page.addInitScript(
    ({ german, delayed }) => {
      const target = window as unknown as {
        speechCalls: { text: string; lang: string; voice: string }[]
        startSpeech?: () => void
        endSpeech?: () => void
      }
      target.speechCalls = []
      const voices = [
        { name: '测试中文', voiceURI: 'zh', lang: 'zh-CN', localService: true },
        ...(german && !sessionStorage.getItem('hide-test-german-voices')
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
            if (delayed) {
              target.startSpeech = () =>
                utterance.onstart?.({} as SpeechSynthesisEvent)
              target.endSpeech = () =>
                utterance.onend?.({} as SpeechSynthesisEvent)
            } else
              queueMicrotask(() =>
                utterance.onend?.({} as SpeechSynthesisEvent),
              )
          },
        },
      })
    },
    { german, delayed },
  )
}

test('德语声音下拉可保存设备偏好并显示不可用的已保存声音', async ({ page }) => {
  await mockSpeech(page)
  await page.goto('/#/settings')
  const voice = page.getByRole('combobox', { name: '德语声音' })
  await expect(voice).toHaveText('自动选择（德国德语优先）')
  await chooseOption(voice, '测试奥地利德语 · 本地')
  await expect(voice).toHaveText('测试奥地利德语 · 本地')
  await page.evaluate(() =>
    sessionStorage.setItem('hide-test-german-voices', '1'),
  )
  await page.reload()
  await expect(voice).toHaveText('已保存声音（当前不可用）')
  await chooseOption(voice, '自动选择（德国德语优先）')
  await expect(voice).toHaveText('自动选择（德国德语优先）')
})

for (const width of [1366, 320, 390]) {
  test(`${width}px 延迟语音即时反馈、防重入且不改变词卡与进度`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 844 })
    await mockSpeech(page, true, true)
    await page.goto('/#/learn/demo')
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    const button = page.getByRole('button', { name: /^朗读德语/ })
    await expect(button).toBeVisible()
    // 缓存提示会异步占位，先稳定页面再比较朗读反馈前后的控件位置。
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await expect(
      page.getByRole('complementary', { name: '应用缓存提示' }),
    ).toBeVisible()
    const before = await snapshot(page)
    const size = await button.boundingBox()
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(button).toHaveText('准备中')
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(button).toBeDisabled()
    await page.evaluate(() =>
      document.querySelector<HTMLButtonElement>('.speech-button')!.click(),
    )
    expect(await button.boundingBox()).toEqual(size)
    await page.screenshot({
      path: `docs/phase072/after/${width}-speech-preparing.png`,
      fullPage: width < 1024,
    })
    await page.evaluate(() =>
      (window as unknown as { startSpeech: () => void }).startSpeech(),
    )
    await expect(button).toHaveText('朗读中')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect(
      await button
        .locator('svg')
        .evaluate((e) => getComputedStyle(e).animationName),
    ).toBe('none')
    await page.evaluate(() =>
      (window as unknown as { endSpeech: () => void }).endSpeech(),
    )
    await expect(button).toBeEnabled()
    expect(
      await page.evaluate(
        () => (window as unknown as { speechCalls: unknown[] }).speechCalls,
      ),
    ).toHaveLength(1)
    expect(await snapshot(page)).toEqual(before)
    await expect(page.locator('.lexicon-word-card')).toHaveAttribute(
      'data-face',
      'front',
    )
    await button.click()
    expect(
      await page.evaluate(
        () => (window as unknown as { speechCalls: unknown[] }).speechCalls,
      ),
    ).toHaveLength(2)
  })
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
    const button = page.getByRole('button', { name: '朗读德语：Wasser' })
    await expect(button).toBeVisible()
    const before = await snapshot(page)
    expect(before.preferences?.ttsEnabled ?? false).toBe(false)
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(button).toBeEnabled()
    const calls = await page.evaluate(
      () => (window as unknown as { speechCalls: unknown[] }).speechCalls,
    )
    expect(calls).toEqual([{ text: 'Wasser', lang: 'de-DE', voice: 'de-DE' }])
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
      const speech = page.getByRole('button', {
        name: '朗读德语：der Apfel',
        exact: true,
      })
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
  await page.route('**/*.mp3', (route) => route.abort())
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

test('同一张词卡的单词与双例句可独立播放，中断与后台返回不留下错误状态', async ({
  page,
}) => {
  await page.route('**/*.mp3', (route) => route.abort())
  await page.addInitScript(() => {
    const calls: {
      text: string
      lang: string
      voice: string | undefined
      rate: number
      pitch: number
    }[] = []
    let active: SpeechSynthesisUtterance | undefined
    const local = {
      name: '测试奥地利德语',
      voiceURI: 'at',
      lang: 'de-AT',
      localService: true,
    }
    const german = {
      name: '测试德国德语',
      voiceURI: 'de',
      lang: 'de-DE',
      localService: false,
    }
    const target = window as unknown as {
      calls: typeof calls
      fail: () => void
    }
    target.calls = calls
    target.fail = () =>
      active?.onerror?.({
        error: 'synthesis-failed',
      } as SpeechSynthesisErrorEvent)
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class {
        constructor(public text: string) {}
      },
    })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [local, german],
        speak(utterance: SpeechSynthesisUtterance) {
          if (active) throw Error('前次播放未取消')
          active = utterance
          calls.push({
            text: utterance.text,
            lang: utterance.lang,
            voice: utterance.voice?.voiceURI,
            rate: utterance.rate,
            pitch: utterance.pitch,
          })
          utterance.onstart?.({} as SpeechSynthesisEvent)
        },
        cancel() {
          const old = active
          active = undefined
          queueMicrotask(() =>
            old?.onerror?.({
              error: 'interrupted',
            } as SpeechSynthesisErrorEvent),
          )
        },
      },
    })
  })
  await page.goto('/#/learn')
  await chooseOption(
    page.getByRole('combobox', { name: '学习等级' }),
    'B2 中高级应用',
  )
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  const texts = [
    'die Umsetzung',
    'An der Umsetzung arbeiten drei Teams.',
    'Bei der Umsetzung des neuen Konzepts stellte sich heraus, dass zusätzliche Schulungen nötig waren.',
  ]
  const buttons = texts.map((text) =>
    page.getByRole('button', { name: '朗读德语：' + text }),
  )
  for (const button of buttons) {
    await button.click()
    await expect(button).toHaveAttribute('data-state', 'playing')
  }
  await expect(buttons[0]!).toBeEnabled()
  await expect(buttons[1]!).toBeEnabled()
  await expect(page.getByText('德语朗读失败', { exact: false })).toHaveCount(0)
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pagehide')),
  )
  await expect(buttons[2]!).toBeEnabled()
  await buttons[0]!.click()
  await expect(buttons[0]!).toHaveAttribute('data-state', 'playing')
  await page.evaluate(() => (window as unknown as { fail: () => void }).fail())
  await expect(buttons[0]!).toBeEnabled()
  await expect(
    page.getByRole('status').filter({ hasText: '德语朗读失败' }),
  ).toBeVisible()
  expect(
    await page.evaluate(
      () => (window as unknown as { calls: unknown[] }).calls,
    ),
  ).toEqual(
    [...texts, texts[0]].map((text) => ({
      text,
      lang: 'de-DE',
      voice: 'de',
      rate: 0.9,
      pitch: 1,
    })),
  )
})

for (const touch of [false, true]) {
  test.describe(touch ? '窄屏例句点按' : '桌面例句点击', () => {
    test.use({
      viewport: touch
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      hasTouch: touch,
      isMobile: touch,
    })

    test('A1 卡背例句能各自朗读，显式翻卡仍可返回', async ({ page }) => {
      await page.route('**/*.mp3', (route) => route.abort())
      await mockSpeech(page)
      await page.goto('/#/learn')
      await page
        .getByRole('button', { name: '开始本组学习', exact: true })
        .click()
      await page.getByRole('button', { name: '翻卡查看释义' }).click()
      const card = page.locator('.flip3d-card')
      const back = card.getByRole('group', { name: '词卡背面' })
      await expect(back).toBeVisible()
      await expect(card.locator('.flip3d-rotor')).not.toHaveAttribute(
        'data-turning',
        '',
      )
      const examples = [
        'Der Apfel liegt auf dem Tisch.',
        'Ich kaufe zwei Äpfel auf dem Markt.',
      ]
      for (const text of examples) {
        const speaker = back.getByRole('button', {
          name: '朗读德语：' + text,
          exact: true,
        })
        const background = await speaker.evaluate(
          (button) => getComputedStyle(button).backgroundColor,
        )
        expect(background).not.toBe('rgba(0, 0, 0, 0)')
        if (touch) {
          await speaker.tap()
        } else {
          await speaker.hover()
          await expect(speaker).not.toHaveCSS('background-color', background)
          const box = await speaker.boundingBox()
          expect(box?.width).toBeGreaterThanOrEqual(44)
          await expect(card.locator('.flip3d-scene')).toHaveCSS(
            'transform',
            'none',
          )
          await speaker.click()
        }
        await expect(speaker).toBeEnabled()
        await expect(card).toHaveAttribute('data-face', 'back')
      }
      expect(
        await page.evaluate(() =>
          (
            window as unknown as { speechCalls: { text: string }[] }
          ).speechCalls.map(({ text }) => text),
        ),
      ).toEqual(examples)
      await card.getByRole('button', { name: '回到正面' }).click()
      await expect(card).toHaveAttribute('data-face', 'front')
    })
  })
}
