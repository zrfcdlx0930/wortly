# A1–B2 词汇与双例句样本

查阅 [四级生产记录与完整预览](production.md)，也可以打开以下抽样入口。切换 A1–B2 后点选词条，默认显示释义与两条例句。每个句子旁可单独朗读。展开「看看基础语法」可查看变位、用法、常用搭配和关联语法。 [本地词汇样本](http://127.0.0.1:4188/#/words/samples)

需要重启预览时，在集成工作树用 Windows PowerShell 运行 `npm run dev -- --port 4188 --strictPort`，出现本地地址后打开上面的链接。

| 等级 | 五个样本                                                               | 选词参照                                                                                  |
| ---- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| A1   | Apfel、gehen、klein、mit、und                                          | A1 正式词表。前四个复用已发布词条 ID 和基础例句，und 是新增的并列连词候选                 |
| A2   | Umzug、vereinbaren、dringend、deshalb、gegenüber                       | A2 词表正文第 12、16、28 页。围绕搬家、预约、急事、原因和问路                             |
| B1   | Voraussetzung、zustimmen、zuverlässig、allerdings、obwohl              | B1 词表正文第 17、68、95、102 页。覆盖条件、赞同、可靠性与让步                            |
| B2   | Umsetzung、beeinträchtigen、nachvollziehbar、infolgedessen、angesichts | Wortly 精选核心词汇。分别覆盖落实方案、说明负面影响、评估可理解性、报告因果和描述背景条件 |

20 套双例句均为待语言审核草稿。16 个新增词条也处于草稿状态。例句以 `wordId`、独立的 `exampleSetVersion` 和稳定的例句 ID 保存，基础和进阶各自保存德文、译文、难度和语法点 ID。样本在开发服务器加载并使用演示库，语法链接进入现有语法演示。正式词卡、学习和复习共用例句组件，既有词条继续读取已审核单例句。

## 来源及使用范围

查阅日期为 2026 年 12 月 2 日（日本时间）。应用样本包含独立编写的释义、搭配、语法说明及新增例句，参考资料以链接供追溯。四条复用例句仍沿用项目现有审核记录，新增例句套件另行审核。

| 资料                                              | 选词时如何使用                                                                                                                                                                          | 许可记录                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Goethe-Institut Start Deutsch 1                   | 用考试词表的主题和词头对照 A1。und 位于第 24 页                                                                                                                                         | 公开查阅。未找到适用于该词表的开放再分发许可。 [A1 词表](https://www.goethe.de/pro/relaunch/prf/en/A1_SD1_Wortliste_02.pdf)                                                                                                                                                                                                                                |
| Goethe-Institut Goethe-Zertifikat A2              | 用考试词表词头对照 A2。抽样核对 A1 重叠，保留 deshalb 在 A1 仅作例句、在 A2 正式列为词头的区别                                                                                          | 文件第 2 页载明著作权，法定许可范围之外需事先取得歌德学院书面同意。 [A2 词表及版权页](https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A2_Wortliste.pdf#page=2)                                                                                                                                                                                 |
| Goethe-Institut／ÖSD Goethe-Zertifikat B1         | 按 B1 词头和使用情景选词，再与 A1、A2 词头去重                                                                                                                                          | 文件第 2 页载明著作权及出版者书面同意要求。 [B1 词表及版权页](https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_B1_Wortliste.pdf#page=2)                                                                                                                                                                                                         |
| 欧洲委员会 CEFR Companion Volume 与歌德 B2 模拟题 | 以 CEFR 的词汇广度和搭配描述限定难度，以歌德阅读、写作和口语任务校准语境。B2 级别由 Wortly 依据证据确定                                                                                 | 本轮使用范围为查阅、记录出处和独立编写。欧洲委员会的复制条款见原站，歌德模拟材料未查到开放再分发许可。 [CEFR 能力描述](https://rm.coe.int/cefr-companion-volume-with-new-descriptors-2020/16809ea0d4#page=131) · [欧洲委员会条款](https://www.coe.int/en/web/portal/disclaimer) · [歌德 B2 模拟题](https://www.goethe.de/de/spr/prf/ueb/pb2.html)          |
| UCLouvain DAFlex（TreeTagger - German）           | 实查五词的教材和分级读物词频。Umsetzung 的 B2 观察频率高于 B1，beeinträchtigen、nachvollziehbar、infolgedessen、angesichts 在 B1 或更早有观察记录，仍以样本义项、正式语域和搭配价值定级 | 作者发布的 CEFRLex 资料说明采用 CC BY-NC-SA 4.0。DAFlex 独立下载许可页本次未取得，实际只用公开检索作选词参考。 [DAFlex 方法](https://cental.uclouvain.be/cefrlex/daflex/) · [词频检索](https://cental.uclouvain.be/cefrlex/daflex/search/) · [作者许可说明，第 32 页](https://cental.uclouvain.be/team/seminaires/gr4l2_2021/francois_cefrlex.pdf#page=32) |
| Leipzig Corpora Collection，`deu_news_2024_300K`  | 实查官方 2024 德语新闻 30 万句语料包的词形表，五个 B2 词均有匹配。样本用法以语料和教学场景交叉核对，词形出现次数只辅助排序                                                              | 下载包元数据未载明许可，官方条款页本次只返回访问验证页。使用范围限于在本地核对，语料数据及频次表留在本地。 [德语语料目录](https://cls.wortschatz-leipzig.de/en?corpusLanguage=deu) · [官方包](https://downloads.wortschatz-leipzig.de/corpora/deu_news_2024_300K.tar.gz) · [条款入口](https://www.wortschatz-leipzig.de/en/usage)                          |

## 去重和分级

1. 正式库的 200 个 ID 保持优先。新增样本使用 `wl-0241`–`wl-0256`，避开当前库和历史候选中用过的 ID。已删除或退回的 ID 留作历史追溯。
2. 以修剪空白、Unicode NFC、德语小写归一的原形检查全部等级。词头保留德语标准写法，`ä/ö/ü` 和 `ß` 不折叠为 `ae/oe/ue` 或 `ss`。冠词、复数、变位、分离形式和拼写变体记入原词条。多义或同形冲突交人工处理，优先整合义项和上下文。
3. 同一常用词义保留最早有独立词头及教学依据的主级。高等级若需要复用，用同一 ID 引用；词形或词仅出现在低级资料例句时，按要教的义项另作判断。批次校验同时比较既有目录和新批次，发现冲突先修订内容归属。
4. 等级词量以可审核的教学价值为准。目标约为 A1 650（含原有 200）、A2 新增 650、B1 新增 1100、B2 新增 1600。先保证日常任务的表达覆盖，再补更专题的应用词汇。搭配与语法引用随词义和例句选取。
