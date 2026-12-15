# Wortly V3.0 Beta 5

Wortly 是面向中文母语学习者的本地优先德语学习 PWA。公开测试版提供 A1–B2 正式词汇和语法学习，使用时无需注册。

[GitHub 仓库](https://github.com/zrfcdlx0930/wortly) · [打开 Wortly](https://wortly.zrfcdlx.ccwu.cc/) · [原网址](https://weathered-base-ac5f.lzr13129794515.workers.dev/) · [发布与站点状态](docs/v3-beta5/README.md) · [任务与交接](TASKS.md) · [AI 协作证据](docs/competition/evidence-index.md)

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

### 完整复现与评委体验

- 直接体验可在 [Beta 4 Release](https://github.com/zrfcdlx0930/wortly/releases/tag/v3.0.0-beta.4) 下载原始完整站点 ZIP，解压到空目录，在含 index.html 的目录运行 `python -m http.server 8080 --bind 127.0.0.1`，打开 http://127.0.0.1:8080/ 。Atlas 版本见 [Beta 5](https://github.com/zrfcdlx0930/wortly/releases/tag/v3.0.0-beta.5)。
- 从源码复现请克隆仓库并检出 v3.0.0-beta.5，运行 npm ci，再执行下方构建命令。首次构建会自动下载并校验 [Kerstin 原始素材](https://github.com/zrfcdlx0930/wortly/releases/download/v3.0.0-beta.4/wortly-kerstin-beta4-inputs.zip)，无需语音模型。网络受限可将素材另存为 .competition-local/kerstin.zip 或解压到仓库根目录，保留隐藏目录及分片索引。准备好依赖和素材后可断网构建。
- 输出在 .competition-local/releases/，具体路径及 SHA-256 见 release-check.json。包内 builtAt 和 ZIP 时间使用最后一次影响发布输入的 Git 提交时间。历史 Beta 4 原包以附件为准，其旧脚本使用运行时钟。


```powershell
npm run build:release
npm run release:verify
npm run preview -- --port 4173 --strictPort
```

打开 [本地生产预览](http://127.0.0.1:4173/)。看到缓存就绪提示后，可以在浏览器开发者工具切换离线并刷新。已有学习记录时，先在设置导出 JSON 备份，再使用应用内的更新提示。恢复前可检查备份内容与模式。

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
