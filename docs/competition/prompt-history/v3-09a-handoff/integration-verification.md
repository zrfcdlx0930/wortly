# V3-09A 定向集成验证

合并落点为 `a313736`，浏览器兼容修正位于同一交接阶段。以下为 Windows 上实跑结果。

| 检查                                 | 结果                                                                                                                                          |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| V3 生产词库校验及审阅包核对          | 4,000 个不同 ID 和归一原形；80 批、8,000 组双语例句与原数据逐组匹配；逐词来源链接、词条与例句状态核对通过。                                   |
| 正式目录、旧数据与语法生产的定向单测 | 9 个文件、68 项通过，涉及词库、词卡、语法生产、等级、备份往返及复习迁移。                                                                     |
| Chrome 语法中心与语法生产套件        | 8 项通过，覆盖八模块、筛选、课程讲解、隔离进度、答题及 B2 离线练习。                                                                          |
| Chrome 词卡到语法演示                | 四级通过。A1、B1 使用 1366px，A2、B2 使用 390px，默认动效验证查词、成对例句与译文、独立朗读按钮、搭配、深链和返回。                           |
| 正式构建与候选隔离                   | 合并落点正式构建通过，Chrome 确认原词卡和原例句可读，开发预览及候选深链不输出草稿。修正后 Vite 正式构建通过，正式站点脚本中查无词库开发路由。 |
| 格式与导出器静态检查                 | 四个改动文件 Prettier 检查通过，导出脚本 ESLint 检查通过。                                                                                    |

定向单测命令：

```powershell
npm test -- src/domain/lexicon src/features/lexicon/WordCard.test.tsx src/domain/grammar/production.test.ts src/storage/study-levels.test.ts src/storage/review-migration.test.ts src/storage/backup.test.ts --reporter=dot
```

Chrome 语法套件选择 `e2e/grammar-center.spec.ts` 和 `e2e/grammar-production.spec.ts`，在正式构建的本地预览运行。开发预览链接逐一跟随 A1 `wl-0001` → `noun-plural`、A2 `wl-0242` → `preposition-dat`、B1 `wl-0247` → `subordinate-basics`、B2 `wl-0252` → `noun-genitive`。朗读检查到每句独立按钮。

构建继续报告既有的大包提示及 `appearance-init.js` 的非模块脚本提示，构建退出码为 0。
