# 德语朗读入口修复与验收

基线9ba8729，Windows Node24.20.0/npm11.19.0。用户反馈演示学习Wasser词卡无朗读入口。

## 根因与修改

SpeechButton以当前模式ttsEnabled=true才渲染，默认false，正式/演示设置独立，按钮也不在词旁。现共享WordCard在单词右侧显示扬声器与“朗读”，新词/FSRS回忆词卡、正式/演示均复用；无需启用开关、无自动播放。窄屏允许必要换行，44px按钮和字号不缩小。

点击用浏览器SpeechSynthesis读当前词，名词含已有冠词（das Wasser）。只选择德语声音；自动本地优先、同类优先de-DE，已选且可用的德语声音优先。离线仅本地声音，无德语或引擎失败友好提示，不回退中文。设置保留声音选择；原ttsEnabled只保留存储/备份兼容，不改Schema/数据库或用户原值。客观测验不新增可能透露冠词答案的按钮。

## 本轮实际检查

| 命令              | 结果                      | 原始报告                                                                            |
| ----------------- | ------------------------- | ----------------------------------------------------------------------------------- |
| npm run typecheck | 通过；生产构建也再次执行  | [typecheck](../../competition/test-results/2026-10-21T13-06-35-645Z-typecheck.json) |
| npm test          | 19文件134项通过           | [unit](../../competition/test-results/2026-10-21T12-50-03-832Z-unit.json)           |
| npm run build     | 通过；80draft、0published | [build](../../competition/test-results/2026-10-21T12-52-57-232Z-build.json)         |
| npm run test:e2e  | 53项Chromium通过          | [e2e](../../competition/test-results/2026-10-21T13-03-27-671Z-e2e.json)             |

ESLint与格式结果按本阶段证据索引的最终真实报告关联，不用历史通过冒充本轮。朗读专项4项及词库单例1项也实际通过。自动浏览器使用生产preview，语音接口明确模拟，只核对调用参数/路由/交互，不冒充设备实际听音。

覆盖默认false与无Provider入口、三种词卡usage、real/demo上下文不写进度或设置、de-DE优先/拒绝中文、延迟声音重试、API异常/离线降级、切词取消、阻止点击冒泡；实际浏览器走study/demo到Wasser，键盘朗读、刷新恢复，原生IndexedDB状态/事件/设置完整快照相同。完成5词后FSRS翻面前/后朗读均不增加评分；正式记录保持0。

正式80词仍draft，正常正式入口为空；正式卡片分支有共享组件与real上下文单元覆盖，独立生产发布态结构夹具回归不等于真实发布。Safari、Firefox、实体手机及真实德语声音效果未验证。缓存后离线打开及无声音继续翻卡通过；设备声音包是否存在须亲自试听。构建保留既有非阻断体积提示。

## 真实测试修复

首轮完整52通过/1失败，既有词库测试在路由切换前用全局draft标签断言，误匹配主题列表10项；限定当前词卡并等待路由。第二轮新增URL断言遗漏theme=food参数（52通过/1失败），按真实地址修正后定向1项通过、最终整套53通过。未修改应用路由、词条或审核状态，未放宽语言断言；两轮失败日志与[时序截图](bugs/lexicon-navigation-selector-race.png)、[URL断言截图](bugs/lexicon-url-query-assertion.png)保留。

## 当前按钮与人工验收

1. 开发版刷新页面；生产版先构建/预览，若有新版本提示则更新。打开/#/study/demo并进入/继续新词学习或到期复习。
2. 德语大字右侧点击“扬声器＋朗读”；Wasser应读das Wasser，Tab聚焦后Enter也可触发。正反面都有按钮。可用/#/words/wl-0004直接核对Wasser预览入口，但预览不计学习记录。
3. 确认朗读没有翻卡、进入下一词、增加进度或提交Again/Hard/Good；手动翻卡和作答仍正常。
4. 在设置选择可用德语声音；无声音时应提示，不能听到中文替代。若声音刚加载可重试，或在系统添加德语语音包。有本地德语引擎再断网试听，无引擎则应保留文字学习。

[1366px](screenshots/1366-wasser.png)、[320px](screenshots/320-wasser.png)、[390px](screenshots/390-wasser.png)是实际测试页面截图。新回归产物与旧快照还原见[清单](regression-preservation.json)，源码/Prompt一致性见[校验](scope-verification.json)。完整原始对话待导出；只保存官方当前回合筛选出的用户/助手可见文本，没有导出工具、推理或其他项目。

最新ESLint：[报告](../../competition/test-results/2026-10-21T13-07-51-906Z-lint.json)。

最新格式检查：[报告](../../competition/test-results/2026-10-21T13-10-25-712Z-format.json)。
