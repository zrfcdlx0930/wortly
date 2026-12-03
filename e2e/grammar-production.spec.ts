import { expect, test } from '@playwright/test'

test('A1 新课在演示里用现有讲解、判分和备份边界', async ({ page }) => {
  await page.goto('/#/grammar/modules/nouns?level=A1')
  const item = page.getByRole('listitem').filter({ hasText: '不定冠词和 kein' })
  await expect(item).toContainText('暂未开放')
  await page.getByRole('link', { name: '体验本模块样本' }).click()
  await item.getByRole('link', { name: '查看讲解' }).click()
  await expect(
    page.getByRole('table', { name: '第一格与第四格' }),
  ).toBeVisible()
  await page.getByRole('link', { name: '直接练习' }).click()
  await page.getByRole('button', { name: '开始练习' }).click()
  await page.getByRole('radio', { name: 'eine', exact: true }).check()
  await page.getByRole('button', { name: '提交答案' }).click()
  await expect(
    page.locator('.grammar-question').getByRole('status'),
  ).toContainText('回答正确')
  await page.reload()
  await expect(
    page.locator('.grammar-question').getByRole('status'),
  ).toContainText('回答正确')
  await page.goto('/#/grammar/modules/nouns?level=A1')
  await expect(item).toContainText('暂未开放')
})

test('A2 第二分词讲解与短轮练习使用新题', async ({ page }) => {
  await page.goto('/#/grammar/demo/perfect-participle?level=A2')
  await expect(page.getByRole('table', { name: '先分词型' })).toBeVisible()
  await page.getByRole('link', { name: '直接练习' }).click()
  await page.getByRole('radio', { name: '5 题', exact: true }).check()
  await page.getByRole('button', { name: '开始练习' }).click()
  await page.getByRole('radio', { name: 'gespielt', exact: true }).check()
  await page.getByRole('button', { name: '提交答案' }).click()
  await expect(
    page.locator('.grammar-question').getByRole('status'),
  ).toContainText('回答正确')
})

test('B1 关系代词扩课保留旧题并在演示中展示完整讲解', async ({ page }) => {
  await page.goto('/#/grammar/demo/relative-nom-acc?level=B1')
  await expect(
    page.getByRole('table', { name: '性数来自先行词，格来自从句' }),
  ).toBeVisible()
  await page.getByRole('link', { name: '直接练习' }).click()
  await expect(page.getByRole('radio', { name: /全部（18 题）/ })).toBeVisible()
})

test('B2 报道课可从隔离目录打开并离线练习', async ({ page, context }) => {
  await page.goto('/#/grammar/demo/reported-speech?level=B2')
  await expect(
    page.getByRole('table', { name: '写报道时常用的几项' }),
  ).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  try {
    await page.reload()
    await expect(
      page.getByRole('heading', { name: '第一虚拟式与间接引语' }),
    ).toBeVisible()
    await page.getByRole('link', { name: '直接练习' }).click()
    await page.getByRole('button', { name: '开始练习' }).click()
    await page
      .getByRole('radio', { name: 'Er sagt, er sei fertig.', exact: true })
      .check()
    await page.getByRole('button', { name: '提交答案' }).click()
    await expect(
      page.locator('.grammar-question').getByRole('status'),
    ).toContainText('回答正确')
  } finally {
    await context.setOffline(false)
  }
})
