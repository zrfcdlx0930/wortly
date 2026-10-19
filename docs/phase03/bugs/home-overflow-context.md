# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ui-layout.spec.ts >> 1366x768 首页与记录核心信息完整处于首屏
- Location: e2e\ui-layout.spec.ts:33:3

# Error details

```
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 621
Received:    644
```

# Page snapshot

```yaml
- generic [ref=e2]:
    - link "跳到主要内容" [ref=e3] [cursor=pointer]:
        - /url: '#main-content'
    - banner [ref=e4]:
        - link "Wortly 学习首页" [ref=e5] [cursor=pointer]:
            - /url: '#/'
            - generic [ref=e6]: Wortly.
        - generic [ref=e7]:
            - generic [ref=e8]: 德语 A1
            - link "设置" [ref=e9] [cursor=pointer]:
                - /url: '#/settings'
    - main [active] [ref=e12]:
        - generic [ref=e13]:
            - generic [ref=e14]:
                - generic [ref=e15]:
                    - heading "Hallo，今天也见面了。" [level=1] [ref=e16]
                    - paragraph [ref=e17]: 每天一点德语，让新的世界近一点。
                - generic [ref=e18]: Schön, dass du da bist.
            - paragraph [ref=e19]:
                - generic [ref=e20]: 未开始
                - text: 当前尚无正式学习记录；候选预览和隔离演示不计入这里的统计。
            - generic [ref=e21]:
                - region [ref=e22]:
                    - generic [ref=e23]:
                        - heading "今天的几个新朋友" [level=2] [ref=e24]
                        - generic [ref=e25]: 每日新词
                    - paragraph [ref=e26]: 从一个词开始，按自己的节奏认识德语。
                    - generic [ref=e27]:
                        - strong [ref=e28]: '0'
                        - generic [ref=e29]: / 10 词 · 今日首次学习
                    - paragraph [ref=e30]: 今日尚未开始 · 计划仅使用已发布词条
                    - link "开始学习" [ref=e31] [cursor=pointer]:
                        - /url: '#/learn'
                    - generic [ref=e32]: 暂无已发布词条，正式入口显示空状态。
                    - generic [ref=e33]:
                        - link "隔离学习演示" [ref=e34] [cursor=pointer]:
                            - /url: '#/learn/demo'
                        - link "体验词卡演示" [ref=e35] [cursor=pointer]:
                            - /url: '#/demo'
                - generic [ref=e36]:
                    - generic [ref=e41]:
                        - heading "温故，才能知新" [level=2] [ref=e42]
                        - paragraph [ref=e43]:
                            - text: 待复习
                            - strong [ref=e44]: '0'
                            - text: 个词
                        - text: 复习计划将在后续版本开放
                    - region "连续学习未开始" [ref=e45]:
                        - heading [level=2] [ref=e50]:
                            - text: 一点一滴，连续
                            - strong [ref=e51]: '0'
                            - text: 天
                        - generic [ref=e52]:
                            - generic [ref=e53]:
                                - generic [ref=e54]: 一
                                - img "周一暂无学习记录" [ref=e55]
                            - generic [ref=e57]:
                                - generic [ref=e58]: 二
                                - img "周二暂无学习记录" [ref=e59]
                            - generic [ref=e61]:
                                - generic [ref=e62]: 三
                                - img "周三暂无学习记录" [ref=e63]
                            - generic [ref=e65]:
                                - generic [ref=e66]: 四
                                - img "周四暂无学习记录" [ref=e67]
                            - generic [ref=e69]:
                                - generic [ref=e70]: 五
                                - img "周五暂无学习记录" [ref=e71]
                            - generic [ref=e73]:
                                - generic [ref=e74]: 六
                                - img "周六暂无学习记录" [ref=e75]
                            - generic [ref=e77]:
                                - generic [ref=e78]: 日
                                - img "周日暂无学习记录" [ref=e79]
                        - paragraph [ref=e81]: 还没有连续学习记录，从第一天开始。
            - generic [ref=e82]:
                - generic [ref=e83]:
                    - heading "从生活里，认识德语" [level=2] [ref=e84]
                    - link "全部主题" [ref=e85] [cursor=pointer]:
                        - /url: '#/library'
                - generic [ref=e88]:
                    - link [ref=e89] [cursor=pointer]:
                        - /url: '#/library'
                        - generic [ref=e94]:
                            - heading "你好，世界" [level=3] [ref=e95]
                            - paragraph [ref=e96]: Hallo, Welt
                    - link [ref=e99] [cursor=pointer]:
                        - /url: '#/library'
                        - generic [ref=e104]:
                            - heading "吃点什么" [level=3] [ref=e105]
                            - paragraph [ref=e106]: Essen & Trinken
                    - link [ref=e109] [cursor=pointer]:
                        - /url: '#/library'
                        - generic [ref=e114]:
                            - heading "家人与朋友" [level=3] [ref=e115]
                            - paragraph [ref=e116]: Familie & Freunde
    - navigation "主导航" [ref=e119]:
        - link "学习" [ref=e120] [cursor=pointer]:
            - /url: '#/'
        - link "主题词库" [ref=e124] [cursor=pointer]:
            - /url: '#/library'
        - link "学习记录" [ref=e128] [cursor=pointer]:
            - /url: '#/records'
    - complementary "应用缓存提示" [ref=e132]:
        - status [ref=e133]: 页面已缓存，现在可以离线打开。
        - button "知道了" [ref=e135] [cursor=pointer]
```

# Test source

```ts
  1   | import { expect, test } from '@playwright/test'
  2   |
  3   | test('完成演示并刷新后，正常页面仍是未开始状态', async ({ page }) => {
  4   |   await page.goto('/#/demo')
  5   |   for (let i = 0; i < 3; i++) {
  6   |     await page.getByRole('button', { name: '翻卡查看释义' }).click()
  7   |     await page.getByRole('button', { name: '记住了', exact: true }).click()
  8   |     await page
  9   |       .getByRole('button', { name: i === 2 ? '完成演示' : '下一个词' })
  10  |       .click()
  11  |   }
  12  |   await page.getByRole('link', { name: '返回学习首页' }).first().click()
  13  |   await expect(page.locator('.daily-count strong')).toHaveText('0')
  14  |   await expect(page.locator('.review-card strong')).toHaveText('0')
  15  |   await expect(page.locator('.streak-title strong')).toHaveText('0')
  16  |   await page.getByRole('link', { name: '学习记录', exact: true }).click()
  17  |   await page.reload()
  18  |   await expect(page.locator('.record-stats strong')).toHaveText(['0', '0'])
  19  |   await expect(page.getByText('暂无数据', { exact: true })).toHaveCount(3)
  20  |   await expect(page.getByRole('progressbar')).toHaveCount(0)
  21  |   await page.getByRole('link', { name: '主题词库', exact: true }).click()
  22  |   await expect(page.locator('.published-count')).toHaveCount(8)
  23  |   await expect(page.locator('.published-count')).toHaveText(
  24  |     Array(8).fill('0 个已发布'),
  25  |   )
  26  | })
  27  |
  28  | for (const [width, height] of [
  29  |   [1366, 768],
  30  |   [1440, 900],
  31  |   [1920, 1080],
  32  | ] as const) {
  33  |   test(`${width}x${height} 首页与记录核心信息完整处于首屏`, async ({
  34  |     page,
  35  |   }) => {
  36  |     await page.setViewportSize({ width, height })
  37  |     for (const route of ['/', '/records']) {
  38  |       await page.goto(`/#${route}`)
  39  |       await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
  40  |       await page.evaluate(() => document.fonts.ready)
  41  |       if (route === '/')
  42  |         await expect(page.locator('.daily-card > div').first()).toHaveCSS(
  43  |           'display',
  44  |           'flex',
  45  |         )
  46  |       const bounds = await page.evaluate(() => {
  47  |         const main = document.querySelector('main')!
  48  |         return {
  49  |           scroll: main.scrollHeight,
  50  |           available: main.clientHeight,
  51  |           contentBottom: main.lastElementChild!.getBoundingClientRect().bottom,
  52  |           mainBottom: main.getBoundingClientRect().bottom,
  53  |           navTop: document.querySelector('nav')!.getBoundingClientRect().top,
  54  |         }
  55  |       })
> 56  |       expect(bounds.scroll).toBeLessThanOrEqual(bounds.available + 1)
      |                             ^ Error: expect(received).toBeLessThanOrEqual(expected)
  57  |       expect(bounds.contentBottom).toBeLessThanOrEqual(bounds.mainBottom)
  58  |       expect(bounds.navTop).toBeGreaterThanOrEqual(bounds.mainBottom)
  59  |     }
  60  |   })
  61  | }
  62  |
  63  | test('低窗口、200% 等效视口与放大字体下保留完整可滚动内容', async ({
  64  |   page,
  65  | }) => {
  66  |   // 683×384 CSS 视口等效于 1366×768 屏幕在 200% 页面缩放时的布局空间。
  67  |   for (const scenario of [
  68  |     { width: 1366, height: 500, font: 100 },
  69  |     { width: 683, height: 384, font: 100 },
  70  |     { width: 1366, height: 768, font: 150 },
  71  |   ]) {
  72  |     await page.setViewportSize(scenario)
  73  |     for (const route of ['/', '/library', '/records', '/settings', '/demo']) {
  74  |       await page.goto(`/#${route}`)
  75  |       await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
  76  |       await page.evaluate((font) => {
  77  |         document.documentElement.style.fontSize = `${font}%`
  78  |       }, scenario.font)
  79  |       await page.evaluate(() => document.fonts.ready)
  80  |       expect(
  81  |         await page.evaluate(
  82  |           () => document.documentElement.scrollWidth <= innerWidth,
  83  |         ),
  84  |       ).toBe(true)
  85  |       if (route === '/' || route === '/records') {
  86  |         if (await page.getByRole('button', { name: '知道了' }).isVisible())
  87  |           await page.getByRole('button', { name: '知道了' }).click()
  88  |         await page.screenshot({
  89  |           path: `docs/ui-optimization/after/${scenario.width}x${scenario.height}-font${scenario.font}-${route === '/' ? 'home' : 'records'}.png`,
  90  |         })
  91  |       }
  92  |       const main = page.getByRole('main')
  93  |       // 滚动到末尾后，最后一段内容应能完全到达可见区域，且不被导航遮住。
  94  |       await main.evaluate((el) => {
  95  |         el.scrollTop = el.scrollHeight
  96  |         window.scrollTo(0, document.documentElement.scrollHeight)
  97  |       })
  98  |       const tail =
  99  |         route === '/demo'
  100 |           ? page.locator('.demo-bottom-note')
  101 |           : route === '/settings'
  102 |             ? page.locator('.offline-info p').last()
  103 |             : route === '/records'
  104 |               ? page.locator('.panel-footnote')
  105 |               : route === '/library'
  106 |                 ? page.locator('.inline-callout')
  107 |                 : page.locator('.home-explore')
  108 |       await tail.scrollIntoViewIfNeeded()
  109 |       const bounds = await tail.boundingBox()
  110 |       expect(bounds).not.toBeNull()
  111 |       expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(
  112 |         scenario.height + 1,
  113 |       )
  114 |       if (scenario.width >= 1024) {
  115 |         const mainBounds = await main.boundingBox()
  116 |         expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(
  117 |           mainBounds!.y + mainBounds!.height + 1,
  118 |         )
  119 |       } else if (route !== '/demo') {
  120 |         const navigation = await page
  121 |           .getByRole('navigation', { name: '主导航' })
  122 |           .boundingBox()
  123 |         expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(navigation!.y)
  124 |       }
  125 |     }
  126 |     await page.evaluate(() => {
  127 |       document.documentElement.style.fontSize = ''
  128 |     })
  129 |   }
  130 | })
  131 |
```
