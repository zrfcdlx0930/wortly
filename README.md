# Wortly

面向中文母语德语初学者的词汇学习 PWA。移动端优先，免费、无需注册、本地优先。

当前版本是 **V1.0 阶段 03 新词学习与本地进度**。正式学习只接受 `published` 词条；现有10个候选仍为 `draft`，因此正式入口显示空状态，正式统计保持0。可通过独立的“隔离学习演示”测试完整学习闭环，其目标、会话和答题记录单独保存在演示数据库，不能污染正式记录。没有练习记录时正确率显示“暂无数据”。

## 环境与启动

本项目要求 Node.js 24 或以上，配套 npm；本轮实际验证 24.20.0。词库命令行直接复用 TypeScript Schema，依靠 Node 内置类型剥离；旧版 Node 不在本阶段支持范围。当前在 Windows 原生环境开发与验证，不需要 WSL。

在 PowerShell 中进入项目目录：

```powershell
cd "C:\Users\lzr13\Documents\ChatGPT\传智杯比赛"
npm ci
npm run dev
```

打开终端输出的本地地址，默认是 `http://127.0.0.1:5173`。如果默认端口被占用，Vite 会提示实际端口。停止服务用 `Ctrl+C`。

本机已经安装好依赖时，平时打开项目只需运行 `npm run dev`，不需要每次执行 `npm ci`。`npm ci` 用于第一次安装或需要按锁文件重新安装依赖时；重新安装前先停止开发服务。

- `VITE ... ready`：启动成功，打开下面 `Local` 显示的地址。
- `Port 5173 is in use, trying another one...`：5173 已被其他服务占用，Vite 自动使用下一个端口，例如 5174，按实际地址访问即可。
- `Re-optimizing dependencies` / `bundling dependencies`：正常整理依赖的提示。
- `npm error`：命令失败，应查看输出上部的第一条具体原因，而不只看末尾的命令帮助。

`npm ci` 按锁文件安装，不会自行升级版本。网络连接官方 npm 源不稳定时，可以仅对本次命令使用镜像：

```powershell
npm ci --registry=https://registry.npmmirror.com
```

## 常用命令

| 命令                       | 用途                                      |
| -------------------------- | ----------------------------------------- |
| `npm run dev`              | 开发服务器，修改后自动更新                |
| `npm run typecheck`        | TypeScript 严格类型检查                   |
| `npm run lint`             | ESLint，警告也算失败                      |
| `npm run format`           | 用 Prettier 格式化                        |
| `npm run format:check`     | 只检查格式                                |
| `npm test`                 | 运行单元与组件交互测试                    |
| `npm run lexicon:validate` | 校验项目内候选 JSON、审核关联及来源记录   |
| `npm run test:watch`       | 开发时持续运行单元测试                    |
| `npm run check`            | 类型、代码、格式、单元测试                |
| `npm run build`            | 词库校验、类型检查并生成 `dist/` 生产文件 |
| `npm run preview`          | 预览生产构建，默认端口 4173               |
| `npm run test:e2e`         | 针对生产构建运行 Chromium 浏览器测试      |
| `npm run icons`            | 从原创 SVG 重新生成 PWA 图标              |

第一次运行浏览器测试，先安装浏览器并构建：

```powershell
npx playwright install chromium
npm run build
npm run test:e2e
```

测试会自动启动 4173 端口的预览服务；如果该端口已有其他项目，请先停止它。阶段03截图写入 `docs/phase03/screenshots/`，前阶段截图仍保留。回归截图、失败跟踪和专用临时浏览器配置写入被Git忽略的 `test-results/`。浏览器重开测试只使用新建的专用测试配置，不读取个人浏览器资料。

## 当前可以体验什么

- 学习首页：从本机IndexedDB读取今日首次完成数、连续答题天数和未完成小组；正式学习、隔离学习演示及旧词卡样板入口。
- 新词闭环：默认每日10词，可选5/10/15/20；每组最多5词，翻卡核对、按词性客观测验、答案/说明反馈、首次完成记录。
- 短期重练：按meaning/gender/plural/present/case独立累计，至少间隔两张不同的其他词卡，每组额外卡最多2张；无法满足间隔的错误保留，不无限循环。
- 名词首次测词义与冠词性别，复数先展示后抽查；动词补现在时题，介词补支配格题，不测缺失或待核实的词形。
- 主题词库：8 个稳定主题、真实候选/已发布数量、主题筛选与空主题状态。
- 候选词卡：按 ID 加载、翻面、中文释义、双语例句、名词词形、动词六人称现在时、介词支配格、卡内语法与来源说明；待核实信息明确提示。
- 学习记录：统计真实首次完成及分维度答题；首次完成不代表长期掌握，正式复习次数仍为0。
- 设置：每日目标可修改并保存；备份和发音仍是明确禁用的占位。
- 三词样板：`der Apfel`、`das Buch`、`die Straße`，翻卡、释义、复数、例句、语法、正误反馈、进度和完成样板。
- 统一视觉令牌、原创应用图标、底部导航、减少动效、键盘焦点与可访问名称。
- 生产构建的 Manifest、Service Worker 与静态预缓存。

主导航路由为 `/#/`、`/#/library`、`/#/records`；设置为 `/#/settings`，独立词卡样板为 `/#/demo`。候选列表为 `/#/library/all`，主题示例为 `/#/library/food`，词卡示例为 `/#/words/wl-0001`。

正式新词入口为 `/#/learn`，隔离学习演示为 **`/#/learn/demo`**。演示中点击“开始本组学习 → 翻卡查看释义 → 开始基础测验”，作答并核对反馈；可以刷新或关闭后再打开同一地址恢复。“重置演示进度”只作用于演示库。不要把旧 `/#/demo` 三词样板误认为可持久化的学习引擎。

阶段03.5将完成反馈、核心统计和下一步集中显示；“查看详细答题统计”默认收起，点击可查看全部维度。“学习设置与存储说明”内可修改目标或重置演示，设置页的目标仍直接显示。上述展开操作不增加学习事件。

阶段01三词样板仍只在内存中交互，候选预览不记学习进度。阶段03隔离演示使用候选的内存夹具副本（fixture-前缀、保持draft），只写独立数据库；它不发布内容，也不计入正式统计。自动结构校验不等于人工语言审核。

正式库为 `wortly-learning-v1`，演示库为 `wortly-learning-demo-v1`。每次操作在一个IndexedDB事务中写入状态和唯一事件，等待提交完成才更新反馈；重复事件或旧步骤不会重复计分。跨日未完成小组可继续，首次完成计入实际完成当天。目标改变只影响未开始的计划，已开始的小组会保留，因此完成数可能超过后来调低的目标。

修改词库后运行 `npm run lexicon:validate`。也可用 `npm run lexicon:validate -- --file 项目内路径.json` 检查另一个项目内 JSON；错误返回非零退出码，不覆盖输入、不猜测缺失内容、不自动发布。Schema、来源及人工审核流程见 [阶段 02 架构](docs/phase02/architecture.md)和[内容核对清单](docs/phase02/content-review.md)。

## 尚未实现

人工审核与正式发布词库、80词扩充、FSRS正式复习调度、用户进度JSON备份、发音和在线AI错因解释。仅预留解释上下文接口，没有在线AI或AI出题。没有聊天、登录、云数据库、排行榜、社交或支付功能。不兼容的旧状态或词条版本变化会保留会话并提示，尚无迁移工具。

## PWA 离线边界

1. `npm run build` 后运行 `npm run preview`。
2. 联网访问页面，等待“页面已缓存”提示出现。开发服务器不启用 Service Worker。
3. 缓存完成后关闭网络，再刷新应用，可以打开页面、浏览已打包内容，操作学习流程并保存/恢复本机进度。正式学习仍受published内容门槛约束。
4. 在支持安装的浏览器菜单中选择安装应用；iOS Safari 使用“添加到主屏幕”。安装体验因浏览器而异。

缓存的是当前版本HTML、JS（包含词库与学习页面）、CSS、自托管字体和图标。外部词典链接需要联网。首次从未联网访问、浏览器清理或回收缓存后无法保证离线打开；隐私窗口退出、清理站点数据或存储回收可能丢失本机进度，当前没有备份或云同步。发音和AI不承诺离线可用。更新会重载页面；学习会话按内容版本校验，旧三词样板仍会重置。

线上需要 HTTPS；localhost / 127.0.0.1 可用于开发测试。当前未发布到远程站点。操作系统真实安装流程与 Safari / Firefox 的离线表现未验证，详见测试记录。

## 十分钟复现路径

前提：已经取得本仓库源码、安装 Node.js 24 和 Git，网络或 npm 缓存可用。在仓库根目录按顺序执行：

1. 约 0–3 分钟：`npm ci`，按锁文件安装依赖；prepare 启用当前仓库的比赛证据钩子，已有自定义钩子时会停止而不覆盖。
2. 约3–5分钟：`npm run dev`，打开Local地址；确认正式学习入口为空，再进入“隔离学习演示”，完成翻卡/测验并刷新恢复。返回正式记录应仍为0。保持终端运行；检查完成后Ctrl+C停止。
3. 约 5–8 分钟：`npm run lexicon:validate`、`npm run typecheck`、`npm test`，核对实际结果。
4. 约 8–10 分钟：`npm run build`、`npm run preview`，查看生产版本。`npm run evidence:doctor` 检查比赛材料引用和 Prompt 完整性。

这是带前提的十分钟复现目标步骤，不是所有网络/新机器的耗时保证。首次安装操作系统工具或下载 Playwright 浏览器不计入；真实新电脑完整计时验收待执行。生产浏览器测试按前述 test:e2e 步骤另外执行。

## 比赛证据默认流程

后续开发默认遵守 [AGENTS.md](AGENTS.md)。[证据索引](docs/competition/evidence-index.md)关联原始 Prompt、可见消息、功能提交和实际测试输出；[操作说明](docs/competition/README.md)列出可执行命令及人工材料边界。

正常提交后钩子更新归档索引，下一笔提交带入派生文档。阶段结束先提交全部代码，运行 `npm run evidence:checkpoint`，再创建带 `Evidence-Checkpoint: 阶段ID` 的纯文档提交；钩子核验证据已入库后冻结快照，避免自引用循环与证据长期遗留。下一任务登记时恢复更新。完整原始对话、至少两分钟真实 AI 协作录像及技术 PDF 的交付状态均列在索引中。GitHub/Gitee 发布须用户另行授权。

## 工程与协作记录

- [架构决策](docs/architecture.md)
- [本阶段完整文件清单](docs/file-map.md)
- [产品约束](PRODUCT.md)
- [设计系统](DESIGN.md)
- [真实开发过程](docs/development-log.md)
- [视觉资产来源与许可](docs/assets.md)
- [实际测试结果](docs/test-results.md)
- [本次空状态与桌面布局优化、前后截图](docs/ui-optimization/report.md)
- [阶段 02 文件清单与验证结果](docs/phase02/test-results.md)
- [阶段03学习架构与数据边界](docs/phase03/architecture.md)
- [阶段03实际验证、截图与文件说明](docs/phase03/test-results.md)
- [阶段03.5视觉精修、前后截图与真实测试](docs/phase035/report.md)
- [词条语言核验与发布授权流程](docs/content-review/README.md)及[10词审核登记表](docs/content-review/entry-register.md)

直接依赖使用精确版本，间接依赖由 `package-lock.json` 锁定。修改依赖后应重新运行检查、构建和浏览器测试。不要将密钥、`.env`、账号配置或 `node_modules` 提交到 Git。

本阶段代码与文档由 Codex 按用户任务书协作完成。Git 仅保留本地真实提交，没有伪造历史，也没有推送远程。
