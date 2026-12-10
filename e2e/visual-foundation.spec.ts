import { chooseOption } from './select-option'
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

for (const width of [1366, 320, 390]) {
  test(`${width}px 视觉基础：双主题、可读内容、焦点禁用与真实正误状态`, async ({
    page,
  }) => {
    test.setTimeout(120000)
    await page.setViewportSize({ width, height: width === 1366 ? 768 : 844 })
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    await mkdir('docs/public-release/screenshots/word-states', {
      recursive: true,
    })
    for (const mode of ['light', 'dark'] as const) {
      await page.goto('/#/settings')
      const choice = page.getByRole('combobox', { name: '主题', exact: true })
      await chooseOption(choice, mode === 'dark' ? '深色' : '浅色')
      await page.goto('/#/')
      await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
      await expect(page.locator('html')).toHaveCSS(
        'background-color',
        mode === 'light' ? 'rgb(245, 246, 244)' : 'rgb(16, 25, 35)',
      )
      await expect(page.locator('body')).toHaveCSS(
        'color',
        mode === 'light' ? 'rgb(23, 43, 58)' : 'rgb(230, 237, 243)',
      )
      await page.screenshot({
        path: `docs/public-release/screenshots/word-states/${width}-${mode}-home.png`,
        fullPage: true,
      })
      await page.goto('/#/words/wl-0001')
      await page.getByRole('button', { name: '翻卡查看释义' }).click()
      await page.getByText('看看基础语法').click()
      await expect(page.locator('.grammar-body')).toHaveCSS('font-size', '13px')
      await expect(
        page.locator('.preview-examples .word-example-text p').last(),
      ).toHaveCSS('font-size', '14px')
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      await page.screenshot({
        path: `docs/public-release/screenshots/word-states/${width}-${mode}-word.png`,
        fullPage: true,
      })
    }
    await page.goto('/#/learn/demo')
    await page
      .getByRole('button', { name: '开始本组学习', exact: true })
      .click()
    const quiz = page.getByRole('button', { name: '开始基础测验', exact: true })
    await expect(quiz).toBeDisabled()
    const flip = page.getByRole('button', { name: '翻卡查看释义', exact: true })
    await flip.focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    await expect(flip).toBeFocused()
    await expect(flip).toHaveCSS('outline-style', 'solid')
    await expect(flip).toHaveCSS('outline-width', '3px')
    await page.screenshot({
      path: `docs/public-release/screenshots/word-states/${width}-disabled-focus.png`,
      fullPage: true,
    })
    await page.keyboard.press('Enter')
    await expect(quiz).toBeEnabled()
    await quiz.click()
    for (const correct of [false, true]) {
      const key = await page.evaluate(
        async (correct) =>
          new Promise<string>((resolve, reject) => {
            const r = indexedDB.open('wortly-learning-demo-v1')
            r.onerror = () => reject(r.error)
            r.onsuccess = () => {
              const db = r.result,
                tx = db.transaction('state'),
                q = tx.objectStore('state').get('root')
              tx.oncomplete = () => {
                const question = q.result.session.question
                db.close()
                resolve(
                  correct
                    ? question.correctKey
                    : question.choices.find(
                        (c: { key: string }) => c.key !== question.correctKey,
                      ).key,
                )
              }
            }
          }),
        correct,
      )
      await page.locator(`[data-choice-key="${key}"]`).click()
      await expect(
        page.locator(
          `.learning-feedback-panel.${correct ? 'correct' : 'incorrect'}`,
        ),
      ).toBeVisible()
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
      await page.screenshot({
        path: `docs/public-release/screenshots/word-states/${width}-${correct ? 'correct' : 'incorrect'}.png`,
        fullPage: true,
      })
      if (!correct)
        await page.getByRole('button', { name: '继续', exact: true }).click()
    }
  })
}
test('品牌SVG、派生PWA图标及浏览器栏颜色一致，安装身份不变', async ({
  page,
  request,
}) => {
  const svg = await (await request.get('/icons/wortly.svg')).text()
  expect(svg).toContain('#043253')
  expect(svg).toContain('#FFFFFF')
  expect(svg).not.toContain('#31B985')
  const manifest = await (await request.get('/manifest.webmanifest')).json()
  expect(manifest.theme_color).toBe('#F5F6F4')
  expect(manifest.background_color).toBe('#F5F6F4')
  expect(manifest.id).toBe('./')
  expect(manifest.start_url).toBe('./')
  expect(manifest.scope).toBe('./')
  for (const icon of manifest.icons) {
    const bytes = await (await request.get('/' + icon.src)).body(),
      size = await sharp(bytes).metadata()
    expect(`${size.width}x${size.height}`).toBe(icon.sizes)
  }
  const mask = await (await request.get('/icons/maskable-512.png')).body()
  const { data } = await sharp(mask)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  expect([...data.subarray(0, 4)]).toEqual([4, 50, 83, 255])
  await page.goto('/#/settings')
  await chooseOption(
    page.getByRole('combobox', { name: '主题', exact: true }),
    '深色',
  )
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    'content',
    '#101923',
  )
})
