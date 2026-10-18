# 阶段 01 架构决策

## 目标和约束

2026-10-18，本次任务只交付前端基础和词卡交互样板。严格遵守任务书，不提前实现正式词库、FSRS、IndexedDB、AI 或账户。

## 001：单个 Vite 应用

React + TypeScript strict，页面与业务示例分开，不引入后端、全局状态库或复杂分层。只为实际职责建文件：

- `src/app`：路由与页面外壳。
- `src/pages`：学习、主题、记录、设置。
- `src/components`：共享按钮、进度、主题图标、PWA 提示。
- `src/styles`：设计令牌与响应式样式。
- `src/domain/demo-content.ts`：明确标注的演示统计、主题和三个例词。
- `src/features/card-demo`：词卡演示与纯状态转换函数。
- `e2e`：生产构建的浏览器与离线验收。

未来正式学习功能应新增独立模块，不把演示内容逐渐变成正式数据源。

## 002：HashRouter 与相对基础路径

使用 `/#/library` 形式的路由和 `base: './'`，减少静态托管必须配置服务器重写的问题，后续可放到子目录。当前实际验收范围是本机根路径，子目录部署尚未验证。代价是 URL 含 `#`；面向本地优先应用可接受。

## 003：演示状态只在内存

词卡以 reducer 管理正反面、反馈、当前索引和完成状态。未翻卡不能反馈；未反馈不能继续；反馈不重复提交；完成后可重置。页面离开、刷新会清空。所有统计固定标记为演示，设置禁用项清楚说明尚未实现。

## 004：Tailwind v4 与语义 CSS

Vite 插件集成 Tailwind，令牌统一放在 `tokens.css` 的 `@theme` 中。少量布局使用工具类，完整组件由语义类名保持可读性。使用 Nunito Sans 自托管 Latin Extended 字体，覆盖德语变音与 ß；中文走系统字体，不依赖 Google Fonts 或外部图片。

Tailwind 自动扫描范围限定为 `src`，避免文档、测试报告和设计面板示例触发额外工具类。以后增加真实组件仍放在 `src` 下，不需要维护手写类名清单。

## 005：原创品牌资产

`public/icons/wortly.svg` 为本次用几何路径原创的 W 与双点标识，非吉祥物。`scripts/generate-icons.mjs` 用 sharp 从矢量源生成 192、512、Apple Touch 与 maskable PNG；可遮罩版把标识缩入安全区域。UI 图标来自 Phosphor，不使用其他学习应用资产。

## 006：PWA 静态预缓存

Vite PWA / Workbox generateSW 在生产构建时预缓存 HTML、JS、CSS、图标和字体。无需在线 API。更新采用提示模式，由用户确认后重新载入，避免演示中途自动刷新。缓存成功与失败都有文字反馈。开发服务器禁用 SW，防止开发时旧缓存干扰。

缓存完成后的应用外壳和三词样板可离线打开；首次完全离线、缓存被清理、语音、AI 和正式学习数据均不在承诺范围。部署需要 HTTPS，localhost 可用于测试。

## 007：可访问性与验证

导航用链接、操作用原生按钮、语法展开用原生 details/summary。路由变化聚焦主内容，提供跳过链接、可访问名称、德语 `lang`、文字反馈、可读进度值。CSS 支持 reduced motion，不依靠颜色表达对错。

Vitest 验证状态边界和用户交互；Playwright 针对生产构建验证路由、键盘、320px、axe 基础可访问性和真实断网重载。自动化不能代替屏幕阅读器或真机安装验证。

## 参考依据

- [Vite 官方入门与环境要求](https://vite.dev/guide/)
- [Tailwind 官方 Vite 集成](https://tailwindcss.com/docs/installation/using-vite)
- [Vite PWA 官方指南](https://vite-pwa-org.netlify.app/guide/)

版本以本项目 package.json 和 package-lock.json 为准，不跟随文档的 latest 自动升级。
