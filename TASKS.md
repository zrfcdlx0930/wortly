# Wortly V3.0 任务与交接

[产品与架构](PRODUCT.md) · [开发规范](AGENTS.md)

## 当前状态

- Cloudflare Pages 上传前用生产 ZIP 校验，先在预览地址核对德语应用与构建文件哈希，再以同一 ZIP 更新已确认的生产项目。公开旧地址当前返回同名英语学习应用，先在控制台确认德语项目对应的生产域名。 [上传与验收](docs/public-release/cloudflare-upload.md)

- V3-09A 已通过负责人产品体验及抽样验收。`codex/v3-integration` 从 `57055c9` 快进到生产归档检查点 `a313736`，保留内容提交 `c4c67df`、原分批历史及 V3-09B 语法成果。四级共 4,000 词及 8,000 组德中例句。负责人确认已完成分级词汇和双例句审核，并授权将四级内容纳入本地候选。Beta 1 的正式发布见文末发布记录。 [审核确认与本地候选](docs/competition/prompt-history/v3-10-vocabulary-candidate/work-summary.md) [审阅说明](docs/v3-vocabulary/review.md) · [验证与交接](docs/competition/prompt-history/v3-09a-handoff/work-summary.md)

- V3-09B 已集成。负责人已完成产品体验及抽样验收。集成分支 `codex/v3-integration` 从 `bd61a53` 快进到内容交接点 `de1abd4`，保留 70 个知识点、996 道题及现有审核记录。交接时课程通过隔离演示提供。Beta 1 的负责人发布决定见文末。[课程清单与来源](docs/v3-09b/README.md) · [本轮交接记录](docs/competition/prompt-history/v3-09b-handoff/work-summary.md)。

- V3-04B 人工验收修订从 `e5a90f5` 开始，分支 `codex/v3-grammar-teaching-review`。统一语法子页返回入口，新增「名词词性与定冠词」完整样本及 10 题，补足动词与形容词两节的术语、判断步骤和错因。三节修订样本已通过负责人验收，并作为 V3-09B 的写作基准。[来源与页码](docs/v3-04-grammar/sources-teaching-review.md) · [本轮验证](docs/competition/prompt-history/v3-04b-teaching-review/work-summary.md)。
  Windows 定向验证通过 15 条单测、8 条 Chrome 用例、类型检查和生产构建。

- `V3-04B` 从集成检查点 `ade24da` 建立 `codex/v3-grammar-center`，功能提交 `b129e76`，交付新导航、语法中心、冠词整合、题量选择及两节深度样本。八模块 70 点保留，样本仅供隔离演示。下一步是负责人验收教学深度，通过后直接进入 V3-09B。[本轮验证与交接](docs/competition/prompt-history/v3-04b/work-summary.md)。
- `V3-04` 已完成兼容验证与课程试点，从 `8b34cd3` 建立 `codex/v3-grammar-storage`，功能提交 `a7dfc64`。真实旧版 SW 和两库 v4 → v5 的升级、阻塞、旧备份、回退与离线重开均通过。八模块 70 点、建议新增 616–776 题和四组新样本待确认。[课程方案](docs/v3-04-grammar/README.md) · [升级记录](docs/v3-04-grammar/upgrade.md)。
- `V3-03` 原型已完成。交接依据 `93773e1`，从包含等级选择器修订的实际集成基点 `ebf354f` 创建 `codex/v3-grammar-engine`。语法功能提交 `9512d5a)。等待两点八题的人工验收。[V3-03 验证与接口](docs/competition/prompt-history/v3-03/work-summary.md)。
- V3-02 人工验收修订。共享等级选择器已改为 Wortly 风格的浮层，支持键盘、触控和深色。选择器修订提交 `4d19fb3`，等待人工复验。[定向验收记录](docs/competition/prompt-history/v3-02-level-selector/work-summary.md)。
- `V3-02` 已完成。沿用下文的独立集成工作树，从 `f29f9b2` 建立 `codex/v3-word-levels`。历史审批断言修复 `0483981`，分级学习和备份功能 `2ae0fc5`。本地集成分支以本任务证据检查点为交接起点。
- A1 保留 200 个原正式词条，A2–B2 当前暂无正式发布词条。三个独立样本及一个跨级引用只在显式开启的本机隔离演示中使用。备份格式 v3 保存等级，v1/v2 导入时默认为 A1。
- 以下 V3-01 条目保留基线交接时的状态。
- `V3-01` 已建立本地集成基线。实际工作树为 `.competition-local/worktrees/wortly-v3-integration`，分支为 `codex/v3-integration`。V2.1 基点是 `master@add8472`，三份规划文档的原样导入提交是 `86db794`。
- V3-01 通过词库、类型、生产构建和词性路由验证。单测 225 通过、1 失败，已定位到旧 80 词审批测试使用可移动的 `master` 引用。对历史快照的独立比对通过，详情见[本轮验证与归档](docs/competition/prompt-history/v3-01/work-summary.md)。
- 以下 V3-00 条目保留总规划交接时的状态。
- `V3-00` 总规划已完成，负责人于 2026-11-29 确认方案及四项产品决定。下一会话的任务为 V3-01，本轮停在规划交付。
- 本轮检出 `codex/v3`，基点 `2f5dc46`。启动时有上一轮演示材料与比赛归档未提交文件，活跃任务为 `wortly-demo-ppt`。这批文件属于原任务。本轮规划保存在工作区的三份根目录文档中，无规划提交。
- 只读核对的 V2.1 代码锚点为 `master@add8472`，省赛材料锚点为 `codex/v21-final-materials@668aa23`。V2.1 的 200 条 A1 均为 published。在这两个锚点间，`src`、`package.json`、`vite.config.ts` 无差异。当前 `codex/v3` 的 merge-base 为 `2f5dc46`。仓库内有 V2.1 的历史发布核对记录，最新线上版本本轮未验证。
- 本轮 Windows PowerShell，Git、Node.js v24.20.0、npm 11.19.0、rg 均可用。应用测试本轮未运行。实际源码及文档核对见下方。`PRODUCT.md` 的阶段旧稿在 `2f5dc46:PRODUCT.md`，各阶段证据沿 Git 历史保留。
- 归档边界为纯规划文档，不切换当前演示归档任务。完整国赛规划原始对话待手动导出。本轮未发现需要修复的应用 Bug。分支代际差异已用 Git 核对并写入 V3-01。

## 已确认的产品决策

1. 新词按选中等级投放，FSRS 复习跨等级，每日新词目标共享。等级切换保留历史记录及已开始的学习会话。
2. 国赛保留八个语法模块。A1 优先建立完整基础体系，A2 和 B1 重点覆盖常用核心语法，B2 精选中高级核心知识点。词量和题量在原型通过后确定。
3. 语法保留 70 个知识点，按复杂度分别建议 8–12、12–18、20–30 题。含综合训练的建设目标约 1000 道原创题，按教学准确性与覆盖调整。
4. 复核后的原有例句可作为基础例句。语法弱项在两个后续独立练习会话中分别首次作答即答对该知识点后解除，立即纠正不计入，历史错误记录继续保留。
5. 开屏仅冷启动播放，适配浅色、深色和比赛演示模式，支持减少动效，建议时长 1–1.5 秒。应用启动与动效并行，首屏操作不等待动效。

详见 [PRODUCT.md](PRODUCT.md#已确认的产品要求)。

## 规划文档实际路径

- `PRODUCT.md`
- `AGENTS.md`
- `TASKS.md`

## 分会话实施路线

一行对应一个独立会话。下列分支名是建议，实际创建后填入真实分支和提交。所有后续任务都需负责人授权，依赖达到验收条件后再开始。在 TASKS.md 补齐报告链接和剩余问题即可交接。

| 任务   | 模块                                  | 依赖                  | 状态与建议分支                                        | 完成标准                                                                                                                                  |
| ------ | ------------------------------------- | --------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| V3-00  | 总规划                                | 无                    | 已完成，实际 `codex/v3`，无提交                       | 阅读实际 V2.1 源码并核对基线，交付三个入口文档、数据合同、依赖和验证矩阵，记录负责人确认的规则。                                          |
| V3-01  | 继承 V2.1、建立国赛集成基线           | V3-00                 | 已完成，实际 `codex/v3-integration`                   | 以 `add8472` 建立干净的国赛集成工作树，精确带入三份规划文档；验证 200 个正式 ID、正式词性路由和测试工具。保留旧分支、旧工作树及省赛材料。 |
| V3-02  | 等级选择与学习计划                    | V3-01                 | 已完成，实际 `codex/v3-word-levels`                   | 小样本覆盖 A1–B2 和一个跨级词。切换前后的计划、新词推荐、恢复、复习和 ID 语义符合决定，备份可带等级偏好并兼容旧文件。                     |
| V3-03  | 通用语法引擎与可运行原型              | V3-02 交接            | 已完成，实际 `codex/v3-grammar-engine`                | 八模块与 A1–B2 合同、三种题型、两个知识点八道样题。完成选点、讲解、练习、错题、两次独立强化、旧词性入口和原型备份往返。                   |
| V3-04  | SW/数据库兼容验收、课程目录与原创试点 | V3-02、V3-03          | 已完成，实际 `codex/v3-grammar-storage`               | 用旧生产 SW 实测 v4 → v5、旧标签、备份与回退。交付八模块 A1–B2 目录、建议规模、写作规范与四级独立样本。目录和规模待人工确认。             |
| V3-04B | 语法中心产品体验与教学深度升级        | V3-04 `ade24da`       | 功能完成，实际 `codex/v3-grammar-center`，样本待验收  | 三个一级导航入口、五档等级筛选与八模块、真实进度、冠词深链与原会话、题量选择、两节完整讲解与足量练习。原 V3-05 的语法中心范围已并入。     |
| V3-06  | 双例句和知识点链接                    | V3-02、V3-04B         | 样本实现，实际 `codex/v3-integration`                 | 独立版本的双例句贯通词卡、语法演示讲解及练习入口，覆盖旧例句回退、稳定 ID 和数据校验。                                                    |
| V3-07  | 品牌开屏                              | V3-01                 | 已实现，负责人在开屏重放页体验通过，合并后生产包待复验 | 只在冷启动播放，建议 1–1.5 秒。验证浅色、深色、比赛演示、减少动效、深链和离线，首屏操作无需等待。                                         |
| V3-08  | 词汇内容试点                          | V3-04B、V3-06         | 负责人已通过人工体验验收，实际 `codex/v3-integration` | 验收分级、双例句、词形、搭配、知识点链接和交互。来源与使用范围、分级和去重规则已记录。                                                    |
| V3-09A | 词汇与双例句生产                      | V3-08 样本通过        | 已集成本地，负责人确认词汇与双例句审核完成        | 以各级产品词量为目标，逐批检查 ID、来源、去重和双例句覆盖，按真实语言审核及独立发布授权登记可发布范围。                                   |
| V3-09B | 语法内容生产                          | V3-04B 样本通过       | 已集成，产品抽样验收通过                              | 达到审批的八模块知识点和题型覆盖，检查链接、原创性和人工审核，完成内容轮次验收。                                                          |
| V3-10  | 国赛版集成与发布验收                  | V3-07、V3-09A、V3-09B | 负责人 16 项人工验收通过（原验收环境）；合并候选包待复验 | 完整回归、生产包与旧版升级验证、内容清单及材料交接。单独记录本地候选、GitHub 和线上状态。                                                 |

V3-02 与 V3-03 可以分别推进，V3-07 可以独立安排。V3-09A 和 V3-09B 依据锁定的知识点 ID 和内容索引协作，涉及同一文件、归档登记和内容合并时串行。任务拆分与并行安排由真实依赖决定，默认每个会话独立使用一个 Agent。

### V3-01 基线交接（V3-00 制定）

1. 保持当前工作树和 `codex/v3` 引用在原处。从已核对的 `master@add8472` 使用独立工作树及新集成分支，具体路径按授权和可写范围选择。分支创建前确认目标目录不存在或为空，独立工作树沿用仓库钩子规范。
2. 只带入本轮 `PRODUCT.md`、`AGENTS.md`、`TASKS.md` 的修改，使用新任务登记的明确允许路径。带入 AGENTS.md 时再次核对基线文件，保留 V2.1 已有规范。实际实现和合并活动以后都从新分支推进，将真实提交号登记在本表。
3. 用 Git 和词库校验确认 200 个正式 A1 ID、现有词性正式及演示路由、基线依赖和证据入口；对新增工作树使用定向基线检查。既有省赛归档分支仍作为材料出处查阅。基线确认及归档交接完成后停止。

## 原型验收矩阵

| 验收           | 测试方式                                                                                                                               | 预期                                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| 切级与记录     | 计划和入口定向测试。用含 A1 已完成词、在途组和到期卡的状态切到 B1，再切回 A1。覆盖今日目标用完和选中等级暂无新词。                     | 组可继续，已完成数保留，剩余计划按等级生成，跨级重复词只计一次，FSRS 卡字段和历史一致。                      |
| 题型与判分     | 领域单测覆盖选择 ID、多个有效填空、名词大小写、变音符号、重复字面 token 和多合法语序。                                                 | 只有有效首次提交计分，无效输入可继续编辑。添加数据知识点走同一接口。                                         |
| 弱项与词性     | 测试错答、当场重试、跨会话强化和达标后再错。打开旧版词性专项在途会话并继续。                                                           | 两个后续独立会话分别首次答对才解除弱项，即时纠正不累计，历史错误保留。旧词性会话可续做，词汇 FSRS 状态保持。 |
| 存储与备份     | 用合成或脱敏旧档验证 DB v4 → v5、备份 v1/v2 导入、v3 往返、异常回滚、跨标签重复提交和跨模式拒绝；实际浏览器覆盖 blocked 和旧 SW 更新。 | 每种状态均可恢复，事务失败后原数据可读且不部分写入。                                                         |
| 界面与离线闭环 | 用生产构建初次缓存后断网，完成切级、例句链接、语法作答、刷新续做和再次启动。验证手机、键盘、减少动效。                                 | 资源和路由可用，内容及操作状态正确，无明显启动阻塞。                                                         |

V3-08 通过隔离入口验收样本。实际产量、退回量、人工校对用时和可用审核工时在有事实后随 V3-09A 批次登记，用于评估首发规模。

## 实测与协作记录

| 任务             | 实际分支与提交                                                                  | 实际检查                                                                                                                                                                                                                                                                                                                  | 模型及用量                                                                                  | 未解决问题                                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| V3-00            | `codex/v3@2f5dc46`，无提交                                                      | Git 基点、V2.1 词条数量和应用模块只读核对。总规划核对基线，确认回复仅检查决策、文档格式、路径和工作区差异。应用测试未运行。                                                                                                                                                                                               | 单 Agent，子 Agent 0。实际模型调用次数和 Token 用量未知，具体模型名未知。                   | 语法参考资料与内容规模留待后续阶段，具体词量和题量在原型通过后确定。                                                                         |
| V3-01            | `codex/v3-integration`，规划导入 `86db794`。交接和检查点提交见本分支 Git 历史。 | [Git、200 个唯一 A1 ID、Chrome 词性双入口及分库](docs/competition/prompt-history/v3-01/work-summary.md)，[词库、类型、生产构建](docs/competition/test-results/2026-11-29T07-10-56-207Z-build.json)，[单测 225 通过、1 失败](docs/competition/test-results/2026-11-29T07-11-36-356Z-unit.json)。                           | 单 Agent，子 Agent 0。实际模型调用次数、Token 用量和具体模型名未知。                        | 发布后的 `master` 导致旧审批断言误报。后续获准修复时将测试比较对象固定为历史 80 词快照 `4aa1f4a`。完整浏览器回归和人工发布验收留待对应阶段。 |
| V3-02            | `codex/v3-word-levels`，基点 `f29f9b2`，修复 `0483981`，功能 `2ae0fc5`。        | [231 条单测](docs/competition/test-results/2026-11-29T11-41-52-467Z-unit.json)、[构建与词库](docs/competition/test-results/2026-11-29T11-40-53-476Z-build.json)、[Lint](docs/competition/test-results/2026-11-29T11-43-10-055Z-lint.json)、[浏览器验收](docs/competition/prompt-history/v3-02/work-summary.md#真实验证)。 | 单 Agent，子 Agent 0。当前接口无单轮 Token 增量、调用次数及具体模型的可核验数据，记为未知。 | 人工验收待进行。全套 Playwright、真实旧版 Service Worker 升级及发布验收留待后续。                                                            |
| V3-02 等级选择器 | 从 `93773e1` 建立 `codex/v3-level-selector`，修订 `4d19fb3`。                   | [6 条 Chrome 定向用例与 11 条首页相关单测](docs/competition/prompt-history/v3-02-level-selector/work-summary.md#定向验证)，[类型检查](docs/competition/test-results/2026-11-29T12-11-05-950Z-typecheck.json)。                                                                                                            | 单 Agent，子 Agent 0。实际 Token 增量、模型调用次数及具体模型名未知。                       | 人工复验待进行。                                                                                                                             |
| V3-03            | `codex/v3-grammar-engine`，实际基点 `ebf354f`，功能 `9512d5a)。                 | [62 条定向单测、6 条 Chrome 定向用例](docs/competition/prompt-history/v3-03/work-summary.md#真实验证)，[生产构建及类型检查](docs/competition/test-results/2026-11-30T01-39-04-512Z-build.json)。                                                                                                                          | 单 Agent，子 Agent 0。实际 Token 增量、模型调用次数及具体模型未知。                         | 人工验收、真实旧版 Service Worker 升级、完整生产覆盖留待对应阶段。                                                                           |
| V3-04            | `codex/v3-grammar-storage`，基点 `8b34cd3`，功能 `a7dfc64`。                    | [两条 Chrome 定向用例与 16 条单测](docs/competition/prompt-history/v3-04/work-summary.md#真实验证)，[真实升级记录](docs/v3-04-grammar/upgrade-result.json)，[类型检查](docs/competition/test-results/2026-11-30T09-41-21-451Z-typecheck.json)。                                                                           | 单 Agent，子 Agent 0。实际 Token 增量、调用次数及具体模型未知。                             | 学员试学数据、课程覆盖、题量与正式发布待确认。                                                                                               |
| V3-04B           | `codex/v3-grammar-center`，基点 `ade24da`，功能 `b129e76`。                     | 33 条定向单测、17 条 Chrome 定向用例、类型检查、定向 ESLint、生产构建。[验证记录](docs/competition/prompt-history/v3-04b/work-summary.md#真实验证)                                                                                                                                                                        | 单 Agent，子 Agent 0。Token 增量、调用次数及模型未知。                                      | 两节样本在演示中待人工验收。                                                                                                                 |
| 其余待启动任务   | 尚未创建                                                                        | 未运行                                                                                                                                                                                                                                                                                                                    | 未启动                                                                                      | 以每行依赖为准。                                                                                                                             |

源代码定位以 `master@add8472` 为准，可用 `git show add8472:src/domain/backup/model.ts` 等只读核对。关键文件为 `src/domain/lexicon/schema.ts`、`src/domain/learning/engine.ts`、`src/domain/review/queries.ts`、`src/domain/review/fsrs.ts`、`src/domain/gender/model.ts`、`src/storage/learning-repository.ts`、`src/domain/backup/model.ts`、`src/app/App.tsx` 和 `vite.config.ts`。历史材料定位为 `668aa23:docs/v21-final-materials/`。

## V3-02 下游接口

- `src/domain/lexicon/study-levels.ts` 定义学习等级和补充归属。词条身份与内容版本由既有词库决定。
- `LearningProvider.pool` 为完整模式目录。新的 `newWordPool` 用于新词计划及推荐，跨级复习、会话校验和恢复继续使用完整目录。
- IndexedDB 保持 v4，`preferences` 对象存储中的 `selectedLevel` 与当天计划在同一事务更新。V3-04 扩充语法备份时保留备份 v3 的 `payload.selectedLevel`，继续兼容缺省 A1 的旧档。

## V3-03 下游接口

- `parseGrammarCatalog` 校验知识点和题目引用，`gradeGrammar` 统一返回有效判分或无效输入。正式目录保留旧词性适配入口，语法样题和记录置于演示模式；V3-05 可复用知识点、讲解与练习页。
- 本轮按负责人要求前置了原型所需的 V3-04/V3-05 边界。DB v5 增加 `grammar-sessions` 与 `grammar-attempts`，答题统一在 `executeGrammar` 事务写入。备份保持格式 v3，存储版本为 5。恢复校验词汇、词性与语法的 revision。
- 会话和答题使用题目 ID 与版本。后续修改已用题时须保留相应旧版本或提供明确迁移。V3-04 继续验证正式数据规模、真实旧标签和离线升级及回滚。V3-05 继续做全目录、词性兼容与人工可用性验收。

## V3-04 下游接口

- `src/content/grammar/curriculum.ts` 是分级目录的源，并保留 V3-04 的历史估算。`curriculum-pilot.ts` 是四个独立样本。V3-03 试点稳定 ID 与版本保持原样，A1 名词词性复用既有词性入口。
- 原型库仍分正式与演示。扩写前先确认[完整目录](docs/v3-04-grammar/curriculum.md)、[课程规模](docs/v3-04-grammar/README.md)和[编写规范](docs/v3-04-grammar/authoring.md)，再按批次授权并保留可复核的语言审核记录。
- `e2e/grammar-upgrade.spec.ts` 以 `WORTLY_V4_BUILD` 指定旧构建。旧生产 SW、阻塞、离线重开、备份兼容和新库降回旧应用的拒写均有真实 Chrome 证据。

## V3-04B 下游接口

- 演示目录的两节深度样本继续使用 `present-conjugation` 与 `adjective-endings`。讲解版本 2.0.0，旧 8 题的 ID、版本、顺序和答案保留，新增 32 道原创题。其中动词总计 16 题，形容词总计 24 题。
- 题量选择只传给 `start`。存档继续使用原来的题目 ID 与版本列表，备份格式 v3、存储版本 5 的合同保持。通用语法和冠词专项各自统计。正式课程后续按发布授权逐项纳入。
- 在本地「语法学习 → 体验语法样题」进入两个模块验收。请检查中文判断步骤、德中例句、例外和题解是否达到预期。验收通过后按新编写规范启动 V3-09B，70 点目录直接作为生产清单。

## V3-09B 集成与下游

- 内容交接点为 `de1abd4`，也是将内容快进纳入 `codex/v3-integration` 的集成提交。保留内容分支 `codex/v3-grammar-content` 和四个原分批提交。A1 `6a3d662`（20 点、252 题），A2 `b51d4b8`（18 点、247 题），B1 `a5fb193`（21 点、312 题），B2 `62d705a`（11 点、185 题）。合计 996 题，其中本轮新增 934 题，沿用原有 62 题。
- 负责人确认的是产品体验和抽样验收。三节 V3-04B 样本及各课现有审核记录继续保留。缺少逐项语言审核记录的中文讲解、德语例句与译文、题干、作答变体和解析仍须核对，重点覆盖本轮新增内容。正式发布需按审核结果确认范围并另行授权。内容和审核入口见[四级课程审阅稿](docs/v3-09b/README.md)。
- 生产阶段的 25 条定向单测、12 条 Chrome 用例、类型检查、ESLint 和构建均引用[既有验证记录](docs/competition/prompt-history/v3-09b/work-summary.md#b2-与全目录验收)。本次交接仅核对 Git 历史、内容与审核记录的文件差异以及文档链接。
- 下一步是完成语法语言审核并登记可发布范围。候选构建、升级、人工复验与发布状态由 V3-10 单独登记。

## V3-06 与 V3-08 词汇样本交接

- 从 `codex/v3-integration@951a7cd` 推进 V3-06 与 V3-08。V3-10 仍依赖 V3-07、V3-09A、V3-09B，负责国赛版集成、正式构建、升级和完整回归。词汇样本只引用已锁定的 70 个语法知识点 ID，讲解及练习沿用语法演示，V3-09B 的发布范围由逐项语言审核记录确定。
- 四级各五词，包含 4 条已发布 A1 词的例句增补与 16 条新增候选。双例句以独立版本关联原 ID，样本在开发入口使用演示库。正式词条保留原 ID、内容版本和单例句读取路径。 [词源、许可、去重与验收入口](docs/v3-vocabulary/README.md)
- V3-09A 在负责人确认样本通过后直接分批生产。目标约 4,000 个去重候选，A1 650（含原有 200）、A2 新增 650、B1 新增 1,100、B2 新增 1,600，以内容质量与实际可审核规模为准。批量内容沿用正式语言审核及发布门槛。
- 实际分支为 `codex/v3-integration`。功能提交及验证报告见 [工作摘要](docs/competition/prompt-history/v3-vocabulary-pilot/work-summary.md)。

## V3-09A 分级词汇生产

- 从 `57055c9` 建立本地生产分支 `codex/v3-lexicon-content`。用户已通过四级样本的人工体验验收，并授权各等级连续生产。词汇候选与新增例句继续等待逐项语言审核。
- 四级共 4000 个独立词条和 8000 组德中例句。A1 650（含原 200 个稳定 ID）、A2 650、B1 1100、B2 1600。原词既有发布记录和 FSRS 兼容路径沿用；负责人已确认完成 3800 个新增词条及整批双例句的审核，授权在本地候选中用于学习和复习。词卡和语法界面的审计资料依统一产品标准移到项目内部。 [编写规范](docs/v3-vocabulary/authoring.md)
- 内容提交 `c4c67df`，生产归档检查点及本地快进落点 `a313736`。生产分支仍指向 `a313736`，语法知识点与题库继续使用原内容版本。 [分级生产记录](docs/v3-vocabulary/production.md) · [生产阶段归档](docs/competition/prompt-history/v3-09a/work-summary.md) · [本次集成验证](docs/competition/prompt-history/v3-09a-handoff/work-summary.md)
- 审阅材料按 50 词分成 A1 13 批、A2 13 批、B1 22 批、B2 32 批。下一次人工审核按批记录问题、修订和复核结论，并据实确认发布范围。 [审阅操作](docs/v3-vocabulary/review.md)
- V3-07 品牌开屏在 `9f98693` 实现，由 `82ced37` 保存本地验证证据。负责人在 4199 重放页通过体验验收。 [开屏验证](docs/competition/prompt-history/v3-07/verification.md)
- 2026 年 12 月 6 日，负责人确认 V3-10 的 16 项人工验收全部通过，覆盖内容质量、核心功能、数据与兼容性、体验与交付。词库使用 4188 开发预览，开屏使用 4199 本地重放。负责人随后授权保留两条历史并合并生成一个生产候选包，合并包待人工复验。 [验收与封板交接](docs/competition/prompt-history/v3-10-acceptance/work-summary.md)

## V3-10 本地封板交接

- 负责人确认日期为 2026 年 12 月 6 日，原验收环境 16 项全部通过。词库 4188 为开发预览，开屏 4199 为基于 V3-07 的本地重放。随后明确授权合并并在新生产包上另行验收。
- 本地分支 `codex/v3-release-candidate`，源码合并 `28b84ba`，封板恢复标签 `wortly-v3-10-rc1`。构建标识 `wortly-v2.1.0-f5540631ac`。已验证 ZIP 与 4200 本机预览，合并后的人工复验待办。
- 自动化记录含正式构建、版本与哈希、单测、浏览器复验以及独立 v4 → v5 升级。失败项、未验证环境和剩余发布条件见[封板报告](docs/competition/prompt-history/v3-10-acceptance/work-summary.md)。新增词汇、双例句、语法的逐项审核权限沿用既有记录。GitHub 推送、Cloudflare 部署和正式发布待分别授权。

完整原始对话待手动导出。

## V3 下拉选择器动效

- 从四级本地候选 `6a3f75a` 创建 `codex/v3-glide-select`。学习等级、外观主题、每日新词和德语声音共用下拉动效，沿用原保存接口和正式／演示边界。
- 在 [四级词库](http://127.0.0.1:4202/#/library)和 [设置](http://127.0.0.1:4202/#/settings)验收。变更、实际验证及未验证项见 [阶段记录](docs/competition/prompt-history/v3-glide-select/work-summary.md)。

## V3 底部导航弹性切换

- 从下拉选择器检查点 `1ed1940` 建立 `codex/v3-rubber-nav`。三个主导航入口共用随实际路由定位的弹性胶囊，支持点击与拖动，沿用现有链接和模式边界。
- [本地预览](http://127.0.0.1:4204/#/)包含本轮底栏与上轮下拉。验证与交接见 [阶段记录](docs/competition/prompt-history/v3-rubber-nav/work-summary.md)。

## V3 站内页面切换动效

- 从底栏动效检查点 `5199d85` 创建 `codex/v3-page-transitions`。站内路由共用上移淡入，保留原路由、学习数据、开屏和键盘焦点。
- [本地预览](http://127.0.0.1:4206/#/)可验收一级导航、内页、设置及历史前进后退。验证与交接见 [阶段记录](docs/competition/prompt-history/v3-page-transitions/work-summary.md)。

## Wortly V3.0 Beta 1 公开测试发布

- 发布分支 `codex/v3-beta1` 继承 `8a566e6` 及 `wortly-v3-10-rc2`。当前任务冻结 `3.0.0-beta.1`，沿用已验收的范围及后续三项交互检查点。
- 负责人确认 V3-10 人工最终验收完成，并确认整套语法内容可公开、进入正式学习。Beta 1 正式目录包含 4,000 词、8,000 组德中例句、八模块、70 个知识点及 996 题。词条和题目身份沿用，正式与演示各自保存进度。
- [发布记录、包校验与回滚](docs/v3-beta1/release.md) · [阶段归档与实际测试](docs/competition/prompt-history/v3-beta1-release/work-summary.md)。发布后进入公开测试，反馈经负责人确认后再按新任务修复。

## Wortly V3.0 Beta 2 每日新词目标

- 负责人确认每日上限 100 词，并授权 GitHub 与网站发布。默认 10 词，每组最多 5 词。复用正式、演示及备份边界。
- [发布记录](docs/v3-beta2/release.md) · [阶段证据](docs/competition/prompt-history/v3-daily-goals/work-summary.md)

## V3 站内返回按钮统一

- 基于 Beta 2 检查点 `02e94d4` 开工，分支为 `codex/v3-back-buttons`。按语法模块的样式统一全站返回按钮并保留原路由和进度行为。
- Windows 下生产构建、ESLint、Impeccable 检测和 8 项 Chromium 定向用例通过。 [阶段记录](docs/competition/prompt-history/v3-back-buttons/work-summary.md)

## V3 正式语法入口精简

- 基于返回按钮检查点 `ce7f2d2`，移除正式语法的两个体验入口。演示从比赛与开发演示进入，各自保存进度。
- Windows 下生产构建、ESLint 和 9 项 Chromium 定向用例通过。 [阶段记录](docs/competition/prompt-history/v3-grammar-entry/work-summary.md)

## Wortly V3.0 Beta 3 发布

- 发布范围为全站返回按钮和正式语法入口精简。Worker 提供新旧两个访问地址。
- [版本记录](docs/v3-beta3/release.md) · [归档与验证](docs/competition/prompt-history/v3-beta3-release/work-summary.md)

## Wortly V3.0 Beta 4 第一阶段

- 实际开发分支为 codex/v3-beta4-stage1，以 Beta 3 标签 v3.0.0-beta.3 的 e003db7 为基点。
- 验收覆盖四级在途组切换、共享目标、跨级复习、Beta 3 数据与备份升级、正式与演示隔离，以及单词和双例句的设备朗读。
- 停在本地生产预览交接。人工验收后由负责人决定是否开始第二阶段独立语音库。
- [技术说明与验收清单](docs/v3-beta4/stage1.md) · [协作与测试归档](docs/competition/prompt-history/v3-beta4-stage1/work-summary.md)

## Beta 4 第二阶段 · 独立德语语音库

从第一阶段点击修订检查点 `3b0ca31` 创建 `codex/v3-beta4-audio`。交付 20 词和 40 条例句的双音色本机试听、词卡可选音频源、缓存与回退、增量生成工具和选型报告。两套样本已经完成逐条解码。Windows WebKit 的 MP3 Blob 播放未通过，iOS Safari、微信、Android 真机及德语听审待验收。停止在音色选择，批量生产和发布另行确认。

[试听](http://127.0.0.1:4254/) · [选型与成本](docs/v3-beta4/audio/README.md) · [验证与协作记录](docs/competition/prompt-history/v3-beta4-audio/work-summary.md)

## Beta 4 发布

分支 `codex/v3-beta4-release`，从 `debec22` 继承前两阶段。仅使用本机 Kerstin，交付四级学习、卡背按钮和独立朗读。 [发布、升级与回滚记录](docs/v3-beta4/release.md)

## V3 Satz 本地自主设计实验

从 Beta 4 标签 1e4509d 在 codex/v3-satz 独立工作树开发。验收覆盖全路由、多宽度双主题、键盘、触控、减少动效、真实数据链路、音频与离线。对照 Git 确认领域、存储、内容和语音映射零改动。仅交付独立端口本地预览及验证截图，停止于人工体验，不合并、封包、推送或部署。

首笔内容提交 `6b8fa07`，后续修订与最终检查点见本分支 Git 日志。[验收说明及截图](docs/satz/README.md) · [149 项生产配置回归与跳过项](docs/competition/test-results/2026-12-14T15-10-18-230Z-e2e.log) · [3 项开发样本](docs/satz/extra.log) · [路由](docs/satz/tour.json) · [独立音频和离线重播](docs/satz/sound.json)。模型 gpt-6.3-astra（当前会话 read_thread 元数据），子 Agent 0，Token 与模型调用次数未知。手机真机和人工听审待验收。

## V3 Satz 动效与交互反馈

沿用 codex/v3-satz，起点 88a6f50。验证首页场景入场与点按重播、切级、真实朗读状态、翻卡与答题、语法筛选、记录以及减少动态效果。覆盖小屏、桌面、键盘、触控和深浅色；不改学习规则和存储，只保留本机预览。

[动效实录与复验](docs/satz-motion/README.md) · [全量回归](docs/competition/test-results/2026-12-14T23-41-53-106Z-e2e.log) · [最终窄屏修订复测](docs/satz-motion/motion-after.log)。全量 151 项通过，3 项开发样本按配置跳过。邮戳宽度调整后 7 项定向复跑通过。实际提交和交互边界见上述复验记录。

追加按钮微交互。限定在主行动、返回与翻卡、语法筛选以及设置图标。手指落点、鼠标离开回弹、禁用、快速点按、键盘和减少动效均应可验证。按钮尺寸、点击目标和学习命令维持原样。

## V3 Satz Atlas · 图鉴与学习操作

沿用本地 codex/v3-satz，起点 b673afe。验收四幅可切换城市场景、双语检索及语法跳转、词卡自测和旁路操作、学习日历、章节导航。桌面与触屏检查浅深主题、键盘、减少动效、数据隔离及离线。仅作前端和本地预览实验，不更改词库、评分和存储，不合并、不封包、不推送、不部署。

[图鉴验收与运行实录](docs/satz-atlas/README.md) · [定向浏览器复测](docs/satz-atlas/atlas-retest.log) · [本阶段开发记录](docs/competition/prompt-history/v3-satz-atlas/work-summary.md)。完整回归及修订结果以验收记录和阶段 JSON 实际引用为准。

首笔实现 15192a3，修订内容及检查点见本地分支 Git 记录。[全量初测](docs/competition/test-results/2026-12-15T09-55-02-916Z-e2e.log) 的 3 个失败项已在 [最终专项](docs/satz-atlas/atlas-final-pw.log) 复核通过。额外的 3 项隔离样本单独通过。

## V3 Beta 5 · Atlas 与语音复现

以 818b7f9 为界面基点，保留 Beta 4 原始站点和原始输入。验收 GitHub 双附件、干净检出自动下载与哈希一致、开发服云端范读、静态包离线音频、Git 同步与既有 Cloudflare Worker 切换。[交付记录](docs/v3-beta5/README.md)

接续 Dot 的 27ba214，公开热修索引与 2,001 段音频的校验规则，分段下载和重建官网 15,860 个文件的音频库。保留历史发布与原站点。见 [交付与复验](docs/v3-beta5/README.md)。

## V3 首屏性能专项

codex/v3-performance 从 master 的 ccabfdd 建立，复现 Beta 5 音频修订版。验收同机冷、热、离线及限速首屏、完整范读与离线复用、升级和学习回归。保留四级同一学习目录，随入口并行下载，按需导入朗读索引。仅本地验收，不合并、推送或部署。[实测、提交与余项](docs/performance/README.md)

## V3 学习成就反馈

codex/v3-achievement 从首屏性能检查点 00da35f 建立。验收新词与测验同组结算、当日目标、到期复习、强化、语法和词性。仅本页提交成功后播放一次到站反馈，刷新与跨标签恢复仅回看，提前结束不庆祝。只用现有结果和 UI 状态，不改学习规则与存储。检查双端、深浅色、键盘、减少动态、首屏、离线和正式演示隔离。交付本地预览，止于人工体验。

完成实现 `91c56e2`，分支 `codex/v3-achievement`。见[双端截图、验证与性能对照](docs/achievement/README.md)、[单元测试](docs/competition/test-results/2026-12-18T04-37-47-217Z-unit.log)、[专项浏览器报告](docs/achievement/achievement.log)和[实现记录](docs/competition/prompt-history/v3-achievement/work-summary.md)。工作停在局域网预览，实体手机与负责人体验待验收。单 Agent，子 Agent 0，模型名、调用次数及 Token 未知。原始对话待导出。

归档修订。31b8f2b 保存了上面的验收链接与实测报告，但该提交含 TASKS.md，超出冻结钩子的文档清单。保留该历史，另以本次交接为基线，通过阶段检查点单独冻结 docs/ 下的证据。应用仍为 91c56e2。

## V3 学习成就发布同步

从 codex/v3-achievement 的 44e7d8d 建立 codex/v3-achievement-release。正式构建须重建上一版 9 个脚本、生成 12 项完整性校验，在干净检出中与已发布 ZIP 和文件清单逐字节匹配。验收跨版本、旧缓存、离线及远端内容后，按授权快进合并并普通推送 master，保留原发布历史。

实现与复验见[官网发布记录](docs/achievement/release/README.md)、[本轮单元测试](docs/competition/test-results/2026-12-18T23-40-48-274Z-unit.log)和[归档摘要](docs/competition/prompt-history/v3-achievement-release/work-summary.md)。单 Agent，子 Agent 0，模型名、调用次数及 Token 用量未知。

## V3 每日一语 · Zitat des Tages

从学习成就发布检查点 master@6502e9d 开出 codex/v3-zitat。仅在首页接入本地日期阅读，使用独立文本、样式和构建资源，保留词库和音频、学习与演示、FSRS 和备份契约。验收至少 30 条可追溯德文、独立中文译注、跨日及离线轮换、触控和键盘阅读、原入口与成就回归。以相同生产包条件各测五轮冷、热、离线、限速，比较首屏、脚本、内存与缓存，观察 30 次进出和五分钟驻留。性能不通过不得交付完成。仅本地预览，停在负责人验收。

应用提交 cad67e0、b13a7a5、0f1e263，基线与测量登记 e5c6750。[体验、构建和验证](docs/zitat/README.md) · [原句与译注](docs/zitat/catalog.md) · [来源核验](docs/zitat/audit.json) · [性能](docs/zitat/performance.md) · [单测](docs/competition/test-results/2026-12-19T14-16-44-768Z-unit.log) · [浏览器](docs/competition/test-results/2026-12-19T14-19-04-531Z-e2e.log)。265 项单测通过。标准浏览器 166 项通过，5 个条件用例分别在历史构建和开发环境补跑通过。首次分级样本启动超时，使用同一提交的独立检出预热开发入口后复测。40 条德文均已匹配，译注待人工审读，未新增音频。未合并、推送或部署。单 Agent，子 Agent 0，Token、模型调用次数和实际模型名未知。

## V3 每日一语最终验收与发布

从 codex/v3-zitat 的 387c5a7 开出 codex/v3-zitat-release，正式分支起点 6502e9d。d6b7b53 复核原著并校订两处中文译文，641f081 沿用上一版构建流程补齐 11 个旧标签专用资源。核验 40 条、功能回归、性能与内存、升级及离线后才快进 master 并普通推送，使用现有 Worker 发布并在两个域名核对。详见[发布与核验](docs/zitat/release/README.md)。单 Agent，子 Agent 0，实际模型名、Token 和调用次数未知。

最终应用提交 afe6cd1，解决跨日长句的延后绘制并验证原句挂起不阻塞学习。265 项单测、标准浏览器 168 项与 3 项开发条件用例、Windows 桌面 16 项、归档 18 项和缓存完整性 2 项均已通过。[最终标准回归](docs/competition/test-results/2026-12-20T03-19-09-414Z-e2e.log) · [性能](docs/zitat/release/performance.md) · [Windows](docs/zitat/release/windows.log)。未改变 FSRS、数据库或备份协议。

## M05 国赛 README 与评委快速复现

从国赛检查点 `4d754ee` 建立 `codex/m05-readme`。本轮只交付 [README](README.md)、本条交接及 [复现证据](docs/competition/prompt-history/m05-readme/reproduction.md)。评委路径在新目录按固定提交稀疏检出，空 npm 缓存安装后标准构建，Windows PowerShell 整段实测 105.162 秒翻卡，109.385 秒完成四级词量复核。完整官网包和历史升级仍需完整克隆及两份音频输入。未修改应用、推送、合并或部署。视频由负责人制作，完整原始对话仍待导出。
