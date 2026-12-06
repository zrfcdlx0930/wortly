# 在 Cloudflare Pages 更新 Wortly 德语学习版

当前 `wortly.pages.dev` 曾返回名为「wortly – Englisch lernen」的应用。上传前在 Cloudflare 控制台选定自己管理的 Wortly Pages 项目，核对它的生产域名。能打开同名网页只能说明这个公开地址有响应。

## 生成并验证上传包

在 Wortly 仓库根目录用 Windows PowerShell 执行以下两条命令。每条命令成功后再执行下一条。

```powershell
npm run build:release
npm run release:verify
```

使用命令输出的 ZIP 路径。打包会检查首页标题为「Wortly · 德语词汇学习」，首页及应用清单语言为 `zh-CN`，并核对正式版安装身份和启动路径。每次成功打包生成独立目录，校验命令按 `.competition-local/releases/release-check.json` 核对 ZIP 的 SHA-256。

## 先核对预览，再更新生产

1. 在现有德语应用里导出正式学习备份。使用过演示的话，从演示设置单独导出。
2. 在 Cloudflare Workers & Pages 打开已核对的 Pages 项目。用 Direct Upload 新建 **Preview** 部署，上传刚验证的生产 ZIP。 [Cloudflare Direct Upload 文档](https://developers.cloudflare.com/pages/get-started/direct-upload/)
3. 复制控制台给出的预览首页地址，执行下面的命令。把示例地址换成实际地址。命令会比对线上首页、应用清单、版本文件、Service Worker 和应用入口脚本的哈希。验证通过后，用无痕窗口打开预览，确认首页和词卡显示德语词及中文释义。

   ```powershell
   npm run release:verify -- https://your-preview.pages.dev/
   ```

4. 在同一个 Pages 项目新建 **Production** 部署，上传同一份 ZIP。用生产首页地址再运行一次 `release:verify`，并在浏览器核对德语词卡和原有学习进度。
5. 如果生产核对失败，先从控制台核对项目、生产域名和本次部署记录。恢复已确认的上一个德语版本后再排查。已有 PWA 等待应用内更新提示，学习数据留在原站点来源。
