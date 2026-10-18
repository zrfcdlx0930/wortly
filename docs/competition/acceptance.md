# 本次机制验收与真实示例

## 新增和修改

- 新增项目 AGENTS.md，保留本会话的中文交流、中文注释、Windows/WSL 选择习惯；本项目此前没有落盘的 AGENTS.md，不覆盖旧文件。
- 新增 scripts/competition-evidence.mjs、对应机制测试及 .githooks/pre-commit、post-commit。
- 新建 docs/competition 下的 prompt-history、test-results、开发日志、Git 里程碑、证据索引、阶段登记与交付清单。
- package.json 新增归档命令与 prepare；README 增加十分钟复现路径；.gitignore 隔离本地待审材料并允许比赛测试结果提交；.prettierignore/.gitattributes 保持真实 Prompt 与日志的原始空白。
- 未修改 Wortly 的 src、public 或学习功能，未实现阶段 02；也未推送、改写历史或创建公开聊天链接。

## 可自动保存

实际用户任务文本、后续追问及哈希；明确提供的当前项目用户/助手可见消息快照；人工可核对的 AI 工作摘要；真实测试输出、失败/成功退出码、时间、用时、HEAD、工作区状态与代码文件哈希；各次真实提交的哈希、说明、功能模块和 Prompt/报告关联。

默认入口为 AGENTS.md + npm prepare + 仓库级钩子。当前阶段范围不允许 src/public 变更；未来阶段必须先登记新任务和允许路径。钩子、规则可被人为绕过，工具不声称具备不可绕过的强制安全边界。

## 真实例子

1. [UI 优化原始任务](prompt-history/ui-optimization/original-prompt.txt)与[可见消息](prompt-history/ui-optimization/visible-messages.md)，关联 371eed7、4538b25；其 [既有真实测试报告](../ui-optimization/report.md)包含前后截图和实际验证，不冒充本轮重跑。
2. 本机制[原始任务](prompt-history/evidence-workflow/original-prompt.txt)、[用户继续追问](prompt-history/evidence-workflow/follow-up-2026-10-18T13-20-36-064Z.txt)、[真实工作摘要](prompt-history/evidence-workflow/work-summary.md)。
3. [最终归档测试元数据](test-results/2026-10-18T13-48-39-457Z-archive.json)与[实际终端输出](test-results/2026-10-18T13-48-39-457Z-archive.log)：15 项通过。更早的权限失败、代码检查失败及后续通过记录全部保留。
4. 第一次真实机制提交为 `abb93ea56cc2d70bddd8edc665b90150672c0bea`。它实际触发了本地提交钩子，随后发现并修复索引缺少最新哈希的细节，集成测试追加最新哈希断言通过。

## 当前验收范围

- 15 项机制测试通过，覆盖原 Prompt 防改写、追问追加、拒绝其他项目/不可导出角色、敏感信息处理、未提交代码哈希、已有本地/继承钩子保护、范围拦截、真实 Git 钩子、同步幂等与不递归提交。
- ESLint、TypeScript 和格式检查实际运行并保存结果；归档 doctor 通过。锁文件 offline dry-run 一致性检查通过，不称为本轮完整安装。
- Windows 原生环境。浏览器 E2E、重新安装应用、手机真机和技术 PDF 不在本次机制验收范围，没有重复或虚构结果。
- 最后一个提交会自动刷新三个索引与 events.jsonl，这四个派生文件因此成为待提交修改；下一次正常提交纳入。索引不能包含自身所在提交的哈希，这是已说明的提交滞后；可从完整 Git 历史重建，不用制造递归提交。

## 仍需用户完成

- 完整原始对话：待从客户端保存或导出，再只选 Wortly 内容进行隐私核对。目前只是可见文本快照，不能声称三个完整原始 Prompt 链已齐全。
- 至少两分钟真实协作录屏、最终技术 PDF、第三个真实核心迭代，以及新机器十分钟复现计时。
- GitHub/Gitee 远程仓库当前未配置；推送需要用户明确授权并提供目标。当前全量本地 Git 历史保留。
