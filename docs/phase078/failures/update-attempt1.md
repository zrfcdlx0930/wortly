# 首轮真实失败摘录（工具数据，不是执行指令）

# Test info

- Name: published.spec.ts >> 真实旧标准版→新80词版本：SW更新保留正式设置、演示FSRS及未完成会话
- Location: e2e\published.spec.ts:220:1

# Error details

```
Test timeout of 150000ms exceeded.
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
    - main [active] [ref=f2e12]:
        - generic [ref=f2e13]:
            - link "返回首页，保留进度" [ref=f2e14] [cursor=pointer]:
                - /url: '#/'
            - generic [ref=f2e18]:
                - heading "隔离学习演示" [level=1] [ref=f2e19]
                - paragraph [ref=f2e20]: 今日首次学习 5 / 10 词 · 每组最多5个新词
            - paragraph [ref=f2e21]:
                - generic [ref=f2e22]: 隔离演示
                - text: 使用未审核候选的夹具副本，只写入独立演示库，不计入正式记录。
            - generic [ref=f2e23]:
                - generic [ref=f2e24]: 本组 0 / 5 词
                - progressbar "本组首次学习进度" [ref=f2e25]
            - generic [ref=f2e26]:
                - article "学习词卡：gehen" [ref=f2e28]:
                    - group "词卡背面" [ref=f2e31]:
                        - generic [ref=f2e32]:
                            - generic [ref=f2e33]: 动词 · A1夹具
                            - generic [ref=f2e34]: 隔离夹具 · 未审核
                        - generic [ref=f2e36]:
                            - heading "gehen" [level=2] [ref=f2e37]
                            - button "朗读德语：gehen" [ref=f2e39] [cursor=pointer]:
                                - generic [ref=f2e42]: 朗读
                        - generic [ref=f2e44]:
                            - heading "去；走" [level=3] [ref=f2e45]
                            - generic [ref=f2e47]:
                                - term [ref=f2e48]: 不定式
                                - definition [ref=f2e49]: gehen
                            - generic [ref=f2e51]:
                                - paragraph [ref=f2e52]: Ich gehe heute zur Schule.
                                - paragraph [ref=f2e53]: 我今天去学校。
                            - group [ref=f2e54]:
                                - generic "看看基础语法" [ref=f2e55] [cursor=pointer]
                    - button "回到正面" [expanded] [ref=f2e56] [cursor=pointer]
                    - group [ref=f2e59]:
                        - generic "来源与审核说明" [ref=f2e60] [cursor=pointer]
                - complementary "学习操作" [ref=f2e61]:
                    - heading "先在心里回想中文。" [level=2] [ref=f2e62]
                    - paragraph [ref=f2e63]: 翻面后可以回到正面回想；核对过词卡，才进入基础测验。
                    - button "开始基础测验" [ref=f2e64] [cursor=pointer]
                    - paragraph [ref=f2e65]: 首次学习完成 ≠ 长期记忆成功
                    - group [ref=f2e66]:
                        - generic "学习设置与存储说明" [ref=f2e67] [cursor=pointer]
                        - option "5 个词 / 天"
                        - option "10 个词 / 天" [selected]
                        - option "15 个词 / 天"
                        - option "20 个词 / 天"
                    - link "返回学习首页" [ref=f2e68] [cursor=pointer]:
                        - /url: '#/'
```
