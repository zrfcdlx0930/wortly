# Wortly V2.0正式发布候选

## 本轮范围

保全原master工作树的材料，在独立工作树创建codex/v2-release-2.0.0，从master快进整合已验收的codex/v2-release-audit。master及原材料保留原状，不自动推送、部署或改动产品功能。

版本为2.0.0；应用、词库、存储、FSRS、UI与审查候选逐文件一致。本轮新增文件仅为材料保护、真实验证与发布证据。

## 材料保护

复制原master全部14个未提交文件、整个submission目录及桌面既有提交资料目录，共76个文件；保留相对目录。私有副本在原master和发布工作树以外，复制后逐文件核对SHA256。原文件未移动。公开清单见materials-protection.json；私有绝对路径、原始diff仅保存在本地备份，不进入公开仓库。

未提交文件的逐项用途见materials-inventory.md。首次展示PPT及正式视频与原PDF/AI证据均保留，不加入网站ZIP或本轮源码提交。

## 发布顺序（本轮只完成候选准备）

1. 从每个实际使用的浏览器/设备，在原站设置导出正式JSON；使用过演示时另导出演示JSON。备份保存在用户自己控制的位置。
2. 本地复核发布候选的2.0.0、80 published、8主题、sourceCommit及SHA256。网站ZIP根直接包含index.html、sw.js、manifest.webmanifest、assets等静态文件。
3. 用户确认上线后，再处理master材料的归档归属。不要将master旧stages.json覆盖新的证据索引；原未提交PPT工作保留在私有备份与原工作树。可以从干净的发布工作树将已批准的发布HEAD以普通push更新远程master，保留全部历史。先读取远程，只有仍是发布HEAD祖先时继续，不使用force。
4. 可在最终批准的内容提交上新建v2.0.0标签；标签已存在时先核对，禁止移动。GitHub为zrfcdlx0930/wortly，GitHub同步和网站更新分开执行。
5. 负责人本轮确认现有Cloudflare配置仍为Pages项目wortly、Direct Upload、正式域名wortly.pages.dev。到该既有项目创建Production部署，上传本轮标准网站ZIP，不创建新项目，不上传源码包。当前环境未登录后台，配置依据为负责人确认及仓库部署记录。
6. 上线后核对release-info.json的版本与sourceCommit，等待应用更新提示再刷新；保留站点存储。实际旧用户比较备份前后的进度、FSRS due、未完成会话，导出V2备份后检查词性记录；缓存完成后断网重新打开并继续学习/复习。

## 数据与回退

线上旧版DB3，候选DB4；正式与演示库名保持，各自独立升级。旧format1/storage3备份支持恢复，词性为空；新format2/storage4备份含词性事件及未完成会话。完整恢复会覆盖目标模式数据，需按预览确认。外观选择保存在LocalStorage，不随学习JSON跨浏览器迁移。

用户一旦升级到DB4，不能直接回滚原V1网站。Cloudflare部署回滚只改变静态资源，不会降级本机数据库。故障时保留DB4，使用已验证的DB4兼容V2包恢复，或发布同样兼容的前向修复版本；不删除数据库、不重建空库、不把版本改回3。若部署失败而原站尚未切换，保留原部署并重试上传候选。若可能已有用户升级，则按DB4用户已存在处理。

Safari、Firefox、真实手机及原生安装升级仍需人工验收；本轮重新执行的具体测试结果以verification.md及原始日志为准。
