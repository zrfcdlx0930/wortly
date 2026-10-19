# 审核登记机制实际验证

本子任务在阶段03检查点41e2d7f之后串行执行，仅修改文档和README链接。没有应用、依赖、词库语言或审批登记改动。

| 检查                                        | 结果                                    | 证据                                                                         |
| ------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------- |
| 10词登记字段/版本/第一URL/例句一致性        | 10词全部匹配，实际审核人/日期维持未提供 | [逐词报告](register-validation.json)                                         |
| 候选与审批文件哈希                          | 与41e2d7f一致；10draft、审批0           | [哈希报告](register-validation.json)                                         |
| `npm run evidence:run -- --profile lexicon` | 通过，10draft/0published                | [原始日志](../competition/test-results/2026-10-19T11-19-02-882Z-lexicon.log) |
| `npm run evidence:run -- --profile format`  | 通过                                    | [原始日志](../competition/test-results/2026-10-19T11-19-45-054Z-format.log)  |
| `npm run evidence:run -- --profile archive` | 获授权后18/18通过                       | [原始日志](../competition/test-results/2026-10-19T11-21-50-488Z-archive.log) |

首次归档测试在沙箱内创建临时Git仓库时，写入config被权限拒绝，1通过17失败：[真实失败日志](../competition/test-results/2026-10-19T11-20-29-053Z-archive.log)。随后按工具权限流程获准在沙箱外重跑，18项通过；未修改归档脚本，不把环境权限失败伪装成应用Bug或删除失败材料。

TypeScript、ESLint、67项单元/组件、生产构建、25项Chromium与截图引用[阶段03实际报告](../phase03/test-results.md)。本纯文档子任务没有重复运行这些检查，不冒充新的测试执行。登记一致性也不代表语言、外部URL或许可已经核验；本轮未访问外部页面、未创建人工结论。

新增文件为本目录README、entry-register、register-validation和本报告；既有README加入入口，比赛Prompt/source/work-summary、报告、日志及索引按既有机制保存。原始Prompt是同一用户消息的完整复制，非伪造新追问。
