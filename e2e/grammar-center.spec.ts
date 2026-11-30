import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('语法是一级导航，正式目录标发布状态，键盘可筛选与访问八模块', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/#/')
  const nav = page.getByRole('navigation', { name: '主导航' })
  await expect(nav.getByRole('link')).toHaveText([
    '词汇学习',
    '语法学习',
    '学习记录',
  ])
  await page.getByRole('link', { name: /^主题词库/ }).click()
  await expect(page.getByRole('article')).toHaveCount(8)
  await expect(nav.getByRole('link', { name: '词汇学习' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await nav.getByRole('link', { name: '语法学习' }).focus()
  await page.keyboard.press('Enter')
  await expect(
    page.getByRole('heading', { name: '语法学习', exact: true }),
  ).toBeVisible()
  const modules = page.getByRole('region', { name: '语法模块' })
  await expect(modules.getByRole('link')).toHaveCount(8)
  const samples = page.getByRole('link', { name: '体验语法样题' })
  await expect(samples).toBeInViewport({ ratio: 1 })
  await expect(modules.getByRole('link').last()).toBeInViewport({ ratio: 1 })
  await expect(
    page.getByRole('heading', { name: '动词现在时变位' }),
  ).toHaveCount(0)
  expect(
    (await new AxeBuilder({ page }).include('.grammar-center').analyze())
      .violations,
  ).toEqual([])
  await page.screenshot({ path: testInfo.outputPath('center-desktop.png') })

  const a1 = page.getByRole('button', { name: 'A1', exact: true })
  await a1.focus()
  await page.keyboard.press('Space')
  await expect(a1).toHaveAttribute('aria-pressed', 'true')
  const verbs = modules.getByRole('link', { name: /^动词与变位/ })
  await verbs.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/modules\/verbs\?level=A1$/)
  const present = page
    .getByRole('listitem')
    .filter({ hasText: '动词现在时变位' })
  await expect(present.getByText('待发布')).toBeVisible()
  await expect(present.getByRole('link')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: '反身动词' })).toHaveCount(0)
  await page.getByRole('link', { name: '体验本模块样本' }).click()
  await expect(page.getByText('演示模式', { exact: true })).toBeVisible()
  await expect(present.getByRole('link', { name: '查看讲解' })).toBeVisible()
  await expect(present.getByRole('link', { name: '直接练习' })).toBeVisible()
  await page.getByRole('link', { name: '返回语法中心' }).click()
  await expect(a1).toHaveAttribute('aria-pressed', 'true')
})

test('深色窄屏可读四格变化表，题量与会话固定，练习进度按模式隔离', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.addInitScript(() =>
    localStorage.setItem('wortly-appearance-v1', 'dark'),
  )
  await page.goto('/#/grammar/demo')
  await expect(
    page.getByRole('heading', { name: '语法学习 · 课程演示' }),
  ).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('center-mobile-dark.png') })
  await page.getByRole('link', { name: /^形容词及词尾变化/ }).click()
  const row = page.getByRole('listitem').filter({ hasText: '定语形容词词尾' })
  await row.getByRole('link', { name: '查看讲解' }).click()
  const table = page.getByRole('table', { name: '无冠词（强变化）' })
  await expect(table.getByRole('row')).toHaveCount(5)
  await expect(table.getByRole('rowheader', { name: '第二格' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  )
  expect(
    (await new AxeBuilder({ page }).include('.grammar-lesson').analyze())
      .violations,
  ).toEqual([])
  await page.getByRole('link', { name: '直接练习' }).click()
  await expect(page.getByRole('radio')).toHaveCount(4)
  for (const [label, count] of [
    ['10 题', 10],
    ['20 题', 20],
    ['全部（24 题）', 24],
  ] as const) {
    await page.getByRole('radio', { name: label, exact: true }).check()
    await page.getByRole('button', { name: '开始练习', exact: true }).click()
    const progress = page.getByRole('progressbar', { name: '语法练习进度' })
    await expect(progress).toHaveAttribute('aria-valuemax', String(count))
    if (count === 10) {
      await page.getByRole('radio', { name: 'neuen', exact: true }).check()
      await page.getByRole('button', { name: '提交答案', exact: true }).click()
      await expect(
        page.locator('.grammar-question').getByRole('status'),
      ).toContainText('回答正确')
      await page.goto('/#/grammar/demo')
      await expect(
        page.getByRole('link', { name: /^形容词及词尾变化/ }),
      ).toContainText('已练 1')
      await page.getByRole('link', { name: /^继续学习/ }).click()
      await page.reload()
      await expect(
        page.locator('.grammar-question').getByRole('status'),
      ).toContainText('回答正确')
      await expect(progress).toHaveAttribute('aria-valuemax', '10')
    }
    await page.getByRole('button', { name: '结束本组' }).click()
    await expect(
      page.getByRole('heading', { name: '本组语法练习已结束' }),
    ).toBeVisible()
    if (count !== 24) await page.getByRole('link', { name: '再练一组' }).click()
  }
  await page.goto('/#/grammar')
  await expect(
    page.getByRole('link', { name: /^形容词及词尾变化/ }),
  ).toContainText('已练 0')
})
