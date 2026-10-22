# 阶段07.2真实检查结果

Windows Node24.20.0/npm11.19.0；基线ce29007。

| 检查      | 实际结果            | 原始报告                                                                    |
| --------- | ------------------- | --------------------------------------------------------------------------- |
| unit      | 退出0；21文件149项  | [报告](../competition/test-results/2026-10-22T05-10-34-346Z-unit.json)      |
| typecheck | 退出0               | [报告](../competition/test-results/2026-10-22T05-09-01-624Z-typecheck.json) |
| lint      | 退出0               | [报告](../competition/test-results/2026-10-22T05-09-42-897Z-lint.json)      |
| build     | 退出0               | [报告](../competition/test-results/2026-10-22T05-18-30-314Z-build.json)     |
| e2e       | 退出0；56项Chromium | [报告](../competition/test-results/2026-10-22T05-19-19-804Z-e2e.json)       |
| format    | 退出0               | [报告](../competition/test-results/2026-10-22T05-22-44-175Z-format.json)    |

首轮完整浏览器56项中49通过、7失败；各轮问题与修复见[工作摘要](../competition/prompt-history/phase072-ui-polish/work-summary.md)，原始断言与截图在first-pass-failures/和second-pass-failures/。没有放宽断言或删除失败测试；最后完整56项确认通过。改版前另运行7项experience测试，截图在before/，当次未经过evidence:run，不伪称有同格式原始报告。

浏览器覆盖1280×720、1366×768、1440×900、1920×1080、320/390×844；小高度、等效200%视口及150%根字号、键盘焦点/可访问名称、减少动效、主导航与候选/新词/测验/完成/复习/强化/记录/设置、缓存后离线、备份恢复与真实SW更新均由现有测试验证。TTS使用显式模拟设备API验证准备→启动→结束、重复点击和数据不变，不代表实体声音或真实启动耗时已测量。

Safari、Firefox、实体手机、真实OS语音与真实浏览器缩放未验证；等效视口/根字号不冒充真实缩放。原有大于500kB包体提示未阻断构建。80词仍draft、真实审批0，测试中的发布态数据来自隔离夹具。
