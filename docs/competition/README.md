# 比赛证据自动归档操作

## 已经自动化的部分

- 项目根 AGENTS.md 规定每轮开发先检查 Git/阶段，再保存真实任务、决策、修复与验证。
- `evidence:begin` 保存不可覆盖的原始任务、SHA-256、真实归档时间和起始 HEAD；追问独立追加。
- `evidence:messages` 只导入调用者明确提供的当前 Wortly 用户/助手可见文本，脱敏后另存快照，不连接任何私有客户端数据库。
- `evidence:run` 实际执行白名单测试配置，捕获原始输出、退出码、用时、HEAD、工作区状态和代码文件哈希；失败结果同样保存。工作区有未提交代码时，HEAD 只是基线，内容哈希才标识实际被测文件。
- Git pre-commit 校验 Prompt、完整性、报告引用和明显敏感信息；post-commit 记录真实提交哈希并自动更新开发日志、里程碑和证据索引。
- 不自动提交、不改写历史、不推送、不创建公开会话链接。

## 启用与检查

已检出 Git 仓库中的 `npm ci` 会通过 prepare 安装本项目钩子。也可手动确认：

```powershell
npm run evidence:install
npm run evidence:status
npm run evidence:doctor
```

只配置当前仓库的 `core.hooksPath=.githooks`。如果已有自定义钩子，安装器拒绝覆盖，需要先人工整合。Git for Windows 自带的 sh 负责启动钩子，业务脚本仍用 Node.js；无需 WSL、额外依赖或系统级钩子。

从无 `.git` 的 ZIP 运行时不会安装钩子；后续初始化 Git 后应再运行 install。绕过钩子、使用 `--no-verify`、删除规则或把阶段登记写错，会削弱自动化；工具不声称能阻止所有人为绕过。

## 后续阶段的默认步骤

正常情况下由 Codex 根据 AGENTS.md 执行，用户不需要每轮重复粘贴这套规则。

1. 先读 Git 状态、PRODUCT 和当前证据索引。
2. Codex 将本轮实际任务原文保存到 `.competition-local/inbox/task.txt`，检查敏感信息。这个目录已被 Git 忽略。
3. 为真正开始的新任务登记新编号，例如以下命令只是用法，实际编号必须对应用户授权的任务：

```powershell
npm run evidence:begin -- --id phase02-feature-name --phase 02 --title "用户实际授权的任务" --module "对应模块" --prompt-file .competition-local/inbox/task.txt --allowed-paths "src/,e2e/,docs/competition/"
```

允许路径必须根据本轮真实任务选择；这里只是示例，不是提前授权修改 src。提交前钩子会拒绝超出当前阶段范围的文件，所以不能用本轮归档任务登记去提交阶段 02 学习代码。

4. 实际追问保存到新文本后追加：

```powershell
npm run evidence:followup -- --prompt-file .competition-local/inbox/follow-up.txt
```

5. 若官方连接工具能读取当前聊天，Codex 只筛出当前项目的用户/助手文本，写入本地输入 JSON，再运行 `npm run evidence:messages -- --input .competition-local/inbox/messages.json`。输入 schema 与已有 visible-messages.json 一致，包含 project=Wortly、stageId 和 messages；不允许 system/tool/reasoning 角色。不能可靠导出时仅保存当前原文与真实摘要，保留“完整对话原始记录：待手动导出”。
6. 在阶段目录 work-summary.md 中记录实际建议、用户决定、范围与取舍、真实 Bug 与修复。新建模板中的“待补充”不能当作已经发生的过程。
7. 按本次修改选择验证命令，不为了凑材料跑无关测试：

```powershell
npm run evidence:run -- --profile archive
npm run evidence:run -- --profile typecheck
npm run evidence:run -- --profile lint
npm run evidence:run -- --profile unit
npm run evidence:run -- --profile build
npm run evidence:run -- --profile e2e
```

archive 是归档机制自身测试。e2e 需要先有生产构建与 Playwright 浏览器；不要把跳过或失败说成通过。程序只从固定配置执行，不接受任意 shell 命令或打印环境变量。

8. 提交真实功能节点。正常提交后，钩子刷新三个 Markdown 索引和事件日志；运行 `npm run evidence:status` 查看。派生文档在下一笔正常提交纳入。
9. 阶段结束先提交全部代码/配置，更新报告、工作摘要与阶段登记，再运行 `npm run evidence:checkpoint`。它拒绝未提交代码，强制同步索引，并记录内容 HEAD、证据文件 SHA-256 与 Git 规范化 blob OID。
10. 仅提交文档，提交消息末段写 `Evidence-Checkpoint: 当前阶段ID`。钩子核对父提交、文档范围和证据均已入库后，不再追加该检查点的自引用事件。检查点自身哈希直接取自 Git；索引标明覆盖的内容提交。此时同阶段 sync 保持冻结，下一次 begin 恢复更新并关联旧检查点，不重写历史。
11. 最后实际检查 `git status --short --branch`。不得删除真实证据来换取干净状态，也不得递归自动提交。若检查点核验失败，应修复并新增真实提交，禁止 amend/rebase；已有18项归档测试包含真实临时Git仓库的闭环验证和运行期间配置保留。

## 文件职责

- `stages.json`：阶段、功能模块、原始 Prompt、已知历史提交、测试报告关联；后续任务由 begin 登记。
- `prompt-history/`：原始 Prompt、不可覆盖哈希、有限范围可见消息、真实工作摘要。保存时间与原消息时间分开。
- `test-results/`：归档运行器实际生成的 `.json` 元数据与 `.log` 输出，允许提交；不混同根目录被忽略的 Playwright 临时报告。
- `events.jsonl`：追加归档事件，时间取自实际运行；不是过去聊天的伪造时间线。
- `checkpoints/`：阶段收尾的证据哈希清单，内容提交与检查点自身分开，由真实Git历史构成闭环。
- `development-log.md`、`git-milestones.md`、`evidence-index.md`：脚本生成，手写补充放各阶段 work-summary.md，避免被覆盖。
- 原有 docs/development-log.md、docs/test-results.md 和 UI 截图保留，历史材料使用链接引用。

## 隐私与完整性边界

正则检查可拦截常见 token、私钥、邮箱、个人路径，但不能证明任意附件绝无敏感信息。推送前人工核对截图、原始附件与仓库差异。未审查的完整导出和视频原片留在本地，不扫描其他聊天，不上传整个账号导出。

原始任务如含敏感信息，begin 会停止写入；先在本地脱敏并保留“脱敏副本”说明，不能把脱敏副本称作未修改的原始字节。配置、导入器不自行把完整原始记录状态改成完成。

GitHub/Gitee 推送、客户端完整对话导出、真实录屏与技术 PDF 仍需要用户授权或交付时操作，详见 [交付清单](delivery-checklist.md)。
