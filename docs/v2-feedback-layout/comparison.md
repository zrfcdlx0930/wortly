# 本轮真实截图对比

以3ccfdd8生产构建为基线；修改前后各30张真实PNG，同名文件对应相同视口、主题和操作流程。独立浏览器测试上下文使用正式发布词条，不是用户原浏览器数据。

| 状态            | 视口/主题  | 改前                                          | 改后                                         |
| --------------- | ---------- | --------------------------------------------- | -------------------------------------------- |
| 首页            | 1280/light | [改前](before/1280-light-home.png)            | [改后](after/1280-light-home.png)            |
| 首页            | 1366/light | [改前](before/1366-light-home.png)            | [改后](after/1366-light-home.png)            |
| 首页            | 1366/dark  | [改前](before/1366-dark-home.png)             | [改后](after/1366-dark-home.png)             |
| 首页            | 1920/light | [改前](before/1920-light-home.png)            | [改后](after/1920-light-home.png)            |
| 首页            | 320/light  | [改前](before/320-light-home.png)             | [改后](after/320-light-home.png)             |
| 首页            | 390/dark   | [改前](before/390-dark-home.png)              | [改后](after/390-dark-home.png)              |
| 首次答错/待纠正 | 1280/light | [改前](before/1280-light-retry-wrong.png)     | [改后](after/1280-light-retry-wrong.png)     |
| 首次答错/待纠正 | 1366/light | [改前](before/1366-light-retry-wrong.png)     | [改后](after/1366-light-retry-wrong.png)     |
| 首次答错/待纠正 | 1366/dark  | [改前](before/1366-dark-retry-wrong.png)      | [改后](after/1366-dark-retry-wrong.png)      |
| 首次答错/待纠正 | 1920/light | [改前](before/1920-light-retry-wrong.png)     | [改后](after/1920-light-retry-wrong.png)     |
| 首次答错/待纠正 | 320/light  | [改前](before/320-light-retry-wrong.png)      | [改后](after/320-light-retry-wrong.png)      |
| 首次答错/待纠正 | 390/dark   | [改前](before/390-dark-retry-wrong.png)       | [改后](after/390-dark-retry-wrong.png)       |
| 当前页纠正成功  | 1280/light | [改前](before/1280-light-retry-corrected.png) | [改后](after/1280-light-retry-corrected.png) |
| 当前页纠正成功  | 1366/light | [改前](before/1366-light-retry-corrected.png) | [改后](after/1366-light-retry-corrected.png) |
| 当前页纠正成功  | 1366/dark  | [改前](before/1366-dark-retry-corrected.png)  | [改后](after/1366-dark-retry-corrected.png)  |
| 当前页纠正成功  | 1920/light | [改前](before/1920-light-retry-corrected.png) | [改后](after/1920-light-retry-corrected.png) |
| 当前页纠正成功  | 320/light  | [改前](before/320-light-retry-corrected.png)  | [改后](after/320-light-retry-corrected.png)  |
| 当前页纠正成功  | 390/dark   | [改前](before/390-dark-retry-corrected.png)   | [改后](after/390-dark-retry-corrected.png)   |
| 词性答错        | 1280/light | [改前](before/1280-light-gender-wrong.png)    | [改后](after/1280-light-gender-wrong.png)    |
| 词性答错        | 1366/light | [改前](before/1366-light-gender-wrong.png)    | [改后](after/1366-light-gender-wrong.png)    |
| 词性答错        | 1366/dark  | [改前](before/1366-dark-gender-wrong.png)     | [改后](after/1366-dark-gender-wrong.png)     |
| 词性答错        | 1920/light | [改前](before/1920-light-gender-wrong.png)    | [改后](after/1920-light-gender-wrong.png)    |
| 词性答错        | 320/light  | [改前](before/320-light-gender-wrong.png)     | [改后](after/320-light-gender-wrong.png)     |
| 词性答错        | 390/dark   | [改前](before/390-dark-gender-wrong.png)      | [改后](after/390-dark-gender-wrong.png)      |
| 词性答对        | 1280/light | [改前](before/1280-light-gender-correct.png)  | [改后](after/1280-light-gender-correct.png)  |
| 词性答对        | 1366/light | [改前](before/1366-light-gender-correct.png)  | [改后](after/1366-light-gender-correct.png)  |
| 词性答对        | 1366/dark  | [改前](before/1366-dark-gender-correct.png)   | [改后](after/1366-dark-gender-correct.png)   |
| 词性答对        | 1920/light | [改前](before/1920-light-gender-correct.png)  | [改后](after/1920-light-gender-correct.png)  |
| 词性答对        | 320/light  | [改前](before/320-light-gender-correct.png)   | [改后](after/320-light-gender-correct.png)   |
| 词性答对        | 390/dark   | [改前](before/390-dark-gender-correct.png)    | [改后](after/390-dark-gender-correct.png)    |

每组measurements.json记录初始scrollTop=0时的scrollHeight/clientHeight。1280×720、1366×768浅/深色、1920×1080的五个目标状态均无内容区纵向溢出，窗口scrollY为0。手机正常滚动。
