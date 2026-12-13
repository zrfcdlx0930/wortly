# Wortly V3.0 Beta 3

- 返回上一级的入口使用语法模块里的统一按钮。各页面保留自己的返回目标，语法返回继续保留筛选。
- 正式语法中心移除「体验语法样题」，正式模块移除「体验本模块样本」。正式学习从模块进入讲解或练习，演示从「比赛与开发演示 → 语法与冠词演示」进入。两种模式各自保存记录。
- 两个地址接同一个 Worker。学习记录保存在各自的浏览器站点内，迁移时可使用「设置 → 数据与备份」。 [新网址](https://wortly.zrfcdlx.ccwu.cc/) · [原网址](https://weathered-base-ac5f.lzr13129794515.workers.dev/)

实现提交为 `9e928cb` 与 `04d04cf`。发布和验证记录由本轮归档。 [返回按钮](../competition/prompt-history/v3-back-buttons/work-summary.md) · [正式语法入口](../competition/prompt-history/v3-grammar-entry/work-summary.md) · [发布阶段](../competition/prompt-history/v3-beta3-release/work-summary.md)

## 验证和生产部署

Windows 上 262 项单测、145 项 Chromium 用例、类型检查、ESLint、许可检查、构建和 ZIP 校验通过。浏览器配置跳过 3 项开发专用样本。 [全量回归](../competition/test-results/2026-12-12T12-06-56-600Z-e2e.log) · [生产包清单](verification/package-verification.json)

Beta 3 在现有 Worker weathered-base-ac5f 承接 100% 生产流量。版本为 `f5e205b4-dc50-4ba5-9e6b-4060f5501e2d`，Beta 2 回滚版本为 `b346c825-f933-46e3-af01-46466b88cf4e`。生产包对应源码 `e577c6dd4cabf9c1da4365afc9a15b6a5a4a11e8`，大小 3,795,042 字节，SHA-256 为 `8b4a47a09ece7addb16f48431b8611d5c95e1033ed66840ce3f395410bc666ab`。 [部署记录](verification/new-production.json)

预览与两个生产地址各有 31 个静态响应和同一份生产包一致。两个生产地址分别用独立测试资料从 Beta 2 更新，保留了 5 张卡、1 次 FSRS 评分、40 条学习事件和每日 100 词目标。实测返回按钮、正式课程、独立演示入口和断网词卡。 [预览](verification/preview-verification.json) · [新网址验证](verification/custom-verification.json) · [原网址验证](verification/legacy-verification.json)
