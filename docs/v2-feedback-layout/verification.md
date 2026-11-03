# 本轮实际验证结果

环境Windows、Node24.20.0、npm11.19.0，依赖不变；基线3ccfdd8（第四阶段工程交付），分支codex/v2-feedback-layout。本轮只记录用户要求的修订，不增加人工验收通过结论。

## 结果和真实报告

| 检查                     | 实际结果                                   | docs/competition/test-results/报告          |
| ------------------------ | ------------------------------------------ | ------------------------------------------- |
| TypeScript、ESLint、格式 | 全部通过                                   | 2026-11-03T08-43-41-907Z-check.json         |
| 单元/组件                | 32文件212项通过                            | 同上                                        |
| 基线浏览器               | 6组通过，保存30张改前图                    | 2026-11-03T07-49-23-892Z-baseline.json      |
| 定向布局/入口/反馈       | 24项通过                                   | 2026-11-03T08-38-14-195Z-confirm.json       |
| Chromium完整回归         | 110项全部通过                              | 2026-11-03T08-46-15-343Z-e2e-full.json      |
| 生产构建                 | 通过，28项预缓存                           | 2026-11-03T08-37-53-626Z-build-confirm.json |
| 朋友生产包               | 通过，仅为既有回归准备                     | 2026-11-03T08-45-55-085Z-friends-build.json |
| 静态设计扫描             | 退出0，无主要问题；2个既有阴影颜色advisory | design-scan.json                            |

报告含真实开始/结束、退出码、当时HEAD与工作树源文件哈希；UTC+8为中国本地时间，不把事后提交哈希写成当时HEAD。完整回归复用此前已保留的phase078-previous-site旧标准版夹具，朋友包本轮重建。

## 首屏与交互证据

before/after各30张真实截图，同名文件相互对应。1280×720浅色、1366×768浅/深色、1920×1080浅色的五个目标状态，均测得初始scrollTop=0、window.scrollY=0、内容区scrollHeight=clientHeight。首页检查包括缓存提示占位，全部重试选项和继续按钮在内容视口内。320/390手机无横向溢出，保留自然滚动。

首屏完整不依赖缩小主标题、按钮或全局字体。仅首页小高度桌面断点收紧空白；反馈标题/图标同行，首选/正确答案并排，移除重复说明并减少段距。词性反馈通过颜色、图标、标题、正确项/所选项标签表达，作答前没有正确项标记。完整前后图索引及像素级测量见comparison.md和每组measurements.json。

新增测试验证：首次错误后即时纠正不改变原state/events/preferences/gender快照，不重复计分；刷新恢复首次错误。词性答题仍只写原独立训练存储，不改新词/FSRS数据；操作命令调用/参数与原版本一致。全部回归含直接测试、即时纠正、真实FSRS、弱项、备份及格式兼容、迁移、正式/演示隔离、离线、SW更新、主题持久化和字体放大/等效缩放。

## 真实失败与处理

1. 组件测试在纠正成功后仍断言错误标题；按用户明确要求，改为要求成功标题、旧标题消失、首次错误保留，全部数据与调用次数断言未删。
2. 手动focus的键盘测试曾在保存未结束时尝试聚焦禁用项；先等待启用再按Enter，保留键盘结果及原快照断言。
3. 首轮改后6组浏览器5通过/1失败：1280×720缓存提示占位时新入口仍超出。只调整该断点右侧卡片padding、gap和新模块padding/margin，字号和按钮高度保持；24项定向及110项完整回归通过。中间失败截图在diagnostics/1280-intermediate-home.png。
4. 全部单元首轮211通过/1失败，旧首页用例仍查询被明确要求删除的主题区；更新为唯一词性模块、/gender可达及不写学习事件，原复习优先/跳过积压等用例保持。后续212通过。

旧首页浏览器用例仍验证全部8主题、每主题10词、键盘与点击区域，并改为从原主导航进入；低窗口末尾可达断言选择真实新模块。没有删测试、跳过业务断言或降低覆盖。全部真实失败报告保留。

## 实际修改文件

应用：src/pages/HomePage.tsx、src/features/learning/AnswerRetry.tsx、src/features/learning/LearningPage.tsx、src/features/gender/GenderPage.tsx、src/styles/app.css、tokens.css、theme.css。

测试：src/pages/home-navigation.test.tsx、src/features/learning/LearningPage.test.tsx、e2e/home-library.spec.ts、ui-layout.spec.ts、ux-refinement.spec.ts，新增e2e/feedback-layout.spec.ts。设计文档和本阶段证据同步。

scope-proof.json记录领域、存储、备份、数据、路由、Provider、词卡、PWA配置、依赖和submission无差异；原颜色声明不改，仅加成功态。onCorrect是展示层通知，不是学习事件。纠正显示仍不持久化，刷新恢复首次错误，保持原语义。

## 归档与限制

旧测试自动写历史截图路径，本轮复制变化输出到regression-output/并按HEAD原字节恢复历史路径；regression-output-index.json记录SHA256。旧参赛PDF/截图/视频不被覆盖。

长结果列表、展开更多说明、小窗口及字体放大允许自然滚动。Safari、Firefox、真实手机/原生安装环境未验证，本轮人工体验待用户验收。已有大包体积及首屏经典主题脚本构建提示仍在，构建完成；不扩展打包架构。

未推送、未部署、未合并master、不进入下一阶段。原始Prompt和当前官方可见消息已存，完整原始对话待导出。

内容提交2376c30，回归证据提交c10f978；最终一致性见consistency-check.json。259份旧路径输出另存并恢复，源码与完整浏览器测试快照一致。当前本地预览http://127.0.0.1:4293/。
