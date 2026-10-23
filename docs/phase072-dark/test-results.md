# 深色模式实际测试

Windows Node24.20.0/npm11.19.0；基线6e0f72c。

| 检查      | 结果                | 原始报告                                                                    |
| --------- | ------------------- | --------------------------------------------------------------------------- |
| typecheck | 退出0               | [报告](../competition/test-results/2026-10-23T02-56-16-798Z-typecheck.json) |
| lint      | 退出0               | [报告](../competition/test-results/2026-10-23T11-55-41-122Z-lint.json)      |
| unit      | 退出0；23文件157项  | [报告](../competition/test-results/2026-10-23T11-40-28-437Z-unit.json)      |
| build     | 退出0               | [报告](../competition/test-results/2026-10-23T11-42-30-350Z-build.json)     |
| e2e       | 退出0；67项Chromium | [报告](../competition/test-results/2026-10-23T11-45-13-578Z-e2e.json)       |
| format    | 退出0               | [报告](../competition/test-results/2026-10-23T11-55-03-960Z-format.json)    |

首轮lint辅助脚本失败、首轮浏览器55通过/9失败/3未运行、第二轮64通过/3失败均保留原始输出与失败截图；修复语义对比色、可见名称及模块脚本选择，不删断言、不放宽阈值。最终完整67项通过。

覆盖主题切换、系统/手动优先、跨页、刷新、浏览器关闭重开、离线、前置脚本、全站深色320/390px、3D、备份预览、正式入口与隔离、既有学习/FSRS/备份/SW更新。

Safari、Firefox、实体手机、真实PWA安装/启动及本轮实体听音未验证。模拟视口不冒充设备。80draft/真实审批0；原始对话待导出。
