# V3-10 国赛候选版本封板报告

## 负责人确认

2026 年 12 月 6 日，项目负责人确认 16 项人工验收全部通过，覆盖内容质量、核心功能、数据与兼容性、体验与交付。逐项标题、测试设备及签字记录未随本轮消息提供。

负责人补充，词库使用 `http://127.0.0.1:4188/#/words/vocabulary`，开屏使用 `http://127.0.0.1:4199/#/`。4188 返回 Vite 开发版，词库内容沿用集成工作树；该入口没有构建标识，验收当时的精确 HEAD 无法回填。4199 代理 V3-07 工作树 4197 生产预览；两者目前入口脚本均为 `assets/index-Tzyu2hvS.js`。4199 加入本地 CSS 保持完整动画，生产预览按真实就绪信号交接。开屏实现提交为 `9f98693`、原检查点为 `82ced37`。

## 本地合并

负责人明确选择「合并并生成候选包，留待我验收」。从集成检查点 `12511fa` 建立 `codex/v3-release-candidate`，合入 `codex/v3-splash@82ced37`。合并分歧均来自交接和证据文档，词库、语法和两个分支的功能实现沿用各自原始提交。合并生产包的自动化和构建证据随后登记，人工复验待完成。

## 版本与恢复

- 合并源码提交为 `28b84bab878020475479d5f763c5bc94462f3430`，两个父提交是 `12511fa`（集成、打包核对）与 `82ced37`（开屏、V3-07 检查点）。两边源码逐路径比对后确认，集成分支增加的应用实现只有原开屏提交中的实现；词库、语法、存储、FSRS、依赖锁文件均无合并差异。主工作树原有的未提交改动由原分支保留。
- 本地归档分支是 `codex/v3-release-candidate`，可用本地标签 `wortly-v3-10-rc1` 恢复封板文档及其对应源码。项目包版本字段沿用 `2.1.0`，国赛候选任务编号为 V3-10，构建标识为 `wortly-v2.1.0-f5540631ac`。正式 ZIP 于 2026 年 12 月 6 日 22:42（日本时间）生成。
- 本机生产候选预览为 [4200 首页](http://127.0.0.1:4200/#/)。它直接服务已校验的生产包，开屏按正式就绪逻辑运行。检查清单中的 31 个文件全部与预览响应哈希一致。预览缓存与学习数据按浏览器来源独立，4200 使用自己的存储。词库逐项预览仍走原开发入口，生产预览的正式词库为 200 词。
- ZIP 相对于候选工作树位于 `.competition-local/releases/wortly-v2.1.0-f5540631ac-R3h3fs.zip`，SHA-256 为 `3f5e3651d5d19ad7326d6c55b87dfc91b7fc5beef400a2c6d1412d1054676606`。恢复后可运行 `npm run build:release` 和 `npm run release:verify` 生成并校验新包。新包写入实际构建时间，ZIP 哈希按新记录核验。 [构建及包文件清单](verification/release-build.json) · [生产预览比对](verification/candidate-preview.json)
- 本轮只在本机归档、构建和复验。在本地已有的 `origin/master` 引用上可见的历史基线为 `add8472`，本次未实时刷新远程引用，候选分支没有设置上游。本轮无推送、上传、部署、正式发布。历史 Cloudflare 核对曾发现旧公开地址清单与项目不符，当前线上环境及控制台归属未复核。 [历史 Cloudflare 核对](../v3-cloudflare-release-check/work-summary.md)

## 内容、来源和发布边界

| 内容 | 当前准入及证据 |
| --- | --- |
| 正式词库 | 200 个原 A1 稳定 ID，沿用已登记的语言和使用决定、原有词条和单例句。仍用于正式学习、复习、恢复和 FSRS。 [负责人既有决定](../../../v21-release/owner-decision.md) |
| V3 词库与双例句 | A1 650（含原 200）、A2 650、B1 1100、B2 1600。3800 个新增候选与 4000 套双例句仍须逐项语言审核。开发预览的产品体验和抽样通过已登记。 [词库审阅](../../../v3-vocabulary/review.md) · [生产记录](../../../v3-vocabulary/production.md) |
| 语法 | 四级 70 个知识点、996 题，含本轮生产的 934 题和 62 道既有题。三节深度样本沿用体验验收。完整新增课程在隔离演示，逐项语言审核与正式纳入待办。正式目录保留旧冠词专项入口。 [四级课程审阅稿](../../../v3-09b/README.md) |

- 歌德／ÖSD 词表、B2 模拟材料和 CEFR 描述按现有记录供选词、分级与场景参考；Klett 章节材料的课堂使用许可沿用原限定。DAFlex 只用公开检索；莱比锡语料只作本地词形与频次核对，原包及其频次表保留在本地。候选释义、搭配和例句按原记录独立编写，已登记出处及许可缺项。 [词汇来源记录](../../../v3-vocabulary/README.md#来源及使用范围)
- 语法教材用负责人提供的 Dreyer/Schmitt 中文本扫描作主题与规则复核，课程、例句和题目依原记录独立编写。扫描件留在本地。DW、Duden、IDS 和歌德参考按原书目及页码保留。上线前如需转载源资料，须补齐对应授权。 [教材及样本来源](../../../v3-04-grammar/sources-teaching-review.md)
- 软件许可检查本轮返回 1，只命中 `docs/phase05/dependency-licenses.json` 的锁文件 SHA-256 过期。只读重算确认安装包清单及实际许可文件记录无差异，运行/SW 检查无缺项，随包归属文本、Nunito Sans 和 Phosphor 原文一致。该清单更新及重新验证留到获准的发布准备阶段。 [许可差异](verification/license-diff.json) · [许可核对输出](verification/licenses.log)

## AI 协作留档

本轮单 Agent，子 Agent 调用 0。Codex 桌面当前聊天官方接口提供用户与助手可见消息，未提供可核验的 Token 输入、输出、总量、实际模型调用次数或具体模型版本，均记为未知。往期协作数字以对应阶段原记录为准，已确认完整原始对话覆盖为 0；原始对话待手动导出。录像和技术材料按比赛证据清单分别登记。

- 国赛规划继承与稳定 ID、切级、FSRS。 [V3-01 原文](../v3-01/original-prompt.txt) · [V3-02 原文](../v3-02/original-prompt.txt)
- 通用语法引擎、真实旧版升级、课程和三节深度样本。 [V3-03 原文](../v3-03/original-prompt.txt) · [V3-04 原文](../v3-04/original-prompt.txt) · [V3-04B 原文](../v3-04b/original-prompt.txt)
- 分级词汇及双例句从试点、扩写到审核交接。 [试点原文](../v3-vocabulary-pilot/original-prompt.txt) · [V3-09A 原文](../v3-09a/original-prompt.txt) · [V3-09A 交接原文](../v3-09a-handoff/original-prompt.txt)
- 四级语法生产与隔离演示。 [V3-09B 原文](../v3-09b/original-prompt.txt) · [V3-09B 交接原文](../v3-09b-handoff/original-prompt.txt)
- 冷启动开屏、德语包防错、负责人验收与合并授权。 [V3-07 原文](../v3-07/original-prompt.txt) · [打包核对原文](../v3-cloudflare-release-check/original-prompt.txt) · [V3-10 原文](original-prompt.txt)

## 自动化验证

在 Windows PowerShell 运行，Node.js 24.20.0、npm 11.19.0、Playwright 1.64.1。主浏览器套件用 Playwright Chromium，指定的真实 v4 升级用例用本机 Chrome 158.0.8127.89。全量浏览器回归以独立检出和测试浏览器资料执行，测试截图未覆盖原比赛归档。

- 正式构建、类型检查、正式词库校验、V3 四级词库校验、ESLint、ZIP 哈希校验及生产预览的 31 个响应哈希比对均通过。Workbox 预缓存 32 项。Vite 提示入口分包体积超过 500 kB，以及现有 `appearance-init.js` 作为独立脚本。 [构建输出](verification/build-release.log) · [ZIP 校验](verification/release-verify.log) · [四级校验](verification/lexicon-v3.log) · [ESLint](verification/lint.json)
- Git 证据工具回归 18 项通过。 [工具回归报告](../../test-results/2026-12-06T13-44-54-485Z-archive.json)
- 单测 253 通过、4 失败，失败集中于 `distribution.test.mjs`。夹具缺少新版校验器必需的德语首页标题或语言元数据，其他拒绝场景也因此提前触发校验。该测试和校验器均与打包修正 `c539bba` 一致，真实 ZIP 校验通过。 [单测执行记录](verification/unit.json) · [原始输出](verification/unit.log)
- 六项开屏浏览器用例均通过，覆盖无脚本时退出、正式首页交接、站内导航、减少动效、键盘以及已缓存后的离线深链。词汇学习、FSRS、备份、正式与演示隔离和保存的旧 V1 双库升级三个用例有本轮通过输出。 [浏览器回归输出](verification/e2e.log)
- 浏览器首轮有朋友包与 pre-phase078 旧包缺失。隔离构建朋友包并接入留存旧包后，6 项专项执行为 5 通过、1 失败。两个朋友包用例、当前 200 词正式学习和旧标准版切换用例通过；朋友包根目录／子路径、离线及安装条件的组合用例仍超时（60 秒）。 [朋友包构建](verification/build-friends.log) · [补跑记录](verification/e2e-retry.json) · [补跑输出](verification/e2e-retry.log)
- v4 → v5 的原用例首次在离线重开的语法页寻找旧标题「选择知识点」失败，页面实际显示「语法学习 · 课程演示」。隔离测试副本仅把最后一项标题断言更新为实际标题后通过。复验保留了正式和演示两库、5 张 FSRS 卡、1 次评分、B2 等级、旧标签阻塞后重试、备份恢复、旧版回退拒写和断网重开。 [升级结果](verification/upgrade-result.json)
- 两项等级浮层布局用例检测到 62 px 变化。独立测量显示首次离线缓存完成时会出现应用缓存提示，桌面卡片下移 62 px，320 px 视口文档增高 62 px。缓存后再打开浮层的测量值不变。 [布局复核](verification/study-level-layout.json)

- 原始浏览器全量回归共 141 项，115 通过、23 失败、3 跳过。3 项跳过为专用 A2/B1/B2 开发样本。除上文已定位及补跑的项目外，失败还包括词头与例句双朗读按钮匹配冲突、旧复习测试仍断言 DB v4、两个持久 Chromium 资料离线重开超时、六项原位指引用例等待旧 `.back-link` 超时，以及三项视觉用例匹配到朗读状态段落（12.8 px，断言 13 px）。本轮保留原测试及真实失败输出。 [完整回归记录](verification/e2e.json) · [失败明细](verification/e2e.log)

## 复验与发布待办

- 对 4200 的合并生产候选进行负责人复验。先在浏览器打开首页，观察真实冷启动并进入正式词汇或语法演示；若需复核初次安装与缓存行为，使用独立浏览器资料。4199 的完整版动画重放和 4188 的大词库开发预览分别沿用原验收记录。
- 浏览器失败项、分发夹具单测和锁文件许可清单仍需处理或复核。未执行 macOS、Linux、iOS、Android 真机、Safari、Firefox、Edge 完整回归、新电脑全新安装计时、Windows 原生 PWA 安装／卸载专用套件、真实 Cloudflare HTTPS 预览及生产升级。
- 扩大正式发布内容前，补齐新增词汇、双例句和语法逐项审核，确认正式内容范围、第三方使用权及独立发布授权。GitHub 推送和 Cloudflare 上线需各自授权。真实 AI 协作录像与完整原始对话按比赛材料清单另行核对。
