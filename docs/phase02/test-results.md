# 阶段02交付与实际验证

## 实现与边界

10个AI生成的A1候选全部为draft，reviewed=0、published=0，人工登记表为空。实现词性Schema、字段状态、JSON校验、主题筛选、按ID分层词卡、来源及审核说明。浏览不增加学习计数，不接入正式学习持久化、FSRS、出题或AI。阶段01导航、设置及三词样板保留。

词条为 der Apfel、das Buch、das Haus、das Wasser、lernen、gehen、gut、klein、mit、in。具体来源和待核对事项见[内容清单](content-review.md)。所有语言内容、A1范围和发布许可都需真实人工确认，机器校验通过不等于可以正式学习。

## 文件与架构

| 路径                                                                               | 职责                                                     |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------- |
| src/domain/themes.ts                                                               | 8个稳定主题ID和元数据                                    |
| src/domain/lexicon/schema.ts / schema.test.ts                                      | 严格联合、完整性、人工审核/发布隔离及测试                |
| src/domain/lexicon/catalog.ts / catalog.test.ts                                    | JSON加载、校验、ID查找、主题筛选与真实数量               |
| src/content/lexicon/candidates.json / human-reviews.json                           | 10候选草稿及空人工登记                                   |
| scripts/validate-lexicon.mjs / tests/content-cli.test.ts                           | 只读CLI、非零失败、重复ID和证据文件校验                  |
| src/features/lexicon/                                                              | WordCard、PreviewPage、ThemePage、词性标签与组件测试     |
| src/app/App.tsx / src/pages/LibraryPage.tsx                                        | 主题与词条路由、内容预览入口                             |
| src/pages/HomePage.tsx / src/components/ThemeIcon.tsx / src/domain/demo-content.ts | 共用主题元数据，三词样板隔离                             |
| src/styles/app.css                                                                 | 预览状态、词性内容、语法表及响应式布局                   |
| src/pages/initial-state.test.tsx / e2e/ / playwright.config.ts                     | 零统计、浏览隔离、键盘、布局、离线及阶段01回归；限制并发 |
| package.json / package-lock.json / vite.config.ts / tsconfig.node.json             | Zod4.6.7锁定、构建前词库校验、Node测试配置               |
| scripts/competition-evidence.mjs / .test.mjs / AGENTS.md                           | 文档检查点、无递归提交、真实证据关联                     |
| README.md / PRODUCT.md / DESIGN.md / docs/phase02/ / docs/competition/             | 复现、范围、设计、内容和比赛证据                         |

## 实际运行

环境为Windows原生PowerShell、Node24.20.0、npm11.19.0。沿用React19.3.1、TypeScript6.0.3、Vite8.3.4、Vitest5.0.5、Playwright1.64.1；新增Zod4.6.7。精确版本及传递依赖由锁文件固定。

| 命令                     | 结果                                                 |
| ------------------------ | ---------------------------------------------------- |
| npm run lexicon:validate | 通过；10draft、0reviewed、0published                 |
| npm run typecheck        | 通过；真实TS2591失败及修复均保留                     |
| npm run lint             | 通过，0警告                                          |
| npm test                 | 8文件、43项通过                                      |
| npm run evidence:test    | 18项通过，含真实Git钩子闭环及运行期间配置保留        |
| npm run build            | 通过，17资源预缓存；首次联网缓存后可离线浏览打包词条 |
| npm run test:e2e         | Chromium18项通过，包含阶段01回归                     |

命令经 evidence:run 执行，报告包含真实输出、退出码、基线HEAD和源码哈希。每次运行的JSON/log由[比赛索引](../competition/evidence-index.md)关联。未提交源码的测试不能仅凭基线HEAD复原，因此同时保留源码哈希及后续真实提交。

单元测试覆盖：合法模型、缺冠词、重复ID、无效主题、词性字段隔离、各字段状态、未审核隔离、审核关联、许可/未核实发布拦截、内容计数、翻卡/语法、CLI失败不写回。浏览器覆盖：主题筛选、无效ID、名词/动词/介词、键盘翻面及展开、浏览后刷新统计仍为0、WCAG A/AA扫描、减少动效、手机无横向溢出。

离线测试使用真实生产Service Worker：联网缓存并取得控制权后断网，刷新主题及此前未访问的lernen词条，翻卡/展开六人称变位正常，再核对统计为0。外部词典链接需要联网。语音和AI没有实现，不承诺离线。

## 截图与滚动

截图由本轮实际Playwright运行产生，非UI模型图。目录为 [screenshots/](screenshots/)。

- [1366×768主题词库](screenshots/1366x768-library.png)
- [1366×768名词背面](screenshots/1366x768-noun-back.png)
- [1366×768动词语法](screenshots/1366x768-verb-grammar.png)
- [320px名词背面](screenshots/320x844-noun-back.png)
- [320px待核实字段](screenshots/320x844-pending-field.png)
- [390px动词](screenshots/390x844-verb.png)
- [断网动词](screenshots/offline-verb.png)

1366×768、1440×900、1920×1080的首页/记录核心内容均通过首屏边界断言；设置、旧演示与主导航通过回归。320/390px保持自然滚动。8主题、展开六人称表/双例句/来源说明内容较多，桌面也允许主体滚动；没有裁切或强制缩小字体。旧低高度、200%等效视口和放大字体的回归测试通过。系统级实际浏览器缩放、真机触屏、Safari/Firefox和操作系统安装流程未验证；axe通过不能代替所有人工可访问性审核。

## 真实修复链与阶段闭环

最新完整浏览器复验：[2026-10-19T00-55-20-447Z-e2e.log](../competition/test-results/2026-10-19T00-55-20-447Z-e2e.log)，18项通过（31秒），包含主题详情导航aria-current断言。最新类型、ESLint、构建和格式检查均通过。单元/CLI43项与归档18项报告由索引关联。

过程中的真实失败也保留：[TS2591类型失败](../competition/test-results/2026-10-18T14-33-58-582Z-typecheck.log)、[8 worker下的超时](../competition/test-results/2026-10-19T00-46-56-532Z-e2e.log)及[代表性页面上下文副本](bugs/e2e-layout-timeout-context.md)。超时用例保留所有断言，4 worker完整复跑通过；上下文副本仅整理Markdown格式。另修复时间戳可见消息漏进索引，以及主题详情未显示主导航选中态的问题。没有删失败报告或把它改成成功。

命令行测试误归浏览器TS项目导致TS2591；移至Node测试目录后通过，详见[工作摘要](../competition/prompt-history/phase02-lexicon/work-summary.md)。负向测试是校验夹具，不是人为制造产品Bug。未改写历史或推送。

最终内容提交关联真实Prompt与测试，文档检查点归档全部派生索引/日志和哈希；检查点自身由Git记录，不在索引中追逐自身。最终实际状态以交付时git status为准。

原始任务见[原文](../competition/prompt-history/phase02-lexicon/original-prompt.txt)，可见消息快照和决策摘要均有范围标注。完整原始对话：待用户手动保存；没有把摘要伪称完整Prompt链。无需本阶段频繁手动截图或录屏。

进入阶段03前需人工确认词义/词形/例句/A1范围与许可，产生真实人工记录；正式发布需明确授权。阶段03开发还需新的范围任务，未在本阶段提前实现。
