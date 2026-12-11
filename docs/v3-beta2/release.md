# Wortly V3.0 Beta 2

每日新词目标支持 5、10、15、20、25、30、40、50、60、80、100 词，默认每天 10 词。继续每组最多 5 词，已开始的小组保持队列，正式与演示分别保存目标，FSRS 排程沿用。

本次扩充设置与存储模型认可的目标值，旧版目标和备份由 Beta 2 继续读取。Beta 1 已拒绝未知目标值，并保留原数据。已采用新档位的用户，遇到回滚可在兼容版本重新打开原记录。

发布目标为现有 Wortly Worker `weathered-base-ac5f`。版本检查与协作记录见本轮阶段。 [线上 Wortly](https://weathered-base-ac5f.lzr13129794515.workers.dev/) · [Beta 1 冻结记录](../v3-beta1/release.md) · [阶段证据](../competition/prompt-history/v3-daily-goals/work-summary.md)

## 发布前验证

Windows 上 262 项单测、类型检查、ESLint、许可校验、生产构建和 ZIP 校验通过。Chromium 全量回归 144 项通过，3 项开发专用样本跳过。新用例覆盖窄屏选择每天 100 词、刷新保存、正式与演示目标隔离。源码提交为 `51191d3`。 [浏览器执行记录](../competition/test-results/2026-12-11T14-04-33-962Z-e2e.log)
