# 阶段07.1实际测试

| 检查      | 结果                | 原始报告                                                                    |
| --------- | ------------------- | --------------------------------------------------------------------------- |
| unit      | 退出0；21文件147项  | [报告](../competition/test-results/2026-10-21T23-56-30-090Z-unit.json)      |
| typecheck | 退出0               | [报告](../competition/test-results/2026-10-21T23-55-07-525Z-typecheck.json) |
| lint      | 退出0               | [报告](../competition/test-results/2026-10-21T23-58-16-766Z-lint.json)      |
| build     | 退出0               | [报告](../competition/test-results/2026-10-21T23-59-28-973Z-build.json)     |
| licenses  | 退出0               | [报告](../competition/test-results/2026-10-22T00-05-31-322Z-licenses.json)  |
| e2e       | 退出0；53项Chromium | [报告](../competition/test-results/2026-10-22T00-06-32-945Z-e2e.json)       |
| format    | 退出0               | [报告](../competition/test-results/2026-10-22T04-56-21-172Z-format.json)    |

生产构建实际执行词库校验及TypeScript；既有大于500kB体积提示未阻断构建。未把功能人工验收重新执行或扩大；Safari、Firefox、实体手机未验证，语音测试是明确模拟API。

147项包括临时审批夹具→ID文件批量升级→正式词池→新词测验→FSRS建卡及Good评分，缺证批次整体不写回、非法ID文件、片段提取时态/列头/身份保护、冲突不掩盖。真实词库80draft、审批0，严格发布门槛实际退出1并保留原文件，见[publish-gate-check.json](publish-gate-check.json)。

首次140项未包含mjs，修正匹配后146项；新增冲突保护与完整FSRS评分后147项。一次类型检查发现空数组联合导致includes参数被推断never，显式标注字符串数组后通过；失败报告保留。原始对话待导出。
