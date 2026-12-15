# Wortly Satz · 动效实验

[本地预览](http://127.0.0.1:4367/) · [两段实录对照](index.html) · [触控录屏](phone.webm) · [桌面录屏](desktop.webm)

实验仍在 codex/v3-satz，起点 88a6f50。0d55b28 引入进站版画和学习反馈，09a1bf6 增补按钮与底栏手势。未改变学习规则、词汇和语法内容、数据库、FSRS、音频映射或发布配置。沿用独立预览端口 4367，线上无更改。

## 可以亲自试的交互

- 点按柏林插画或用键盘选中它后按 Enter，重播太阳升起、飞鸟掠过和列车进站。横向拖动可以拉动列车，天空产生视差。松开后回到当前等级。等级通过原选择器切换，票面邮戳同步落印。
- 用鼠标从「开始学习」左侧移到右侧，只有箭头轻微跟随指针。按钮点击范围保持固定。在语法筛选按钮上按住再松开，墨色从触点扩散。返回、翻卡、设置使用各自的图标反馈。
- 翻到词卡背面，分别点两句朗读。波形图标与下划线跟随当前正在播的句子。波形表达播放状态，未采集音频振幅。答题反馈留在原位置，完成一组时显示短暂盖章效果。
- 系统选择减少动态效果后，保留选中、朗读、正确或错误的静态提示，并停止场景、箭头和点墨动画。

## 参考与取舍

[Aceternity Magnetic Button](https://ui.aceternity.com/components/magnetic-button) 提供指针跟随与回弹参考。Wortly 只让箭头移动，避免改变命中位置。[React Bits Click Spark](https://reactbits.dev/animations/click-spark) 用点击位置触发反馈。这里把反馈收进按钮边界，让词形和相邻选项保持清楚。

另浏览了 [Uiverse 的 CSS 按钮](https://uiverse.io/buttons)、[MotionSites](https://motionsites.org/zh) 和 [Showreel 的界面动效项目介绍](https://showreel.design/videos/ui-ux-animation-showcase/)。Showreel 仅取得公开检索摘要，未直接查看视频。交互以 React、原生指针事件、CSS 和本地 SVG 实现，未复制网站组件、安装审美技能或引入运行时依赖。

## 验证与故障记录

| 范围 | 结果 |
| --- | --- |
| 动效初版 | [全量浏览器回归](../competition/test-results/2026-12-14T23-41-53-106Z-e2e.log) 151 项通过，3 项仅开发样本另开服务器 [补跑通过](mot-extra.log)。底层学习、旧版升级、离线、双库隔离和恢复均有覆盖 |
| 窄屏 | [首次检测](frame-check-first.json) 发现切换到 375 宽度时印章与选择器可能重叠。缩小窄票面的印章及落印比例，定向 [7 项复测](motion-after.log) 通过 |
| 追加按钮 | [按住测试](buttons-test.log) 发现移动浏览器未稳定应用 :active。添加指针按下、松开、取消和捕获丢失标记后 [4 项通过](buttons-test2.log)。[首次专项](buttons-regression.log) 中语法文字透明度及底栏漏点未通过，去掉文字淡入并固定链接命中范围后 [38 项复跑通过](buttons-final.log) |
| 底栏 | [单独重复](nav-more.log) 仍有 4 次未跳转。触点抵达但浏览器未合成点击。只在确认单指横拖时取消原生滚动处理，原用例随后 [连续 12 轮通过](navigation-final.log)。[320 与 390 模拟](nav-vertical.json) 中可从底栏向上滑动页面，取消拖动不会换页，随后点按可正常回首页 |
| 最终提交 | [262 项单测](last-unit.log)、[类型检查](last-types.log)、[ESLint](last-lint.log)、改动文件格式检查及 [Vite 生产构建](last-build.log) 通过。构建保留原有大分块和首屏脚本提示。[最终 4367 预览](final-preview-test.log) 17 项浏览器检查通过，覆盖键盘、触控、主导航、离线、无障碍与动效。追加按钮后按影响范围验证，未再次全跑旧版升级套件 |
| 性能与布局 | [Chrome 帧采样](frame-check.json) 记录 390、1366 两个视口重播时的帧间隔。两次均在约 3 秒后停止，12 种宽度 × 两档字号无横向溢出。帧间隔来自本机 requestAnimationFrame 回调 |
| 更新 | [旧版重开后更新](pwa-upgrade.json) 成功，B2 在更新和断网重载后保留。若旧页首次安装后始终未关闭，点更新后有时仍要刷新一次，[另一次实验](pwa-upgrade-first.json) 中已复现并刷新恢复 |
| 实录 | [运行记录](motion.json) 来自 Windows Chrome 全新浏览器上下文。录屏未录制声音。手机为触控视口模拟，iPhone、微信、Android 实机、网络可达性及实际性能待体验 |

[任务及追问记录](../competition/prompt-history/v3-satz-motion/work-summary.md) 保留原始任务、补充要求与可见对话。完整原始对话还需手动导出。