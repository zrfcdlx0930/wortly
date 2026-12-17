# Wortly Atlas · Beta 5 语音修订 1

[官网](https://wortly.zrfcdlx.ccwu.cc/) · [原地址](https://weathered-base-ac5f.lzr13129794515.workers.dev/) · [公开发布页](https://github.com/zrfcdlx0930/wortly/releases/tag/v3.0.0-beta.5-audio.1) · [独立 Windows 构建](https://github.com/zrfcdlx0930/wortly/actions/runs/50025574469)

## 评委直接体验

下载 [完整站点 ZIP，约 261 MB](https://github.com/zrfcdlx0930/wortly/releases/download/v3.0.0-beta.5-audio.1/wortly-v3.0.0-beta.5-audio-4702d24fbad7.zip)。解压后，在含 index.html 的目录运行 `python -m http.server 8080 --bind 127.0.0.1`，打开 [本地站点](http://127.0.0.1:8080/)。安装了 Python 的 Windows 也可用 `py -m http.server 8080 --bind 127.0.0.1`。保留本机服务器运行，断开外网仍可按需加载本地 MP3。若关闭服务器，仅浏览器已缓存的资源和听过的音频可用。

## 从源码复现

在 Windows 使用 Git、Node.js 24.20.0 与 npm。在空目录下执行以下命令。

```powershell
git clone --branch v3.0.0-beta.5-audio.1 https://github.com/zrfcdlx0930/wortly.git
cd wortly
npm ci --no-audit --no-fund
npm run build:release
npm run release:verify
npm run preview -- --port 4173 --strictPort
```

打开 [本机预览](http://127.0.0.1:4173/)。构建记录为 `.competition-local/releases/release-check.json`。目录和文件名的随机后缀用于隔离不同构建，ZIP 内部内容保持一致。复现提交为 `387972d735121589d59912d44bf1be11df638b52`。完整 ZIP 共 260,867,881 字节，SHA-256 为

```text
3da5489afc6f1524ec4d15cfe7d17c5d40aa1ec8bbe9b912dd080fdc8506104e
```

首次构建自动通过 Node HTTPS 分片下载素材。中断时保留 .competition-local 并重跑构建。不能访问 GitHub 时，手动将这两份文件放入源码根目录下的 .competition-local 文件夹。

| 素材 | 本地文件名 | 大小 |
| --- | --- | ---: |
| [基础包](https://github.com/zrfcdlx0930/wortly/releases/download/v3.0.0-beta.4/wortly-kerstin-beta4-inputs.zip) | kerstin.zip | 249,340,961 字节 |
| [增量包](https://github.com/zrfcdlx0930/wortly/releases/download/v3.0.0-beta.5-audio.1/kerstin-hotfix.zip) | kerstin-hotfix.zip | 18,257,754 字节 |

两份 ZIP 均先核对完整哈希。基础包保留四份分片和原始 MP3，增量包包含 2,001 段修订读音、官网索引和署名。依赖与两个 ZIP 备齐即可离线构建。无需本机安装 Piper、下载语音模型或重新合成。音频遵循 [Kerstin 来源与许可](../../public/licenses/kerstin.txt)。

仅体验开发版可在 npm ci 后运行 `npm run dev`。开发服务器通过同源代理访问官网 Kerstin，可用环境变量 WORTLY_AUDIO_ORIGIN 指向同布局的音频站点。首次使用需要联网，设备语音回退仍然可用。

## 版本与验证

官网标识为 `wortly-v3.0.0-beta.5-audio-4702d24fbad7`。保留官网 [版本元数据](live-info.json) 中记录的原始应用提交 a01a2c8 和修订时间，构建报告另记复现工具提交。官网已是目标版本，未重复部署。离线清单只规范排列顺序，按 [33 项官网资源哈希](live-files.json) 逐一核对。应用内容变化时需要另立版本。

- [修订版附件](revision-assets.json) 与 [旧版附件](assets.json) 分开归档。新版本保留基础包 13,859 段，增加 2,001 段，站点共 15,860 个 MP3，13,881 个播放槽位。只有当前索引对应的音频会被使用。
- [本机构建及远端验证](verification.json)。262 项单测通过。两个正式域名的非音频文件及音频抽样验证通过。新检出开发服务器与 Chrome 官网范读均已实测，官网刷新后断网重播成功。未逐条人工听审。
- GitHub Actions 在独立 Windows 环境从公开标签检出，自动获取两份素材。只有生成 ZIP 的 SHA-256 与本地记录一致才上传附件。完整 ZIP 与素材包都不放入 Git 历史。
- [历史版本复现](../v3-beta5-reproduction.md) · [本阶段协作记录](../competition/prompt-history/v3-beta5/work-summary.md)。
