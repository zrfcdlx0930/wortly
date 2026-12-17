# 历史站点 ZIP 复现

最新官网请使用 [Beta 5 语音修订版](v3-beta5/README.md)。下列步骤用于历史原包。请在全新的完整克隆中操作，使用 Node.js 24.20.0、npm、Git。历史版本的发布哈希见 [附件记录](v3-beta5/assets.json)。

## 原始 Beta 5

先在当前 master 下载基础素材，避免旧版 curl 在部分 Windows 环境中出现证书吊销检查错误。然后切换到 Dot 的复现提交。它包含旧版预缓存顺序校验器，原 Beta 5 标签没有该脚本。

```powershell
git clone https://github.com/zrfcdlx0930/wortly.git
cd wortly
npm ci --no-audit --no-fund
node scripts/verify-beta5-rebuild.mjs --inputs
git switch --detach 64d4418b1b9ec0df1cb25336d96ce41b2fc6ca42
npm ci --no-audit --no-fund
npm run build:release
npm run release:verify
node scripts/verify-beta5-rebuild.mjs
```

旧版 Workbox 清单顺序可能变化。最后一条命令校验资源、排列清单并核对完整 ZIP，输出 `.competition-local/releases/wortly-v3.0.0-beta.5-b0a041d297-verified.zip`，SHA-256 为 `dd33c1f2854f6eb2d94bb37c6c542f30ba47897884232114dbf9eb196805ebb2`。

## 原始 Beta 4

在另一份完整克隆的当前 master 上执行 `npm ci`，再执行 `node docs/v3-beta5/rebuild-beta4.mjs`。需要 tar 和历史提交 046f016。脚本在独立目录编译原始代码，复用基础音频，以原发布元数据、ZIP 日期和预缓存顺序还原文件，检查 SHA-256 为 `b64f99d3cec4305dcb09e1fed768690dee444557c29c3e331922efd387da1a42`。