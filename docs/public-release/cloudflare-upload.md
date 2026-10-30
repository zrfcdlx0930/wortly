# 更新现有Cloudflare Pages：wortly

本轮暂未部署。GitHub创建/push与站点发布是两个独立操作；当前站点使用Direct Upload，push不会自动更新。已有目标仅为Pages项目wortly，网址https://wortly.pages.dev/，不新建项目、不部署Workers、不改域名。

## 选择正确的包

使用本轮`.competition-local/releases/wortly-v1.0.0-*.zip`网站生产包，准确路径/对应commit/校验值以生产包旁的release-check.json与本轮最终确认报告为准。它的ZIP根直接是index.html、sw.js、manifest.webmanifest、_headers、assets/、icons/、licenses/等。

**禁止将Wortly-省赛预指导-非最终完整版-\*.zip源码/材料包上传为网站**，它含Git历史与参赛证据。两个包用途不同。

## 本人操作步骤

1. 先在原网站设置导出正式学习备份；如使用过演示，也从独立演示设置导出。不要清除站点数据或改浏览器来源。
2. 登录Cloudflare控制台，在Workers & Pages中打开已有的Pages项目wortly，确认不是Workers项目。
3. 进入部署页，选Create a new deployment / 创建新部署，选择Production生产环境。
4. 拖入网站生产ZIP或同名静态目录，检查根层直接有index.html；不要拖外层源码目录、参赛ZIP或node_modules。
5. 保存并部署。部署后仍使用https://wortly.pages.dev/，不要新建替代站点或更换域名。
6. 联网打开原页面，等待“新版本已就绪”并点击“更新”；保存/恢复忙状态时等待事务完成。不要清理IndexedDB来消除旧配色。

Cloudflare官方Direct Upload说明支持控制台拖入ZIP或文件夹，并可向已有项目创建生产/预览部署：[官方文档](https://developers.cloudflare.com/pages/get-started/direct-upload/)。以上仅提供步骤，没有代用户登录、上传或创建部署。

## 部署后必须另行核验

- 首页/词库仍是原卡片结构，主色043253、浅色F5F6F4、深色101923。
- /release-info.json中的sourceCommit应等于本轮已确认的部署commit，不能只看“网站能打开”。
- 新建无痕上下文和已有PWA均检查样式，确认Service Worker更新后控制新版，避免仅测旧缓存。
- 正式80词、词卡/测验/FSRS、刷新后的进度、备份恢复和正式/演示隔离。
- 缓存后断网重开；实际手机、Safari/Firefox及安装环境不由本机Chromium替代认证。

若要助手正式部署，必须先另行确认项目、commit、产物和网址，并提供可用授权。本轮没有Cloudflare CLI/API授权，因此先交付静态ZIP，线上状态保持未更新。
