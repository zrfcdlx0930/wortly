# 10个A1候选草稿：来源与人工核对清单

本轮已从实际JSON提取[完整人工语言审核表](human-review-table.md)，含全部词形、变位、例句、语法、来源与授权记录；[提取核对报告](human-review-table.validation.json)记录233项原始值比对及源文件未改动。此表待人工审核，所有词条维持draft；用户的词卡界面初步验收不等于语言审核。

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
