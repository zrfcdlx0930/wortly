import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import type { LearningState } from '../src/domain/learning/model'

const levelControl = (page: Page) =>
  page.getByRole('combobox', { name: '学习等级' })
const levelOption = (page: Page, level: string) =>
  page.getByRole('option', { name: new RegExp('^' + level + ' ') })

async function selectLevel(page: Page, level: string) {
  await levelControl(page).click()
  await levelOption(page, level).click()
  await expect(levelControl(page)).toHaveText(level)
}

test('正式等级跨标签同步，B2 有独立词量，切级立即更换词组并恢复各自步骤', async ({
  page,
  context,
}) => {
  await page.goto('/#/')
  const level = levelControl(page)
  await expect(level).toHaveText('A1')
  const other = await context.newPage()
  await other.goto('/#/learn')
  const otherLevel = levelControl(other)
  await expect(otherLevel).toHaveText('A1')

  await selectLevel(page, 'B2')
  await expect(page.getByText('德语 B2', { exact: true })).toBeVisible()
  await expect(otherLevel).toHaveText('B2')
  await expect(
    other.getByRole('button', { name: '开始本组学习' }),
  ).toBeVisible()
  await page.getByRole('link', { name: /^主题词库/ }).click()
  await expect(
    page.getByRole('heading', { name: '把德语，放进生活。' }),
  ).toBeVisible()
  await expect(page.getByText('B2 1600 词 · A1–B2 共 4000 词')).toBeVisible()
  await page.getByRole('link', { name: '查看全部词汇' }).click()
  await expect(page.locator('.entry-list li')).toHaveCount(1600)

  await selectLevel(other, 'A1')
  await other.getByRole('button', { name: '直接测试' }).click()
  const question = other.getByRole('heading', { name: 'Apfel', exact: true })
  await expect(question).toBeVisible()
  const questions = { A1: 'Apfel', A2: '', B1: '', B2: '' }
  for (const level of ['B2', 'A2', 'B1'] as const) {
    await selectLevel(other, level)
    const card = other.locator('.lexicon-word-card')
    await expect(card.locator('.word-card-meta').first()).toContainText(level)
    questions[level] = (await card.locator('h2').first().textContent()) ?? ''
    await other.getByRole('button', { name: '直接测试' }).click()
    await expect(other.locator('.learning-question-panel h2')).toHaveText(
      questions[level],
    )
  }
  await other.reload()
  await expect(otherLevel).toHaveText('B1')
  await expect(other.getByText('德语 B1', { exact: true })).toBeVisible()
  await expect(page.locator('.entry-list li')).toHaveCount(1100)
  for (const level of ['A1', 'B2', 'A2', 'B1', 'A1'] as const) {
    await selectLevel(other, level)
    await expect(other.locator('.learning-question-panel h2')).toHaveText(
      questions[level],
    )
  }
  await expect(question).toBeVisible()
})

for (const [level, id] of [
  ['A2', 'fixture-wl-9001'],
  ['B1', 'fixture-wl-9002'],
  ['B2', 'fixture-wl-9003'],
] as const) {
  test(`本机 ${level} 隔离样本进入新词组`, async ({ page }) => {
    test.skip(
      process.env.VITE_WORTLY_LEVELS_PREVIEW !== '1',
      '需要本机分级样本预览',
    )
    await page.goto('/#/learn/demo')
    await selectLevel(page, level)
    await expect(
      page.getByText('A2–B2 使用待审核测试样本，只写入独立演示库。'),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: '直接测试' })).toBeVisible()
    const { names, ids } = await page.evaluate(async () => {
      const names = (await indexedDB.databases()).map(({ name }) => name)
      const open = indexedDB.open('wortly-learning-demo-v1')
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        open.onsuccess = () => resolve(open.result)
        open.onerror = () => reject(open.error)
      })
      try {
        const read = db.transaction('state').objectStore('state').get('root')
        const state = await new Promise<LearningState>((resolve, reject) => {
          read.onsuccess = () => resolve(read.result)
          read.onerror = () => reject(read.error)
        })
        return { names, ids: state.session!.wordIds }
      } finally {
        db.close()
      }
    })
    expect(names).toEqual(['wortly-learning-demo-v1'])
    expect(ids).toEqual(level === 'A2' ? ['fixture-wl-0001', id] : [id])
  })
}

const pageGeometry = (page: Page) =>
  page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
    top: window.scrollY,
  }))

test('等级浮层键盘选择、外部关闭和首屏布局', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/#/')
  const control = levelControl(page)
  const list = page.getByRole('listbox', { name: '学习等级' })
  await expect(control).toHaveText('A1')
  await expect(
    page.getByRole('complementary', { name: '应用缓存提示' }),
  ).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const daily = page.getByRole('region', { name: '今天的几个新朋友' })
  const originalCard = await daily.boundingBox()
  const originalPage = await pageGeometry(page)
  await control.focus()
  await control.press('Enter')
  await expect(list).toBeVisible()
  await expect(list.getByRole('option')).toHaveText([
    'A1 基础入门',
    'A2 初级进阶',
    'B1 独立表达',
    'B2 中高级应用',
  ])
  await expect(levelOption(page, 'A1')).toHaveAttribute('aria-selected', 'true')
  await expect(levelOption(page, 'A1').locator('svg')).toBeVisible()
  const report = await new AxeBuilder({ page })
    .include('.study-level-control')
    .include('.glide-select-menu[data-open]')
    .analyze()
  expect(report.violations).toEqual([])
  await page.screenshot({ path: testInfo.outputPath('desktop-light-open.png') })

  const highlight = list.locator('.glide-select-highlight')
  await levelOption(page, 'B1').hover()
  await expect(highlight).toHaveCSS('transition-duration', '0.22s')
  await expect(highlight).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 88)')
  await expect(levelOption(page, 'A1')).toHaveAttribute('aria-selected', 'true')
  await control.press('Home')
  await control.press('ArrowDown')
  const a2 = levelOption(page, 'A2')
  await expect(control).toHaveAttribute(
    'aria-activedescendant',
    (await a2.getAttribute('id'))!,
  )
  await expect(control).toHaveText('A1')
  await expect(a2).toHaveAttribute('aria-selected', 'false')
  await expect.poll(() => daily.boundingBox()).toEqual(originalCard)
  await expect.poll(() => pageGeometry(page)).toEqual(originalPage)
  await control.press('Escape')
  await expect(control).toHaveAttribute('aria-expanded', 'false')
  await expect(control).toBeFocused()
  await expect(list).toHaveCount(0)

  await control.click()
  await expect(list).toBeVisible()
  await page.getByRole('heading', { level: 1 }).click()
  await expect(control).toHaveAttribute('aria-expanded', 'false')
  await expect(control).toHaveText('A1')
  const label = page.locator('.study-level-control label')
  await label.click()
  await expect(list).toBeVisible()
  await label.click()
  await expect(control).toHaveAttribute('aria-expanded', 'false')
  await control.focus()
  await control.press('End')
  await expect(levelOption(page, 'B2')).toBeVisible()
  await control.press('Enter')
  await expect(control).toHaveText('B2')
  await expect(control).toBeFocused()
  await expect(control).toHaveAttribute('aria-expanded', 'false')
  await control.press('Space')
  await expect(levelOption(page, 'B2')).toHaveAttribute('aria-selected', 'true')
  await expect(levelOption(page, 'B2').locator('svg')).toBeVisible()
  await control.press('Tab')
  await expect(control).toHaveAttribute('aria-expanded', 'false')
  await expect(control).not.toBeFocused()
})

test.describe('深色触控等级选择器', () => {
  test.use({
    viewport: { width: 320, height: 740 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })

  test('窄屏浮层可点按且页面不移动', async ({ page }, testInfo) => {
    await page.addInitScript(() =>
      localStorage.setItem('wortly-appearance-v1', 'dark'),
    )
    await page.goto('/#/')
    const control = levelControl(page)
    await expect(control).toHaveText('A1')
    await expect(
      page.getByRole('complementary', { name: '应用缓存提示' }),
    ).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const before = await pageGeometry(page)
    const list = page.getByRole('listbox', { name: '学习等级' })
    await control.tap()
    await expect(list).toBeVisible()
    await expect(list).toHaveCSS('background-color', 'rgb(23, 36, 49)')
    await expect(list.locator('.glide-select-highlight')).toHaveCSS(
      'background-color',
      'rgb(32, 54, 71)',
    )
    await expect(list).toHaveCSS('transition-duration', '0s')
    const box = await list.boundingBox()
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(320)
    expect(box!.y + box!.height).toBeLessThanOrEqual(740)
    await expect.poll(() => pageGeometry(page)).toEqual(before)
    await page.screenshot({ path: testInfo.outputPath('mobile-dark-open.png') })
    await levelOption(page, 'B1').tap()
    await expect(control).toHaveText('B1')
    await expect(control).toHaveAttribute('aria-expanded', 'false')
    await control.tap()
    await expect(levelOption(page, 'B1')).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await page.getByRole('heading', { level: 1 }).tap()
    await expect(control).toHaveAttribute('aria-expanded', 'false')
  })
})
