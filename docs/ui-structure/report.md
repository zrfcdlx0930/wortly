# UI改造02：首页与主题词库结构重设计

基线master/0616c2a，开始工作区干净。实际使用Windows、Node24.20.0、npm11.19.0；沿用第一阶段普鲁士蓝/浅色与深色语义令牌。此报告不是人工验收或完整对话导出。

## 交付内容

首页阅读顺序为应用原顶栏→今日学习→开始/继续操作→到期复习行→三个主题捷径。移除欢迎语、独立周历、大数字、彩色任务容器和连续天数卡片；连续天数保留为行内辅助状态。进度是16px文字和4px细线。原推荐查询、未完成会话、到期优先、跳过积压、强化入口和空词库状态保持；三个主题捷径现直达对应主题。

八主题目录为ol/li及整行Link，保留稳定主题ID和实际发布数量，未审核数量仅在存在时显示。使用目录序号、中文名称和较突出的德语名称，细线分隔，无图标框或卡片阴影。宽屏名称并排、手机上下排列；主题内继续使用原列表与词卡。序号不代表强制学习顺序，没有新增筛选或掌握率。

手机目录每行至少84px，普通桌面56px、笔记本短屏48px。正文和长德语名称自然换行，保留现有底部导航安全区。八行目录在手机需要自然滚动；主学习按钮仍在首页首屏，没有通过裁切内容换取一屏。浏览器放大或低窗口高度时允许滚动。

## 修改文件

- 应用：src/pages/HomePage.tsx、src/pages/LibraryPage.tsx、src/styles/app.css。清理原两页专属卡片和响应式覆盖，其他页面混合选择器保留。
- 单元/组件：src/pages/initial-state.test.tsx；新增src/pages/home-navigation.test.tsx，使用现有领域查询与内存测试夹具验证入口和只读浏览。
- Chromium：更新e2e/app.spec.ts、experience.spec.ts、lexicon.spec.ts、published.spec.ts、ui-layout.spec.ts中与旧结构绑定的定位；新增home-library.spec.ts覆盖双主题/五视口/首屏操作/触控/键盘/长标题。
- 规范：DESIGN.md、PRODUCT.md；本目录决策/范围验证/截图/测试证据与既有docs/competition归档。

## 范围保护

80词与例句、学习状态机、FSRS、IndexedDB、备份恢复、正式/演示隔离、词卡/语法/朗读、路由导航、主题初始化、字体和颜色令牌、图标、依赖与PWA/部署配置均与基线无差异。另逐项比较519个非目标CSS选择器的声明和媒体上下文，均保持原语义。详见[范围验证](scope-verification.json)。

## 实际测试及失败链

| 命令                 | 本轮结果                      | 报告                                                                            |
| -------------------- | ----------------------------- | ------------------------------------------------------------------------------- |
| npm test             | 29文件190项通过               | [单元/组件](../competition/test-results/2026-10-28T07-36-29-394Z-unit.json)     |
| npm run typecheck    | 通过                          | [类型检查](../competition/test-results/2026-10-28T07-39-17-331Z-typecheck.json) |
| npm run lint         | 修正后通过                    | [Lint](../competition/test-results/2026-10-28T07-44-06-560Z-lint.json)          |
| npm run build        | 通过，含80词校验及PWA生产资源 | [构建](../competition/test-results/2026-10-28T07-46-02-743Z-build.json)         |
| npm run test:e2e     | 最终82项全部通过              | [最终浏览器](../competition/test-results/2026-10-28T13-16-01-784Z-e2e.json)     |
| npm run format:check | 通过                          | [格式检查](../competition/test-results/2026-10-28T13-25-00-504Z-format.json)    |

首轮Lint发现新增测试pool应const，以及两个本地编辑脚本的未用导入和连续空格正则。修正这些问题后Lint通过，没有改检查规则。首轮Chromium已有77项回归全通过，新增5项在同一href断言失败：测试把MemoryRouter的/learn写法用于HashRouter实际#/learn。仅改新增测试的两条地址期望，不改变应用或路由。原失败trace/截图保留于本地收件目录，公开失败报告及本轮摘要记录原因。

本轮单元与组件新增8项，覆盖新用户开始、到期优先、未完成学习/复习/强化继续、跳过积压、目标完成后强化推荐、空词库及读取错误恢复；主题点击使用真实地址且不提交学习事件。浏览器新增5个视口各含浅深双模式，原77项继续验证学习、复习、离线、备份和隔离。

## 截图与人工查看

截图在[screenshots](screenshots/)。专属用例保存320、390、1280、1366、1920宽度的浅色/深色首页与主题目录，*-viewport.png表示真实首屏，另有整页图。长标题只注入测试DOM，不写入真实主题或词条。176份旧路径回归产物已保存本轮副本并恢复历史提交字节，详见[保留清单](regression-preservation.json)。有脱敏的JSON明确标记，不伪装成原始字节。

手机人工验收快捷入口：[390浅色首页](screenshots/390-light-home-viewport.png)、[390浅色词库](screenshots/390-light-library-viewport.png)、[320深色首页](screenshots/320-dark-home-viewport.png)、[320深色词库](screenshots/320-dark-library-viewport.png)。词库截图保留了实际键盘焦点；目录下方内容可通过正常滚动到达。

人工重点：手机首页主操作的醒目程度、主题目录中德语与中文层级、深色阅读感受及自然滚动。可运行npm run dev，打开首页和/#/library；不需要演示数据或发布操作。

未验证Safari、Firefox、真实手机及操作系统原生安装界面；自动化截图不替代本轮用户人工验收。既有大包与经典主题初始化脚本构建提示保留，本阶段不扩大为性能或部署重构。没有部署或推送，完成后停止，不自动进入第三阶段。原始对话待导出。

## 本地提交

内容提交b13a06bc8601ae70a2d169e8d72af8ecaa4f35a8：重设计学习首页与主题词库目录。提交后派生索引按既有纯文档检查点归档，检查点自身哈希以真实Git记录为准，不递归追写。
