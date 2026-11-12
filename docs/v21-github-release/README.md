# V2.1 GitHub发布与Cloudflare包交接

本轮仅将已人工验收的V2.1整合并推送master；网站由负责人稍后在现有Cloudflare Pages项目wortly进行Direct Upload。不创建新项目、不部署Workers、不改域名或已提交材料。

安全/保护检查见preflight.json及security-scan.json。原材料工作区14文件、材料分支5个删除状态及76文件备份原样保留。本轮无新增成品材料进入推送；既有公开历史不重写。

沿用已经CRC/解压/逐文件哈希验证且人工验收通过的V2.1 ZIP：`.competition-local/releases/wortly-v2.1.0-1335566c91.zip`，1,952,606字节，SHA256 `827b98567854760459cad1ca355286424a1657b4cccd61d82999b8ab64b6f72a`。

包内sourceCommit保留真实构建提交d8a4dea。最终master继承该提交；对全部网站构建输入逐项确认零差异，README及发布证据的后续提交不影响网站内容，所以不重新生成或篡改验收包。

推送后的真实回执存于本地忽略目录`.competition-local/inbox/v21-github-push-result.json`，实际目标以远程master的Git SHA为准；本文件不提前声明推送成功，也不通过无限文档提交追逐自身哈希。

手动上传：Cloudflare控制台 → Workers & Pages → Pages项目wortly → 创建新的生产部署/上传资源 → 上传上述网站ZIP → 确认生产环境并部署。完成后打开https://wortly.pages.dev/，使用应用的更新提示刷新，确认200词；保留原站点数据，不通过清空数据更新。
