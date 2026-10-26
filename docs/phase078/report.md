# 阶段07.8正式发布与更新包

80个published词条，8主题各10；正式首页→5词学习→测验/错误反馈→FSRS复习→记录和备份闭环已解锁。比赛演示仍只从独立入口进入，不恢复正式首页的演示跳转。应用及内容集合版本1.0.0。

## 真实发布依据

用户本次自述已完成独立德语核验，接受80词及13词修订结果，确认释义、德语例句、中文译文与语法说明为原创/AI辅助且未直接复制受保护表达，并明确批准全部80词发布。[原始Prompt](../competition/prompt-history/phase078/original-prompt.txt) · [负责人决定转录](../content-review/approvals/phase078-owner-decision.md)。

保留原language逐页来源核验规则，新增owner-language声明类型。80条语言与80条发布关联记录引用同一份真实批量决定，不声称160次单独人工操作。负责人别名仅表示当前用户角色；performedAt来自本次消息官方轮次时间2026-10-26T01:06:41Z，不是此前独立核验完成时间。未知完成日期null，逐页访问日志未提供，第三方专家记录0。没有虚构过去签字、许可文件或外部访问。

按原CLI先预检/登记，再draft→reviewed→published，实际输出保存在[执行记录](publication-execution.json)。原稿permission-recorded引用本次负责人声明，词典reference-only仍not-assessed。Wasser/Milch/Musik/Sport仅将当前A1普通复数题标为not-applicable，不断言整个词没有复数；原特殊形式与旧pending保留既有资料。仅这4词内容版本递增，其余语言正文、例句、译文及ID/主题不改。见[范围与哈希核对](scope-verification.json)。没有重新生成80词审阅表；旧表只加历史快照说明。

## 数据与安装边界

FSRS、学习状态模型、存储实现、数据库名称/版本均未改。演示改为固定原10词内容/版本的独立夹具，避免正式发布使旧演示会话或备份内容版本不匹配；ID前缀和两数据库隔离规则保持。

真实历史标准版5aabca7→本轮正式生产包，经本地Service Worker实际更新：正式目标15保留，演示已学进度、5张FSRS卡、错题维度和未完成第二组会话一致，更新后断网仍能继续。[实际结果](update-verification.json)。此前标准版无published内容，正常流程不能产生正式新词记录；此升级测试没有冒称覆盖旧版任意非空正式词库。原存储迁移/发布结构夹具测试继续覆盖已有正式记录与备份保留。

标准Manifest id/start_url为./，名称Wortly · 德语词汇学习，图标及安装身份保持。Chromium实际Manifest/安装前提检查无错误，[报告](installability.json)。原生安装/卸载界面、真实设备TTS试听、Safari/Firefox/真实手机及线上HTTPS更新本轮未验证。3条朋友分发用例使用既有历史朋友包作兼容回归，不将它冒称本轮新朋友安装版本；朋友专用Manifest身份亦不包含在本次旧标准版升级实机声明中。

## 生产包

- ZIP：`.competition-local/releases/wortly-v1.0.0-ddf11c6052.zip`，1174948字节。
- 同名生产目录与`dist/`内容对应，源码提交4aa1f4a，构建标识wortly-v1.0.0-ddf11c6052。
- ZIP SHA256：`d1c54bb840ebbd4c65208ebe623165aa81365d9ce95a70818a3b90609fcb9ef1`。
- 原生Windows解压成功，包内所有文件SHA与资源清单一致，index.html直接位于根目录；不包含Git、源码目录、docs、个人浏览器数据或学习备份。[资源清单](release-package.json) · [ZIP核对](zip-validation.json)。

`npm run build:release`复用标准构建和既有静态资源检查，未增加依赖。26项预缓存，哈希资源随构建更新、SW等待用户确认激活，原_headers保留no-cache重验证。主JS约926KB的现有体积提示及外观初始化经典脚本提示保留，没有扩大成性能/视觉重写。

没有可调用Cloudflare工具，wrangler不在本次PATH；未登录账户、上传或修改任何线上站点，也未推送Git。手动使用原项目创建Production新部署上传ZIP，步骤见[Cloudflare更新](cloudflare-update.md)。保持原来源/域名路径，先导出备份，不清站点数据；线上结果待实际上传验收。

## 实际验证及失败修复

- 单元/组件：28文件178项通过；负责人声明、传统语言核验门槛、草稿拒绝、Schema、FSRS、存储、备份及ZIP结构覆盖。
- 最终Chromium：73项通过，2.8分钟。包括真实正式5词、性别错误与两次独立强化、刷新、双击防重复、真实Good评分和到期、正式JSON导出/完整恢复、正式/演示文件拒绝、深色与偏好、3D/朗读反馈、缓存后离线及旧标准版SW升级。
- TypeScript、ESLint及生产构建通过；格式与归档检查按最终实际记录补充。所有命令原始输出/退出码在本阶段比赛索引关联，不把历史测试写成本轮结果。

实际失败全部保留：发布后CLI第二个测试词继承了正式审批ID，显式改成未审批草稿后通过；新浏览器测试误写weaknesses，类型检查拒绝，改用现有weakness字段；旧源码快照遗漏tailwind.css，从真实5aabca7补入后构建成功。浏览器首轮71通过/2失败：升级已完成但测试等待已消失的可选提示造成超时，改用实际加载事件及80已发布词状态验证；演示时钟夹具误取正式新版本号，改读固定演示夹具后原6次评分断言通过。修正均在测试/准备层，没有修改FSRS算法、存储或放宽断言来掩盖故障。原失败截图及完整trace保存在本地收件目录，不覆盖证据。

使用vercel:verification与React检查原则，按正式入口→IndexedDB事件→FSRS→备份→离线/版本更新收集证据，纯前端无服务器API。测试数据仅在专用浏览器上下文，不污染用户正式记录。不添加其他阶段功能。完整原始对话待导出。

| 本轮最终实际检查   | 报告                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| 178项单元/组件通过 | [unit](../competition/test-results/2026-10-26T01-32-18-531Z-unit.json)                                       |
| 类型检查通过       | [typecheck](../competition/test-results/2026-10-26T13-15-06-826Z-typecheck.json)                             |
| ESLint通过         | [lint](../competition/test-results/2026-10-26T13-17-57-027Z-lint.json)                                       |
| 标准生产构建通过   | [build](../competition/test-results/2026-10-26T01-51-38-665Z-build.json)，正式ZIP另经build:release构建并校验 |
| 73项Chromium通过   | [e2e](../competition/test-results/2026-10-26T04-21-37-533Z-e2e.json)                                         |
| 全项目格式通过     | [format](../competition/test-results/2026-10-26T13-24-50-845Z-format.json)                                   |

Git内容节点9447c6b（声明规则）与4aa1f4a（正式发布及打包）已保存。之后仅测试前提修复和材料整理，不改变已验收生产包运行时代码或ZIP。原始Prompt初次文本捕获末尾多一个换行，原文件/哈希保留；另补存官方消息精确原文，正文内容及本次真实决定完全一致，不据此生成新的审核决定或改写过去时间。末尾文档检查点不递归引用自身，最终工作区状态以检查点后实际检查为准。

测试修复与验收材料已提交4d962a3；正式ZIP仍是4aa1f4a对应的已验证运行时，未因纯测试/文档提交擅自改变文件。最后以Evidence-Checkpoint: phase078冻结文档，核对真实Git状态；本阶段到本地交付为止，不自动部署、推送或进入后续阶段。
