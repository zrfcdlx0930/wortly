# 词条语言核验与发布授权流程

阶段07.1先运行`npm run lexicon:audit -- --write`更新准备分类，再生成集中表。`--ids-file`按JSON数组批量准备、预检、升级，仍须真实审批且整批失败不部分发布。[当前分类、逐词缺口、许可边界与批量步骤](../phase071/report.md)。旧阶段05访问仅为历史，07.1访问和中断请求轨迹分开标注。

阶段05沿用human-reviews.json唯一审批登记与candidates.json词库，没有第二套审批系统。当前80词均draft，正式审批0条。[80词集中表](entry-register.md)由实际JSON生成，不直接手改；实际结论进入审批批次后重新生成。旧10词表与清单保留在Git历史0953aab，阶段02初审及修订仍见[原记录](../phase02/content-review.md)。

释义、例句、译文和语法由Codex候选撰写，Apfel译文/Wasser提示含用户初审修订。AI辅助独立起草不等于语言核验、原创性保证或无版权风险。[本轮访问日志](reference-access-phase05.json)仅为AI实际读取/有限事实比对，未访问的入口待查；两个域名不自动证明独立。软件许可见[归属表](../third-party-licenses.md)，不替代词条使用权检查。

## 操作顺序

在项目根目录PowerShell运行；按逗号分隔ID批量处理，默认只预检，只有--apply写入。先小批审核，失败整批拒绝写入，不先发布部分词。

```powershell
New-Item -ItemType Directory -Force .competition-local/inbox | Out-Null
npm run lexicon:review -- inspect --ids wl-0001,wl-0011
npm run lexicon:review -- template --ids wl-0001,wl-0011 --output .competition-local/inbox/review-batch.json
```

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
