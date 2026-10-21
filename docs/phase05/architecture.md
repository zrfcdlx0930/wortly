# 阶段05架构与发布边界

沿用React/TypeScript/Zod/Vite及原学习/FSRS/IndexedDB；没有新增依赖或服务。基线0953aab，原10词对象和学习核心逐项比对见[完整性报告](content-integrity.json)。原主题/顺序不变，70个新ID补足8×10；词库包版本0.2.0，原词内容版本不递增。原10词夹具和正式/演示数据库隔离不变。

## 模块

- candidates.json：80个AI辅助独立起草候选；human-reviews.json仍是唯一实际审批登记，当前0条。
- domain/lexicon/schema.ts：沿用词性判别Schema、审核状态与published入口，增加原形重复检查及结构化审批门槛。
- domain/lexicon/quality.ts：80词、8主题各10词、A1候选标签和高风险提示；集合约束不强迫临时单词夹具伪造80条。
- domain/lexicon/approval-policy.ts：被审核语言/来源的确定性正文快照、实际人工声明、来源独立性说明及使用权声明。正文、版本或来源改变使旧证据失效。
- scripts/lexicon-review.mjs：inspect/template/register/check/transition；默认只读预检，显式apply后原子替换一个目标文件。登记与状态变更分开；批次任一失败不部分发布，拒绝陈旧文件覆盖和越界证据。Git记录每次实际差异，审批记录保留实际人、时间、版本和证据引用，不用工具执行时间代替人工时间。
- scripts/generate-review-register.mjs：从现有候选、审批登记和实际访问记录生成唯一80词工作表；不存在第二套审核数据库。历史10词工作表保留在Git，不把历史访问视为本轮人工核验。
- scripts/license-inventory.mjs：读取锁文件、已安装元数据与实际许可原文，生成归属和核对清单；运行/SW缺许可则阻断。字体/图标既有原文与安装包归一换行后比对；软件许可不替代词条内容批准。

设置页增加许可原文链接，PWA缓存增加licenses/*.txt；现有布局不重设计。学习/复习空状态去掉硬编码“10个词”，不修改判题、复习、迁移或持久化逻辑。

## 人工信任边界

CLI能拒绝缺字段、未知词、重复审批、版本/正文不符、空证据文件、未来审核时间、缺独立性声明和未通过使用权检查。它不能鉴定实际审核人诚信、来源真正独立性或授权法律充分性。必须先实际核对再填声明，不能将AI自检或Boolean字段当作独立审核。

真实语言与发布证据未取得，因此当前80draft、0reviewed、0published；通过正式学习的审批用例只使用临时测试夹具，不写生产审批。本阶段交付可执行流程，不声称语言或版权已全部通过。

## 高风险核验重点

- Wasser：保留原Wässer候选及待核状态，未确认、删除或替换原数据。
- Milch/Musik/Sport：日常义通常不用复数和特殊义项必须分开；当前仍pending，不进入客观复数题。
- Brot/Kaffee/Tee：整条、杯数、种类与物质义的复数范围，不能对所有语境统一计数。
- Name：Namen及单数其他格；Uhr：物件复数与报时用法；Freund/Freundin/Mann/Frau：关系/称呼歧义。
- sein/haben/sprechen/essen/lesen/sehen/heißen：逐人称检查当前词义所需变位；arbeiten/antworten的e及fragen/antworten宾语格也单独核对。
- in：位置与目标方向的双格，不能简化为有移动就第四格；mit/aus：第三格和例句义项一致性。
- morgen/Morgen、links/rechts及gern：词性、多义及例句译法。

完整语言字段和逐词待办只维护在[80词登记表](../content-review/entry-register.md)，这里不复制第二套词库。
