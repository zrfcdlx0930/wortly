# Wortly V3.0 Beta 1 发布记录

## 冻结范围

- 包版本 `3.0.0-beta.1`，版本标签 `v3.0.0-beta.1`。冻结分支 `codex/v3-beta1` 继承 `8a566e6`，包含 V3-10 本地候选 `wortly-v3-10-rc2` 以及随后完成的下拉、底栏与页面转场。原集成分支和省赛历史保留。
- 负责人确认 V3-10 人工最终验收完成，并在发布阶段确认全部语法课和题库可公开、纳入正式语法学习。语法内容沿用既有讲解和题目版本，进度与备份继续按模式保存。
- 负责人此前确认审核 3,800 个新增词条和 4,000 套双例句。Beta 1 正式词库纳入这批内容并保留原有 200 词的稳定 ID、判分数据和审核记录。第三方素材沿用原参考用途，生产 ZIP 不含教材或扫描件。
- 软件许可按锁文件和实际安装包核对，许可文本随生产包交付。

[负责人决定与协作留档](../competition/prompt-history/v3-beta1-release/work-summary.md) · [四级词汇来源与生产](../v3-vocabulary/production.md) · [语法书目和审阅稿](../v3-09b/README.md)

## Cloudflare Pages 站点与回滚

2026 年 12 月 8 日，目标域名返回 HTTP 200，安装清单显示 `wortly – Englisch lernen`，启动路径为 `/learn`。12 月 10 日，Windows curl 和 Node.js 复查均在 TLS 握手失败。Wrangler 未登录，浏览器控制台也停在登录页。生产项目归属、此前部署 ID 和回滚目标仍需从 Cloudflare 控制台核实。**Beta 1 本轮未部署。** [目标站点 wortly.pages.dev](https://wortly.pages.dev/)

1. 登录 [Cloudflare 控制台](https://dash.cloudflare.com/)，在 Workers & Pages 打开现有项目。核对生产域名确实属于 Wortly，记下当前生产 Deployment ID、专属 URL 和部署时间。
2. 使用本记录核对过的生产 ZIP 在同一项目创建 Preview，并运行 `npm run release:verify -- https://实际预览地址/`。核对中文首页、德语词卡、正式语法以及离线后重开。
3. 在同一项目用同一 ZIP 创建 Production。运行 `npm run release:verify -- https://wortly.pages.dev/`，并复核真实线上 SW 更新、旧进度、移动布局和离线。 [Cloudflare Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

需要回滚时，在 **Deployments** 找到已记录的上一笔成功生产部署，从菜单选择 **Rollback to this deployment**。已有用户通过应用更新切回，先导出各自模式的当前备份。如果旧版遇到新版数据库拒写或无法识别新增词汇与语法记录，应保留站点数据，重新部署兼容版本后继续。 [Cloudflare 回滚说明](https://developers.cloudflare.com/pages/configuration/rollbacks/)

## 检查和封包

构建源码为 `372bac17b3eec82df9e5ae17b93112f884721dc3`，构建标识 `wortly-v3.0.0-beta.1-3a0a801bdf`。版本标签指向包含验证证据的文档检查点。线上内容与源码构建对应关系可读生产包根目录的 `release-info.json`。

| 检查                         | 实际结果                                                                                                                                            |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vitest                       | 41 个测试文件、260 项通过。覆盖 200 个旧词身份与题目字段、四级词汇、例句数、语法判分与备份恢复                                                      |
| Playwright Chromium          | 143 项通过，开发样本预览的 A2、B1、B2 用例按生产配置跳过。通过实际旧 V1 静态包和 V3-02 的 v4 双库升级、缓存切换、旧标签写入保护、回退拒写与离线重开 |
| Windows Chrome / Edge        | 桌面专项 16 项通过，包括朋友包在两个浏览器中的实际 PWA 安装、独立窗口、离线重启及卸载。                                                             |
| 类型检查、ESLint、Vite、许可 | 全部通过。许可清单核对 546 个安装包及 27 份运行与 SW 许可原文。Vite 保留大分包提示及独立 `appearance-init.js` 脚本提示                              |
| 归档工具                     | 18 项通过，含真实本地 Git 钩子和文档检查点                                                                                                          |
| 精确生产包预览               | 34 个本机 HTTP 响应逐个符合 ZIP 文件哈希。390 px 下四级词量、双例句独立朗读入口、正式 B2 离线语法练习、演示进度隔离均通过                           |

[Chromium 原始输出](../competition/test-results/2026-12-10T13-07-17-601Z-e2e.log) · [执行元数据](../competition/test-results/2026-12-10T13-07-17-601Z-e2e.json) · [Windows Chrome / Edge 原始输出](../competition/test-results/2026-12-10T13-12-08-800Z-desktop.log) · [真实 v4 升级结果](verification/legacy-v4-upgrade.json) · [类型、单测及构建证据](verification/) · [实际 ZIP 浏览器验证](verification/beta-package-browser.json)

- **Cloudflare Pages 生产 ZIP**由 34 个静态文件组成，`index.html` 位于压缩包根目录。文件大小为 3,796,867 字节，SHA-256 为 `e4a967bc7707235b4cbc880516b5873b196508c00b2a6ae4c29dd22b88f9bd8f`。逐文件路径、许可、预缓存与 SHA-256 均已核对。对常见密钥和本地路径特征的扫描没有命中。 [生产 ZIP 清单](verification/production-manifest.json) · [独立压缩包审计](verification/beta-package-audit.json)
- **本地版本归档**包含冻结源码、相关项目与审核文档、旧版测试夹具、阶段证据及校验元数据。归档及生产 ZIP 的实际大小与哈希以本机生成的 `wortly-v3.0.0-beta.1-checksums.json` 为准。
- 仍待验证真实生产 HTTPS、真实账户侧部署与回滚、iOS／Android 真机、Safari、Firefox、macOS 和 Linux。Chromium 移动视口验证覆盖 320 px 和 390 px，设备本地德语声音有待实机听验。

## GitHub 与协作

远程默认分支为 `master`，发布前在线确认其提交为 `add847228776c212b2e0e20b6153138958e0597c`。Beta 1 基线是该提交的后代。负责人明确批准历史提交 `86db794` 和 `e82c8ab` 中共四处既有本机项目路径随 Git 历史公开。当前交接使用相对路径。 [GitHub 仓库](https://github.com/zrfcdlx0930/wortly) · [版本标签](https://github.com/zrfcdlx0930/wortly/tree/v3.0.0-beta.1)

单 Agent，子 Agent 0。现有归档包含本阶段原始任务及官方可见消息，完整原始对话和比赛协作录像状态见清单。 [证据索引](../competition/evidence-index.md) · [待手动导出清单](manual-export.md)
