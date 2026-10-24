# Wortly阶段07.3交付

已具备本地朋友体验包；尚无可转发的HTTPS站点。仅完成本阶段准备，没有部署、登录托管账户、推送、公开仓库或进入下一阶段。80词保持draft，语言与授权审批仍独立阻塞正式学习。

## 实际交付

- 修复安装事件只在设置页监听导致跨路由丢失的问题，启动时保存、请求防重入；安装完成与正在独立窗口运行分别判断。
- 复用/#/competition提供5词流程、FSRS、时间推进、安装/离线/更新与可下载反馈模板。桌面核心入口首屏，320/390px自然滚动，保留主题与可访问性。
- 标准构建保持原身份、正式首页；显式build:friends生成“Wortly · 朋友测试版”，独立安装id且启动至指南。数据库、学习与FSRS、3D及词库未改。相同来源的两个安装身份仍共用原站点存储，正式/演示按既有数据库隔离。
- 生产资源校验检查Manifest、相对路径、图标尺寸、离线关键文件、外部/缺失引用、源码映射、自动测试发布夹具和宿主重验证规则。只新增既有归档工具的friends、desktop两个配置，没有重建归档系统或增加依赖。

## 可部署生产包

本地ZIP：`.competition-local/releases/wortly-phase073-ce8ea3a336.zip`，321806字节，25文件，ZIP根目录为index.html。展开资源在相邻friends-site/。构建标识friends-4055659-ce8ea3a336；当时HEAD为4055659，源码指纹记录真实未提交构建内容，不谎称该HEAD单独包含全部分发源码。收尾核对当前运行源码与该指纹一致，见scope-verification.json。

ZIP逐文件与生产目录哈希一致：[包验证](package-verification.json)、[静态审计](distribution-check.json)。ZIP只含可供浏览器下载的生产资源、图标及许可/说明，没有Git历史、原始对话、浏览器资料或学习备份。JS和draft预览内容本身是客户端资源，不保证保密。

推荐待用户确认后使用Cloudflare Pages Direct Upload上传包内内容，无需公开Git仓库。_headers提供no-cache重验证和noindex，noindex不是访问控制。实际HTTPS缓存头、安装与更新仍须上线后验证。[完整操作说明](distribution-guide.md)及[实际查阅来源](source-notes.md)。本轮没有授权或执行部署。

## 实际验证

25文件164项单元/组件测试；完整Chromium70项；本机Chrome与Edge专项16项通过。原生协议测试在独立普通资料中安装、显式选择独立窗口、离线关闭重开及卸载；不冒充菜单人工点击。两浏览器均验证真实Service Worker A/B更新、数据保留、备份恢复与异常拒绝。朋友包缓存后离线完成5词、测验、刷新恢复及FSRS评分，正式统计保持0。根目录和/wortly/子路径Hash路由、刷新、离线回退与安装条件通过。

最终类型、ESLint、格式、归档机制检查结果及原始记录统一见[test-results.md](test-results.md)。保留最初端口启动失败、10通过/6失败、12通过/4失败的真实报告和修复链，未删断言或降低对比度标准。

本机4173/4183监听EACCES，按实际探测使用43173/43183，不修改系统网络或停止其他程序。专项配置可复现；完整回归设置WORTLY_TEST_PORT=43173。130份回归产物保存到本阶段regression/，末次专项的5份产物另存final-desktop-regression/，历史截图恢复原字节，对应映射分别保留，不覆盖真实证据。

实际浏览器版本来自browsers/中的JSON：Chrome155.0.8059.85、Edge155.0.4283.62。早期检查Edge为154，保留真实前后记录，不编造变化原因。

## 建议用户下一步

1. 本地预览：`npm run preview -- --outDir .competition-local/releases/friends-site --port 43183 --strictPort`，打开`http://127.0.0.1:43183/#/competition`。
2. 确认是否采用Cloudflare Pages Direct Upload、账户及公开访问范围；确认前不上传。需要限制只有朋友访问时另行确认访问控制。
3. 部署确认后，先在实际HTTPS地址检查缓存后离线重开、浏览器菜单安装和新版本更新，再将/#/competition链接发给A/B两位朋友。
4. 转发public/test-guide.txt里的反馈模板，A建议Chrome、B建议Edge。更新反馈需提供下一版本，未做就填未测试。

## 尚未验证

真实HTTPS托管、两位朋友各自电脑、菜单手动安装、Safari、Firefox、实体手机及本轮真人听音均未验证。协议自动化与模拟视口不替代这些验收。正式词库为空属于80draft仍待审核的预期。原始对话待导出。

## Git与证据

实际功能提交4055659（安装体验与朋友指南）、cbfb03b（生产包、分发校验及完整浏览器验证）。Prompt见docs/competition/prompt-history/phase073，测试原始输出见docs/competition/test-results，完整索引见docs/competition/evidence-index.md。阶段结束只用纯文档检查点冻结派生索引，检查点自身哈希由真实Git历史保存，不追逐自引用、不重写历史；最后工作区状态以实际git status为准。未推送或部署。
