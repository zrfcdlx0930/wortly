# 本地复验与后续生产

## 直接使用

打开 [Wortly 试听页](http://127.0.0.1:4254/)，选 A1 至 B2 的任一词，按行比较设备、Thorsten、Kerstin。点同一按钮会从头重播，切到另一行、换词、停止或页面进入后台会停止前一段。下方可在当前浏览器单独保存一个等级的一种音色，每级 15 条。清理按钮只删除当前来源的语音缓存。试听页本身需要本机服务；独立验收包内的 Wortly 保留了原有离线启动。

本机工作树内已有 .competition-local/audio/manifest.json 和相应 MP3。重新开机后在该工作树的 Windows PowerShell 运行 `node scripts/audio/lab.mjs`，保留窗口并打开上方地址。服务只监听 127.0.0.1，手机无法用它访问此电脑。

## 内容与重建

1. 使用 Node 24 和项目锁定依赖。执行 `node scripts/audio/plan.mjs`，从与发布脚本相同的目录组合逻辑生成 inventory.json 和 plan.json。前者列出所有文本，后者只选择四级各五词。单词用已有名词冠词，例句按现有基础和进阶顺序。每条有稳定 ID、slot、CEFR、内容版本、原文和 UTF-8 SHA-256。词库或例句原文变化会导致新键，运行时还要求文字完全匹配。
2. 本机 Windows Python 3.12 虚拟环境在 .competition-local/tts。重新创建时安装 piper-tts==1.9.1、onnxruntime==1.32.0、numpy==2.5.5 和 lameenc==1.9.0。模型来源为 [Thorsten](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/medium) 和 [Kerstin](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/kerstin/low)。将同名 .onnx 和 .onnx.json 放入 .competition-local 根目录，按 [记录](check.json) 核对两组模型和配置 SHA-256。移动分支可能有更新，哈希有变化时按新模型复听、复核来源许可。
3. 执行 `& .competition-local/tts/Scripts/python.exe scripts/audio/generate.py`。生成器仅接受 60 条试听清单，音频目录按音色模型、配置、引擎、编码器和配方产生版本号，文件按文本哈希命名。核对已有文件 SHA-256，损坏或缺失才重建，每项最多尝试三次。原子写文件和旁车元数据，最后一次性更换总清单。中途退出再运行相同命令。Piper 推理可能有随机差异，发布应以实际文件哈希锁定，若强制重制并替换已发布素材，提升配方版号再发布。
4. 运行试听页后在另一窗口执行 `node scripts/audio/check.mjs`，Windows Chrome 会解码全部样本，复查读写缓存和回退。音频文件、模型和 Python 环境均留在忽略区。Git 只保存代码、来源、日志与核验指标。复验机器需保留或重新取得相同模型，Git 检查点本身不包含音频。

## 词卡集成验收

普通构建没有默认候选声音。仅在单独 PowerShell 窗口执行以下命令，以 Thorsten 为例建立测试包。首次复验先启动上面的试听页，确保 .competition-local/listen/audio 已生成。

```powershell
$env:VITE_WORTLY_AUDIO_VOICE='de_DE-thorsten-medium'
& ./node_modules/.bin/vite.cmd build --outDir .competition-local/app-audio
Copy-Item -Recurse -LiteralPath .competition-local/listen/audio -Destination .competition-local/app-audio/audio
node scripts/audio/check-app.mjs
```

测试包按 ID 和位置找到记录，再比对实际发音原文，名词未揭示冠词时走原设备路径。音频有缓存则先校验，未命中再联网，读取失败或 8 秒未启动会切到已有设备德语 TTS。浏览器拒绝或设备缺音色时显示原因。每个请求持有取消操作，切换时终止 fetch、停止媒体、释放 Blob URL。尚未接入的词保持设备朗读，演示夹具 ID 与正式 ID 分开。语音缓存和学习库独立，备份中不含音频。

## 缓存边界和生产顺序

- 浏览器只缓存用户播放或明确选择下载的内容。按等级保存前读取 storage.estimate() 粗估余量；无法写入时单次播放仍可用，批量保存会提示未完成。浏览器按来源管理配额，主动清理或空间紧张时可能逐出数据，不能承诺永久离线。全量前应测实际 Cache Storage 开销，下载时显示资源体积，支持暂停、续传和分级删除，淘汰没有活跃清单引用的旧版文件。 [浏览器配额与逐出](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- 负责人先确定候选音色，完成德语听审和输出许可核查。抽查每个等级的难词，在实际 iPhone Safari、微信和 Android Chrome 上听两套音色及原设备声音。重点检查异步加载后首次播放手势限制、静音设置、后台恢复、断网和长句切换。
- 获得下一轮授权后，再扩展样本限制并按等级、音色分片。冻结来源、许可文本、模型哈希和发音例外表。用 inventory.json 计算差异，只生成新文本或配方变动项，保留失败清单。当前重复使用的是文本级完全相同内容。若使用特定语境的读音例外，把例外参数加入合成键。全量校验清单到文件的一一对应、哈希、可解码、非静音、时长异常和人工抽查。
- 线上发布另行授权。采用版本化目录与清单，选择分级分片加载以免将完整目录放进启动脚本。上传后核验哈希、跨域、旧缓存及回退，再切换清单。保留上一个版本直到离线客户端更新。新词条沿相同流程处理，词条 ID、学习进度和 FSRS 均独立于音频版本。
