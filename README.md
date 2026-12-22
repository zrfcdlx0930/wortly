# Wortly · 换一站，接着学。

为中文母语者设计的 A1–B2 德语学习应用。翻开一张词卡，听懂 *der Apfel* 和 *zwei Äpfel* 的区别。换个等级，回来接着做刚才那道题。

**[打开 Wortly](https://wortly.zrfcdlx.ccwu.cc/)** · [隔离学习演示](https://wortly.zrfcdlx.ccwu.cc/#/learn/demo) · [备用入口](https://weathered-base-ac5f.lzr13129794515.workers.dev/) · [10 分钟极速复现](#10-分钟极速复现) · [复建官网包](#复建官网包) · [开发证据](#我怎样决定改什么)

## 10 分钟极速复现

**从公开源码运行。** Windows 实测从整段命令启动到翻开第一张卡用时 **1 分 45 秒**，**1 分 49 秒**完成断网重开、跨级续题和四级词量核对。独立空 npm 缓存，浏览器自动操作。耗时受网络影响，未计安装基础工具的时间。[计时与失败记录](docs/competition/prompt-history/m05-readme/reproduction.md)

准备好 [Git for Windows](https://git-scm.com/downloads/win)（实测 2.55，需支持 `git clone --revision`）、[Node.js 24](https://nodejs.org/)（含 npm）和 Chrome 或 Edge。无需账号、密钥或数据库服务。

在一个**没有 `wortly-review` 子目录**的文件夹打开 PowerShell，整段复制执行。出现 `Local: http://127.0.0.1:4173/` 后保留窗口，点击 **[本机演示](http://127.0.0.1:4173/#/learn/demo)**，选择「开始本组学习」→「翻卡查看释义」。

```powershell
& {
  $rev = '4d754eee64fcfea5a898f8dfeedddd5d2bd0ad80'
  $repo = 'https://github.com/zrfcdlx0930/wortly.git'
  git clone --revision=$rev --depth=1 --filter=blob:none --no-checkout $repo wortly-review
  if ($LASTEXITCODE) { return }
  Set-Location wortly-review

  $keep = @(
    '/*', '!/*/', '/src/', '/public/', '/scripts/', '/.githooks/', '/e2e/', '/tests/'
    '/docs/competition/stages.json', '/docs/competition/events.jsonl'
    '/docs/content-review/approvals/phase078-owner-decision.md'
    '/docs/v21-release/owner-decision.md'
  )
  git sparse-checkout set --no-cone $keep
  if ($LASTEXITCODE) { return }
  git checkout --detach HEAD
  if ($LASTEXITCODE) { return }

  npm.cmd ci --no-audit --no-fund --fetch-timeout=45000 --fetch-retry-mintimeout=2000
  if ($LASTEXITCODE) { return }
  npm.cmd run build
  if ($LASTEXITCODE) { return }
  npm.cmd run preview -- --port 4173 --strictPort
}
```

若只收到配套的 `Wortly-评委源码-4d754ee.zip`，请完整解压，在 `wortly-review` 目录中直接执行上方三条 `npm.cmd` 命令，前一条成功后再执行下一条。

命令固定到[国赛版本 4d754ee](https://github.com/zrfcdlx0930/wortly/tree/4d754eee64fcfea5a898f8dfeedddd5d2bd0ad80)，只检出运行、构建和校验需要的文件。该提交里的旧版 README 仍会随源码下载，请继续按本页操作。标准包包含四级词库、语法、每日一语和离线能力，朗读使用设备语音。要听 Kerstin 范读，可直接打开[官网](https://wortly.zrfcdlx.ccwu.cc/)。

如果官方 npm 源多次下载超时，可在已经检出的 `wortly-review` 目录临时改用镜像（仅本次命令，不更改全局 npm 配置），成功后继续 build 和 preview：

```powershell
npm.cmd ci --registry=https://registry.npmmirror.com --no-audit --no-fund --fetch-timeout=45000 --fetch-retry-mintimeout=2000
```

备用源码包在独立空缓存下用上述镜像完成构建和翻卡实测（约 113 秒），静态文件逐项哈希一致。官方源也曾超时；[补充验收记录](docs/competition/prompt-history/m05-readme/final-review.md)保留成功动作与退出码。若收到 `Wortly-M05-评委复现包.zip`，还可直接运行随附 `offline/preview.mjs`（Node.js 24，无需安装依赖）；它属于预构建体验，不计入源码复现时间，不含内置 MP3。

### 用三个动作验收

| 从哪里开始 | 怎么做 | 看到什么 |
| --- | --- | --- |
| [隔离学习](http://127.0.0.1:4173/#/learn/demo) | 开始一组，翻卡，试着答错再改答 | 能看见释义和例句。首次错误保留，演示进度单独存储 |
| [语法中心](http://127.0.0.1:4173/#/grammar) | 首次联网等页面提示已缓存，断网后刷新，再恢复网络 | 仍能看到 70 个知识点，打开「名词与冠词」继续阅读 |
| [正式学习](http://127.0.0.1:4173/#/learn) | 在全新浏览器配置中，从 A1 开始一组并翻开苹果词卡。切 B2 点「直接测试」，再切 A1、切回 B2 | A1 仍是苹果词卡，B2 恢复 `Umsetzung` 题。回到[主题词库](http://127.0.0.1:4173/#/library)可见 B2 1,600 词、四级共 4,000 词 |

第三项会在当前浏览器的本机站点保存学习进度。只想试操作时用第一项即可。按 `Ctrl+C` 停止预览。下次在 `wortly-review` 目录执行 `npm.cmd run preview -- --port 4173 --strictPort` 即可重开。

<details>
<summary><strong>运行受阻？按出现问题的步骤处理</strong></summary>

- 找不到 `git`、`node` 或 `npm.cmd` 时，安装上述工具后重新打开 PowerShell，分别运行 `git --version`、`node -v`、`npm.cmd -v`。若 Git 报 `unknown option revision`，请更新 Git，或使用下方完整克隆路径。
- 如果克隆报 `early EOF`，先确认能打开[公开仓库](https://github.com/zrfcdlx0930/wortly)。在新目录重试。若克隆已经成功，仅检出时网络中断，在已有 `wortly-review` 中重新执行 `git checkout --detach HEAD`。不要覆盖已有项目。
- 如果安装长时间没有进展，按 `Ctrl+C` 停止，在 `wortly-review` 中重跑上面的 `npm.cmd ci` 一行，成功后接着执行构建和预览。锁文件使用 npm 官方源和 npmmirror，首次需要联网。安装会配置本仓库的 `.githooks` 并记录安装事件，遇到自定义钩子时请使用独立的新检出。
- 看到 `published 200` 是旧版 200 个稳定词条的审核校验。四级词表在后续构建中合入，可运行 `npm.cmd run lexicon:validate-v3` 或到正式词库核对。若校验提示缺失审核文件，请检查是否完整复制了 `$keep` 部分。
- 端口占用时运行 `npm.cmd run preview -- --port 45271 --strictPort`，把上方本机地址的 4173 换成 45271。请通过终端显示的 HTTP 地址打开，避免双击 `dist/index.html`。
- 断网重开需要生产预览和首次缓存完成。`npm run dev` 用于开发，不注册离线服务。浏览器配置、域名或端口不同会形成独立存储，换设备前请先导出备份。

</details>

## 一张词卡里的德语

![Wortly 首页，柏林列车下方是每日一语、新词计划和到期复习](docs/zitat/release/website1366.png)

*Der Apfel liegt auf dem Tisch.* 苹果在桌子上。*Ich kaufe zwei Äpfel auf dem Markt.* 我在市场买两个苹果。每张卡提供基础与进阶两组德中例句，可以逐句点读、遮住译文再回想。

| 等级 | 词条 | 德中例句对 | 可练冠词的名词 | 语法知识点 | 语法题 |
| --- | ---: | ---: | ---: | ---: | ---: |
| A1 | 650 | 1,300 | 329 | 20 | 252 |
| A2 | 650 | 1,300 | 332 | 18 | 247 |
| B1 | 1,100 | 2,200 | 623 | 21 | 312 |
| B2 | 1,600 | 3,200 | 597 | 11 | 185 |
| **合计** | **4,000** | **8,000** | **1,881** | **70** | **996** |

- **新词按级续做，到期复习跨级安排。** 默认每天 10 词，每组最多 5 词。第一次答错可当场改答。复习翻面自评，薄弱点可以单独重练。
- **从词性练到句中用法。** Der / Die / Das 专项按合格名词出题。八个语法模块用讲解、对照表、选择、填空和语序练习把规则放回句子里。
- **一天的成果看得见。** 完成一组后回看实际学过的词。首页的 *Zitat des Tages* 按本地日期轮换，40 则德语原文均附译注和出处。

[查看桌面首页](docs/zitat/release/website1366.png) · [窄屏译注](docs/zitat/release/website390-read.png) · [完成一组的反馈](docs/achievement/goal.png)

## 我怎样决定改什么

体验者问，为什么选了 A1 还会看到 B2 的词？AI 建议提示「本组 B2 · 下一组 A1」。我要求选完立即换组，回来时还在原来那一步。这个选择改变了新词会话的保存方式，也成为升级回归要验证的动作。

| 我的决定 | 实现和验证 | 原始任务与可见对话 |
| --- | --- | --- |
| 各级独立保存未完成组，共享到期复习 | [分级会话](https://github.com/zrfcdlx0930/wortly/commit/41a84a00e301e679fb1a28edd9b7361add093bd3) · [Beta 3 升级记录](docs/v3-beta4/verification/beta3-upgrade.json) | [等级与朗读](docs/competition/prompt-history/v3-beta4-stage1/visible-messages-2026-12-13T10-17-05-055Z.md) |
| 点读例句时保持卡背，按钮要看得清、点得准 | [修复命中位置](https://github.com/zrfcdlx0930/wortly/commit/910e75cb756b0017dddf894d7479d91e96e4a06b) · [桌面与窄屏复测](docs/competition/prompt-history/v3-beta4-speech-click/speech-click-final.log) | [两次反馈](docs/competition/prompt-history/v3-beta4-speech-click/visible-messages-2026-12-13T10-47-21-237Z.md) |
| 先重做冠词等三节样课，再分级扩充课程 | [样课修订](https://github.com/zrfcdlx0930/wortly/commit/8e0a7ad0fee87f13d8a3535fd288d0a101ac5643) · [课程与题库记录](docs/v3-09b/README.md) | [教学标准](docs/competition/prompt-history/v3-04b-teaching-review/visible-messages-2026-11-30T15-06-39-228Z.md) |
| 先生成 4,000 词本地候选，保留旧卡与评分，再决定发布 | [候选集成](https://github.com/zrfcdlx0930/wortly/commit/c6d13dc25ce0a2a05e4b00164bec4b7fc85c6a4d) · [备份往返](docs/competition/prompt-history/v3-10-vocabulary-candidate/verification/browser-result.json) | [候选范围确认](docs/competition/prompt-history/v3-10-vocabulary-candidate/visible-messages-2026-12-06T23-21-52-424Z.md) |

我用 [PRODUCT.md](PRODUCT.md) 约定学习规则，用 [TASKS.md](TASKS.md) 记录交接与验收，用 [AGENTS.md](AGENTS.md) 限定执行范围。AI 参与设计、实现、排错和测试，学习判分在浏览器本地执行。上表链接为当时的可见消息节选，完整对话导出状态见[证据索引](docs/competition/evidence-index.md)。

从 2026 年 10 月的词卡样板，到首批 80 词、200 词与冠词专项，再到四级学习、独立范读和每日一语，[国赛检查点的可追溯历史](https://github.com/zrfcdlx0930/wortly/commits/4d754eee64fcfea5a898f8dfeedddd5d2bd0ad80/)共 255 笔提交。本机精简副本只保留这个提交，浏览完整历史请用上面的仓库链接。

## 工程结构

| 位置 | 负责什么 |
| --- | --- |
| [界面](src/app/App.tsx) 与 [学习状态](src/features/learning/LearningProvider.tsx) | React 与 HashRouter 组织页面，界面发出命令，显示学习快照与操作反馈 |
| [领域层](src/domain) | 词汇与语法判分、错项强化和备份校验。每个稳定词条 ID 对应一张记忆卡，[ts-fsrs 适配](src/domain/review/fsrs.ts)计算到期时间 |
| [存储层](src/storage/learning-repository.ts) | IndexedDB v6 分开正式与演示库。事件 ID 防止重复提交，修订号阻止旧标签覆盖新进度，恢复时检查备份范围 |
| [离线与更新](vite.config.ts) | Workbox 预缓存页面与学习内容。用户确认后更新。[语音缓存](src/features/speech/library.ts)按需校验音频长度与摘要 |

## 环境与依赖

Windows 11 实测环境为 Git 2.55.0、Node.js 24.20.0、npm 11.19.0。项目要求 Node.js ≥24，使用 [package-lock.json](package-lock.json) 锁定版本。完整发布另需系统 `tar`，浏览器回归另需 Playwright Chromium。普通学习不需要云端账户、付费 API 或部署凭据。

<details>
<summary>直接依赖清单与版本</summary>

依赖版本取自 [package.json](package.json)。除运行时一行外均为开发依赖。

| 用途 | 包名与锁定版本 |
| --- | --- |
| 运行时 | `react@19.3.1`、`react-dom@19.3.1`、`react-router-dom@7.18.4`、`ts-fsrs@5.4.2`、`zod@4.6.7`、`@phosphor-icons/react@2.1.10`、`@fontsource-variable/nunito-sans@5.3.0` |
| 构建与样式 | `vite@8.3.4`、`@vitejs/plugin-react@6.1.2`、`typescript@6.0.3`、`tailwindcss@4.3.3`、`@tailwindcss/vite@4.3.3`、`vite-plugin-pwa@2.0.0`、`sharp@0.35.5` |
| 类型声明 | `@types/node@26.6.5`、`@types/react@19.3.0`、`@types/react-dom@19.3.0` |
| 静态检查与格式 | `@eslint/js@9.39.5`、`eslint@9.39.4`、`eslint-plugin-react-hooks@7.1.1`、`eslint-plugin-react-refresh@0.5.7`、`globals@17.13.0`、`typescript-eslint@8.71.2`、`prettier@3.9.10` |
| 测试 | `vitest@5.0.5`、`jsdom@30.1.3`、`fake-indexeddb@6.2.6`、`@testing-library/react@16.3.3`、`@testing-library/jest-dom@7.0.1`、`@testing-library/user-event@14.6.8`、`@playwright/test@1.64.1`、`@axe-core/playwright@4.14.0` |

</details>

### 环境变量模板

默认配置即可运行。需要更换开发范读站点或测试端口时，在运行相应命令的 PowerShell 窗口中按需设置。下列值只影响当前进程及其子进程。

```powershell
# 开发服务器代理音频的站点根地址，默认指向正式站
$env:WORTLY_AUDIO_ORIGIN = 'https://wortly.zrfcdlx.ccwu.cc'
# Playwright 浏览器测试端口，默认 4173
$env:WORTLY_TEST_PORT = '4173'
```

开发时运行 `npm.cmd run dev`，打开终端地址（默认 http://127.0.0.1:5173/）。在开发服务器上首次播放 Kerstin 需要联网。请勿把部署凭据写到项目或前端变量中。

## 复建官网包

**官网版本 `3.0.0-beta.5-zitat.1`** · 应用源码 `afe6cd1` · 交付检查点 `4d754ee` · [发布清单与 ZIP 摘要](docs/zitat/release/assets.json)

如需完整同源范读、旧版升级验证或全套浏览器测试，在另一空目录进行完整克隆。构建需要读取 `6502e9d` 的历史源码，恢复旧标签仍会请求的 10 个脚本和 1 份样式。首次需另取约 267 MB 音频输入。已取得完整历史时，一次实测下载音频并构建用时约 13 分钟。请逐行运行，若报错先停止。

```powershell
git clone https://github.com/zrfcdlx0930/wortly.git wortly-full
Set-Location wortly-full
git switch --detach 4d754eee64fcfea5a898f8dfeedddd5d2bd0ad80
npm.cmd ci --no-audit --no-fund
npm.cmd run build:release
npm.cmd run release:verify
Get-FileHash .competition-local/releases/*.zip -Algorithm SHA256
npm.cmd run preview -- --port 4173 --strictPort
```

如有下载中断，可重新执行 `npm.cmd run build:release`。手动准备时，分别将[基础音频](https://github.com/zrfcdlx0930/wortly/releases/download/v3.0.0-beta.4/wortly-kerstin-beta4-inputs.zip)和[修订音频](https://github.com/zrfcdlx0930/wortly/releases/download/v3.0.0-beta.5-audio.1/kerstin-hotfix.zip)保存为 `.competition-local/kerstin.zip`、`.competition-local/kerstin-hotfix.zip`。历史音频标签提供构建输入，当前官网版本以 [release-info.json](https://wortly.zrfcdlx.ccwu.cc/release-info.json) 为准。

正式包共 15,913 个文件，ZIP 264,513,700 字节。当前播放索引引用 13,859 个不同 MP3，另保留 2,001 个旧文件。已缓存的范读可离线重播。

## 测试与性能

精简检出可直接运行 `npm.cmd run lexicon:validate-v3` 和 `npm.cmd run typecheck`。以下命令适用于**完整检出**，部分测试读取历史审核文件和升级夹具。先停止上面的预览，按[夹具说明](docs/v2-release-audit/fixtures/README.md)准备两份旧站快照。

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run licenses:check
npx.cmd playwright install chromium
npm.cmd run build:friends
npm.cmd run build:release
npm.cmd run test:e2e
```

[正式发布验收](docs/zitat/release/README.md)记录 265 项单元与组件测试通过，标准 Chromium 套件 168 项通过、3 项开发专用样本另跑通过，Windows 桌面专项 16 项通过。

[首屏优化专项](docs/performance/README.md)在本地同机三轮对照中将前台传输量从 1,846,285 B 降至 1,012,649 B。限速下可操作时间缩短 4.584 秒，首次绘制晚了 272 毫秒。[现版公网实测](docs/zitat/release/live.md)在 12 月 21 日五次冷启动中位数为 4.190 秒。窄屏测试使用浏览器模拟，实体手机和微信内置浏览器仍待实测。

## 内容与许可

[分级词汇审核](docs/v3-vocabulary/review.md) · [语法课程来源](docs/v3-09b/README.md) · [每日一语原文与译注](docs/zitat/catalog.md) · [软件、图标和字体许可](public/licenses/)

Kerstin 范读以 Piper 本地预合成，按 [CC BY-NC-SA 4.0 及署名说明](public/licenses/kerstin.txt)提供，仅限非商业用途。每日一语的 40 则德文对应 9 位作者、12 部作品或分卷，外部原著需联网。中文译注已由模型复核，独立人工审读尚未登记。
