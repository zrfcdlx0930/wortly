# 阶段06测试与交付记录

本轮在Windows、Node24.20.0/npm11.19.0执行；基线97a904a。报告中的时间、退出码和源码SHA256来自实际运行，不把用户阶段05浏览初验扩大为语言或发布授权。

## 实际结果

| 检查                   | 结果                         | 原始报告                                                                         |
| ---------------------- | ---------------------------- | -------------------------------------------------------------------------------- |
| TypeScript             | 通过，退出0                  | [typecheck](../competition/test-results/2026-10-21T07-34-21-079Z-typecheck.json) |
| ESLint                 | 通过，退出0                  | [lint](../competition/test-results/2026-10-21T08-00-31-355Z-lint.json)           |
| 单元/组件              | 19文件、126项通过            | [unit](../competition/test-results/2026-10-21T07-41-12-769Z-unit.json)           |
| 生产构建及词库校验     | 通过；80词仍draft、0正式发布 | [build](../competition/test-results/2026-10-21T07-56-36-884Z-build.json)         |
| Chromium生产集成及回归 | 49项通过                     | [e2e](../competition/test-results/2026-10-21T07-57-47-769Z-e2e.json)             |

格式检查通过，退出0，见[format](../competition/test-results/2026-10-21T08-01-23-389Z-format.json)。各JSON关联完整.log，包含失败后修复的真实运行，未删除失败报告。最终源码与已测试SHA256、候选词未改动证明见[scope-verification.json](scope-verification.json)。

## 核心覆盖

- 全量备份→预览取消→修改目标→确认恢复→刷新/重开，核对状态、事件、FSRS时间、弱项及设置。仅本机并发revision递增，不生成新评分。
- 未完成新词/复习会话、已评分队列、重复点击与过期预览、跨标签页写入、模式和词条版本隔离；损坏JSON、未知ID、版本、日期、FSRS数值和关联错误拒绝。
- 原生IndexedDB写入路径注入一次失败，验证事务回滚后原state/events/preferences逐项相同，再重试成功。此为故障注入，不冒充设备磁盘已满。
- 旧native-v2数据库保留目标与事件迁移到v3；既有v1迁移回归；旧应用遇未来native-v4明确阻止、不删库。
- 记录页从持久化事件去重，区分新词客观题/组内重练/独立强化/FSRS；旧缺字段记录不编造细分。正式/演示/测试数据隔离。
- 可选TTS的API缺失、离线无本地声音、同步异常、异步错误和超时均回到文字；测试使用模拟语音API，不代表已试听实体发音。
- 设置恢复预览在320/390视口无横向溢出，键盘确认及axe检查通过；既有首页/词库/词卡/学习/完成/复习/记录/设置、低窗口和字体放大回归保留。

## 离线与更新验证方式

普通生产构建由Playwright的preview服务承载；首次联网完成原生SW缓存后，通过浏览器网络离线控制刷新、关闭上下文重开，继续演示学习与复习。不是开发服务器离线测试。

另外使用tests/pwa-fixture.config.ts显式构建隔离A/B生产版本，在临时本机地址提供一个带测试横幅的published结构夹具wl-9901，验证离线首次学习、错误维度、FSRS及备份恢复。A/B真实脚本哈希不同，原生SW等待→用户更新→页面加载B，核对数据库记录不变。正常生产构建不含该词，且拒绝其备份；80候选词和人工审核文件不变，没有伪造发布批准。旧程序打开未来数据库的保护另有真实浏览器用例。

首次尚未缓存、浏览器主动回收或用户清理缓存不保证离线；离线TTS依赖本地德语引擎。应用更新期间等待本页存储完成再重载。操作系统实际安装、Safari、Firefox、实体手机、实体德语声音效果均**未验证**，见[人工步骤](manual-acceptance.md)。

## 截图与历史保留

- [离线恢复后的记录](screenshots/offline-restored-records.png)：带醒目测试夹具横幅。
- [A/B实际更新后的记录](screenshots/updated-records.png)。
- [1366×768缓存提示下首页](screenshots/1366-cache-notice-home-after-fix.png)、[记录页](screenshots/1366-cache-notice-records-after-fix.png)：修复后实际首屏。
- [故障注入后的恢复回滚](screenshots/restore-failure-rollback.png)：演示模式。
- [320预览](screenshots/320-restore-preview.png)、[390预览](screenshots/390-restore-preview.png)：允许自然纵向滚动。

既有测试写到旧阶段路径的98份本轮变化产物先复制到[regression/](regression/)，再恢复旧历史文件原始字节；[清单及哈希](regression-preservation.json)可追溯，没有删除真实证据。格式收尾后复跑最终测试；此前真实截图及回归产物另保留在validation-before-format/，最终产物在screenshots/与regression/。格式收尾后复跑最终测试；此前真实截图及回归产物另保留在validation-before-format/，最终产物在screenshots/与regression/。长设置/备份预览及展开详情可滚动，不以裁切强制一屏。

## 真实修复与限制

本轮修复两处多余类型导入、恢复预览渲染直接读取Date.now触发的纯渲染检查、新复习非评分事件误引用上一个新词的问题；旧日志不猜测改写。一次CLI子进程用例在Windows负载下超5秒（122通过/1超时），仅该用例预算改为15秒后最终126通过。

格式收尾复跑另外发现1366×768缓存提示出现后记录页多出约22像素滚动（48通过/1失败）。[真实失败截图](bugs/1366-cache-notice-before-fix.png)已保留；小高度桌面只压缩弱项卡留白，测试明确等待异步缓存提示后再测量，避免此前时序漏测。最终结果见上表对应的最新原始报告。

等待提示后还暴露首页646与记录页642的中间测量值，保留[首页失败截图](bugs/1366-cache-notice-home-before-fix.png)及两轮失败报告。继续减少卡片/区块留白后，1366×768定向1项通过，再完整49项通过；未放宽断言、隐藏提示或缩小字号。最终生产构建额外再次执行TypeScript检查，最新ESLint也已通过。

生产主包640.68kB（gzip180.58kB），构建有超过500kB的非阻断警告，未把性能拆包扩展成阶段07。备份限20MB、完整覆盖不合并、恢复需内容版本匹配；原始内部迁移/恢复快照不打包，当前没有一键撤销或通用损坏库修复。大规模多年事件性能与真实存储配额耗尽未验证。词库语言/授权审核仍是正式发布前置条件，原始对话待导出。
