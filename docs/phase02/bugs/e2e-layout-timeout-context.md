# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: app.spec.ts >> 1366x768 页面布局、可访问性与真实截图
- Location: e2e\app.spec.ts:85:3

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
    - main [ref=e12]:
        - link "返回学习首页" [ref=e13] [cursor=pointer]:
            - /url: '#/'
        - generic [ref=e16]:
            - heading "词卡交互演示" [level=1] [ref=e17]
            - generic [ref=e18]: 0 / 3
        - progressbar "词卡演示进度" [ref=e19]
        - paragraph [ref=e20]:
            - generic [ref=e21]: 演示模式
            - text: 3 个示例词，仅验证交互。退出或刷新会重置，不保存学习结果。
        - generic [ref=e22]:
            - article "示例词卡 1" [ref=e23]:
                - generic [ref=e24]:
                    - generic [ref=e25]: 示例 01
                    - generic [ref=e26]: 名词 · A1 示例
                - generic [ref=e27]:
                    - generic [ref=e28]: der
                    - heading "Apfel" [level=2] [ref=e29]
                - generic [ref=e30]:
                    - heading "苹果" [level=3] [ref=e31]
                    - paragraph [ref=e32]:
                        - generic [ref=e33]: 复数
                        - strong [ref=e34]: die Äpfel
                    - generic [ref=e35]:
                        - paragraph [ref=e36]: Ich esse einen Apfel.
                        - paragraph [ref=e37]: 我吃一个苹果。
                    - group [ref=e38]:
                        - generic "看看基础语法" [ref=e39] [cursor=pointer]
                        - paragraph [ref=e41]: Apfel 是阳性名词，记忆时把 der 和单词一起记。复数为 Äpfel，a 变为 ä。例句中 einen Apfel 作直接宾语，使用第四格。
                - button "收起释义" [ref=e42] [cursor=pointer]
            - generic [ref=e46]:
                - status [ref=e47]:
                    - strong [ref=e48]: 没关系，再看一遍。
                    - paragraph [ref=e51]: 一起记：der Apfel，苹果。
                - button "下一个词" [ref=e52] [cursor=pointer]
            - paragraph [ref=e55]: 记不住，也是学习的一部分。
```
