import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const demo = '/#/grammar/demo'

async function submit(page: Page) {
  await page.getByRole('button', { name: '提交答案', exact: true }).click()
}
async function fillVerb(page: Page) {
  await page.getByRole('textbox', { name: /第 1 空/ }).fill(' lerne ')
  await page.getByRole('textbox', { name: /第 2 空/ }).fill('lernen')
}
async function place(page: Page, words: string[]) {
  const bank = page.getByRole('group', { name: '可用词块' })
  for (const word of words)
    await bank.getByRole('button', { name: word, exact: true }).click()
}

test('语法原型从首页进入，三题型、恢复、立即纠正和两组强化闭环', async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000)
  await page.goto('/#/')
  await page.getByRole('link', { name: '语法学习', exact: true }).click()
  await page.getByRole('link', { name: '体验语法样题' }).click()
  await page.getByRole('link', { name: /^动词与变位/ }).click()
  const verb = page.getByRole('listitem').filter({ hasText: '动词现在时变位' })
  await verb.getByRole('link', { name: '查看讲解' }).click()
  await expect(
    page.getByRole('table', { name: 'lernen 的六组人称变化' }),
  ).toBeVisible()
  await expect(page.getByText('Heute lerne ich mit Mila.')).toBeVisible()
  await page.getByRole('link', { name: '直接练习', exact: true }).click()
  await page.getByRole('button', { name: '开始练习', exact: true }).click()
  await page.getByRole('radio', { name: 'lernst', exact: true }).check()
  await submit(page)
  await expect(
    page.locator('.grammar-question').getByRole('status'),
  ).toContainText('再核对一下')
  await page.reload()
  await expect(
    page.locator('.grammar-question').getByRole('status'),
  ).toContainText('lernt')
  await page.getByRole('button', { name: '立即纠正' }).click()
  await page.getByRole('radio', { name: 'lernt', exact: true }).check()
  await page.getByRole('button', { name: '核对纠正' }).click()
  await expect(page.getByText('回答正确', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '下一题' }).click()
  await expect(page.getByRole('heading', { name: '填空题' })).toBeVisible()
  await submit(page)
  await expect(page.getByRole('alert')).toHaveText('请填写所有空格。')
  await fillVerb(page)
  await submit(page)
  await expect(
    page.locator('.grammar-question').getByRole('status'),
  ).toContainText('第 1 空')
  await page.getByRole('button', { name: '下一题' }).click()
  await expect(page.getByRole('heading', { name: '语序题' })).toBeVisible()
  await place(page, ['heute', 'ich', 'lerne', 'Deutsch.'])
  const arranged = page.getByRole('group', { name: '已排列的句子' })
  await arranged
    .getByRole('button', { name: 'ich，移回可用词块', exact: true })
    .press('ArrowRight')
  await submit(page)
  await expect(
    page.locator('.grammar-question').getByRole('status'),
  ).toContainText('Heute lerne ich Deutsch.')
  await expect(
    page.locator('.grammar-question').getByRole('status'),
  ).toContainText('Ich lerne heute Deutsch.')
  await page.getByRole('button', { name: '结束本组' }).click()
  await expect(page.getByText('首答正确 2 题，已作答 3 题。')).toBeVisible()
  await page.getByRole('link', { name: '返回语法中心' }).click()
  await page.getByRole('link', { name: /^弱项强化/ }).click()
  await expect(page.getByText('已在 0 / 2 个后续会话首次答对')).toBeVisible()
  await page.getByText('错题记录（1）').click()
  await expect(
    page.getByText('Lena ___ heute Deutsch.（lernen）'),
  ).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath('grammar-center.png'),
    fullPage: true,
  })

  for (const round of [1, 2]) {
    await page.getByRole('button', { name: '开始强化' }).click()
    if (round === 1) await fillVerb(page)
    else await place(page, ['ich', 'lerne', 'heute', 'Deutsch.'])
    await submit(page)
    await expect(
      page.locator('.grammar-question').getByRole('status'),
    ).toContainText('回答正确')
    await page.getByRole('button', { name: '结束本组' }).click()
    await page.getByRole('link', { name: '返回语法中心' }).click()
    await page.getByRole('link', { name: /^弱项强化/ }).click()
    if (round === 1)
      await expect(
        page.getByText('已在 1 / 2 个后续会话首次答对'),
      ).toBeVisible()
  }
  await expect(page.getByText('暂时没有待强化的知识点。')).toBeVisible()
  await expect(page.getByText('错题记录（1）')).toBeVisible()
})

test.describe('窄屏语法练习', () => {
  test.use({
    viewport: { width: 320, height: 740 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })

  test('深色触控、多合法填空、语法备份和窄屏布局', async ({
    page,
  }, testInfo) => {
    await page.addInitScript(() =>
      localStorage.setItem('wortly-appearance-v1', 'dark'),
    )
    await page.goto(demo + '/modules/adjectives')
    const adjective = page
      .getByRole('listitem')
      .filter({ hasText: '定语形容词词尾' })
    await adjective.getByRole('link', { name: '直接练习' }).tap()
    await page.getByRole('button', { name: '开始练习', exact: true }).tap()
    await page.getByRole('radio', { name: 'neuen', exact: true }).check()
    await submit(page)
    await page.getByRole('button', { name: '下一题' }).click()
    await expect(page.getByRole('heading', { name: '填空题' })).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320)
    const axe = await new AxeBuilder({ page })
      .include('.grammar-page')
      .analyze()
    expect(axe.violations).toEqual([])
    await page.screenshot({
      path: testInfo.outputPath('grammar-mobile-dark.png'),
      fullPage: true,
    })
    await page.getByRole('textbox', { name: /第 1 空/ }).fill('rote')
    await page.getByRole('textbox', { name: /第 2 空/ }).fill('dunkles')
    await submit(page)
    await expect(
      page.locator('.grammar-question').getByRole('status'),
    ).toContainText('回答正确')

    await page.goto('/#/settings/demo')
    const pending = page.waitForEvent('download')
    await page.getByRole('button', { name: '导出备份' }).click()
    const file = (await (await pending).path())!
    const backup = JSON.parse(await readFile(file, 'utf8'))
    expect(backup).toMatchObject({
      scope: 'demo',
      formatVersion: 3,
      storageVersion: 5,
      payload: {
        grammar: {
          session: { pointId: 'adjective-endings', phase: 'feedback' },
        },
        state: { memoryCards: {}, reviewLogs: [] },
      },
    })
    expect(backup.payload.grammar.attempts).toHaveLength(2)
    await page.getByLabel('选择JSON备份').setInputFiles(file)
    await expect(page.getByText('语法首次作答 2 次。')).toBeVisible()
    await page.getByRole('checkbox').check()
    await page.getByRole('button', { name: '确认完整恢复' }).click()
    await expect(page.getByText(/恢复完成/)).toBeVisible()
    await page.goto(demo + '/adjective-endings/practice')
    await expect(
      page.locator('.grammar-question').getByRole('status'),
    ).toContainText('回答正确')
  })
})

test('语法中心读取现有词性统计，并可返回同一在途词性会话', async ({ page }) => {
  await page.goto('/#/gender')
  await page.getByRole('button', { name: '开始词性训练' }).click()
  await page.getByRole('button', { name: 'das', exact: true }).click()
  await expect(page.getByRole('heading', { name: '这次选错了' })).toBeVisible()
  await page.goto('/#/grammar')
  await page.getByRole('link', { name: /^名词与冠词/ }).click()
  await expect(page.getByText('已作答 1 次 · 待强化 1 词')).toBeVisible()
  await page.getByRole('link', { name: '继续词性训练' }).click()
  await expect(page).toHaveURL(/#\/grammar\/modules\/nouns\/gender$/)
  await expect(page.getByRole('heading', { name: '这次选错了' })).toBeVisible()
  await expect(page.getByRole('button', { name: '下一题' })).toBeVisible()
  const back = page.getByRole('link', { name: '返回名词与冠词，保留训练' })
  await expect(back.locator('svg')).toHaveCount(1)
  await back.click()
  await page.getByRole('link', { name: '继续词性训练' }).click()
  await expect(page.getByRole('heading', { name: '这次选错了' })).toBeVisible()
})
