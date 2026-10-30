# AI协作证据索引

**三个核心迭代候选已整理；完整原始Prompt链达标状态：待补，不能记作3/3。**

原始任务、有限可见消息、工作摘要、代码与测试是不同证据。以下文件为仓库已有真实记录的原样副本，不是AI新生成的聊天。`.json.txt`保留原JSON字节以便普通文本查看；不是完整客户端导出。

## 新词学习与测验

- 原始证据副本：`ai-dialogues/phase03-learning-original-prompt.txt`、`ai-dialogues/phase03-learning-visible-snapshot.json.txt`。
- canonical来源：`project/docs/competition/prompt-history/phase03-learning/`，包括work-summary.md（后写摘要，不是原始对话）。
- 范围：原始需求、领域/存储/界面、实际67项/25项阶段验证；后续用户四项验收。
- 用户反馈/验证引用：`project/docs/phase03/human-acceptance.md`。
- 真实问题：复数抽查曾抢占错误重练额度，实际先出现65通过2失败，修正后67项通过。
- 对应提交：`047d718ca8c6`、`e255a7a4cea2`、`a81a216220c2`。
- **完整对话原始记录：等待用户补充原始对话证据。** 需从真实客户端补齐该迭代最初任务至验证结束，包括中间追问、纠错及工具/附件证据，不依据摘要补写对话。

## FSRS与维度强化

- 原始证据副本：`ai-dialogues/phase04-fsrs-original-prompt.txt`、`ai-dialogues/phase04-fsrs-visible-snapshot.json.txt`。
- canonical来源：`project/docs/competition/prompt-history/phase04-fsrs/`，包括work-summary.md（后写摘要，不是原始对话）。
- 范围：真实库调用、兼容迁移、暂停恢复；后续用户三项验收。
- 用户反馈/验证引用：`project/docs/phase04/human-acceptance.md`。
- 真实问题：推荐曾未尊重当日新词目标，代码检查发现后修正并补用例；不伪造先失败测试。
- 对应提交：`62bf0b9385d9`、`be5e4d44ef7a`。
- **完整对话原始记录：等待用户补充原始对话证据。** 需从真实客户端补齐该迭代最初任务至验证结束，包括中间追问、纠错及工具/附件证据，不依据摘要补写对话。

## 备份恢复与离线集成

- 原始证据副本：`ai-dialogues/phase06-integration-original-prompt.txt`、`ai-dialogues/phase06-integration-visible-snapshot.json.txt`。
- canonical来源：`project/docs/competition/prompt-history/phase06-integration/`，包括work-summary.md（后写摘要，不是原始对话）。
- 范围：原子恢复、真实SW双版本与故障回滚、事件统计。
- 用户反馈/验证引用：`project/docs/phase06/test-results.md`。
- 真实问题：PWA缓存提示异步出现导致桌面溢出，保留失败证据后修正并等待提示稳定。
- 对应提交：`8ac55d8123d0`、`7075cb4d8a6f`、`99804d36b354`。
- **完整对话原始记录：等待用户补充原始对话证据。** 需从真实客户端补齐该迭代最初任务至验证结束，包括中间追问、纠错及工具/附件证据，不依据摘要补写对话。

## 最少人工补充

1. 上述三段完整原始聊天及相关真实错误截图/工具输出，逐段核对，不提交整个账号导出。
2. 至少2分钟真实AI协作录屏；如回顾历史，明确标记历史过程回顾，不演成实时交互。
3. 视频、录屏隐私和公开仓库权限由负责人确认；本轮不上传或自动申请全账号导出。

其他可引用的真实纠错：德语朗读缺入口见project/docs/competition/prompt-history/phase06-tts-fix/original-prompt.txt与19d5e46；UI否决与颜色恢复见project/docs/competition/prompt-history/ui-palette-restore/，不把被否决方案当最终产品。

## 本轮已有录屏状态

负责人已明确声明录制三组真实AI协作对话视频，本轮未覆盖。文件路径、时长和完整环节尚未登记核验，因此此处“待补”指可核查材料尚不齐，不是否认素材已录。若视频完整覆盖原Prompt、建议、用户引导及验证，可作为链证据，不要求重复录制；文字快照仍不冒充完整客户端导出。
