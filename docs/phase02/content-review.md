# 10个A1候选草稿：来源与人工核对清单

此前从实际JSON提取的[完整人工语言审核表](human-review-table.md)是修订前0.1.0候选快照，含全部词形、变位、例句、语法、来源与授权记录；[提取核对报告](human-review-table.validation.json)记录当时233项原始值比对及源文件未改动，不代表后续内容始终未变。保留这两个历史文件及其哈希，不以新内容覆盖原始待审材料。所有词条仍维持draft。

## 用户提供的语言初审反馈与收尾修订

反馈原文见[本轮Prompt](../competition/prompt-history/phase02-closeout/original-prompt.txt)，消息来源见[来源记录](../competition/prompt-history/phase02-closeout/source.json)。以下只记录用户对候选数据的内容初审反馈，不是本轮AI独立语言核验、外部词典独立核验或许可证确认。

- 用户报告：10个候选词条的基本词义、名词冠词与复数、动词现在时变位、介词支配格、例句和语法说明未发现明显语言错误。
- 初审实际审核人、资格与实际审核时间：用户未提供，不补造。来源记录中的消息轮次开始时间和采集时间不作为初审实际发生时间。
- wl-0001 Apfel：德语例句保持“Der Apfel liegt auf dem Tisch.”，中文由“苹果放在桌上。”优化为“苹果在桌子上。”。
- wl-0004 Wasser：A1主展示为“日常表示『水』时通常不用复数”。新增noun语法字段pluralDisplayNote单独保存提示；原始plural.state仍为pending-verification，candidate“Wässer（特定义项/专业语境）”与reason原文均保留，词卡中可展开查看。
- 其余8词语言内容不变。词库整体及上述2词内容版本递增至0.1.1，其余8词内容版本仍为0.1.0；原AI生成时间和来源记录时间不改写。
- 10词状态全部仍为draft，human-reviews.json保持空，未登记正式language-review或publication-approval，也未确认许可。需负责人确认正式审核证据及发布条件后才另行决定状态。
- 词卡、主题列表与预览提示采用“待正式确认／尚未正式审核”的界面措辞，避免否认已经收到的初审反馈；底层审核状态仍为draft，不把文案调整当作状态升级。

后面的来源/许可清单与待确认边界继续保留；不得把“初审未发现明显错误”改写成“正式审核通过”或“已获转载授权”。

所有候选均由本阶段编写并保持 **draft**。CEFR=A1 表示候选目标，不是词典或真人签发的等级认证。机器结构校验、AI查阅词典都不能替代人工语言审核。

| ID      | 词条       | 词性   | 主题    | 候选重点                                                 |
| ------- | ---------- | ------ | ------- | -------------------------------------------------------- |
| wl-0001 | der Apfel  | 名词   | food    | 复数 die Äpfel                                           |
| wl-0002 | das Buch   | 名词   | life    | 复数 die Bücher                                          |
| wl-0003 | das Haus   | 名词   | home    | 复数 die Häuser                                          |
| wl-0004 | das Wasser | 名词   | food    | 日常物质义与专业复数Wässer待人工界定                     |
| wl-0005 | lernen     | 动词   | life    | 六个人称基础现在时                                       |
| wl-0006 | gehen      | 动词   | city    | 六个人称基础现在时与去某处用法                           |
| wl-0007 | gut        | 形容词 | hobbies | 表语用法                                                 |
| wl-0008 | klein      | 形容词 | home    | 表语用法                                                 |
| wl-0009 | mit        | 介词   | city    | Dativ，交通/陪伴语境                                     |
| wl-0010 | in         | 介词   | city    | 空间位置Dativ、目标方向Akkusativ；不把所有移动等同第四格 |

## 实际参考链接

本阶段通过浏览工具实际访问以下Duden页面。只保存链接和候选事实，不复制网页释义、词表示例或图片。JSON中的 recordedAt 为创建来源记录的实际时间，不伪装成真人审核时间。

- [Apfel](https://www.duden.de/rechtschreibung/Apfel)、[Buch](https://www.duden.de/rechtschreibung/Buch)、[Haus](https://www.duden.de/rechtschreibung/Haus)、[Wasser](https://www.duden.de/rechtschreibung/Wasser)
- [lernen](https://www.duden.de/rechtschreibung/lernen)、[gehen](https://www.duden.de/rechtschreibung/gehen)
- [gut](https://www.duden.de/rechtschreibung/gut)、[klein](https://www.duden.de/rechtschreibung/klein)
- [mit（介词义，区别于同形副词）](https://www.duden.de/rechtschreibung/mit_inklusive_auch_mitsamt)、[in](https://www.duden.de/rechtschreibung/in_innen)

起初的 mit/in 短路径未成功读取，随后根据Duden实际链接找到对应页面。没有把失败链接写作核验成功。Duden的B1词汇说明不等于排除A1用法，也不直接证明本项目例句达A1；目标词义、例句难度和等级仍待人工审定。

## 许可边界

- 中文释义、语法说明和双语例句由本阶段单独编写，标记AI草稿，没有给这些内容虚构CC0或其他许可证。
- 词典记录仅为 reference-only，许可状态 not-assessed，不声明取得转载许可。
- AI草稿对外发布授权为 pending，由项目负责人确认。未批量复制 Goethe 等官方词表。

## 人工操作之前

需由具备德语能力的人核对：目标义项、冠词/性别/复数、六人称变位、介词格与语境、中文译文、例句自然度、A1范围及来源/许可。当前 human-reviews.json 为空，不能填造审核人、时间或结论。

真正审核时才添加含别名、时间、词条ID、内容版本及证据文件的 language-review 记录；允许正式发布前还需独立 publication-approval。内容版本改变后旧记录不自动复用。自动工具只验证记录关联和结构，无法证实记录背后的人工行为。
