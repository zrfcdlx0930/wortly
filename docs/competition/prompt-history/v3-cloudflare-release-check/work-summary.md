# Cloudflare Pages 德语生产包核对

## 意图与范围

用户确认 Wortly 供学习德语，要求纠正前次线上识别英语的问题，并为下一次 Cloudflare Pages 上传防错。本轮修订正式打包和手动部署验收，保留现有词库及其发布状态。Cloudflare 项目归属及生产部署记录待账号侧核对。

## Bug 与修正

- 在 Windows 实查旧公开地址，网页文本使用德语，返回的应用清单却以「wortly – Englisch lernen」为名，起始路径为 `/learn`。与本地德语应用的首页及安装清单不一致。README 原有「在线体验」直达链接改为线上入口核对说明。
- 正式打包继续复用已有分发校验，并校验实际首页标题、首页语言和清单语言；保留正式版及朋友版的安装身份和启动路径规则。每次打包写入独立目录，避免复用目录中的旧文件进入新 ZIP。
- 新增 `npm run release:verify`，对照本地成功构建记录校验 ZIP 哈希。带站点首页地址时只读获取首页、应用清单、版本文件、Service Worker 和入口脚本，对照同一份包的文件哈希。上传手册要求控制台确认项目和域名，先核对预览，再将同一 ZIP 用于生产并复核实际访问地址。 [上传与验收说明](../../../public-release/cloudflare-upload.md)
- 从本地 V3 集成点 `d7e705e` 建立 `codex/v3-cloudflare-release-check`。本轮未上传、部署、推送、变更域名或更改词库。单 Agent，子 Agent 0。模型名、Token 和调用次数未知。当前可见消息用 Codex 桌面官方读取能力保存，完整对话待手动导出。

## 实际验证

- Windows PowerShell、Node.js 24.20.0、npm 11.19.0。运行 `npm test -- tests/release-package.test.mjs --reporter=verbose`，4 项通过，覆盖标准/朋友包身份、错误语言和对应线上资源的通过与拒绝。修改范围内的 ESLint、Prettier 和 Git 差异检查均通过。
- `npm run build:release` 和 `npm run release:verify` 通过。真实 ZIP 根目录应用清单为「Wortly · 德语词汇学习」，`lang` 是 `zh-CN`，`id` 和 `start_url` 均为 `./`。ZIP 文件名集合与生成记录一致，正式词库为 200 词。构建仍有既有分包体积和 appearance-init.js 提示。
- 对旧公开地址运行 `npm run release:verify -- https://wortly.pages.dev/`，本地 ZIP 通过，线上应用清单哈希不匹配，命令以退出码 1 拒绝。真实 Cloudflare 预览和生产部署成功的路径待下次上传时核验。
- 从修正提交 `c539bba` 重新生成正式测试 ZIP，构建标识 `wortly-v2.1.0-cd5c467adb`。解开 ZIP 逐项核对清单，31 个文件哈希一致。ZIP 的 SHA-256 为 `6163d1012dd1efb8d59cbb5e22b0c24ee33ee78a76e395022b170a8b0ba37c1a`。
