# 阶段07.3实际测试

Windows Node24.20.0/npm11.19.0；基线edb45cf。原始报告保留开始/结束、退出码、HEAD及源码哈希。

| 检查      | 结果  | 报告                                                                            |
| --------- | ----- | ------------------------------------------------------------------------------- |
| unit      | 退出0 | [原始记录](../competition/test-results/2026-10-23T12-32-25-161Z-unit.json)      |
| typecheck | 退出0 | [原始记录](../competition/test-results/2026-10-24T04-38-00-679Z-typecheck.json) |
| lint      | 退出0 | [原始记录](../competition/test-results/2026-10-24T04-38-44-548Z-lint.json)      |
| build     | 退出0 | [原始记录](../competition/test-results/2026-10-23T12-42-59-314Z-build.json)     |
| friends   | 退出0 | [原始记录](../competition/test-results/2026-10-23T12-44-08-944Z-friends.json)   |
| desktop   | 退出0 | [原始记录](../competition/test-results/2026-10-24T04-45-21-815Z-desktop.json)   |
| e2e       | 退出0 | [原始记录](../competition/test-results/2026-10-24T04-35-09-172Z-e2e.json)       |
| archive   | 退出0 | [原始记录](../competition/test-results/2026-10-24T04-41-06-062Z-archive.json)   |
| format    | 退出0 | [原始记录](../competition/test-results/2026-10-24T04-47-52-048Z-format.json)    |

25文件164项单元/组件，完整Chromium70项，Chrome/Edge专项16项通过。原生安装使用专用普通资料及CDP，显式选择独立窗口，验证安装、离线关闭重开和卸载，不冒充菜单人工验收。两个浏览器均验证真实生产SW A/B更新与数据保留；正常朋友包离线完成5词、测验、刷新恢复及FSRS评分，正式统计保持0。

根目录与/wortly/子路径的Hash路由、直接访问/刷新、离线导航回退、清单、图标、缓存、主题与可访问性已检查。安装条件在专用普通资料检查为空错误；无痕拒绝属于浏览器限制。

保留端口启动失败（未执行应用测试）、首轮10通过/6失败、次轮12通过/4失败，以及修复后的完整16通过。错误、修复及边界见work-summary与两轮失败目录。没有关闭Axe、放宽阈值或以AI核验替换人工语言批准。

本机4173/4183监听EACCES，使用43173/43183。复现完整回归前在PowerShell设置$env:WORTLY_TEST_PORT='43173'及$env:WORTLY_UI_CAPTURE_DIR='docs/phase073/screenshots/regression'；专项默认即43173/43183。保留原始历史截图，本轮副本与映射在regression/及regression-preservation.json。

真实HTTPS平台、浏览器菜单手动安装、两位朋友各自电脑、Safari、Firefox和真实手机未验证。本轮实体听音未验证；自动语音降级用例不冒充真人听音。80draft、0published、真实审批0。原始对话待导出。
