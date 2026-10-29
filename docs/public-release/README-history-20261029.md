# Wortly

面向中文母语德语初学者的词汇学习 PWA。移动端优先，免费、无需注册、本地优先。

## 省赛预指导与当前稳定版本（2026-10-29）

本轮只整理参赛材料，业务快照为`4343db6`。当前界面是恢复后的原卡片布局，采用炭墨黑、霜瓷白和赤陶橙；已经回退的目录式UI不属于最终版本。80个词条均published，8主题各10词。项目运行时不调用大模型API，不需要账号、业务后端或必填环境变量。

负责人提供的[线上体验网址](https://wortly.pages.dev/)本轮经独立Chromium核验首页HTTP200；Manifest仍为旧配色，未确认其具体Git版本。当前暖色源码包与线上显示可能不同，本轮没有更新网站。完整检查见submission/evidence/online-access.json。

- [作品介绍与技术PDF、材料清单](submission/MANIFEST.md)
- [真实Git演进](submission/evidence/git-evolution.md)
- [AI协作证据及完整性缺口](submission/evidence/ai-collaboration-index.md)
- [预指导提交检查表](submission/CHECKLIST.md)

预指导材料标为“非最终完整版”：视频待负责人录制，完整原始对话待补齐；不把本地源码包当成公开仓库或网盘分享链接。以下原有阶段段落保留为工程演进说明，当前状态以本节与提交检查表为准。

### 实际技术与架构

React19.3.1 / TypeScript6.0.3 / Vite8.3.4 / React Router7.18.4 / Tailwind4.3.3 / Zod4.6.7 / ts-fsrs5.4.2；Vitest5.0.5、Playwright1.64.1用于验证。具体版本以package.json和package-lock.json为准，不使用浮动依赖。

`src/pages`与`src/features`负责界面，`src/domain`负责纯学习、词库、复习和备份逻辑，`src/storage/learning-repository.ts`通过**原生IndexedDB**事务保存数据（没有Dexie依赖）。正式库与演示库独立；一词一张FSRS卡，错误维度另存。PWA插件生成静态预缓存，首次成功联网缓存后才具备离线启动条件。语法说明来自词库本地字段，TTS来自浏览器设备声音，均不是在线AI生成。

### 10分钟快速复现

前提：已安装Node.js24以上及npm，解压源码，网络可以取得锁定依赖。下面是可操作流程，不保证所有冷网络或新机器都能在相同时间完成；本轮实际干净目录验证另见submission/evidence/reproduction.json。

1. 进入解压包中的`project`目录，确认版本并安装：

```powershell
node --version
npm ci --no-audit --no-fund
npm run dev
```

2. 打开终端的Local地址。正式首页进入学习；`/#/library`浏览80词，`/#/competition`提供独立演示指南。停止开发服务用Ctrl+C。
3. 检查生产版本：

```powershell
npm run build
npm run preview -- --port 4173 --strictPort
```

4. 打开`http://127.0.0.1:4173`，等待缓存成功；浏览器开发者工具切换Offline后刷新，验证缓存后的启动。浏览器模拟离线不是第一次断网访问保证，也不能保证设备有本地德语声音。恢复联网后再退出预览服务。

源码导出目录没有.git时，npm ci的prepare会明确跳过Git钩子安装，不影响应用运行。如需核对完整历史或继续比赛归档，从包内真实Git bundle恢复到新目录（在project目录执行）：

```powershell
git clone ../history/wortly-history.bundle ../Wortly-history
```

完整历史不通过重新初始化或改写提交制造。克隆后可在新目录执行npm ci与npm run evidence:doctor；不要在已有修改的目录强行覆盖。

后续若提交含中文文件名的材料，可在克隆仓库中执行`git config --local core.quotepath false`，让现有归档路径检查读取UTF-8文件名；只改本仓库显示选项，不改作者、日期或历史。PDF按二进制保存，原始任务与证据副本不转换换行。

### 环境变量、隐私与测试边界

**无需.env，也没有API Key或必需外部服务。** `WORTLY_FRIENDS_BUILD`由朋友包脚本控制；`WORTLY_TEST_PORT`、`WORTLY_UI_CAPTURE_DIR`仅为自动化测试的可选端口/截图覆盖，不是运行应用的前置配置。

业务进度保存在当前来源的浏览器IndexedDB中，无云同步。换浏览器、端口或清除站点数据会影响可见记录，请先从设置导出JSON备份；恢复需预览并确认完整覆盖，不静默合并。外观偏好独立保存在LocalStorage，不在学习JSON备份内。浏览器本地存储不等于已加密保险箱，备份文件请自行妥善保管。

本轮材料引用2026-10-28真实测试：190项单元/组件、82项Chromium通过；报告及源代码哈希匹配核对见submission/evidence/project-audit.json，不冒充本轮重新执行全部测试。Safari、Firefox、真实手机及朋友跨设备验收没有扩展认证。语言内容按负责人真实声明与审批发布，未宣称第三方专家或机构认证。

当前版本是 **V1.0 阶段07.8：80词正式发布版**。8主题各10词已全部published，正式学习、测验和FSRS入口已解锁。依据本次项目负责人独立核验声明、原创/AI辅助制作及发布决定登记，未冒称第三方专家核验。比赛演示保留独立入口与数据库，不混入正式统计。[发布报告](docs/phase078/report.md) · [手动更新Cloudflare](docs/phase078/cloudflare-update.md)。本轮未部署或推送。

准备朋友测试包：运行`npm run build:friends`，输出`.competition-local/releases/friends-site/`；可再运行`npm run distribution:check`检查资源。该构建有“Wortly · 朋友测试版”安装身份，安装后从`/#/competition`启动；普通`npm run build`仍输出`dist/`并从正式首页启动。两者不改变现有数据库隔离，不代表候选词发布通过。不能双击index.html测试PWA，必须通过HTTP本机服务或经用户确认的HTTPS托管访问。

浏览器兼容验证：`npm run evidence:run -- --profile desktop`使用本机Chrome和Edge及独立测试资料；原生安装测试会短暂打开测试专用窗口、安装后卸载测试应用，不连接个人浏览器资料。先构建标准包和朋友包。Chromium全量回归仍使用`npm run evidence:run -- --profile e2e`。详见[实际报告](docs/phase073/test-results.md)，不把本机自动化冒充朋友跨电脑验收。

## 环境与启动

外观主题位于设置页，可选浅色、深色、跟随系统，首次无保存偏好时默认浅色；已保存的深色或跟随系统选择保持；保存在当前浏览器，与学习数据库和JSON备份分开。正式页面已移除演示跳转，比赛/开发可直接打开`/#/competition`，原有独立演示路由及数据隔离继续有效。80词已按负责人决定发布，正式与演示数据仍隔离。[深色模式验收与限制](docs/phase072-dark/report.md)。

共享德语词卡现支持3D翻转、轻微鼠标倾斜和光泽；打开`/#/words/wl-0001`直接预览，`/#/learn/demo`查看隔离学习中的效果。系统减少动效时直接切换。[使用方法、截图与测试](docs/phase072-flip3d/report.md)。本轮没有新增依赖，也不发布任何draft词条。

本项目要求 Node.js 24 或以上，配套 npm；本轮实际验证 24.20.0。词库命令行直接复用 TypeScript Schema，依靠 Node 内置类型剥离；旧版 Node 不在本阶段支持范围。当前在 Windows 原生环境开发与验证，不需要 WSL。

在 PowerShell 中进入项目目录：

```powershell
cd .\project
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
npm run build:friends
npm run test:e2e
```

测试自动启动4173预览服务；端口若被其他项目占用请先停止。新增离线/备份/更新截图在`docs/phase06/screenshots/`，旧路径回归输出另存本阶段regression后恢复历史快照。集成测试另构建明确标识的A/B发布态结构夹具，仅在临时端口与浏览器上下文运行，不改80词或审批。失败跟踪、构建和测试文件在忽略目录`test-results/`，不读取个人浏览器资料。

## 当前可以体验什么

- 学习首页：真实首次完成、到期数量/下一次时间、连续答题天数和未完成会话；默认到期优先，也可跳过积压继续新词。
- 新词闭环：默认每日10词，可选5/10/15/20；每组最多5词，翻卡核对、按词性客观测验、答案/说明反馈、首次完成记录。
- 短期重练：按meaning/gender/plural/present/case独立累计，至少间隔两张不同的其他词卡，每组额外卡最多2张；无法满足间隔的错误保留，不无限循环。
- 名词首次测词义与冠词性别，复数先展示后抽查；动词补现在时题，介词补支配格题，不测缺失或待核实的词形。
- 主题词库：8 个稳定主题、真实候选/已发布数量、主题筛选与空主题状态。
- 候选词卡：按 ID 加载、翻面、中文释义、双语例句、名词词形、动词六人称现在时、介词支配格、卡内语法与来源说明；待核实信息明确提示。
- FSRS：锁定ts-fsrs5.4.2，一词一张长期卡，回忆→翻面→Again/Hard/Good；唯一事件/版本/事务防重复评分，支持暂停、刷新恢复。
- 薄弱点强化：累计错误统计保留，弱项至少两个不同后续会话成功才解除；同会话最多一次，客观题不重复评分FSRS。
- 学习记录：持久化首次完成与唯一事件统计，区分新词作答、组内重练、独立强化与FSRS，明细默认收起；旧缺字段日志单列历史投影、不补造会话次数。
- 设置：每日目标、可选设备TTS偏好持久化；导出JSON，选择文件后校验、预览、取消或确认完整覆盖恢复，失败事务回滚。
- 三词样板：`der Apfel`、`das Buch`、`die Straße`，翻卡、释义、复数、例句、语法、正误反馈、进度和完成样板。
- 统一视觉令牌、原创应用图标、底部导航、减少动效、键盘焦点与可访问名称。
- 生产构建的 Manifest、Service Worker 与静态预缓存。

主导航路由为 `/#/`、`/#/library`、`/#/records`；设置为 `/#/settings`，独立词卡样板为 `/#/demo`。候选列表为 `/#/library/all`，主题示例为 `/#/library/food`，词卡示例为 `/#/words/wl-0001`。

正式新词入口为 `/#/learn`，隔离学习演示为 **`/#/learn/demo`**。演示中点击“开始本组学习 → 翻卡查看释义 → 开始基础测验”，作答并核对反馈；可以刷新或关闭后再打开同一地址恢复。“重置演示进度”只作用于演示库。不要把旧 `/#/demo` 三词样板误认为可持久化的学习引擎。

阶段04总入口为 **`/#/study/demo`**（正式为`/#/study`）：先完成5词首次学习建立New卡，再进入到期复习，翻面后自行选择Again/Hard/Good。复习`/#/review/demo`，强化`/#/reinforce/demo`；正式路由去掉`/demo`。每批复习最多10词，每天建议10个不同词，可继续更多，也可暂停后继续新词。“学习设置与存储说明”的推进24小时只作用于演示时钟，不改系统时间或直接改due。细步骤见[阶段04待人工验收](docs/phase04/manual-acceptance.md)。

阶段03.5将完成反馈、核心统计和下一步集中显示；“查看详细答题统计”默认收起，点击可查看全部维度。“学习设置与存储说明”内可修改目标或重置演示，设置页的目标仍直接显示。上述展开操作不增加学习事件。

阶段01三词样板仍只在内存中交互，候选预览不记学习进度。阶段03隔离演示使用候选的内存夹具副本（fixture-前缀、保持draft），只写独立数据库；它不发布内容，也不计入正式统计。自动结构校验不等于人工语言审核。

正式库为 `wortly-learning-v1`，演示库为 `wortly-learning-demo-v1`。每次操作在一个IndexedDB事务中写入状态和唯一事件，等待提交完成才更新反馈；重复事件或旧步骤不会重复计分。跨日未完成小组可继续，首次完成计入实际完成当天。目标改变只影响未开始的计划，已开始的小组会保留，因此完成数可能超过后来调低的目标。

阶段04保留数据库名称，将IndexedDB版本从1升级至2，并在升级事务保存原状态快照；不会删库重建。原记录、事件和未完成会话保留，旧错误不虚构恢复成功；已首次完成且内容可用的词只初始化New卡，不补历史评分。异常/未知数据保留并提示，不自动清零。保持同一浏览器、地址和端口才能使用同一站点进度；迁移快照不是JSON备份导出。

修改词库后运行 `npm run lexicon:validate`。也可用 `npm run lexicon:validate -- --file 项目内路径.json` 检查另一个项目内 JSON；错误返回非零退出码，不覆盖输入、不猜测缺失内容、不自动发布。Schema、来源及人工审核流程见 [阶段 02 架构](docs/phase02/architecture.md)和[内容核对清单](docs/phase02/content-review.md)。

## 备份恢复与设备发音

正式设置`/#/settings`默认只备份正式库；演示设置`/#/settings/demo`只备份演示库，可从`/#/study/demo`点击“演示备份与设置”进入。演示记录为`/#/records/demo`。

1. 点击“导出备份”，确认浏览器下载JSON完成；包含完整学习/FSRS/复习事件、薄弱点、目标、朗读偏好和未完成会话。文件只下载本机，不上传云端；请自行保管。
2. 选择JSON文件，先看模式、时间和记录数量。预览与取消不覆盖数据。
3. 建议先另导出当前备份，再勾选“我确认用此备份完整覆盖当前模式的数据”，点击“确认完整恢复”。这是完整替换，不做合并。
4. 刷新后核对进度、下次时间、弱项和目标。预览期间若其他页面写入，会拒绝覆盖，请重新选文件预览。
5. 模式、ID、词条版本、格式/FSRS字段不兼容或损坏时明确拒绝。单文件上限20MB，过大的导出也会拒绝，不生成无法恢复的文件。旧版本历史原样导出，但须匹配词库才能导入。

数据库名称保持不变；v2→v3仅新增设置存储，状态仍Schema2，v1继续沿用既有转换并保留迁移快照，不删除重建。事务内保留覆盖前本机快照，失败整笔回滚；成功只提高并发revision，不重新评分。快照和缓存仍可能随浏览器清理而丢失，不能替代已下载文件；备份不打包完整词库、审批、网页缓存或内部快照。未知未来数据库/损坏本机数据只保护并提示，不自动修复或清零。

正式与隔离演示的词卡在德语单词旁始终显示“扬声器＋朗读”按钮，点击才播放，不自动播放，无需先启用设置。设置可选择设备德语声音，自动选择优先本地声音、同类声音中优先de-DE。旧备份的ttsEnabled字段保留兼容，但不再隐藏显式朗读入口，点击朗读不修改设置或学习记录。不提供或分发语音包；网络声音可能由浏览器/系统服务提供，离线只尝试本地德语声音，没有德语声音时提示、不使用中文替代，API缺失、异常或超时降级为文字。实际设备语音效果需试听。

详细步骤与限制见[阶段06五项人工验收](docs/phase06/manual-acceptance.md)，按钮位置与本次测试见[德语朗读入口修复](docs/phase06/tts-fix/report.md)。

## 词库审核与许可

运行`npm run lexicon:audit -- --write`，再运行`npm run lexicon:register-table`。当前默认生成07.5报告和唯一集中表；历史07.1报告保留。前者仅在显式--write时更新准备报告/ID数组；分类不是批准。可用`--ids-file docs/content-review/review-ready-ids.json`一次准备当前终审准备组的空审批模板，所有真实人工、版本和使用权门槛保持，完整步骤见[审核流程](docs/content-review/README.md)。

集中审核表：[80词登记表](docs/content-review/entry-register.md)。操作流程：[批量审核及发布](docs/content-review/README.md)。高风险字段与实际访问/未访问来源均明确标注；发布前必须实际人工核验，不能只清空待办。

```powershell
npm run lexicon:review -- inspect --ids wl-0001,wl-0011
npm run lexicon:review -- template --ids wl-0001,wl-0011
npm run lexicon:review -- check --ids wl-0001,wl-0011 --to reviewed
npm run lexicon:register-table
npm run licenses:check
```

没有审批时check返回非零码是正常发布阻断；不要为使其通过伪造人、日期或许可。register/transition默认只预检，只有真实证据齐全并显式--apply才变更。实际审批后重新构建，正式学习和FSRS沿用原published门槛。软件/字体/图标许可见[清单](docs/third-party-licenses.md)，设置页可打开已缓存的许可原文。许可脚本检查的是软件文件，不代替词条使用权审核。

## 尚未实现

80词已按本次负责人声明及发布决定开放，未登记第三方专家核验；未提供的逐页查阅日志或核验完成时间没有补造。没有自动云备份、合并恢复、通用损坏数据库修复、个性化FSRS训练或在线AI解释，没有聊天、登录、云数据库、排行、社交或支付。恢复前内部快照没有一键撤销界面；设备TTS依赖浏览器/系统，不等于内置离线语音包。本轮完成到本地生产包，不自动更新线上站点或进入下一阶段。

## PWA 离线边界

1. `npm run build` 后运行 `npm run preview`。
2. 联网访问页面，等待“页面已缓存”提示出现。开发服务器不启用 Service Worker。
3. 缓存完成后关闭网络，再刷新应用，可以打开页面、浏览已打包内容，操作学习流程并保存/恢复本机进度。正式学习仍受published内容门槛约束。
4. 在支持安装的浏览器菜单中选择安装应用；iOS Safari 使用“添加到主屏幕”。安装体验因浏览器而异。

缓存的是当前版本HTML、JS（包含词库与学习页面）、CSS、自托管字体、图标和许可原文。外部词典链接需要联网。首次从未联网访问、浏览器清理或回收缓存后无法保证离线打开；隐私窗口退出、清理站点数据或存储回收可能丢失本机进度，可下载JSON备份，没有自动云同步。设备发音不承诺离线可用，离线只尝试localService的德语声音。更新需明确确认，保存/恢复期间延后重载；持久化会话按ID/版本保留，不默默清空。旧三词样板仅内存，重载仍会重置。

线上需要 HTTPS；localhost / 127.0.0.1 可用于开发测试。当前未发布到远程站点。操作系统真实安装流程与 Safari / Firefox 的离线表现未验证，详见测试记录。

## 十分钟复现路径

前提：已经取得本仓库源码、安装 Node.js 24 和 Git，网络或 npm 缓存可用。在仓库根目录按顺序执行：

1. 约 0–3 分钟：`npm ci`，按锁文件安装依赖；prepare 启用当前仓库的比赛证据钩子，已有自定义钩子时会停止而不覆盖。
2. 约3–5分钟：`npm run dev`打开Local，正式入口应为空；进入`/#/study/demo`翻卡作答并刷新恢复。进入“演示备份与设置”导出JSON，修改演示目标，再选原文件预览/确认，检查恢复。深度FSRS验收另做，完成后Ctrl+C停止。
3. 约 5–8 分钟：`npm run lexicon:validate`、`npm run typecheck`、`npm test`，核对实际结果。
4. 约8–10分钟：`npm run build`、`npm run preview`，首次联网等缓存后断网刷新，检查生产离线。`npm run evidence:doctor`核对材料。真实SW A/B更新与全量Chromium测试按test:e2e命令另行执行。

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
- [阶段06实际验证、截图与限制](docs/phase06/test-results.md)、[备份及更新架构](docs/phase06/architecture.md)
- [阶段04迁移架构](docs/phase04/architecture.md)、[实际验证与截图](docs/phase04/test-results.md)、[人工验收步骤](docs/phase04/manual-acceptance.md)
- [词条语言核验与发布授权流程](docs/content-review/README.md)及[80词审核登记表](docs/content-review/entry-register.md)

直接依赖使用精确版本，间接依赖由 `package-lock.json` 锁定。修改依赖后应重新运行检查、构建和浏览器测试。不要将密钥、`.env`、账号配置或 `node_modules` 提交到 Git。

本阶段代码与文档由 Codex 按用户任务书协作完成。Git 仅保留本地真实提交，没有伪造历史，也没有推送远程。

## 正式生产包

运行 `npm run build:release`，生成dist与忽略目录.competition-local/releases/中的正式目录、ZIP及哈希报告；ZIP根目录直接包含index.html，不包含仓库或学习备份。手动在原Cloudflare Pages项目创建生产部署上传ZIP，保持原域名/路径，先导出备份且不要清除站点数据。详见docs/phase078/cloudflare-update.md。
