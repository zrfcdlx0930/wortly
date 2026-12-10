import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import type { LearningState } from '../src/domain/learning/model'
import AxeBuilder from '@axe-core/playwright'

async function speech(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class {
        constructor(public text: string) {}
      },
    })
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [
          {
            name: '测试德语',
            lang: 'de-DE',
            voiceURI: 'de',
            localService: true,
          },
        ],
        cancel: () => {},
        speak: (u: SpeechSynthesisUtterance) =>
          queueMicrotask(() => u.onend?.({} as SpeechSynthesisEvent)),
      },
    })
  })
}
async function state(page: Page): Promise<LearningState> {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const r = indexedDB.open('wortly-learning-demo-v1')
        r.onerror = () => reject(r.error)
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction('state'),
            value = tx.objectStore('state').get('root')
          tx.oncomplete = () => {
            db.close()
            resolve(value.result)
          }
          tx.onabort = () => reject(tx.error)
        }
      }),
  )
}
async function settle(page: Page) {
  await page
    .locator('.flip3d-rotor')
    .evaluate((e) => e.getAnimations().forEach((a) => a.finish()))
  await expect(page.locator('.flip3d-rotor')).not.toHaveAttribute(
    'data-turning',
  )
}

test('桌面真实3D、鼠标倾斜光泽、弹簧关键帧、快速反向与键盘焦点', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await speech(page)
  await page.goto('/#/words/wl-0001')
  const card = page.locator('.flip3d-card'),
    rotor = page.locator('.flip3d-rotor')
  await expect(card).toBeVisible()
  const box = await card.boundingBox()
  await page.mouse.move(box!.x + box!.width - 30, box!.y + 35)
  await expect
    .poll(() => card.evaluate((e) => e.style.getPropertyValue('--shine')))
    .toBe('1')
  expect(
    Math.abs(
      await card.evaluate((e) =>
        parseFloat(e.style.getPropertyValue('--tilt-y')),
      ),
    ),
  ).toBeGreaterThan(0)
  // 捕获真实原生动画的创建时刻；后续翻转恢复原生行为。
  await rotor.evaluate((element) => {
    const nativeAnimate = element.animate.bind(element)
    element.animate = (frames, options) => {
      const animation = nativeAnimate(frames, options)
      element.animate = nativeAnimate
      animation.pause()
      animation.currentTime = 95
      return animation
    }
  })
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  const motion = await rotor.evaluate((e) => {
    const a = e.getAnimations()[0]
    if (!a) throw Error('没有真正运行的3D翻转动画')
    a.pause()
    a.currentTime = 95
    const effect = a.effect
    if (!(effect instanceof KeyframeEffect)) throw Error('动画缺少关键帧效果')
    return {
      duration: effect.getTiming().duration,
      frames: effect.getKeyframes().map((f) => f.transform),
    }
  })
  expect(motion.duration).toBe(480)
  expect(motion.frames.at(-1)).toBe('rotateY(180deg)')
  expect(
    motion.frames.some(
      (f) => parseFloat(String(f).replace('rotateY(', '')) > 180,
    ),
  ).toBe(true)
  await page.screenshot({
    path: 'docs/phase072-flip3d/screenshots/desktop-mid-flip.png',
  })
  await settle(page)
  await expect(page.getByRole('group', { name: '词卡背面' })).toBeVisible()
  const grammar = page.getByText('看看基础语法')
  await grammar.click()
  await expect(card).toHaveAttribute('data-face', 'back')
  await expect(page.locator('.grammar')).toHaveAttribute('open', '')
  await page
    .getByRole('button', { name: '朗读德语：der Apfel', exact: true })
    .click()
  await expect(card).toHaveAttribute('data-face', 'back')
  const flip = page.getByRole('button', { name: '回到正面' })
  await flip.focus()
  await page.keyboard.press('Space')
  await expect(card).toHaveAttribute('data-face', 'front')
  await expect(page.locator('.flip-button')).toBeFocused()
  await page.locator('.flip-button').click()
  await page.locator('.flip-button').click()
  await settle(page)
  await expect(card).toHaveAttribute('data-face', 'front')
  await expect(page.getByRole('group', { name: '词卡背面' })).toHaveCount(0)
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
})

for (const width of [320, 390])
  test(`${width}px触屏自然滚动、展开变位和隐藏面隔离`, async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      baseURL,
      viewport: { width, height: 844 },
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'no-preference',
    })
    const page = await context.newPage()
    await speech(page)
    await page.goto('/#/words/wl-0005')
    await page.getByRole('button', { name: '翻卡查看释义' }).tap()
    await settle(page)
    await page.getByText('看看基础语法').tap()
    await expect(page.locator('.grammar')).toHaveAttribute('open', '')
    await expect(page.locator('.conjugation-grid')).toBeVisible()
    await page
      .getByRole('button', { name: '朗读德语：lernen', exact: true })
      .tap()
    await expect(page.locator('.flip3d-card')).toHaveAttribute(
      'data-face',
      'back',
    )
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
    expect(
      await page
        .locator('.flip3d-face[data-side="front"]')
        .getAttribute('inert'),
    ).not.toBeNull()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.screenshot({
      path: `docs/phase072-flip3d/screenshots/${width}-grammar.png`,
      fullPage: true,
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.getByRole('button', { name: '回到正面' }).tap()
    await expect(page.locator('.flip3d-rotor')).toHaveCSS('transform', 'none')
    expect(
      await page
        .locator('.flip3d-rotor')
        .evaluate((e) => e.getAnimations().length),
    ).toBe(0)
    await context.close()
  })

test('学习演示翻卡只保存展示状态，不作答、不完成新词或产生FSRS评分', async ({
  page,
}) => {
  await page.goto('/#/learn/demo')
  await page.getByRole('button', { name: '开始本组学习', exact: true }).click()
  const before = await state(page)
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await settle(page)
  await page.getByText('看看基础语法').click()
  await page.getByRole('button', { name: '回到正面' }).click()
  await settle(page)
  const after = await state(page)
  expect(after.progress).toEqual(before.progress)
  expect(after.memoryCards).toEqual(before.memoryCards)
  expect(after.reviewLogs).toEqual(before.reviewLogs)
  expect(after.weakness).toEqual(before.weakness)
  expect(after.groups).toEqual(before.groups)
  expect(after.session?.phase).toBe('introduce')
  expect(after.session?.task).toEqual(before.session?.task)
  await page.goto('/#/records')
  await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
})
