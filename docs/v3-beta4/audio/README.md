# Wortly 德语语音库选型与试听

2026-12-14 · Beta 4 第二阶段 · 本地评估

[打开试听页](http://127.0.0.1:4254/) · [浏览器与音频实测](check.json) · [词卡接入](app-check.json) · [触控模拟](mobile.json) · [生产与恢复流程](production.md)

建议先听 **Thorsten medium**，再听 **Kerstin low**。前者为 22,050 Hz，后者为 16,000 Hz，两个都是单人 de-DE 模型。两套各 60 条 MP3 已实际生成。优先试听 Thorsten 的理由是采样率和来源记录，最终选择取决于负责人听感及输出许可。若两者都不能胜任，下一项建议经授权抽听 Amazon Polly 的 Vicki、Daniel，原因是服务方明确覆盖音频存储、缓存和再分发。

## 怎么听

每一行依次点设备、Thorsten、Kerstin，可随时切换、停止或重复。若提示切至设备朗读，当前结果应剔除。对每种声音分别记录读错、漏读、词尾含混、重音或断句异常。单词和例句分开判断，错误应记录词条、例句位置和声音。以下 20 词均取自现有目录，每词两条例句。

| 等级 | 选词                                                                            | 建议核对                                 |
| ---- | ------------------------------------------------------------------------------- | ---------------------------------------- |
| A1   | Apfel、Straße、schön、Frühstück、aufstehen                                      | 冠词、Äpfel、ß、ö、ü、可分动词及句末 auf |
| A2   | Umzug、Ermäßigung、Krankenhaus、aufpassen、vereinbaren                          | 问句上扬、感叹句、分离前缀和复合词       |
| B1   | Voraussetzung、zuverlässig、zustimmen、aussprechen、überhaupt                   | 重音、ich 音、从句停顿、句末动词         |
| B2   | Umsetzung、beeinträchtigen、Entwicklungspotenzial、präzisieren、verhältnismäßig | 原体验者场景、长词与复杂从句、疑问语调   |

目前仅有音频工程和播放验证。所有听感、重音准确性及母语者判断均待人工核验。云服务未开户、未送入项目文本，也没有产生调用费。

## 费用、能力和授权核查

比较采用美元，一套音色按去重后 442,474 个 Unicode 字符的纯文本估算。服务自身的计量、输入标记、舍入和重试会改变账单。免费额度取决于账户状态及当月余量。下列链接均为本次查阅的官方资料。

| 方案         | 输出、限制和维护                                                                                                                  | 预算和使用范围                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Piper        | 本机 CPU 离线生成。固定模型和合成参数即可按内容增量重建。当前引擎 GPL-3.0-or-later，独立 Python 工具运行，浏览器只接收 MP3。      | 无按字符服务费，电脑时间、电力和审核另计。两份模型卡的数据集均标 CC0。Thorsten medium 记载 CC0 的 rdh 基模，Kerstin low 记载 Ryan 微调来源。数据集字段不能直接确立成品语音包的长期商用、公开下载及转授权范围，均标 pending。发布前留存模型版本、基模链和输出使用依据。 [引擎](https://github.com/OHF-Voice/piper1-gpl) · [Thorsten](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/thorsten/medium/MODEL_CARD) · [Kerstin](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/kerstin/low/MODEL_CARD)                                             |
| Azure Neural | 德国音色 Katja、Conrad。实时 F0 每 60 秒 20 笔，S0 批量每作业至多 10,000 输入，需至少两批。维护时要固定区域、音色和 SSML。        | 价格页 Neural 免费栏每月 50 万字符，动态 S0 单价显示占位符，正式预算为区域百万字符价 × 0.442474。条款明确给付费层预设神经音色输出商业使用权，免费层不作为发行依据。独立素材库转授权待核。 [音色](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support) · [配额](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits) · [定价](https://azure.microsoft.com/en-us/pricing/details/speech/) · [条款](https://www.microsoft.com/licensing/terms/en-US/productoffering/MicrosoftAzure/allprograms) |
| Google Cloud | de-DE-Neural2-G/H。每次 5,000 字节，Neural2 每项目每分钟 1,000 次。按独立文件提交约需 12 分钟配额窗口，实际耗时另测。             | Neural2 每月前 100 万字符免费，超出按 $16/百万，完整计费约 $7.08。官方允许合规用于应用和媒体，单独再授权、永久开放下载未核实。 [音色](https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types) · [价格](https://cloud.google.com/text-to-speech/pricing) · [配额和使用](https://docs.cloud.google.com/text-to-speech/quotas)                                                                                                                                                                                                                                  |
| Amazon Polly | de-DE Vicki、Daniel 支持 Neural，可用 SSML 和发音词典。同步默认 8 TPS，按每文件一次约 25 分钟配额时间，异步任务也需限速。         | Neural $16/百万，约 $7.08。价格页列出首 12 个月每月 100 万神经字符，并列明 2025-07-15 起新客户积分规则，实际资格按账号核对。官方明确支持输出保存、重播、缓存与再分发，无重播合成费。 [语音表](https://docs.aws.amazon.com/polly/latest/dg/available-voices.html) · [配额](https://docs.aws.amazon.com/polly/latest/dg/limits.html) · [价格](https://aws.amazon.com/polly/pricing/) · [再分发](https://aws.amazon.com/polly/)                                                                                                                                                  |
| ElevenLabs   | Multilingual v2 支持德语，须试听确认德国口音，单次 10,000 字符。每份用同一 voice ID 和模型，按订阅限制控制并发。                  | API 标示 $0.08/千字符，约 $35.40，套餐另计。创作免费版每月 10,000 积分，非商业分享需署名。付费期生成且符合条款的非 Beta 内容可持续商用；素材包转授权另核。 [API 价格](https://elevenlabs.io/pricing/api) · [套餐](https://elevenlabs.io/pricing) · [语言](https://elevenlabs.io/docs/help-center/other/what-languages-do-you-support) · [输出权利](https://help.elevenlabs.io/hc/en-us/articles/13313564601361-Can-I-publish-the-content-I-generate-on-the-platform)                                                                                                          |
| OpenAI       | GPT-4o mini TTS 可指示口音与语调，支持德语，非专门 de-DE 音色。模型页标记 Deprecated，单次上限 2,000 输入 token，需考虑替换成本。 | 每百万文本输入 token $0.60、每百万音频输出 token $12，免费层不支持。没有真实 token 用量，无法给出可靠总价。协议约定在法律允许范围内客户拥有输出，需清楚披露 AI 语音。 [模型](https://developers.openai.com/api/docs/models/gpt-4o-mini-tts) · [指南](https://platform.openai.com/docs/guides/text-to-speech) · [协议](https://openai.com/policies/services-agreement/)                                                                                                                                                                                                        |

## 真实体积和时长

正式目录共 4,000 个稳定 ID。单词 42,152 字符，基础例句 110,720，进阶例句 290,122，合计 442,994。最大片段 135 个 UTF-8 字节。跨位置文本去重后 11,978 个文件。名词按显示冠词的版本计，隐藏冠词时沿用设备朗读，避免在测试前说出答案。若要让隐藏冠词的正面也全程使用独立音频，须另算无冠词变体。

20 个单词和 40 个句子合计 2,187 字符。按单词、基础句、进阶句分别以去重后的字符数与样本字符数之比放大，再合计。体积为十进制 MB，时长估算使用编码前 PCM；短词的起止静音和编码填充会影响外推。

| 音色     | 60 条实测                      | 最大文件    | 全库估算          | 本机合成耗时 |
| -------- | ------------------------------ | ----------- | ----------------- | ------------ |
| Thorsten | 1,050,094 字节，解码 131.27 秒 | 45,348 字节 | 209 MB，7.07 小时 | 5.25 秒      |
| Kerstin  | 1,150,560 字节，解码 143.82 秒 | 52,128 字节 | 231 MB，7.72 小时 | 5.69 秒      |

Windows、Ryzen 7 H 255 八核、Python 3.12、CPU 推理。模型分别约 63 MB。按样本耗时线性放大约 18–20 分钟/音色，含模型初始化，未经全量压测。完整听一遍的时间约 7–8 小时/音色，返工和标注另计。两套合计约 440 MB。 [测量数据和模型指纹](check.json)

## 分发选择

Beta 3 发布档案对应 Cloudflare Worker 的静态资源。以原 Worker 或同域静态路径承接单音色最省维护；双音色、长期保留多个版本或独立更新时优先评估 R2。音频路径使用版本及内容哈希，发布时先上传资源再切换清单。不可变 MP3 可设一年缓存，清单每次验证。以下为容量测算，未部署。 [现网交接记录](../../v3-beta3/release.md)

- Workers Static Assets 免费方案每版本 20,000 个静态文件，付费 100,000，单文件 25 MiB，直接静态请求免费不限量。Pages 免费方案 20,000 个文件、单个 25 MiB，静态请求免费，默认分层缓存、ETag 再验证。单音色加当前站点可装下，两音色约 23,956 文件超过免费上限。若使用 Functions 或执行 Worker 逻辑，需要另计调用。 [Worker 限制](https://developers.cloudflare.com/workers/platform/limits/) · [Worker 计费](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [Pages 限制](https://developers.cloudflare.com/pages/platform/limits/) · [Pages 计费](https://developers.cloudflare.com/pages/functions/pricing/) · [缓存](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- R2 Standard 月免 10 GB、100 万 A 类、1,000 万 B 类，公网出流量免费。超额 A/B 每百万 $4.50/$0.36，按计费单位向上取整。2026-12 存储单价 $0.015/GB 月，新订阅自 2027-01-01 起 $0.0185，既有按量订阅于 2027-03-15 切换。单次上传 5 GiB，多段上限约 4.995 TiB，无本项目规模的文件数障碍。两套首次上传与静态容量在未用额度充足时为 $0。公开分发应绑定自定义域和缓存规则，跨域需 CORS，r2.dev 仅供开发。 [费率](https://developers.cloudflare.com/r2/pricing/) · [限制](https://developers.cloudflare.com/r2/platform/limits/) · [公开桶](https://developers.cloudflare.com/r2/buckets/public-buckets/)
- S3 Standard 可存任意数量对象，单对象约 50 TB。以官方示例 $0.023/GB 月估算，单套存储约 $0.005/月，另计请求和超额流量。符合条件的 AWS 服务跨区域合计每月前 100 GB 公网出流量免费，中国区、GovCloud 等例外。超额费按区域报价。需单独管理源站权限、缓存头和跨域规则。 [对象限制](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingObjects.html) · [价格](https://aws.amazon.com/s3/pricing/) · [费率示例](https://aws.amazon.com/blogs/storage/run-spark-31-faster-and-optimize-compute-costs-with-amazon-s3-express-one-zone-on-amazon-emr/)

以 Thorsten 为例，每月 1,000 次整库冷下载约 209 GB、1,198 万次 GET。若全部到达 R2 源站且无其他用量，读操作超额约 $0.72，实际经浏览器及 CDN 缓存后会下降。
