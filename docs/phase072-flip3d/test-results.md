# 3D词卡实际检查

Windows Node24.20.0/npm11.19.0，基线4009865。

| 检查      | 结果                | 原始报告                                                                    |
| --------- | ------------------- | --------------------------------------------------------------------------- |
| typecheck | 退出0               | [报告](../competition/test-results/2026-10-23T02-05-26-653Z-typecheck.json) |
| lint      | 退出0               | [报告](../competition/test-results/2026-10-23T02-03-53-454Z-lint.json)      |
| unit      | 退出0；22文件153项  | [报告](../competition/test-results/2026-10-22T12-03-53-995Z-unit.json)      |
| build     | 退出0               | [报告](../competition/test-results/2026-10-22T12-15-58-585Z-build.json)     |
| e2e       | 退出0；60项Chromium | [报告](../competition/test-results/2026-10-22T12-21-15-159Z-e2e.json)       |
| format    | 退出0               | [报告](../competition/test-results/2026-10-23T02-07-55-552Z-format.json)    |

首次类型检查失败及首轮59通过/1失败均保留。修复浏览器测试类型收窄与双面纯文本定位后，完整60项通过，未删除断言。153项验证组件交互；真正的3D/回弹/倾斜/光泽另由Chromium验证。

覆盖桌面1280×720、1366×768、1440×900、1920×1080与320/390px模拟手机；无横向溢出、核心操作可见、语法自然展开、键盘、触屏与减少动效。原有新词/FSRS/隔离/离线/备份和SW更新测试保留运行。TTS为模拟设备API；Safari、Firefox、实体手机及真实听音未验证。原始对话待导出。
