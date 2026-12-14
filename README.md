# Wortly V3.0 Beta 4

Wortly 是面向中文母语学习者的本地优先德语学习 PWA。公开测试版提供 A1–B2 正式词汇和语法学习，使用时无需注册。

[GitHub 仓库](https://github.com/zrfcdlx0930/wortly) · [打开 Wortly](https://wortly.zrfcdlx.ccwu.cc/) · [原网址](https://weathered-base-ac5f.lzr13129794515.workers.dev/) · [发布与站点状态](docs/v3-beta4/release.md) · [任务与交接](TASKS.md) · [AI 协作证据](docs/competition/evidence-index.md)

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

生产预览和部署 ZIP 使用同一套构建流程。

```powershell
npm run build:release
npm run release:verify
npm run preview -- --port 4173 --strictPort
```

打开 [本地生产预览](http://127.0.0.1:4173/)。看到缓存就绪提示后，可以在浏览器开发者工具切换离线并刷新。已有学习记录时，先在设置导出 JSON 备份，再使用应用内的更新提示。恢复前可检查备份内容与模式。

## 技术架构

React 和 TypeScript 构成界面，Vite、Tailwind CSS 和 HashRouter 负责构建、样式和路由。`src/domain` 管理词库、判分、FSRS 和备份校验，`src/storage` 使用原生 IndexedDB 事务及迁移。Workbox 预缓存页面、语法与词汇分包、字体及图标，新 Service Worker 由应用提示用户确认后激活。SpeechSynthesis 使用设备的德语声音。

旧版 200 个词条保留稳定 ID 和学习版本，Beta 4 沿用原站点的正式及演示数据库。换浏览器或设备时可通过备份迁移。提交公开测试反馈时，可记录设备及浏览器、页面、复现步骤和应用版本。学习备份包含个人进度，请保存在本机。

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
