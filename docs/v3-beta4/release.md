# Wortly V3.0 Beta 4

2026-12-14 · [正式网站](https://wortly.zrfcdlx.ccwu.cc/) · [原地址](https://weathered-base-ac5f.lzr13129794515.workers.dev/) · [直接试听 Apfel](https://wortly.zrfcdlx.ccwu.cc/#/words/wl-0001)

本次发布包含四级独立新词会话、切级续做、跨级复习等级提示、共享目标、卡背朗读键点击修复及设备德语回退。语音采用负责人选定的 Piper Kerstin low。两个网址各自保存本机学习记录，请沿用原网址。旧页面出现更新提示后点「更新」。

## 内容与技术验证

- 源码提交 `046f016`，生产构建 `wortly-v3.0.0-beta.4-6ab0ea06e0`。发布 ZIP 共 13,892 个文件，244,295,193 字节。全包逐文件 SHA-256、大小和 ZIP 文件列表核对通过。 [构建记录](package.json)
- 4,000 个单词、8,000 条德语例句和 1,881 个隐藏冠词的正面读音。去重后 13,859 个 MP3，共 235,395,360 字节。Windows Chrome 解码全库并检查非静音，约 8 小时 10 分钟。 [解码结果](decode.json)
- 使用第二阶段同一 Kerstin 模型和环境。只在本机生成，没有购买云端合成。音频独立存放于 Worker 静态资源，按需加载，未纳入开屏预缓存或 Git 历史。 [音色溯源与说明](../../public/licenses/kerstin.txt)
- Kerstin 训练集为 CC0，其 Ryan 基模数据标注 CC BY-NC-SA 4.0。出于对来源链的考虑，合成范读按署名、非商业、相同方式共享提供。模型卡描述训练数据，生成内容的法律适用性仍有不确定性。 [Kerstin](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/kerstin/low/MODEL_CARD) · [Ryan](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ryan/low/MODEL_CARD) · [Piper 许可说明](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md)
- Windows 全量单测 262 项通过，修订后另跑 14 项设备朗读测试。类型检查、ESLint、许可和构建通过。最终 Chromium 149 项通过，3 项本机演示样本按配置跳过。实测旧 SW、v4 双库升级、Beta 3 备份和四级会话离线重开。 [完整回归](../competition/test-results/2026-12-14T05-33-08-465Z-e2e.log)
- 预览核对了 40 个响应和离线重播、切级。正式站点两个网址分别通过 Chrome 核对入口分块、单词及两条例句的 MP3 路径、响应和播放状态。正式网址冷启动测试曾遇到网络超时，断网重播结果取自同构建预览。iPhone 微信与 Safari 和 Android 真机听感仍待反馈。 [预览记录](preview-beta4.json) · [正式网址](play0.json) · [原网址](play1.json)

## 重建与回退

执行第二阶段的 [环境准备](audio/production.md)，运行 `node scripts/audio/plan.mjs`。仅需 Kerstin 模型及配置，先按样本记录核对哈希。依次执行 `python scripts/audio/generate.py --kerstin --shard N`，N 为 0 到 3。相同内容按哈希分片，生成后运行 `npm run build:release`、`npm run release:verify`。保留产生本次发布的四份分片索引及音频以便字节级恢复，重新合成可能有细微差异。普通开发构建仍可使用设备语音。

Worker 的上一个版本为 Beta 3。Beta 4 使用 IndexedDB v6，已升级的设备会拒绝旧应用访问，优先恢复兼容 v6 的 Beta 4 构建并修正故障。保留原库及导出的备份。 [实际部署版本及回退标识](production.json)
