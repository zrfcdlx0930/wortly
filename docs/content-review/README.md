# 词条语言核验与发布授权流程

**阶段07.8当前状态：80词已published。** 本次项目负责人自述完成独立德语核验、确认原创/AI辅助编写及使用范围并明确批准发布，真实决定见[负责人决定转录](approvals/phase078-owner-decision.md)及[原始Prompt](../competition/prompt-history/phase078/original-prompt.txt)。使用owner-language声明类型，未登记第三方专家报告，未补造此前核验完成时间/逐页日志。原两来源language核验规则继续保留。以下07.5/07.6材料属于发布前历史，不可当作当前词库仍未发布。

阶段07.6新增最终审批准备摘要：[最终清单](final-checklist.md)。基于现有证据，建议发布0、待补证80、已确认必须修改0；不是仅因未签最终批准而计0，语言及使用权依据本身尚未齐全。原76/4只是终审准备分组，不等于发布建议。来源独立性、原创制作/使用权及逐词附加缺口在清单集中列出；80词继续draft，唯一审批登记为空。

当前默认使用07.5实际证据；运行`npm run lexicon:audit -- --write`更新准备分类，再运行`npm run lexicon:register-table`生成唯一集中表。用户教学反馈已落实，76词可集中终审；Wasser、Milch、Musik、Sport保留待核字段，特殊形式仅存内部审核证据；所有词仍draft。逐字段双提供方覆盖不齐、来源独立性、A1范围与使用权仍须人工核对，不能把分类当成批准。[本轮方法与限制](phase075-rights-and-method.md) · [真实修改](changes-phase075.json)。历史07.1、05访问材料保留原阶段归属；失败和中断不算核实成功。

阶段05沿用human-reviews.json唯一审批登记与candidates.json词库，没有第二套审批系统。当前80词均draft，正式审批0条。[80词集中表](entry-register.md)由实际JSON生成，不直接手改；实际结论进入审批批次后重新生成。旧10词表与清单保留在Git历史0953aab，阶段02初审及修订仍见[原记录](../phase02/content-review.md)。

释义、例句、译文和语法由Codex候选撰写，Apfel译文/Wasser提示含用户初审修订。AI辅助独立起草不等于语言核验、原创性保证或无版权风险。[本轮访问日志](reference-access-phase05.json)仅为AI实际读取/有限事实比对，未访问的入口待查；两个域名不自动证明独立。软件许可见[归属表](../third-party-licenses.md)，不替代词条使用权检查。

## 操作顺序

在项目根目录PowerShell运行；按逗号分隔ID批量处理，默认只预检，只有--apply写入。先小批审核，失败整批拒绝写入，不先发布部分词。

```powershell
New-Item -ItemType Directory -Force .competition-local/inbox | Out-Null
npm run lexicon:review -- inspect --ids wl-0001,wl-0011
npm run lexicon:review -- template --ids wl-0001,wl-0011 --output .competition-local/inbox/review-batch.json
```

希望一次处理准备组时，可用下列命令代替逐词操作；只生成留空的人审模板，不会登记或发布。以后候选正文变化，必须先重跑审计，重新确认分组及版本。

```powershell
npm run lexicon:audit -- --write
npm run lexicon:register-table
npm run lexicon:review -- template --ids-file docs/content-review/review-ready-ids.json --output .competition-local/inbox/phase075-feedback-batch.json
npm run lexicon:review -- check --ids-file docs/content-review/review-ready-ids.json --to reviewed
```

当前没有真实审批，最后一条命令应返回非零码。实际人工完成后，同一个`--ids-file`也可用于下方check/transition；不要把空模板字段整体改成true。früh/spät已按形容词（本例作状语）标注；4词日常义已选定，独立核验及使用权仍须完成。

模板含当前正文快照，但审核人、时间、实际来源和通过结论留空/false，不可直接登记。不要批量把false改成true冒充核验。人工完成后将实际批次与非空证据文件放在docs/content-review/approvals/等项目内明确位置；未实际审核时不生成80份空证据。

每条实际记录需填写：

- 唯一id、entryId、准确contentVersion、实际reviewerId（经本人确认可公开的别名）、performedAt（实际ISO时间）和evidenceRef。不知道时刻就维持draft，不编造午夜，不用工具归档时间代替。
- language-review的verification：humanConfirmed/passed须实际人工通过；至少两个实际查阅URL及checkedAt/checkedFields，independentSourcesConfirmed及独立性说明。meaning、grammar、examples、a1-scope全部核对；productionNote说明释义/例句/译文/语法的真实制作方式、相似性及引用边界。A1仅为目标义项适用范围，不冒充认证。
- publication-approval的verification：实际负责人确认humanConfirmed/rightsPassed；rightsBasis写明使用权依据和署名义务，resolvedChecks逐字列出真正解决的全部pendingChecks。发布决定与语言结论分开登记，可由同一实际人作出，不伪造不同身份。
- contentSnapshot是机器生成的正文/来源身份快照，不是审核结论。语言、来源或版本改变后须重新核验，不复制旧快照绕过。
- Wasser、Milch、Musik、Sport的pending语法必须先经人工义项核实，并通过明确内容修订解决；不能只清空pendingChecks。本阶段没有自动解决或确认它们。

```powershell
npm run lexicon:review -- register --file docs/content-review/approvals/实际批次.json
npm run lexicon:review -- register --file docs/content-review/approvals/实际批次.json --apply
npm run lexicon:review -- check --ids wl-0001,wl-0011 --to reviewed
npm run lexicon:review -- transition --ids wl-0001,wl-0011 --to reviewed --apply
npm run lexicon:review -- check --ids wl-0001,wl-0011 --to published
npm run lexicon:review -- transition --ids wl-0001,wl-0011 --to published --apply
npm run lexicon:validate
npm run lexicon:register-table
npm run licenses:check
npm run build
```

“实际批次.json”仅为说明占位，仓库没有伪造的实际通过示例。缺发布使用权时只登记语言记录，不能发布。只允许draft→reviewed→published，禁止跳级。reviewed也需完整语言核验及无待核语法，但可保留未完成的发布使用权事项。

登记不升级状态；发布时才绑定审批ID，按真实授权声明设置原创草稿permission-recorded及证据引用，清除已逐条确认的待办。reference-only链接不自动变成取得转载许可。原子替换前检查文件未变化，重复审批ID拒绝覆盖，同版本同正文多条匹配记录阻断而不静默选择。

## 可追溯性与边界

实际证据文件→human-reviews.json记录→词条审批ID、版本和正文快照→真实Git差异构成证据链。实际操作后按AGENTS.md归档并提交，不改写历史。工具能检查结构、版本、正文、文件、声明和时间顺序，不能鉴定人员诚信、来源独立性或法律充分性，仍需真实人工核对。

正式学习和FSRS只加载同一校验通过的published词。发布后重新构建才加载新内容；沿用ID、内容版本及原IndexedDB，不清空学习记录。draft只限预览或原10词隔离演示。[阶段04人工反馈](../phase04/human-acceptance.md)仅覆盖用户确认的三项功能，不是语言/授权审批。
