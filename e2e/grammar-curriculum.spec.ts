import { expect, test } from '@playwright/test'

test('可浏览四级完整目录并练习扩课后保留的 B2 原创样题', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/grammar/demo')
  await expect(page.getByText('70 个知识点', { exact: true })).toBeVisible()
  const levels = page.getByRole('group', { name: '课程等级' })
  for (const [level, count] of [
    ['A1', '20'],
    ['A2', '18'],
    ['B1', '21'],
    ['B2', '11'],
  ]) {
    const button = levels.getByRole('button', { name: level, exact: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(
      page.getByText(count + ' 个知识点', { exact: true }),
    ).toBeVisible()
  }
  await page.getByRole('link', { name: /^进阶语法/ }).click()
  await expect(
    page.getByRole('heading', { name: '进阶语法', exact: true }),
  ).toBeVisible()
  const row = page
    .getByRole('listitem')
    .filter({ hasText: '带情态动词的过程被动' })
    .filter({ has: page.getByRole('link', { name: '查看讲解' }) })
  await expect(row).toBeVisible()
  const statePassive = page
    .getByRole('listitem')
    .filter({ hasText: '状态被动与过程被动对照' })
  await expect(
    statePassive.getByRole('link', { name: '查看讲解' }),
  ).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  )
  await page.screenshot({
    path: testInfo.outputPath('curriculum-mobile.png'),
    fullPage: true,
  })
  await row.getByRole('link', { name: '查看讲解' }).click()
  await expect(
    page.getByRole('table', { name: '同一检查要求的框架' }),
  ).toBeVisible()
  await expect(
    page.getByText('Die Unterlagen müssen bis zwölf eingereicht werden.'),
  ).toBeVisible()
  await page.getByRole('link', { name: '直接练习' }).click()
  await expect(page.getByRole('radio', { name: '全部（21 题）' })).toBeVisible()
  await page.getByRole('button', { name: '开始练习' }).click()
  await page.getByRole('radio', { name: 'muss', exact: true }).check()
  await page.getByRole('button', { name: '提交答案' }).click()
  await expect(page.getByText('回答正确', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '下一题' }).click()
  await page.getByRole('textbox', { name: /被动原形/ }).fill('werden')
  await page.getByRole('textbox', { name: /变位情态动词/ }).fill('muss')
  await page.getByRole('button', { name: '提交答案' }).click()
  await expect(page.getByText('回答正确', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '下一题' }).click()
  const bank = page.getByRole('group', { name: '可用词块' })
  for (const token of [
    'bis Freitag',
    'muss',
    'das Formular',
    'eingereicht',
    'werden.',
  ])
    await bank.getByRole('button', { name: token, exact: true }).click()
  await page.getByRole('button', { name: '提交答案' }).click()
  await expect(page.getByText('回答正确', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '结束本组' }).click()
  await expect(page.getByText('首答正确 3 题，已作答 3 题。')).toBeVisible()
})
