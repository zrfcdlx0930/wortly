# 真实Git演进

核查业务HEAD：`936b7642cf41e3949d8d3220d1b4954d1f6dc655`。核查时87条真实提交；材料制作产生的新提交另由Git保存，不回填旧时间。未配置远程仓库，未推送。

| 阶段 | 提交           | 真实提交说明                                        | 对应功能/结果                     | 代码位置                                              |
| ---- | -------------- | --------------------------------------------------- | --------------------------------- | ----------------------------------------------------- |
| 01   | `22cf57f04bb7` | chore: 初始化 Wortly 严格类型工程与测试配置         | 工程初始化与严格类型配置          | package.json / tsconfig.app.json                      |
| 01   | `371eed7cd31f` | fix: 统一未开始状态并优化桌面布局与导航占位         | 移除虚构统计、优化桌面布局        | src/pages / e2e/ui-layout.spec.ts                     |
| 02   | `75529ac251e6` | feat: 建立词库Schema人工审核隔离与阶段证据闭环      | 词库Schema与审核隔离              | src/domain/lexicon/schema.ts                          |
| 02   | `4c4f6d125313` | feat: 实现按ID分层词卡与主题内容预览                | 分层词卡与主题内容预览            | src/features/lexicon                                  |
| 03   | `047d718ca8c6` | feat: 建立每日新词与分维度测验领域引擎              | 每日新词与分维度测验              | src/domain/learning/engine.ts                         |
| 03   | `e255a7a4cea2` | feat: 接入隔离的IndexedDB进度与幂等学习事件         | IndexedDB与幂等事件               | src/storage/learning-repository.ts                    |
| 03   | `a81a216220c2` | feat: 完成分维度学习界面与本机恢复闭环              | 学习界面与刷新恢复闭环            | src/features/learning                                 |
| 04   | `62bf0b9385d9` | feat: 接入真实FSRS调度与兼容迁移                    | 真实FSRS与兼容迁移                | src/domain/review / src/storage/learning-migration.ts |
| 04   | `be5e4d44ef7a` | feat: 接入复习暂停恢复与隔离强化界面                | 复习暂停恢复与薄弱点强化          | src/features/review                                   |
| 05   | `209c0f232a63` | feat: 扩充80词草稿并校验八主题分布                  | 80词草稿、八主题分布              | src/content/lexicon/candidates.json                   |
| 06   | `8ac55d8123d0` | feat: 实现完整备份校验与原子恢复存储                | 完整备份校验与原子恢复            | src/domain/backup / src/storage                       |
| 06   | `99804d36b354` | test: 验证生产离线、事务回滚与双版本PWA更新         | 生产离线、事务回滚与SW更新验证    | e2e/integration.spec.ts                               |
| 06   | `19d5e464543f` | fix: 始终显示词卡德语朗读入口并安全选择语音         | 修复学习词卡缺少德语朗读入口      | src/features/speech / src/features/learning           |
| 07.2 | `d7f9ab13f593` | feat: 为共享词卡加入自适应3D翻转与轻量回弹          | 共享词卡3D交互                    | src/components/FlipCardSurface.tsx                    |
| 07.3 | `cbfb03b84826` | feat: 准备朋友测试生产包并验证Chrome和Edge的PWA流程 | 朋友包与Chrome/Edge分发验证       | scripts/prepare-distribution.mjs                      |
| 07.8 | `9447c6b3629a` | feat: 区分负责人独立核验声明与第三方审核            | 发布前审批机制核对                | src/domain/lexicon / docs/content-review              |
| 07.8 | `4aa1f4a5f9b1` | feat: 发布80词并解锁正式学习与生产打包              | 80词正式发布与正式学习解锁        | src/content/lexicon/candidates.json                   |
| UI   | `b13a06bc8601` | refactor(ui): 重设计学习首页与主题词库目录          | 曾尝试首页/目录改造，后被用户否决 | 历史版本，不是当前界面                                |
| UI   | `97271218c146` | style: 恢复原布局并应用炭墨霜瓷赤陶配色             | 恢复原布局，仅换参考配色          | src/styles / src/pages / public/icons                 |

80词正式转换的实际命令、审批与结果见project/docs/phase078/publication-execution.json及负责人决定。9447c6b本身是其真实历史节点，不将文档索引当作单独发布批准。完整日志见git-log.txt；完整Git对象随包内history/wortly-history.bundle交付。UI02没有作为最终功能宣传。
