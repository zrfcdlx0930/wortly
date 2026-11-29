import { expect, test } from '@playwright/test'
import type { LearningState } from '../src/domain/learning/model'

test('正式等级跨标签同步，空等级不借用样本，切级可继续旧组', async ({
  page,
  context,
}) => {
  await page.goto('/#/')
  const level = page.getByRole('combobox', { name: '学习等级' })
  await expect(level).toHaveValue('A1')
  const other = await context.newPage()
  await other.goto('/#/learn')
  const otherLevel = other.getByRole('combobox', { name: '学习等级' })
  await expect(otherLevel).toHaveValue('A1')

  await level.selectOption('B2')
  await expect(page.getByText('德语 B2', { exact: true })).toBeVisible()
  await expect(page.getByText('今日尚未开始，先认识几个新词。')).toHaveCount(0)
  await expect(otherLevel).toHaveValue('B2')
  await expect(
    other.getByRole('heading', { name: 'B2 暂无已发布词条。' }),
  ).toBeVisible()
  await expect(other.getByRole('button', { name: '开始本组学习' })).toHaveCount(
    0,
  )
  await page.getByRole('link', { name: '查看词库' }).click()
  await expect(
    page.getByRole('heading', { name: '把德语，放进生活。' }),
  ).toBeVisible()
  await expect(
    page.getByText('8 个日常主题 · 0 个候选 / 0 个已发布'),
  ).toBeVisible()
  await page.getByRole('link', { name: '查看全部词汇' }).click()
  await expect(
    page.getByRole('heading', { name: 'B2 · 暂无词条' }),
  ).toBeVisible()

  await otherLevel.selectOption('A1')
  await other.getByRole('button', { name: '开始本组学习' }).click()
  await other.getByRole('button', { name: '直接测试' }).click()
  const question = other.getByRole('heading', { name: 'Apfel', exact: true })
  await expect(question).toBeVisible()
  await otherLevel.selectOption('B1')
  await expect(otherLevel).toHaveValue('B1')
  await expect(question).toBeVisible()
  await other.reload()
  await expect(otherLevel).toHaveValue('B1')
  await expect(other.getByText('德语 B1', { exact: true })).toBeVisible()
  await expect(question).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'B1 · 暂无词条' }),
  ).toBeVisible()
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
    await page.getByRole('combobox', { name: '学习等级' }).selectOption(level)
    await expect(
      page.getByText('A2–B2 使用待审核测试样本，只写入独立演示库。'),
    ).toBeVisible()
    await page.getByRole('button', { name: '开始本组学习' }).click()
    await expect(page.getByRole('button', { name: '直接测试' })).toBeVisible()
    const { names, ids } = await page.evaluate(async () => {
      const names = (await indexedDB.databases()).map(({ name }) => name)
      const open = indexedDB.open('wortly-learning-demo-v1', 4)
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
