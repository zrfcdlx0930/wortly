import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('语法是一级导航，键盘可筛选与访问八个正式模块', async ({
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
  await expect(page.getByRole('link', { name: '体验语法样题' })).toHaveCount(0)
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
  await expect(present.getByRole('link', { name: '查看讲解' })).toBeVisible()
  await expect(present.getByRole('link', { name: '直接练习' })).toBeVisible()
  await expect(page.getByRole('heading', { name: '反身动词' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: '体验本模块样本' })).toHaveCount(
    0,
  )
  await expect(page.getByText('演示模式', { exact: true })).toHaveCount(0)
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
  await page.goto('/#/competition')
  await page.getByRole('link', { name: '语法与冠词演示' }).click()
  await expect(page).toHaveURL(/#\/grammar\/demo\/modules\/nouns$/)
  await expect(page.getByText('演示模式', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: '返回语法中心', exact: true }).click()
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
  await page.getByRole('link', { name: '返回语法中心', exact: true }).click()
  await page
    .getByRole('link', { name: '返回正式语法中心', exact: true })
    .click()
  await expect(page).toHaveURL(/#\/grammar$/)
  await expect(
    page.getByRole('link', { name: /^形容词及词尾变化/ }),
  ).toContainText('已练 0')
})

test('窄屏阅读正式冠词课，返回按钮保留筛选与分步练习', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.addInitScript(() =>
    localStorage.setItem('wortly-appearance-v1', 'dark'),
  )
  await page.goto('/#/grammar/modules/nouns?level=A1')
  const toCenter = page.getByRole('link', { name: '返回语法中心', exact: true })
  await expect(toCenter).toBeVisible()
  await expect(toCenter.locator('svg[aria-hidden="true"]')).toHaveCount(1)
  expect((await toCenter.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await expect(toCenter).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(toCenter).toHaveAttribute('href', '#/grammar?level=A1')
  await page
    .getByRole('listitem')
    .filter({ hasText: '名词词性与定冠词' })
    .getByRole('link', { name: '查看讲解', exact: true })
    .click()
  const toModule = page.getByRole('link', {
    name: '返回名词与冠词',
    exact: true,
  })
  await expect(toModule).toHaveAttribute(
    'href',
    '#/grammar/modules/nouns?level=A1',
  )
  await expect(toModule.locator('svg')).toHaveCount(1)
  await expect(page.getByRole('link', { name: '进入词性训练' })).toBeVisible()
  await expect(
    page
      .getByRole('table', { name: '定冠词如何随格与单复数变化' })
      .getByRole('row'),
  ).toHaveCount(5)
  await expect(
    page.getByRole('heading', { name: '三个容易错的判断' }),
  ).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  )
  expect(
    (await new AxeBuilder({ page }).include('.grammar-lesson').analyze())
      .violations,
  ).toEqual([])
  await page.screenshot({
    path: testInfo.outputPath('noun-lesson-mobile-dark.png'),
  })
  await page.getByRole('link', { name: '开始本课练习' }).click()
  await expect(page).toHaveURL(
    /grammar\/noun-gender\/practice\?level=A1&setup=1$/,
  )
  await expect(page.getByText('演示模式', { exact: true })).toHaveCount(0)
  await page.getByRole('radio', { name: '全部（10 题）' }).check()
  await page.getByRole('button', { name: '开始练习', exact: true }).click()
  const backFromPractice = page.getByRole('link', {
    name: '返回语法中心',
    exact: true,
  })
  await expect(backFromPractice.locator('svg')).toHaveCount(1)
  const solutions = [
    ['radio', 'Das'],
    ['radio', '表示复数主语'],
    ['radio', 'das'],
    ['radio', 'die Balkontür'],
    ['radio', 'Der'],
    ['fill', 'die'],
    ['fill', 'den'],
    ['fill', 'der'],
    ['fill', 'Die'],
  ] as const
  const feedback = page.locator('.grammar-question').getByRole('status')
  const submit = page.getByRole('button', { name: '提交答案', exact: true })
  for (const [kind, answer] of solutions) {
    if (kind === 'radio')
      await page.getByRole('radio', { name: answer, exact: true }).check()
    else await page.getByRole('textbox', { name: /填写定冠词/ }).fill(answer)
    await submit.click()
    await expect(feedback).toContainText('回答正确')
    if (answer === 'den') {
      await backFromPractice.focus()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/grammar\?level=A1$/)
      await page.getByRole('link', { name: /^继续学习/ }).click()
      await expect(feedback).toContainText('回答正确')
    }
    await page.getByRole('button', { name: '下一题', exact: true }).click()
  }
  const bank = page.getByRole('group', { name: '可用词块' })
  for (const token of ['der', 'Schlüssel', 'liegt', 'hier.'])
    await bank.getByRole('button', { name: token, exact: true }).click()
  await submit.click()
  await expect(feedback).toContainText('回答正确')
  await page.getByRole('button', { name: '完成本组' }).click()
  await expect(page.getByText('首答正确 10 题，已作答 10 题。')).toBeVisible()
  await expect(
    page
      .getByRole('link', { name: '返回语法中心', exact: true })
      .locator('svg'),
  ).toHaveCount(1)
  await page.goto('/#/grammar/demo')
  await expect(page.getByRole('link', { name: /^名词与冠词/ })).toContainText(
    '已练 0',
  )
})

test('桌面两节修订样本保留旧路径并呈现新增判断步骤', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/#/grammar/demo/present-conjugation?level=A1')
  const back = page.getByRole('link', { name: '返回动词与变位' })
  await expect(back).toHaveAttribute(
    'href',
    '#/grammar/demo/modules/verbs?level=A1',
  )
  await expect(back.locator('svg')).toHaveCount(1)
  await expect(
    page.getByRole('table', { name: '同一个主语 ich，动词形式不变' }),
  ).toBeVisible()
  await expect(
    page.getByRole('table', { name: '用错时回到哪一步' }),
  ).toBeVisible()
  await page.screenshot({
    path: testInfo.outputPath('verb-lesson-desktop.png'),
  })
  await page.goto('/#/grammar/demo/adjective-endings?level=A2')
  await expect(
    page.getByRole('link', { name: '返回形容词及词尾变化' }),
  ).toHaveAttribute('href', '#/grammar/demo/modules/adjectives?level=A2')
  await expect(
    page.getByRole('table', { name: '三个问题决定查哪一格' }),
  ).toBeVisible()
  await expect(
    page.getByRole('table', { name: '常见错误与改法' }),
  ).toBeVisible()
})
