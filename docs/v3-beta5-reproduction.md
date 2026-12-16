# Beta 5 复现已发布的站点 ZIP

环境：Node.js 24+、npm、Git 和 curl。基于公开标签 `v3.0.0-beta.5`（`a01a2c89e48c774d2aaae23843eae500ca06fb1d`），在全新检出中加入本补丁的校验脚本。不要用 GitHub 自动生成的源码 ZIP 代替克隆，发布脚本需要 Git 历史和时间。

```sh
git clone --branch v3.0.0-beta.5 https://github.com/zrfcdlx0930/wortly.git
cd wortly
# 将本补丁应用到检出副本后：
npm ci --no-audit --no-fund
node scripts/verify-beta5-rebuild.mjs --inputs
npm run build:release
npm run release:verify
node scripts/verify-beta5-rebuild.mjs
```

素材下载中断时，保留 `.competition-local/kerstin.zip.part`，重新运行带 `--inputs` 的命令从原位置继续。素材哈希不符时停止，绝不用于构建。已下载并验证过的 `kerstin.zip` 可重复利用。

原始构建会重建代码、音频和离线资源。不同环境里的 Workbox 可能按不同顺序输出同一份预缓存清单。校验脚本只按 Beta 5 已发布的 URL 顺序重排本次清单，不替换内容或修订值，不改动原始构建，并保留版本对应的源码提交及 ZIP 时间。只有整个 ZIP 的 SHA-256 与 [已发布附件](https://github.com/zrfcdlx0930/wortly/releases/tag/v3.0.0-beta.5) 完全一致时才输出 `.competition-local/releases/wortly-v3.0.0-beta.5-b0a041d297-verified.zip`：

```text
dd33c1f2854f6eb2d94bb37c6c542f30ba47897884232114dbf9eb196805ebb2
```

仅验证已发布的 Beta 5，不改标签，不重新上传、合成或部署。
