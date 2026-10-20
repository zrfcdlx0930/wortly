# 阶段04迁移与调度方案

## 先确定兼容边界

基线97fe7c7。保留wortly-learning-v1 / wortly-learning-demo-v1两个数据库名称，IndexedDB版本1升级为2；不删除数据库。保留state/events存储，新增migration-backups存储，在同一升级事务保存旧root快照并转换为状态Schema v2。原每日计划、学习进度、维度累计统计、未完成新词会话、历史小组和事件保持。异常或未知格式中止事务、保留旧版本数据并提示，不静默清零。

FSRS状态、复习会话、强化会话、弱项恢复标记作为独立扩展保存，不用meaning/gender/plural重复构造长期卡。已有首次完成记录用实际firstCompletedAt调用createEmptyCard，仅初始化为库的New状态，不补造Good或历史调度。运行时仅为当前有权使用的词条初始化缺失卡，不能因库变化自动发布草稿；升级备份不依赖当前词库访问。

## 长期调度与短期错误分离

调用实际ts-fsrs.next保存完整card与log，按锁定版本显式序列化日期字段，保留due、stability、difficulty、reps、lapses、state、learning_steps及该版本其他字段。仅翻面后的Again/Hard/Good提交评分，一词一张长期卡。评分、唯一事件与状态在原子事务内提交；命令revision、会话步骤和卡片版本共同拒绝重复/陈旧提交。

原维度累计统计不重置。新增弱项标记仅记恢复资格：错误后重置恢复成功次数，同一会话不能自我解除；至少两个不同后续会话客观题成功才解除。Again/Good等整体回忆评分不当作维度题结果，强化答错也不重复评分FSRS。强化每组最多5个目标、额外重试最多2次；无法满足间隔保留弱项，不无限循环。历史错误仅保守迁移为待强化，不捏造过去成功或错误时间。

## 计划、时间与演示

默认建议每天复习10个不同词，优先到期复习，再新词，最后强化；保留未完成会话恢复，积压可明确跳过继续新词。Again产生的短期到期由FSRS给出，不在同组无限重复；用户可继续其他到期批次。新词目标沿用5/10/15/20。

due和评分时间保存精确ISO时间戳，按毫秒比较，不截断为日历日；每日统计另外保存操作时本地日期。提供时间注入，记录最大已接受时间，时间倒退拒绝调度写入并保留原状态；前进按真实输入时间交给库，不能在无可信外部时钟时保证识别错误的系统设置。界面定期/聚焦刷新时钟，不能只在初次渲染计算到期数。

演示用独立数据库和fixture前缀草稿副本，显式模拟时钟只影响演示，不改系统时间或正式记录。单元/存储测试使用隔离IDBFactory；浏览器测试使用专用临时上下文/配置，不访问个人档案。现有10词内容与draft状态不变，不开展阶段05或视觉重设计。

## 官方依据

- [ts-fsrs官方README](https://github.com/open-spaced-repetition/ts-fsrs/tree/main/packages/fsrs)：createEmptyCard、next、repeat。
- [官方Card与ReviewLog类型](https://github.com/open-spaced-repetition/ts-fsrs/blob/main/packages/fsrs/src/models.ts)：最终以安装的锁定版本声明为准，不能仅依赖main分支。

本文先记录方案；具体版本、实现差异与真实验证在后续报告追加，不把计划冒充已完成。

## 实际落地

锁定ts-fsrs5.4.2、defaults-fuzz-off-v1配置。落地为learning Schema2的独立memoryCards、weakness、reviewSession、reinforcementSession及reviewLogs；原progress.dimensions与旧会话字段保留。新词、复习和强化命令统一由既有原子事务执行。复习/强化可显式暂停，之后恢复同一会话；暂停不评分或重置卡片。24小时推进仅改变demoOffsetMs，演示事件标明模拟时间并另存observedAt。

已实际执行的97项单元/组件、41项Chromium及迁移验证见[test-results.md](test-results.md)。官方文档用于确认API，完整DTO最终依据安装包5.4.2声明及直接对照库输出的测试，不用main分支字段替换已锁定版本。
