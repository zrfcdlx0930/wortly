# 10词正式语言与来源审核清单

这是当前仓库候选数据的待审清单，不是已通过结论。10词全部draft，正式语言审核及发布审批记录均为0。Apfel和Wasser版本0.1.1，其余0.1.0；词库集合版本0.1.1。本轮不修改词条，不自动升级状态。

## 参考来源的真实状态

本轮实际通过浏览工具打开10个既有Duden链接：9个返回对应页面，in入口返回Internal Error，未能读取。成功打开只确认参考入口可读，不等于逐字段语言核验、A1认定或许可确认。完整记录见[本轮访问记录](reference-access-2026-10-19.json)。第二列Wiktionary均沿用既有待查入口，本轮未访问，页面内容及来源独立性待确认；如果它只是转述Duden，需要另找独立来源。

**已经完成正式语言/授权核实的来源：本轮没有。** 阶段02有AI访问Duden的历史记录，以及用户对候选内容的初审反馈；不得改写成正式人工独立核验。本轮用户另行报告的学习功能4项验收通过，记录在[人工验收反馈](../phase03/human-acceptance.md)，不能代替词条内容审核。

## 逐词语言字段与参考入口

下列语言值均为仓库现有候选值，需逐项核对；不要把表中词形或解释当成此次已经核实。所有词共查中文释义、目标义项、例句/译文自然度及A1适用范围；不同词性只查适用字段。

动词变位顺序固定为 **ich / du / er·sie·es / wir / ihr / sie·Sie**。

| ID / 词条      | 候选值及本词重点核验字段                                                                                                                                                     | 第一参考（本轮入口检查）                                                                 | 第二参考（本轮未访问）                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| wl-0001 Apfel  | 苹果；名词der、阳性；复数die Äpfel；复数变音ä、冠词与名词结合记忆的说明。                                                                                                    | [Duden](https://www.duden.de/rechtschreibung/Apfel)，返回页面                            | [Wiktionary](https://de.wiktionary.org/wiki/Apfel)，待查  |
| wl-0002 Buch   | 书；名词das、中性；复数die Bücher；变音ü及-er词尾说明。                                                                                                                      | [Duden](https://www.duden.de/rechtschreibung/Buch)，返回页面                             | [Wiktionary](https://de.wiktionary.org/wiki/Buch)，待查   |
| wl-0003 Haus   | 房子；住宅；名词das、中性；复数die Häuser；住宅义、变音及-er说明。                                                                                                           | [Duden](https://www.duden.de/rechtschreibung/Haus)，返回页面                             | [Wiktionary](https://de.wiktionary.org/wiki/Haus)，待查   |
| wl-0004 Wasser | 水；名词das、中性；A1提示“日常表示『水』时通常不用复数”；原复数候选“Wässer（特定义项/专业语境）”仍pending-verification，日常饮用水与特殊义项范围需核实，不能写成完全无复数。 | [Duden](https://www.duden.de/rechtschreibung/Wasser)，返回页面                           | [Wiktionary](https://de.wiktionary.org/wiki/Wasser)，待查 |
| wl-0005 lernen | 学习；动词原形lernen；现在时lerne / lernst / lernt / lernen / lernt / lernen；Deutsch lernen搭配及仅展示基础现在时的范围。                                                   | [Duden](https://www.duden.de/rechtschreibung/lernen)，返回页面                           | [Wiktionary](https://de.wiktionary.org/wiki/lernen)，待查 |
| wl-0006 gehen  | 去；走；动词原形gehen；现在时gehe / gehst / geht / gehen / geht / gehen；去某处的语境、zur Schule gehen及zur=zu der说明；其他搭配不擅自补全。                                | [Duden](https://www.duden.de/rechtschreibung/gehen)，返回页面                            | [Wiktionary](https://de.wiktionary.org/wiki/gehen)，待查  |
| wl-0007 gut    | 好的；不错的；形容词；ist后表语用法，未扩展词尾变化或比较级。                                                                                                                | [Duden](https://www.duden.de/rechtschreibung/gut)，返回页面                              | [Wiktionary](https://de.wiktionary.org/wiki/gut)，待查    |
| wl-0008 klein  | 小的；形容词；表语用法，名词前定语词尾变化不在基础展示中。                                                                                                                   | [Duden](https://www.duden.de/rechtschreibung/klein)，返回页面                            | [Wiktionary](https://de.wiktionary.org/wiki/klein)，待查  |
| wl-0009 mit    | 和……一起；用；乘坐；介词，Dativ；交通工具/陪伴语境、后接第三格及不同中文译法。                                                                                               | [Duden介词页](https://www.duden.de/rechtschreibung/mit_inklusive_auch_mitsamt)，返回页面 | [Wiktionary](https://de.wiktionary.org/wiki/mit)，待查    |
| wl-0010 in     | 在……里面；到……里面；介词，Dativ / Akkusativ；空间位置与进入空间的目标方向，不能把所有移动都等同第四格。                                                                      | [Duden既有入口](https://www.duden.de/rechtschreibung/in_innen)，工具读取失败，待人工重试 | [Wiktionary](https://de.wiktionary.org/wiki/in)，待查     |

## 逐词例句与译文（原仓库内容）

请核对德语语法、自然度、中文对应关系、目标义项及A1难度，不复制词典例句来替换草稿。

| ID                | 德语例句                         | 中文译文         |
| ----------------- | -------------------------------- | ---------------- |
| wl-0001           | Der Apfel liegt auf dem Tisch.   | 苹果在桌子上。   |
| wl-0002           | Mein Buch ist hier.              | 我的书在这里。   |
| wl-0003           | Das Haus ist klein.              | 这栋房子很小。   |
| wl-0004           | Ich trinke heute Wasser.         | 我今天喝水。     |
| wl-0005           | Wir lernen zusammen Deutsch.     | 我们一起学德语。 |
| wl-0006           | Ich gehe heute zur Schule.       | 我今天去学校。   |
| wl-0007           | Das Spiel ist gut.               | 这个游戏不错。   |
| wl-0008           | Mein Zimmer ist klein.           | 我的房间很小。   |
| wl-0009           | Ich fahre mit dem Bus.           | 我乘公交车。     |
| wl-0010，位置     | Das Buch ist in der Tasche.      | 书在包里。       |
| wl-0010，目标方向 | Ich lege das Buch in die Tasche. | 我把书放进包里。 |

## 制作方式及许可待确认

- 10词中文释义、德语例句、初始中文译文和语法说明：仓库记录为Codex阶段02单独起草的AI候选内容（origin.kind=ai-generated、source.use=original-draft）。这是制作方式记录，不是“已经证实独立原创”或“无版权问题”的结论。
- Apfel中文例句改为“苹果在桌子上。”，Wasser A1复数提示改为“日常表示『水』时通常不用复数”：来自用户提供的初审反馈；德语例句及Wasser特殊复数候选原始记录保留。其余语言内容无本轮修改。
- 全部AI草稿的对外发布授权仍pending，由项目负责人确认实际制作/使用权及证据。Duden仅reference-only，许可状态not-assessed；没有词典释义、例句、图片转载许可确认。Wiktionary本轮未查阅，若后续实际引用/改写，须另核相应页面的许可、版本与署名要求；不假填统一许可证。
- 当前词条无逐词音频或图片素材记录。不要因此推断全项目视觉资产都已完成同一许可检查；也不要把参考链接当成转载授权。

## 当前发布阻碍

1. 10词虽有用户语言初审反馈，但正式逐字段语言审核、两来源核对/独立性证据、A1义项与例句范围仍待确认；实际正式审核人、实际日期及证据尚未登记。
2. 原创草稿发布授权与实际使用第三方内容时的许可/署名边界未确认；Schema不会代替事实或授权判断。
3. Wasser复数仍为pending-verification，现有Schema阻止带此待核语法的内容发布。即使A1提示可展示，也不能据此绕过待核字段；本轮不改字段。
4. 缺少与各词ID/版本匹配的language-review和独立publication-approval；human-reviews.json仍为空。9个参考页面可读、Schema通过、AI回答或学习功能验收通过都不能自动填充这些记录。

后续应填写现有[登记表](entry-register.md)，遵循[既有审核规范](README.md)，不要另建平行系统或自动改状态。

## 可复制给ChatGPT的核对要求

请逐项核对上述10个draft候选的语言字段、例句译文、A1范围及来源。每词返回“核对字段｜候选值｜实际访问的URL及证据位置｜访问结果与来源独立性｜支持/需改/无法确认｜建议与原因”。无法联网或未打开来源时明确写未核实；不要以模型记忆冒充查阅，不复制第三方完整释义或例句。将语言事实、A1适用、原创制作方式、来源授权分别说明；授权不明确就保留待确认。不要修改仓库，不标记reviewed/published，也不要把ChatGPT辅助意见当作真实人工审批。
