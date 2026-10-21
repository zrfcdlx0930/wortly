# 阶段06实现方案

基线97a904a，master开始干净，Windows Node24.20.0/npm11.19.0。复用既有Schema、学习/FSRS状态、原数据库名称及PWA，不重设计或发布80draft。

1. 数据库v2→v3仅增加preferences存储，原state Schema2、events与migration-backups保留；v1仍先沿用原转换。旧标签页在versionchange关闭连接，旧程序打开新库得到明确版本错误，不删库。
2. 备份格式独立版本1，含模式、导出时间、词条版本清单、完整状态/事件/设置。严格校验ID、日期、FSRS字段和会话/日志关联；未知版本、模式或词条版本拒绝，不部分导入。历史已撤回发布的已知词保留记录但不可正式学习。
3. 恢复为完整覆盖，不合并：预览后显式确认，事务读取当前revision检测并发，先保存原状态/事件/设置快照，再替换。失败整体回滚，恢复后提高并发revision但不改进度、FSRS或会话内容，阻止旧标签页误提交。
4. 从原事件与持久化投影统计，不把翻卡、设置、恢复或重复点击计作作答；区分新词客观题、组内重练、独立强化和FSRS。旧缺字段日志保留并标明统计边界，不编造历史。
5. 缓存提示移至不遮挡核心操作的位置；更新显式触发且在保存/恢复期间禁用。生产双版本SW验证，不把开发服务器当离线证据。设备德语TTS可选，离线无本地声音则降级。

提交节点：备份领域/事务→备份设置、事件统计与TTS→PWA更新/离线集成→文档检查点。实际结果后续追加，本文方案不是通过声明。

## 实际落地

备份/关联校验在domain/backup/model.ts，事务接口增量加在原IndexedLearningRepository，UI使用原LearningProvider的同一存储与忙状态。先load再原子readSnapshot统一状态/事件/设置，跨页BroadcastChannel只通知重读；恢复revision递增防旧页面覆盖，进度/事件/调度本体原样恢复。原数据库名称不变，v2→v3不改state/events；v1保留原转State2路径与旧快照。

domain/learning/records.ts按唯一事件计算客观题/评分与可识别会话，翻卡/设置/导出/恢复不计分。旧日志不足以还原细分，历史投影单列且不相加。修正新复习非评分事件wordId归属，旧历史不猜测重写。

备份默认严格恢复校验；导出可保留已移除/旧版本词的合法历史元数据，但不冒充可恢复到当前词库，导入仍要求匹配。设置与演示设置复用组件；模式、ID前缀、已发布池与内容版本均保持隔离。

PWA沿用generateSW/prompt，显式skipWaiting=false、clientsClaim=true，不自动激活新版本。onNeedReload即使由另一页触发也等待本页保存/恢复结束。提示在main文档内占位，避免浮层拦截点击。用实际原生VersionError阻止旧应用误写未来数据库。

## 依据与真实测试方式

- [Vite PWA React官方接口](https://github.com/vite-pwa/vite-plugin-pwa/blob/main/docs/frameworks/react.md)：实际安装包声明也支持onNeedReload，使用锁定版本接口，不仅凭文档主分支猜测。
- [官方更新策略](https://vite-pwa-org.netlify.app/guide/service-worker-strategies-and-behaviors)：采用用户确认策略，开发模式不冒充离线验证。
- [MDN localService](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService)、[语音错误](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisErrorEvent/error)：离线只选本地德语声音，API缺失、构造/取消/朗读异常、异步失败和超时都降级，不承诺设备一定提供德语。

tests/pwa-fixture.config.ts只在e2e显式指定的独立构建中注入wl-9901发布态结构夹具和醒目测试横幅，不改80词或human-reviews.json，不造审核人/许可记录，不进入常规构建。临时端口分别服务A/B真实生产资产，比较script哈希、原生SW等待/控制权切换、更新后的完整本机数据。正常生产构建拒绝其未知测试ID备份。原生浏览器注入一次写入失败验证事务回滚，未声称真实磁盘已满。

实际检查结果与边界见[test-results.md](test-results.md)；人工待办见[5项步骤](manual-acceptance.md)。没有阶段07视觉重设计。
