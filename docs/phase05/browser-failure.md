# 首轮Chromium失败上下文

实际输出，非新增开发指令。原始trace仅在本机忽略目录保存，以免公开机器路径。

# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: collection.spec.ts >> 320px 新候选与主题实际截图、无横向溢出
- Location: e2e\collection.spec.ts:75:3

# Error details

```
Test timeout of 30000ms exceeded.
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
            - link "返回候选词列表" [ref=e14] [cursor=pointer]:
                - /url: '#/library/all'
            - generic [ref=e18]:
                - heading "候选词卡" [level=1] [ref=e19]
                - paragraph [ref=e20]: 全部候选 · 浏览位置 16 / 80
            - paragraph [ref=e21]:
                - generic [ref=e22]: 内容预览模式
                - text: 未发布词条仅供核对，不能进入正式学习；浏览不会增加学习进度。
            - generic [ref=e23]:
                - article "候选词卡：sein" [ref=e24]:
                    - generic [ref=e25]:
                        - generic [ref=e26]: 动词 · A1候选
                        - generic [ref=e27]: draft · 待正式确认
                    - heading "sein" [level=2] [ref=e29]
                    - generic [ref=e31]:
                        - paragraph [ref=e32]: 先认识词形，再展开候选内容。
                        - generic [ref=e33]: 这是内容预览，不计入学习记录。
                    - button "翻卡查看释义" [ref=e34] [cursor=pointer]
                    - group [ref=e37]:
                        - generic "来源与审核说明" [ref=e38] [cursor=pointer]
                - navigation "候选词浏览" [ref=e39]:
                    - link "上一个词" [ref=e40] [cursor=pointer]:
                        - /url: '#/words/wl-0015'
                    - link "下一个词" [ref=e43] [cursor=pointer]:
                        - /url: '#/words/wl-0017'
    - complementary "应用缓存提示" [ref=e46]:
        - status [ref=e47]: 页面已缓存，现在可以离线打开。
        - button "知道了" [ref=e49] [cursor=pointer]
```
