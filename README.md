# Wortly V3.0 Beta 5

Wortly 是面向中文母语学习者的本地优先德语学习 PWA。公开测试版提供 A1–B2 正式词汇和语法学习，使用时无需注册。

[GitHub 仓库](https://github.com/zrfcdlx0930/wortly) · [打开 Wortly](https://wortly.zrfcdlx.ccwu.cc/) · [原网址](https://weathered-base-ac5f.lzr13129794515.workers.dev/) · [Beta 5 复现与评委体验](#beta-5-完整复现与评委体验) · [任务与交接](TASKS.md) · [AI 协作证据](docs/competition/evidence-index.md)

正式发布版使用 Kerstin 本地预生成范读，首次按需获取，后续优先从缓存播放。音频按非商业学习用途提供。 [来源与许可](public/licenses/kerstin.txt)

## 学习内容

| 等级 |  词条 | 德中例句 | 语法知识点 | 练习题 |
| ---- | ----: | -------: | ---------: | -----: |
| A1   |   650 |    1,300 |         20 |    252 |
| A2   |   650 |    1,300 |         18 |    247 |
| B1   | 1,100 |    2,200 |         21 |    312 |
| B2   | 1,600 |    3,200 |         11 |    185 |
| 合计 | 4,000 |    8,000 |         70 |    996 |

- **词汇学习**支持等级切换、八主题词库、基础与进阶双例句、即时纠正和德语朗读。新词按所选等级安排。每日目标可选 5、10、15、20、25、30、40、50、60、80 或 100 词，默认 10 词，每组最多 5 词。FSRS 复习跨等级，每个词条共用一张记忆卡。
- **语法学习**覆盖八大模块，包含讲解、变化表、双语示例、选择题、填空题、语序练习及弱项强化。「名词与冠词」保留 Der / Die / Das 专项。
- **学习记录**保留正式学习进度、FSRS 评分和词汇弱项。正式与演示各用独立的 IndexedDB 和备份，词库浏览不会写入学习记录。
- **离线学习**在首次联网缓存完成后可打开应用、词库和语法课。德语朗读取决于设备提供的声音，本地声音可在离线时使用。

## 本地运行

在项目目录使用 Node.js 24 或更新版本和 npm。

```powershell
npm ci --no-audit --no-fund
npm run dev
```

打开终端显示的地址，默认是 [本地开发首页](http://127.0.0.1:5173/)。用 Ctrl+C 停止服务。

开发模式通过 Vite 代理按需读取官网 Kerstin，首次播放需要联网。可设置环境变量 WORTLY_AUDIO_ORIGIN 更换音频站点根地址，默认 https://wortly.zrfcdlx.ccwu.cc 。完整发布包使用同源静态 MP3，独立于该代理。请用 localhost 或 127.0.0.1 打开。

### Beta 5 完整复现与评委体验

- **直接体验：** 打开 [Wortly 官网](https://wortly.zrfcdlx.ccwu.cc/)。需要本地体验完整成品时，从 [Beta 5 Release](https://github.com/zrfcdlx0930/wortly/releases/tag/v3.0.0-beta.5) 下载带 Kerstin 音频的站点 ZIP（不是 GitHub 自动生成的 Source code ZIP）。解压后，在含 `index.html` 的目录运行 `python -m http.server 8080 --bind 127.0.0.1`，再打开 [本地站点](http://127.0.0.1:8080/)。
- **从源码重建同一个 ZIP：** 准备 Git、Node.js 24+（含 npm）和 curl。以下命令锁定带校验脚本的复现提交，不需要安装语音模型或重新生成音频。

```powershell
git clone https://github.com/zrfcdlx0930/wortly.git
cd wortly
git switch --detach 64d4418b1b9ec0df1cb25336d96ce41b2fc6ca42
npm ci --no-audit --no-fund
node scripts/verify-beta5-rebuild.mjs --inputs
npm run build:release
npm run release:verify
node scripts/verify-beta5-rebuild.mjs
```

首次需联网下载约 249 MB 的 Kerstin 素材，耗时取决于网络。若中断，保留 `.competition-local/kerstin.zip.part`，重跑带 `--inputs` 的命令即可续传。最后一条命令只在成品 SHA-256 与公开附件一致时，才输出 `.competition-local/releases/wortly-v3.0.0-beta.5-b0a041d297-verified.zip`。已在全新 Linux 检出上通过续传、重建和逐字节比对。见[校验说明](docs/v3-beta5-reproduction.md)。

[Beta 4 Release](https://github.com/zrfcdlx0930/wortly/releases/tag/v3.0.0-beta.4) 保留历史成品和独立素材包；Beta 4 的旧脚本用运行时钟打包，不属于上述字节级复现范围。

## 技术架构

React 和 TypeScript 构成界面，Vite、Tailwind CSS 和 HashRouter 负责构建、样式和路由。`src/domain` 管理词库、判分、FSRS 和备份校验，`src/storage` 使用原生 IndexedDB 事务及迁移。Workbox 预缓存页面、语法与词汇分包、字体及图标，新 Service Worker 由应用提示用户确认后激活。SpeechSynthesis 使用设备的德语声音。

旧版 200 个词条保留稳定 ID 和学习版本，Beta 5 沿用原站点的正式及演示数据库。换浏览器或设备时可通过备份迁移。提交公开测试反馈时，可记录设备及浏览器、页面、复现步骤和应用版本。学习备份包含个人进度，请保存在本机。

## 验证与项目记录

```powershell
npm run typecheck
npm run lint
npm test
npm run lexicon:validate-v3
npm run licenses:check
npm run build:friends
npm run build:release
npm run test:e2e
```

浏览器回归需安装 Playwright Chromium。复现旧版升级前，按[历史夹具说明](docs/v2-release-audit/fixtures/README.md)准备资源。完整测试结果、部署状态、包校验及回滚步骤见[发布记录](docs/v3-beta3/release.md)。

[既有作品介绍](submission/Wortly-作品介绍.pdf) · [既有技术文档](submission/Wortly-技术文档.pdf) · [开发规范](AGENTS.md) · [产品说明](PRODUCT.md)
