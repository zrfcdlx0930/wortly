# 阶段07.1正式发布准备

基线8690e11，Windows Node24.20.0/npm11.19.0。只做07.1，不进入07.2。既有功能验收按[用户原始反馈](human-feedback.md)记录，没有重测或扩展为语言/授权批准；约1秒朗读延迟未作本轮测量或优化。

## 80词结果与阻塞

实际`npm run lexicon:audit -- --write`：80词、8主题各10词，Schema/ID/原形唯一性/词性专属字段/主题/版本/来源结构通过，结构错误0；81组例句与译文结构配对完整；744次测验构造与正确答案字段一致。字符串一致不等于译文语义或语言事实通过，不是A1官方认证。

| 准备类别              | 数量 | 含义                                                                     |
| --------------------- | ---- | ------------------------------------------------------------------------ |
| 可供人工终审          | 31   | 关键词形/词性有匹配片段、两个提供方有可定位事实；仍需完整人工判断        |
| 需要修改/处理待核语法 | 4    | Wasser、Milch、Musik、Sport复数义项/表示方式未解决；不等于已确定语言错误 |
| 缺乏证据              | 45   | 具体字段或第二提供方事实不足，不能用模型补齐                             |

**正式发布阻塞80词，draft 80、reviewed 0、published 0、真实审批0条。** 31词不是批准清单。唯一[80词集中表](../content-review/entry-register.md)列全部词条、语言字段、例句/译文、分类及缺口；[机器报告](../content-review/audit-phase071.json)列每个字段是否比对。词库正文、ID、内容版本均未改，没有需要本轮擅自修正的确定语言错误。

## 来源、许可与未核实范围

Wiktionary/Duden各尝试80词，新160条结果分32批立即保存于[访问批次](../content-review/reference-batches/)。记录URL、实际返回时刻、工具定位、原子词形或失败，不复制完整词典释义/例句、媒体或第三方词表。一次中断的临时响应未落盘，仅恢复的官方请求轨迹标为request-history-only，不用于事实比对；重新取得的结果才参与分组。工具未定位、无法读取与匹配成功严格分开。

释义、例句、译文和语法的仓库制作记录为Codex/AI辅助起草，Apfel译文与Wasser提示含既有用户修订。这不是独创性、无版权风险或使用权保证；只能确认本轮未将第三方正文写入词库。全部内容的制作方式、相似性、引文边界和项目使用权仍待实际负责人确认。

实际Wiktionary页脚提示文本CC BY-SA 4.0；[官方许可摘要](https://creativecommons.org/licenses/by-sa/4.0/deed.de)说明署名、修改标注和相同方式共享等条件。媒体可能另有条件，不把页脚许可套到全部素材。Duden条款本轮重新访问失败，未取得转载授权；可访问不是许可。见[实际许可观察](../content-review/reference-batches/phase071-license-observations.json)。没有自动设置permission-recorded。

两个域名不自动满足独立性，Wiktionary可能引用Duden；独立性全部待人确认，同源时须补真正独立资料。没有新增软件/字体/图标/音频依赖，沿用[许可清单](../third-party-licenses.md)。

## 人工终审事项

- 全80词：中文释义与译文语义/自然度、A1目标义项、语法说明适用范围、干扰项是否语义互斥、实际独立来源与使用权批准。
- 四个待核复数：日常物质/活动义与特殊义项分开。Wasser原Wässer候选不删除、不擅自确认。必须通过内容版本修订解决语法状态，不能只清空pendingChecks；如保留特殊复数但不考它，先明确内容与测验边界，不能简单改provided。
- Name其他格、Mann的其他复数义、Brot/Kaffee/Tee可数范围、Uhr物件与报时，不规则动词六人称，in位置/目标方向与mit/aus的格。
- früh/spät等词典词性与本例副词用法标签需统一解释，不因字面标签不同自动改为错误。逐词细节只维护在集中表。

## 批量准备、审核及发布

先运行以下命令，模板选择31个有基础外证的词。**准备ID不是批准ID**。

```powershell
npm run lexicon:audit -- --write
npm run lexicon:register-table
npm run lexicon:review -- template --ids-file docs/content-review/review-ready-ids.json --output .competition-local/inbox/review-ready-batch.json
```

不指定ID时模板覆盖80词，一次命令即可，不用逐词运行80次。真实审核人、实际时间、来源人工查阅、通过和使用权均留空/false；不得批量把false改true冒充核验。只保留真正完成的审批记录，未完成的发布记录不要登记。实际内容修订须提升版本、重新核验；审核时刻不清楚时不编造。

真正通过的ID写为JSON数组放`.competition-local/inbox/approved-ids.json`。以下“实际批次”是占位，仓库没有伪造通过示例：

```powershell
npm run lexicon:review -- register --file docs/content-review/approvals/实际批次.json
npm run lexicon:review -- register --file docs/content-review/approvals/实际批次.json --apply
npm run lexicon:review -- check --ids-file .competition-local/inbox/approved-ids.json --to reviewed
npm run lexicon:review -- transition --ids-file .competition-local/inbox/approved-ids.json --to reviewed --apply
npm run lexicon:review -- check --ids-file .competition-local/inbox/approved-ids.json --to published
npm run lexicon:review -- transition --ids-file .competition-local/inbox/approved-ids.json --to published --apply
npm run lexicon:validate
npm run lexicon:audit -- --write
npm run lexicon:register-table
npm run build
```

没有--apply只是预检。缺审批、正文/版本不匹配、待核语法、使用权不足均整批拒绝；不静默先发布一部分。ID文件拒绝null/空/重复/未知/越界及冲突参数。`lexicon:audit --require-publishable`检查全80词整体可发布，目前应非零退出；部分真正批准的词可按批准ID批量发布，其余保持draft。

重建后正式学习/测验/FSRS加载同一published池，不清空数据库。本轮没有解锁生产词条；临时夹具验证批准门槛后的学习/建卡闭环，不冒充真实人工授权。

## 工程修改及验证

新增只读质量检查、带词条标题/时态/表头约束的片段提取器、ID文件批量选择；修正集中表旧访问误写“本轮”的归属，以版本和正文哈希拒绝陈旧分组。扩展Vitest识别mjs，避免解析测试漏跑。未改学习、存储、FSRS、TTS或UI逻辑。

实际通过类型检查、ESLint、格式检查、21文件147项单元/组件测试、生产构建、依赖许可检查及53项Chromium测试，见[原始报告汇总](test-results.md)。发布阻塞检查按预期退出1，词库与审批原文件未变。10个变更源码文件与测试报告哈希一致，11个学习/存储/词库等关键文件与基线一致，见[范围核对](scope-verification.json)。

本轮134个回归产物另存[regression](regression/)，保留旧阶段截图原文件，未覆盖历史证据。Safari、Firefox及实体手机未验证。生产构建仍有既有超过500kB的包体提示，未阻断构建；本轮不扩大为性能重构。

实际提交由[证据索引](../competition/evidence-index.md)关联，最后使用纯文档检查点冻结归档，避免索引自引用循环。完整原始对话待导出。
