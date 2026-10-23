# 深色模式与正式界面收尾

基线6e0f72c，Windows Node24.20.0/npm11.19.0。用户确认的“3D单词卡片人工体验通过”已按原范围记录，没有扩展为本轮深色、人机设备或词库发布验收。仅完成本轮07.2，不部署、推送或进入下一阶段。

## 已实现

炭黑/深墨绿/薄荷深色模式覆盖首页、词库、记录、设置、学习空状态/演示测验、3D词卡、语法、PWA提示、恢复预览及原生字段。共享语义色替代散落的浅色硬编码，主按钮独立使用深字保持对比度；3D翻转、倾斜、光泽及减少动效机制不改，只让光泽跟随外观。

设置页新增独立外观主题（浅色/深色/跟随系统），默认跟随系统；显式选择优先，系统变化和跨标签更新即时生效。LocalStorage键wortly-appearance-v1保存枚举值，刷新和关闭Chromium重新打开保留。非法旧值回退跟随系统，保存受限时本页仍生效且如实提示。没有修改IndexedDB Schema、学习/FSRS/备份数据结构；外观不写入学习JSON备份。

前置同源经典脚本在主应用前尽早选择外观，更新theme-color；现有Service Worker将其作为静态资源缓存。Manifest的Wortly名称、id、start_url、scope和原始图标不变；HTML基础标题统一为Wortly · 德语词汇学习。Vite提示经典前置脚本不参与模块合并是刻意设计，不改为延后执行的module来消除提示。

正式首页、词库、新词/复习/安排空状态移除演示跳转；独立`/#/competition`集中提供学习/复习/强化/备份/记录及早期词卡演示。普通导航和设置没有比赛页入口，直接演示路由保留。App中正式/演示scope判断、Provider及学习命令不变，不用演示数据补充正式统计。

## 本机验收

运行`npm run dev`，打开终端实际Local地址：

1. `/#/settings`→外观主题：依次切换浅色、深色，刷新并关闭浏览器后重开；选项应保留。选择跟随系统后改变系统深浅设置，页面应同步；手动选择后系统变化不覆盖。
2. `/#/`、`/#/library`、`/#/records`、`/#/settings`：检查文字、表面、输入框、焦点和手机自然滚动；普通页面不应出现进入隔离演示的跳转。
3. `/#/words/wl-0001`：检查深色3D、鼠标倾斜/光泽；`/#/words/wl-0005`展开语法。键盘和系统减少动态效果仍有效。
4. `/#/competition`：从明确标识的独立页面进入演示；完成练习再回正式记录，演示不会进入正式统计。
5. `npm run build`后`npm run preview`：首次联网缓存后断网重载，检查深色保留。安装条件满足时从设置页/浏览器菜单安装；名称和图标仍为Wortly。

复现浏览器截图：在PowerShell设置`$env:WORTLY_UI_CAPTURE_DIR='docs/phase072-dark/screenshots'`，运行`npm run evidence:run -- --profile e2e`。其他检查用现有typecheck/lint/unit/build/format配置。实际结果与全部失败报告见[test-results.md](test-results.md)，源码/范围与缓存核对见[scope-verification.json](scope-verification.json)。

## 截图

- 桌面[首页](screenshots/1366-home.png)、[词库](screenshots/1366-library.png)、[记录](screenshots/1366-records.png)、[设置](screenshots/1366-settings.png)。
- [3D中间帧](screenshots/desktop-dark-mid-flip.png)（测试暂停真实动画取帧）、[语法](screenshots/390-word-back.png)、[320px测验](screenshots/320-question.png)、[390px恢复预览](screenshots/390-restore-preview.png)。
- [独立比赛入口](screenshots/1366-competition.png)；浅色对照在同目录1366x768-home.png、1366x768-settings.png等文件。

图片来自生产构建的实际Chromium；手机是模拟视口。旧阶段测试输出另存regression/，历史原文件恢复原字节，见regression-preservation.json，不删除证据追求干净。

## 实际修复记录

首轮lint发现本地辅助脚本正则重复空格，已等价修复，保留失败报告。首轮完整浏览器55通过/9失败/3未运行：浅色错误反馈辅助文字对比度4.49不足；首页卡片无障碍名称与可见文字不匹配；双版本测试误把新增前置脚本当成应用模块。修正语义色和可见名称，并明确选择type=module脚本验证A/B真实差异，未放宽或删除断言。

第二轮64通过/3失败，暴露主题卡的同类无障碍名称问题，统一用可见内容构造链接名称；筛选测试仍核对主题文本与结果。深色用例改为收集全站问题后统一断言，避免首个错误遮蔽后续页面。两轮真实失败截图和断言保存在first-pass-failures/和second-pass-failures/。

## 仍需确认及限制

- 80词全部draft，语言/来源授权及发布审批仍阻塞正式学习，不因UI完成自动发布。
- Safari、Firefox、真实手机、系统PWA安装/启动画面及本轮真实听音未验证。Chromium模拟设备和持久配置重启不冒充这些验收。
- 原生安装弹窗、任务栏图标及启动底色由浏览器/系统和静态Manifest控制，不能承诺所有平台原生启动画面随用户主题变化；页面加载后才由应用主题控制。
- 外观偏好属于当前浏览器站点；清除站点数据后恢复默认，不随学习JSON备份迁移。存储受限时无法保证重启持久化，会显示提示。
- 既有大于500kB包体提示未阻断构建，未扩大为架构重写或云服务。正式/演示scope、FSRS、词库、存储与备份逻辑保留。

实现提交5e0252e（独立主题与语义样式）、36b8cfd（正式入口、无障碍修复与完整浏览器验证）。TypeScript、ESLint、格式检查、157项单元/组件测试、生产构建和67项Chromium均通过。源码核对22个文件与实际通过报告的哈希一致。文档检查点只冻结证据，不递归记录自身哈希；最终状态以Git为准。原始对话待导出。
