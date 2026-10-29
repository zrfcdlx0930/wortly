# Wortly参赛公开与线上更新计划

本轮允许本地检查、恢复普鲁士蓝、README和材料同步、测试与真实Git提交。原首页/词库/学习/记录布局、80词、FSRS、IndexedDB、备份和隔离逻辑保持。

## 确认节点1：GitHub

- 已连接账号候选：zrfcdlx0930，需负责人确认。
- 当前本地master，无remote；连接器可访问列表未发现wortly，不能把预期地址称已创建。
- 拟仓库：wortly，Public；拟推送master的本轮收尾提交，准确哈希在准备完成后报告。
- 公开范围含源码、测试、真实Git历史与已有比赛证据。历史邮箱和路径残留见security-review.md，需明确接受或先另行处理。
- 创建仓库/push前必须暂停确认，不使用API重新拼接提交代替原历史，不force push。

## 确认节点2：Cloudflare

- 唯一目标：现有Pages项目wortly，正式网址https://wortly.pages.dev/。
- 当前未发现可直接使用的wrangler或Cloudflare环境授权，本轮先生成只含生产静态资源的Direct Upload ZIP；不是参赛源码ZIP。
- 无论GitHub是否推送，Direct Upload站点不会自动更新；实际部署前报告对应commit/产物/网址并单独确认，或由负责人按说明手动上传。
- 不新建Pages项目，不部署Workers，不改变域名，不清理浏览器站点数据。

## 当前状态

本地颜色恢复/回归/资料同步进行中；GitHub未创建未push，Cloudflare未更新，不能将本地通过写为线上通过。三组已有录屏保留，正式5-8分钟演示视频由负责人后续制作。
