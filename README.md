# Wortly

面向中文母语德语初学者的词汇学习 PWA。移动端优先，免费、无需注册、本地优先。

当前版本是 **V1.0 阶段 01 工程与交互样板**。正常页面显示未开始状态：所有学习计数为 0，没有练习记录时正确率为“暂无数据”。正式学习存储尚未接入；只有独立词卡页使用明确标注的演示内容，不影响正常页面统计。

## 环境与启动

建议使用 Node.js 24 LTS，最低 22.12，配套 npm。当前在 Windows 原生环境开发与验证，不需要 WSL。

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

| 命令                   | 用途                                 |
| ---------------------- | ------------------------------------ |
| `npm run dev`          | 开发服务器，修改后自动更新           |
| `npm run typecheck`    | TypeScript 严格类型检查              |
| `npm run lint`         | ESLint，警告也算失败                 |
| `npm run format`       | 用 Prettier 格式化                   |
| `npm run format:check` | 只检查格式                           |
| `npm test`             | 运行单元与组件交互测试               |
| `npm run test:watch`   | 开发时持续运行单元测试               |
| `npm run check`        | 类型、代码、格式、单元测试           |
| `npm run build`        | 类型检查并生成 `dist/` 生产文件      |
| `npm run preview`      | 预览生产构建，默认端口 4173          |
| `npm run test:e2e`     | 针对生产构建运行 Chromium 浏览器测试 |
| `npm run icons`        | 从原创 SVG 重新生成 PWA 图标         |

第一次运行浏览器测试，先安装浏览器并构建：

```powershell
npx playwright install chromium
npm run build
npm run test:e2e
```

测试会自动启动 4173 端口的预览服务；如果该端口已有其他项目，请先停止它。真实页面截图写入 `docs/screenshots/`，失败跟踪写入被 Git 忽略的 `test-results/`。

## 当前可以体验什么

- 学习首页：今日新词、待复习、连续天数、主题入口和词卡演示入口。
- 主题词库：8 个主题、德语名称、说明与进度占位。
- 学习记录：0 词、0 次与“暂无数据”的薄弱维度空状态，不生成虚构百分比。
- 设置：每日目标、备份、发音的禁用占位与功能边界。
- 三词样板：`der Apfel`、`das Buch`、`die Straße`，翻卡、释义、复数、例句、语法、正误反馈、进度和完成样板。
- 统一视觉令牌、原创应用图标、底部导航、减少动效、键盘焦点与可访问名称。
- 生产构建的 Manifest、Service Worker 与静态预缓存。

主导航路由为 `/#/`、`/#/library`、`/#/records`；设置为 `/#/settings`，独立词卡样板为 `/#/demo`。

词卡数据仅为交互示例，不是正式核对词库。演示结果只在内存中，离开或刷新即重置，不计入任何统计。主题页不伪装成可学习的正式词库。

## 尚未实现

正式 80 词词库、真实每日学习计划、FSRS、薄弱维度训练、IndexedDB 学习记录、JSON 导入导出、发音、AI 错因解释。没有聊天、登录、云数据库、排行榜、社交或支付功能。

## PWA 离线边界

1. `npm run build` 后运行 `npm run preview`。
2. 联网访问页面，等待“页面已缓存”提示出现。开发服务器不启用 Service Worker。
3. 缓存完成后关闭网络，再刷新应用，可以打开页面和操作词卡样板。
4. 在支持安装的浏览器菜单中选择安装应用；iOS Safari 使用“添加到主屏幕”。安装体验因浏览器而异。

缓存的是当前版本 HTML、JS、CSS、自托管字体与图标。首次从未联网访问、浏览器清理或回收缓存后，无法保证离线打开。发音和 AI 不承诺离线可用。应用更新时会提示，点击更新会重载页面并重置正在进行的演示。

线上需要 HTTPS；localhost / 127.0.0.1 可用于开发测试。当前未发布到远程站点。操作系统真实安装流程与 Safari / Firefox 的离线表现未验证，详见测试记录。

## 十分钟复现路径

前提：已经取得本仓库源码、安装 Node.js 24 和 Git，网络或 npm 缓存可用。在仓库根目录按顺序执行：

1. 约 0–3 分钟：`npm ci`，按锁文件安装依赖；prepare 启用当前仓库的比赛证据钩子，已有自定义钩子时会停止而不覆盖。
2. 约 3–5 分钟：`npm run dev`，打开终端 Local 地址，浏览三个主页面并从首页进入词卡演示。保持终端运行；检查完成后 Ctrl+C 停止。
3. 约 5–8 分钟：`npm run typecheck`、`npm test`，核对实际结果。
4. 约 8–10 分钟：`npm run build`、`npm run preview`，查看生产版本。`npm run evidence:doctor` 检查比赛材料引用和 Prompt 完整性。

这是带前提的十分钟复现目标步骤，不是所有网络/新机器的耗时保证。首次安装操作系统工具或下载 Playwright 浏览器不计入；真实新电脑完整计时验收待执行。生产浏览器测试按前述 test:e2e 步骤另外执行。

## 比赛证据默认流程

后续开发默认遵守 [AGENTS.md](AGENTS.md)。[证据索引](docs/competition/evidence-index.md)关联原始 Prompt、可见消息、功能提交和实际测试输出；[操作说明](docs/competition/README.md)列出可执行命令及人工材料边界。

每次提交后的钩子会更新归档索引，并产生待提交的派生文档；下一笔正常提交一并保存，不会为索引包含自身而无限提交。完整原始对话、至少两分钟真实 AI 协作录像及技术 PDF 的交付状态均明确列在索引中。GitHub/Gitee 发布须用户另行授权。

## 工程与协作记录

- [架构决策](docs/architecture.md)
- [本阶段完整文件清单](docs/file-map.md)
- [产品约束](PRODUCT.md)
- [设计系统](DESIGN.md)
- [真实开发过程](docs/development-log.md)
- [视觉资产来源与许可](docs/assets.md)
- [实际测试结果](docs/test-results.md)
- [本次空状态与桌面布局优化、前后截图](docs/ui-optimization/report.md)

直接依赖使用精确版本，间接依赖由 `package-lock.json` 锁定。修改依赖后应重新运行检查、构建和浏览器测试。不要将密钥、`.env`、账号配置或 `node_modules` 提交到 Git。

本阶段代码与文档由 Codex 按用户任务书协作完成。Git 仅保留本地真实提交，没有伪造历史，也没有推送远程。
