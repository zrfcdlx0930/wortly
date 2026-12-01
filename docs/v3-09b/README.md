# V3-09B 语法课程与题库

基于 `bd61a53` 开工。项目负责人已确认三节 V3-04B 深度样本通过人工验收。新写课程在隔离演示中集中试读，等待负责人语言审核与发布确认。已验收样本的讲解和既有题目保留原 ID 与版本。各批审核稿直接从同一份演示目录导出。

| 等级 | 已完成知识点 | 可练题量 | 审阅材料                         |
| ---- | -----------: | -------: | -------------------------------- |
| A1   |        20/20 |      252 | [讲解、题目与题解](a1-review.md) |
| A2   |         0/18 |        — | 下一批                           |
| B1   |         0/21 |        — | 待生产                           |
| B2   |         0/11 |        — | 待生产                           |

上表只统计完成并校验的等级。其余等级已有的历史试点仍可在演示里查看。新题为原创，结构、重复和判分已定向校验，人工语言审核待进行。

## 核对资料

主参考为 Hilke Dreyer、Richard Schmitt 编著，王芳译，《标准德语语法：精解与练习》，外语教学与研究出版社，2001 年。库中 `dreyer-schmitt-cn-2001-sec-数字` 对应书的节号。用户提供的扫描件 PDF 页序为书页加 2。页码以下列实读页为准，完整书目与既有样本的实读页见[深度样本来源](../v3-04-grammar/sources-teaching-review.md)。

- **A1 名词和代词。** §1 第 9–11 页、§3 第 18–19、21–22 页、§4 第 27 页、§5 第 30 页、§14 第 70 页。核对冠词替换、直接对象、人称和物主形态。[歌德学院语法](https://www.goethe.de/ins/de/de/prf/grm.html) · [Duden 变格](https://www.duden.de/deklination) · [IDS grammis 物主限定词](https://grammis.ids-mannheim.de/systematische-grammatik/373)
- **A1 动词、表语和句子。** §6 第 34、35、37、41–42 页、§7 第 43 页、§17 第 93–96 页、§18 第 100–101 页、§22 第 126–127 页、§39 第 213 页、§63 第 324 页。核对变位和句框、问句、否定位置及现在时参照。[IDS grammis 形容词形态](https://grammis.ids-mannheim.de/kontrastive-grammatik/3627) · [DW Nicos Weg A1 语法索引，第 1–4 页](https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf)
- **A1 介词。** §58 第 283–286 页、§59 第 287、289–292 页、§60 第 294、296 页。核对常用四格介词、约时和地点缩合。[DW Nicos Weg A1 语法索引，第 3–4 页](https://static.dw.com/downloads/59835913/grammatikuebersicht-nicos-weg-a1.pdf#page=3)

## 怎样接续

用 `git log --oneline --grep='V3-09B'` 定位最近一个等级的真实提交。等级登记由内容入口的 `completedGrammarLevels` 决定。已完成等级的讲解和题目清单可用 `node scripts/grammar-review.mjs A1` 等命令重新导出。一般回归使用 `npm test -- src/domain/grammar`，涵盖目录、相同题干、不同选项和判分。词汇与冠词专项沿用原路径。

预览打开「语法学习 → 体验语法样题」后选等级。每份审阅稿提供各知识点试读路径、原始题干、选项或词块、标准答案和解析。建议先看规则与易错提示，再用同一组练习核对讲解能否支撑迁移。
