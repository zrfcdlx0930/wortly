# 本轮真实截图对比

基线：3682181生产构建。对应视口、主题、流程和数据均为本轮独立浏览器测试生成；完整44对PNG位于before/after/。本表选21对便于人工查看。

| 页面           | 视口/主题    | 改前                                          | 改后                                         |
| -------------- | ------------ | --------------------------------------------- | -------------------------------------------- |
| 首页           | 320 / light  | [改前](before/320-light-home.png)             | [改后](after/320-light-home.png)             |
| 首页           | 390 / dark   | [改前](before/390-dark-home.png)              | [改后](after/390-dark-home.png)              |
| 首页           | 1366 / light | [改前](before/1366-light-home.png)            | [改后](after/1366-light-home.png)            |
| 新词开始       | 320 / light  | [改前](before/320-light-learn-start.png)      | [改后](after/320-light-learn-start.png)      |
| 新词开始       | 390 / dark   | [改前](before/390-dark-learn-start.png)       | [改后](after/390-dark-learn-start.png)       |
| 新词开始       | 1366 / light | [改前](before/1366-light-learn-start.png)     | [改后](after/1366-light-learn-start.png)     |
| 词卡与直接测试 | 320 / light  | [改前](before/320-light-learn-card.png)       | [改后](after/320-light-learn-card.png)       |
| 词卡与直接测试 | 390 / dark   | [改前](before/390-dark-learn-card.png)        | [改后](after/390-dark-learn-card.png)        |
| 词卡与直接测试 | 1366 / light | [改前](before/1366-light-learn-card.png)      | [改后](after/1366-light-learn-card.png)      |
| 错误与即时纠正 | 320 / light  | [改前](before/320-light-retry.png)            | [改后](after/320-light-retry.png)            |
| 错误与即时纠正 | 390 / dark   | [改前](before/390-dark-retry.png)             | [改后](after/390-dark-retry.png)             |
| 错误与即时纠正 | 1366 / light | [改前](before/1366-light-retry.png)           | [改后](after/1366-light-retry.png)           |
| FSRS评分       | 320 / light  | [改前](before/320-light-review.png)           | [改后](after/320-light-review.png)           |
| FSRS评分       | 390 / dark   | [改前](before/390-dark-review.png)            | [改后](after/390-dark-review.png)            |
| FSRS评分       | 1366 / light | [改前](before/1366-light-review.png)          | [改后](after/1366-light-review.png)          |
| 词性训练入口   | 320 / light  | [改前](before/320-light-gender.png)           | [改后](after/320-light-gender.png)           |
| 词性训练入口   | 390 / dark   | [改前](before/390-dark-gender.png)            | [改后](after/390-dark-gender.png)            |
| 词性训练入口   | 1366 / light | [改前](before/1366-light-gender.png)          | [改后](after/1366-light-gender.png)          |
| 词性题目       | 320 / light  | [改前](before/320-light-gender-question.png)  | [改后](after/320-light-gender-question.png)  |
| 词性题目       | 390 / dark   | [改前](before/390-dark-gender-question.png)   | [改后](after/390-dark-gender-question.png)   |
| 词性题目       | 1366 / light | [改前](before/1366-light-gender-question.png) | [改后](after/1366-light-gender-question.png) |

## 320px浅色的实测字号

| 角色     | 改前 | 改后 |
| -------- | ---- | ---- |
| 首页步骤 | 13px | 15px |
| 计划提示 | 11px | 14px |
| 首次提示 | 12px | 14px |
| 词卡辅助 | 12px | 14px |
| 评分中文 | 12px | 14px |
| 词性说明 | 14px | 15px |

首页次级链接高度由21.4375px变为44px。标题、德语单词、配色和页面骨架保持。

## 缓存提示出现时的1366×768修复

首轮完整回归发现首页多出约34px滚动，保留字号和44px入口，仅收紧小高度桌面首页留白。原测试断言保留。

[修复前](diagnostics/cache-before-spacing.png) · [修复后](diagnostics/cache-after-spacing.png)
