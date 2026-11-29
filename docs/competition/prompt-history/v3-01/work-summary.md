# V3-01 继承 V2.1 开发基线

## 意图与范围

从本地 `master@add8472` 建立 `codex/v3-integration`，继承总规划工作区的 PRODUCT.md、AGENTS.md 和 TASKS.md。初始导入提交 `86db794` 只含这三份文件，导入前逐字节比对通过。工作树设在原仓库 Git 忽略的 `.competition-local/worktrees/wortly-v3-integration`，有独立的检出内容和 Git 暂存区。原 `codex/v3@2f5dc46` 的未提交规划、演示材料和归档状态仍在原工作区。稳定分支为 `master@add8472`，省赛材料锚点为 `codex/v21-final-materials@668aa23` 和 `codex/v2-provincial-materials@ee418f8`。

阶段文件包括原始任务、可见消息摘录、交接与验证记录。完整原始对话待手动导出。本阶段属于基线建立，应用源码、词库、测试源码、依赖锁和发布配置保持 V2.1，推送及部署未执行。

## Windows 实测

- Windows PowerShell、Git 2.55.0.windows.5、Node.js 24.20.0、npm 11.19.0。使用同一 Windows 环境从本机缓存执行 `npm ci --offline`，546 个依赖安装成功，准备脚本确认现有 `.githooks`。Playwright 1.64.1 可用。
- 逐项比对正式词库，200 个 ID 均唯一、均为 A1 和 published，ID 集及完整词库内容与 `add8472` 一致。应用、依赖和 Vite 配置也与 `668aa23` 一致。
- 词库校验、TypeScript 检查和 Vite 生产构建通过，生成 Service Worker，预缓存 28 个条目。构建输出保留 Vite 对经典脚本和主包体积的提示。[构建报告](../../test-results/2026-11-29T07-10-56-207Z-build.json)
- 用 Playwright 驱动本机 Chrome 158.0.8127.89 访问生产预览。独立浏览器上下文分别打开 `/#/gender` 和 `/#/gender/demo`，点击「开始词性训练」，确认显示 der、die、das。使用 `indexedDB.databases()` 读取现场连接，正式入口只创建 `wortly-learning-v1`，演示入口只创建 `wortly-learning-demo-v1`。
- Vitest 全套 226 条，225 通过、1 失败。学习、FSRS、存储及其他既有用例均通过。完整 Playwright 套件、真实旧版 PWA 升级、人工验收未运行。[单测报告](../../test-results/2026-11-29T07-11-36-356Z-unit.json)

## 实际问题与处理

- `tests/v21-lexicon.test.ts:72` 的旧 80 词审批断言比较当前文件前 160 条与 `git show master:src/content/lexicon/human-reviews.json` 的全部审批。V2.1 的 master 已有 400 条，因此断言在本基线失败。独立比较确认前 160 条与历史提交 `4aa1f4a` 的完整快照完全一致，现有 400 条也和 `add8472` 完全一致。保留测试源码，后续可在获准后把该断言的比较锚点改成历史固定提交。
- 新工作树的 Git 检出把两份历史追问转换为 LF，旧清单登记的是原始 CRLF 字节，导致证据医生报哈希错误。本工作树只在本地恢复清单对应的换行，逐份验证 SHA-256 和 Git 规范化后的对象，历史文件提交内容无差异，证据医生随后通过。后续新工作树若复现，核对以下两份文件及其同名 `.integrity.json`，只在 LF 转 CRLF 后精确匹配旧 SHA-256 时恢复工作区字节。
  - `docs/competition/prompt-history/phase04-fsrs/follow-up-2026-10-20T05-09-26-329Z.txt`
  - `docs/competition/prompt-history/phase05-lexicon/follow-up-2026-10-20T15-05-21-963Z.txt`
- 沙箱内 Git 配置锁和 Chrome 回环连接被拒。按授权重试既有钩子配置和本机预览后通过。
