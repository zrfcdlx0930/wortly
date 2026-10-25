import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { mkdir } from 'node:fs/promises'

test('07.5范围提示不会确认特殊复数或发布草稿，桌面和窄屏可读', async ({
  page,
}) => {
  for (const width of [1366, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const [id, lemma, note] of [
      ['wl-0004', 'Wasser', '日常表示『水』时通常不用复数'],
      ['wl-0022', 'Milch', '日常表示饮用奶时通常不用复数'],
      ['wl-0077', 'Musik', '泛指音乐内容时通常不用复数'],
      ['wl-0078', 'Sport', '表示体育活动时通常不用复数'],
    ]) {
      await page.goto('/#/words/' + id)
      const card = page.getByRole('article', { name: '候选词卡：' + lemma })
      await page.getByRole('button', { name: '翻卡查看释义' }).click()
      await expect(
        card
          .getByRole('group', { name: '词卡背面' })
          .getByText('draft · 待正式确认', { exact: true }),
      ).toBeVisible()
      await expect(page.getByText(note, { exact: false })).toBeVisible()
      await page.getByText('复数教学范围与待核说明').click()
      await expect(page.getByText('待核实', { exact: true })).toBeVisible()
      await expect(page.locator('.field-candidate')).toHaveCount(0)
      await expect(card).not.toContainText(
        /Wässer|Milche|Milchen|Musiken|Sporte/,
      )
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      await mkdir('docs/phase075-feedback/screenshots', { recursive: true })
      await page.screenshot({
        path: `docs/phase075-feedback/screenshots/${width}-${lemma}.png`,
        fullPage: true,
      })
    }
    for (const [id, sentence] of [
      ['wl-0062', 'Ich komme früh.'],
      ['wl-0063', 'Der Bus kommt spät.'],
    ]) {
      await page.goto('/#/words/' + id)
      await expect(page.getByRole('group', { name: '词卡正面' })).toContainText(
        '形容词（本例作状语）',
      )
      await page.getByRole('button', { name: '翻卡查看释义' }).click()
      await expect(page.getByText(sentence, { exact: true })).toBeVisible()
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true)
      await page.screenshot({
        path: `docs/phase075-feedback/screenshots/${width}-${id}.png`,
        fullPage: true,
      })
    }
    await page.goto('/#/library/time')
    await expect(page.getByRole('link', { name: /früh/ })).toContainText(
      '形容词（本例作状语）',
    )
    await expect(page.getByRole('link', { name: /spät/ })).toContainText(
      '形容词（本例作状语）',
    )
    await page.goto('/#/words/wl-0073')
    await page.getByRole('button', { name: '翻卡查看释义' }).click()
    await page.getByText('看看基础语法').click()
    await expect(
      page.getByText('本例 Musik 泛指音乐', { exact: false }),
    ).toBeVisible()
    await page.goto('/#/learn')
    await expect(
      page.getByRole('heading', { name: '还没有已发布词条' }),
    ).toBeVisible()
    await page.goto('/#/records')
    await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
  }
})

test('真实主题筛选、词性信息与浏览统计隔离', async ({ page }) => {
  await page.goto('/#/library')
  await page.getByRole('link', { name: /吃点什么/ }).click()
  await expect(
    page
      .getByRole('navigation', { name: '主导航' })
      .getByRole('link', { name: '主题词库' }),
  ).toHaveAttribute('aria-current', 'page')
  await expect(page.locator('.entry-list li')).toHaveCount(10)
  await page.getByRole('link', { name: /der Apfel/ }).click()
  await expect(page).toHaveURL(/#\/words\/wl-0001\?theme=food$/)
  await expect(page.getByText('内容预览模式', { exact: true })).toBeVisible()
  await expect(
    page
      .getByRole('article', { name: '候选词卡：Apfel' })
      .getByRole('group', { name: '词卡正面' })
      .getByText('draft · 待正式确认', { exact: true }),
  ).toBeVisible()
  const flip = page.getByRole('button', { name: '翻卡查看释义' })
  await flip.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('die Äpfel')).toBeVisible()
  await expect(page.getByText('苹果在桌子上。', { exact: true })).toBeVisible()
  const grammar = page.getByText('看看基础语法')
  await grammar.focus()
  await page.keyboard.press('Space')
  await expect(page.locator('.grammar')).toHaveAttribute('open', '')
  await page.keyboard.press('Space')
  await expect(page.locator('.grammar')).not.toHaveAttribute('open', '')
  await page.getByRole('link', { name: '下一个词', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Wasser' })).toBeVisible()
  await expect(
    page.getByRole('link', { name: '下一个词', exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await expect(page.getByText('日常表示『水』时通常不用复数')).toBeVisible()
  await expect(page.locator('.field-candidate')).not.toBeVisible()
  const pluralDetails = page.getByText('复数教学范围与待核说明')
  await pluralDetails.focus()
  await page.keyboard.press('Space')
  await expect(page.getByText('待核实', { exact: true })).toBeVisible()
  await expect(page.locator('.field-candidate')).toHaveCount(0)
  await page.keyboard.press('Space')
  await expect(page.locator('.field-candidate')).not.toBeVisible()
  await page.getByRole('link', { name: '上一个词', exact: true }).click()
  await expect(page.getByRole('button', { name: '翻卡查看释义' })).toBeVisible()

  await page.goto('/#/words/wl-0005')
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.getByText('看看基础语法').click()
  await expect(page.locator('.conjugation-grid dd')).toHaveText([
    'lerne',
    'lernst',
    'lernt',
    'lernen',
    'lernt',
    'lernen',
  ])
  await expect(page.getByText('复数', { exact: true })).toHaveCount(0)
  await page.goto('/#/words/wl-0010')
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await expect(page.locator('.word-facts')).toContainText(
    '第三格（Dativ） / 第四格（Akkusativ）',
  )
  await expect(page.getByText('我把书放进包里。')).toBeVisible()
  await page.goto('/#/words/unknown')
  await expect(
    page.getByRole('heading', { name: '没有找到这个词条' }),
  ).toBeVisible()
  await page.goto('/#/library/unknown')
  await expect(
    page.getByRole('heading', { name: '没有这个主题' }),
  ).toBeVisible()

  await page.goto('/#/records')
  await page.reload()
  await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
  await expect(page.getByText('暂无数据', { exact: true })).toHaveCount(3)
  await page.goto('/')
  await expect(page.locator('.daily-count strong')).toHaveText('0')
  await expect(page.locator('.review-card strong')).toHaveText('0')
  await expect(page.locator('.streak-title strong')).toHaveText('0')
})

for (const [width, height] of [
  [1366, 768],
  [320, 844],
  [390, 844],
] as const) {
  test(`${width}x${height} 候选预览截图、键盘名称与可访问性`, async ({
    page,
  }) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const states = [
      { route: '/library', name: 'library' },
      { route: '/library/food', name: 'food' },
      { route: '/library/family', name: 'family' },
      { route: '/words/wl-0001', name: 'noun-front' },
      { route: '/words/wl-0001', name: 'noun-back', back: true, grammar: true },
      { route: '/words/wl-0005', name: 'verb', back: true, grammar: true },
      { route: '/words/wl-0007', name: 'adjective', back: true, grammar: true },
      {
        route: '/words/wl-0010',
        name: 'preposition',
        back: true,
        grammar: true,
      },
      { route: '/words/wl-0004', name: 'pending-field', back: true },
      {
        route: '/words/wl-0004',
        name: 'pending-details',
        back: true,
        pluralDetails: true,
      },
    ]
    for (const state of states) {
      await page.goto(`/#${state.route}`)
      await page.getByRole('heading', { level: 1 }).waitFor()
      await page.evaluate(() => document.fonts.ready)
      if (await page.getByRole('button', { name: '知道了' }).isVisible())
        await page.getByRole('button', { name: '知道了' }).click()
      // 相同ID的hash导航不重新挂载词卡，显式恢复正面再配置本次截图状态。
      if (
        state.route.startsWith('/words/') &&
        (await page.getByRole('button', { name: '回到正面' }).isVisible())
      )
        await page.getByRole('button', { name: '回到正面' }).click()
      if (state.back)
        await page.getByRole('button', { name: '翻卡查看释义' }).click()
      if (state.grammar) await page.getByText('看看基础语法').click()
      if (state.pluralDetails)
        await page.getByText('复数教学范围与待核说明').click()
      const bounds = await page.evaluate(() => ({
        documentWidth: document.documentElement.scrollWidth,
        available: document.documentElement.clientWidth,
        mainWidth: document.querySelector('main')!.scrollWidth,
        mainAvailable: document.querySelector('main')!.clientWidth,
      }))
      expect(bounds.documentWidth).toBeLessThanOrEqual(bounds.available)
      expect(bounds.mainWidth).toBeLessThanOrEqual(bounds.mainAvailable)
      const scan = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      expect
        .soft(
          scan.violations.map((issue) => ({
            id: issue.id,
            targets: issue.nodes.map((node) => node.target),
          })),
        )
        .toEqual([])
      // 缓存通知可能在可访问性扫描期间异步出现，截图前再检查一次。
      if (await page.getByRole('button', { name: '知道了' }).isVisible())
        await page.getByRole('button', { name: '知道了' }).click()
      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement)
          document.activeElement.blur()
        document.querySelector('main')!.scrollTo(0, 0)
        window.scrollTo(0, 0)
      })
      await page.mouse.move(0, 0)
      await page.screenshot({
        path: `docs/phase02/screenshots/${width}x${height}-${state.name}.png`,
        fullPage: width < 1024,
      })
      if (state.name === 'verb' && width >= 1024) {
        await page.locator('.conjugation-grid').scrollIntoViewIfNeeded()
        await page.screenshot({
          path: `docs/phase02/screenshots/${width}x${height}-verb-grammar.png`,
        })
      }
    }
  })
}

test('缓存后离线加载未访问词条与主题，浏览不持久化统计', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await context.setOffline(true)
  await page.goto('/#/library/food')
  await page.reload()
  await expect(page.locator('.entry-list li')).toHaveCount(10)
  await page.goto('/#/words/wl-0005')
  await page.reload()
  await page.getByRole('button', { name: '翻卡查看释义' }).click()
  await page.getByText('看看基础语法').click()
  await expect(page.getByText('lernst', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => navigator.onLine)).toBe(false)
  await page.screenshot({
    path: 'docs/phase02/screenshots/offline-verb.png',
    fullPage: true,
  })
  await page.goto('/#/records')
  await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
})
