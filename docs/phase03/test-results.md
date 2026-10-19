# 阶段03验证与交付

后续用户明确报告的4项学习功能人工验收通过，单独记录于[人工验收反馈](human-acceptance.md)；不是本报告自动测试的追加运行，也不是词条语言或授权核验。

实际环境：Windows PowerShell，Node.js 24.20.0、npm 11.19.0，沿用本项目Windows依赖。没有混用WSL目录。测试仅使用临时测试配置，不读取用户个人浏览器档案。

## 已交付

默认10词、可设5/10/15/20的published每日计划，每组最多5词。词卡翻面、按词性测验、逐维度反馈、有限短期重练、首次完成、目标和未完成会话IndexedDB保存。唯一事件和revision在事务内防重，存储失败明确提示，恢复时不把损坏或不兼容数据重置成虚假空状态。

正式数据库`wortly-learning-v1`；隔离演示`wortly-learning-demo-v1`。演示使用fixture前缀副本，保持draft。正式统计、目标与演示隔离。现有10词原始内容与审核登记不修改；正式发布集合仍为0，因此正式入口显示明确空状态。

## 实际检查

| 命令                                          | 结果                                  | 证据                                                                           |
| --------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------ |
| `npm run evidence:run -- --profile typecheck` | 通过                                  | [原始输出](../competition/test-results/2026-10-19T11-05-58-054Z-typecheck.log) |
| `npm run evidence:run -- --profile lint`      | 通过，无警告                          | [原始输出](../competition/test-results/2026-10-19T11-06-08-721Z-lint.log)      |
| `npm run evidence:run -- --profile unit`      | 11文件、67项通过                      | [原始输出](../competition/test-results/2026-10-19T11-05-08-183Z-unit.log)      |
| `npm run evidence:run -- --profile build`     | 通过；10draft、0published；18项预缓存 | [原始输出](../competition/test-results/2026-10-19T11-06-19-107Z-build.log)     |
| `npm run evidence:run -- --profile e2e`       | Chromium 25项通过，40.7秒             | [原始输出](../competition/test-results/2026-10-19T11-07-10-937Z-e2e.log)       |

单元覆盖首次完成、词义正确性别错误、重练间隔与上限、可选复数让位错误重练、目标切换、跨日、发布隔离、词条版本变化。存储覆盖事务回滚、并发幂等和模式隔离；组件覆盖StrictMode、快速双击、恢复、读取/保存失败及重试。

格式检查也实际通过；记录在阶段reportRefs中。原始词库及人工登记相对阶段02收尾提交`375f112`统一Git换行后SHA-256完全一致，见[data-verification.json](data-verification.json)。10draft、0published、人工审批记录0。

Chromium覆盖两组完整演示、错误/复数、刷新反馈恢复、原生双击与另一页并发、持久配置关闭浏览器再打开且断网继续、正常统计保持0、正式目标与演示目标隔离。桌面1366×768、1440×900、1920×1080与手机320×844、390×844布局/横向溢出/键盘和axe检查通过。降低窗口高度、150%字体、200%等效CSS视口保留可滚动内容。

Safari、Firefox、实体Android/iPhone、长期浏览器数据回收、操作系统突然断电：未验证。200%测试是等效CSS视口，不冒充操作系统或浏览器真实缩放自动化。正式内容完整流程目前由内存published测试夹具验证；没有把现有draft临时发布到生产库来测试。

## 真实失败与修复

初轮Chromium24/25通过：[原始失败](../competition/test-results/2026-10-19T10-48-56-848Z-e2e.log)、[截图](bugs/home-1366-before-fix.png)、[上下文](bugs/home-overflow-context.md)。缩减桌面留白后25/25通过。

重练额度Bug先用两项回归证明：[65通过2失败](../competition/test-results/2026-10-19T10-57-25-738Z-unit.log)。推迟可选复数抽查后67/67通过。此前测试选项类型错误、Hooks检查失败均保留原报告，未关闭规则。详见[工作摘要](../competition/prompt-history/phase03-learning/work-summary.md)与[界面评审](ui-review.md)。

## 文件与复现

- `src/domain/learning/`：模型、题目、纯领域引擎及测试。
- `src/storage/learning-repository*`：IndexedDB原子状态/事件存储及测试。
- `src/features/learning/`：隔离夹具、Provider、学习页、状态/目标控件、维度统计及组件测试。
- `src/features/lexicon/WordCard.tsx`：复用既有词卡，增加受控翻面与学习用途。
- `src/pages/`、`src/app/App.tsx`、样式：真实本机统计、目标设置、路由/导航与布局。
- `e2e/learning.spec.ts`及既有回归：端到端与截图；README、PRODUCT、架构和比赛归档同步。

`npm ci`后`npm run dev`，打开终端实际输出地址（默认5173，被占用时可能5174等）。进入`/#/learn/demo`，或首页“隔离学习演示”，开始本组学习。正式入口`/#/learn`因0published显示空状态。`npm run build`后`npm run preview`用于PWA离线验证；开发服务器不冒充生产离线模式。

## 当前边界与阶段04前事项

没有FSRS、正式复习调度、在线AI、AI出题、账号、云同步、学习备份/迁移工具或80词填充。首次学习不等于长期掌握。组尾错误无法在最多两张额外卡内满足间隔时只保存并提示，后续复习阶段再处理，不无限循环。

浏览器本地数据仍可能被用户清理或系统回收，当前无导出备份。不兼容结构/内容版本变动只保留数据并提示，尚无迁移工具。进入阶段04前需完成真实语言核验、来源授权和正式发布证据，确认复习调度/状态迁移方案；本阶段不自动升级词条。

完整原始对话待导出；已保存原始Prompt、有限可见消息与实际代码/测试/截图，未把工作摘要冒充完整会话或人工验收。

## 本地真实功能节点

| 提交      | 内容                                          |
| --------- | --------------------------------------------- |
| `047d718` | 每日计划、领域引擎、分维度测验与测试          |
| `e255a7a` | IndexedDB隔离存储与幂等事务                   |
| `a81a216` | 学习界面、真实统计/目标、完整浏览器测试与修复 |

检查点提交哈希由Git历史保存，不把自身写进自身。截图回归产生的旧目录图片更新一并保存，历史版本仍在Git中。未推送远程。
