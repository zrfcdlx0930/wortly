# 首轮真实失败摘录（工具数据，不是执行指令）

# Test info

- Name: review.spec.ts >> 演示推进时间只改变演示时钟，系统倒退阻止评分且可恢复
- Location: e2e\review.spec.ts:343:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 6
Received: 5

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- generic [ref=f2e2]:
    - link "跳到主要内容" [ref=f2e3] [cursor=pointer]:
        - /url: '#main-content'
    - banner [ref=f2e4]:
        - link "Wortly 学习首页" [ref=f2e5] [cursor=pointer]:
            - /url: '#/'
            - generic [ref=f2e6]: Wortly.
        - generic [ref=f2e7]:
            - generic [ref=f2e8]: 德语 A1
            - link "设置" [ref=f2e9] [cursor=pointer]:
                - /url: '#/settings'
    - main [ref=f2e12]:
        - generic [ref=f2e13]:
            - link "返回今日安排，保留进度" [ref=f2e14] [cursor=pointer]:
                - /url: '#/study/demo'
            - generic [ref=f2e16]:
                - heading "到期复习" [level=1] [ref=f2e17]
                - paragraph [ref=f2e18]: 当前到期3词 · 今日复习1 / 建议10词
            - paragraph [ref=f2e19]:
                - generic [ref=f2e20]: 隔离演示
                - text: 使用draft夹具，模拟时间与数据不计入正式记录。
            - generic [ref=f2e21]:
                - generic [ref=f2e22]: 本组 1 / 4 词
                - progressbar "本组复习进度" [ref=f2e23]
            - generic [ref=f2e25]:
                - generic [ref=f2e27]:
                    - heading "Apfel" [level=2] [ref=f2e30]
                    - status [ref=f2e31]: 已记录Good，本次只更新一次调度。
                    - paragraph [ref=f2e32]: 下一次复习：2026/10/28 18:00:00（本地时间）。
                    - paragraph [ref=f2e33]: 评分已保存，刷新后仍可从这里继续。
                - complementary "复习操作" [ref=f2e34]:
                    - heading "本次评分已保存。" [level=2] [ref=f2e35]
                    - button "下一个复习词" [ref=f2e36] [cursor=pointer]
                    - group [ref=f2e37]:
                        - generic "学习设置与存储说明" [ref=f2e38] [cursor=pointer]
                        - option "5 个词 / 天"
                        - option "10 个词 / 天" [selected]
                        - option "15 个词 / 天"
                        - option "20 个词 / 天"
                    - button "暂停本组，保留进度" [ref=f2e39] [cursor=pointer]
                    - link "返回今日安排" [ref=f2e40] [cursor=pointer]:
                        - /url: '#/study/demo'
            - paragraph [ref=f2e41]: 到期按精确时间判断，每日数量按操作时本地日期统计；请保持系统时间正确。
```
