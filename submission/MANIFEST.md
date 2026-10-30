# Wortly预指导材料说明

状态：**非最终完整版，待补视频与完整原始对话证据**。个人参赛，广东理工学院，指导老师暂无；姓名由本人填表，不推测。

业务基线为936b7642cf41e3949d8d3220d1b4954d1f6dc655。当前UI保留d70f413原布局，只恢复普鲁士蓝；80词、学习、FSRS、IndexedDB与PWA业务未在材料任务中改动。材料文档的新提交在Git中单独保留。

| 文件/目录                                               | 用途与真实来源                                                              |
| ------------------------------------------------------- | --------------------------------------------------------------------------- |
| Wortly-作品介绍.pdf                                     | 3页，面向评委介绍产品与优势，覆盖七项并含真实截图                           |
| Wortly-技术文档.pdf                                     | 6页，说明架构、意图控制、可靠性、真实修复与复现                             |
| materials-source.json                                   | 两PDF主要内容源，排版由生成器控制；它不是历史对话                           |
| tools/generate_materials.py                             | 使用本机ReportLab和Windows中文字体生成PDF，字体子集嵌入，不分发原始字体文件 |
| Wortly-演示视频脚本.md                                  | 约7分钟拍摄计划，140秒协作段；尚无视频成品                                  |
| evidence/git-evolution.md / git-log.txt                 | 从实际Git日志提取，含真实哈希和代码位置                                     |
| evidence/ai-collaboration-index.md                      | 三个核心候选的来源和缺口，未称完整链已达标                                  |
| evidence/ai-dialogues/                                  | 仅已有原始任务与有限消息快照的原样副本，来源/SHA见dialogue-sources.json     |
| evidence/screenshots/ / screenshots.json                | 14张当前干净构建实际截图、路由和哈希；统计来自隔离临时测试浏览器            |
| evidence/architecture.svg                               | 依据代码分层绘制的架构图，不是应用截图或外部素材                            |
| evidence/project-audit.json                             | 实际栈、词库数量、版本、源哈希与历史测试匹配核查                            |
| evidence/reproduction.json / reproduce-*.log            | 本轮干净目录npm安装/构建的时间、输出和退出码                                |
| evidence/online-access.json                             | 负责人提供的网址经独立浏览器核验200；线上仍旧配色，具体Git版本未知          |
| evidence/pdf-structure-check.json / pdf-validation.json | 页数/章节/字体/文字与渲染检查，结构检查不能替代视觉检查                     |
| CHECKLIST.md                                            | 已完成、待补充及本人提交动作                                                |

## ZIP交付结构与使用

最终ZIP保存在仓库忽略目录`.competition-local/releases/`，命名含“预指导-非最终完整版”。不把ZIP提交进自身Git历史，避免递归打包。包内结构为：

```text
开始阅读.md
project/                 # 便捷源码导出，含submission材料与业务运行资源
history/wortly-history.bundle  # 完整真实Git对象与提交，可克隆恢复完整仓库
VALIDATION.json          # 文件清单与生成时验证口径
```

便捷导出排除node_modules、dist、测试缓存、私有收件目录和历史文档PNG重复副本；应用图标/字体许可/运行所需内容与当前截图保留。完整历史截图和源码可从bundle克隆恢复，不把导出目录误称完整Git工作树。project中的README说明安装、启动和恢复历史。

Git bundle保留正式分支和标签的完整提交，排除开发工具内部自动快照引用；不读取内部快照内容，不把临时快照当作正式开发提交。没有改写原有Git历史。

ZIP自身最终SHA写在旁边校验文件与验证报告里，不把自身哈希递归放进自身。封包与解压工具不上传、不配置远程、不读取个人浏览器或凭据。第三方依赖许可原文保留；包内不含API Key、Token、Cookie、账号配置或整个Codex聊天存储。

工具的--final只表示“本轮定版封包”，不是赛事最终作品；包名和内部状态仍为非最终完整版，videoPresent和completePromptChainsConfirmed继续为false。封包原生解压采用本轮已验证的PowerShell7，未自动安装系统工具。

## 本轮验证与仍缺材料

历史190/82测试标注为2026-10-28引用，并核对65个业务源文件哈希，不冒充本轮重跑。新执行干净复现及截图流程，业务未改。表单链接由任务书提供，本环境网页读取未成功，七项按任务书转录；本人提交前核对动态表单。

待补：5-8分钟MP4、至少两分钟真实AI协作素材、三个完整原始对话链、远程仓库评审权限、网盘链接及本人提交回执。本轮PDF/ZIP不代表最终省赛已交付，也不代签人工语言审核或使用权保证。

本轮资料同步仅更新截图、配色、版本及真实验证记录，两PDF已按负责人反馈整体改写为3/6页。负责人已声明录制三组真实AI协作视频，未在本仓库核验路径/时长/完整覆盖，本轮没有覆盖这些视频；正式5-8分钟成片由本人后续录制。GitHub首次公开/push和Cloudflare部署前仍分别等待确认，材料包不是网站部署包。
