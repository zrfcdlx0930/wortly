# Wortly V2.1 词库扩充候选

## 本轮结果与验收入口

- 独立分支 `codex/v2.1-lexicon`，从已发布的 V2.0 `master` 创建。
- 内容共200词：原80个published保持ID、单词内容版本、主题、正文及审批记录不变；新增120个draft，ID为wl-0081至wl-0200。
- 新增60名词（der 17 / die 24 / das 19）、40动词、20形容词。总词性为102名词、63动词、26形容词、3介词、6副词。原80正式词为42/23/6/3/6；采用60/40/20能保留102个名词的未来词性训练规模，同时补足基础动作表达。
- 8主题共200词：问候22、食物29、家庭25、居家33、城市30、时间17、日常29、兴趣15。按真实场景分配，不强求每主题一样多。
- 移出40个草稿名词，保留另外80候选的ID、内容版本与全部内容。新40动词使用wl-0201至wl-0240，退役ID不用于其他词。[替换清单](replacement-table.md)逐词说明原因，[原值与来源留档](balance-changes.json)保存完整退役数据。内容集合版本为2.1.1；原80正式词自身版本不变。
- 未发布120候选按3名词、2动词、1形容词交错排列，使未来按既有生成器取默认10个新词时包含6名词、3动词、1形容词。只调整JSON排列，原80词顺序、既有计划及计划生成器不变。
- 正式学习和词性训练仍只加载原80个已发布词；新增内容可从主题词库预览。学习业务、数据库v4、备份格式、演示夹具及PWA配置均未修改。

## 来源与核对范围

[source-verification.json](source-verification.json)包含60名词与20形容词的既有实际词典访问记录，以及本轮40个动词正文和40个完整Flexion变位页的新访问记录。保留真实时间、HTTP状态、内容SHA256、可取得的修订号及六人称原始表行。歌德官方PDF本轮重新读取并定位120词，40新动词均定位到词条行。旧证据保留旧访问时间，没有补造本轮访问。

正文与Flexion属于同一Wiktionary站点，不将它们当作两个独立词典。完整第三方HTML/PDF仅在本地忽略目录保留；公开证据只保存必要词形事实与定位，不整份转载。

词典页面按其公开条目参考词性、性别、复数；歌德学院[Start Deutsch 1 Wortliste](https://www.goethe.de/pro/relaunch/prf/de/A1_SD1_Wortliste_02.pdf)用于A1范围筛选。页码记录区分为“词语出现定位”，没有把例句或词组中出现伪称为独立词条标题。HTTP成功、自动表格比对与AI语言整理不登记为人工审阅。

中文释义、德语例句、译文、用法说明由Codex本轮独立起草。只参考语言事实，未批量复制词典定义、词典例句或歌德词表正文。新增内容的人工终审及项目使用范围确认尚未完成，`human-reviews.json`未新增记录，旧80词的负责人批准未套用到新词。

### 重点核对

- Bank限定银行义，复数Banken，不采用长椅义的Bänke。
- Land限定国家义，选择Länder。
- E-Mail采用德国常见die；Taxi、Foto采用das，并在说明中明确本条选择。
- Junge采用Jungen。
- Reis、Fleisch、Käse、Obst、Gemüse、Geld、Arbeit限定本条常见日常义，不以特殊复数出题；词典其他形式仍可在来源记录核对。
- Frühstück有复数Frühstücke，正常保存，不因为表示一餐就误写为无复数。
- Großmutter/Großvater的亲属范围、Mädchen的语法性别与自然性别差别保留原说明。
- fahren、schlafen、nehmen、geben、helfen、treffen、wissen：核对变音、换元音与不规则单数。
- aufhören、aufstehen、einkaufen、anrufen、mitkommen、abholen：核对主句中前缀在句末，六人称及客观题均使用带空格的主句形式。
- geben/bringen/helfen的第三格、warten auf第四格、anrufen直接第四格和telefonieren mit第三格：核对当前义项/句子，不将一条例句扩展成所有地区与语境的绝对规则。
- können/wollen/müssen：核对变位及句末不定式，特别是nicht müssen表示“不必”。kosten限定价格义，未把“品尝”义混入例句。

## 人工验收

1. 启动`npm run dev`，进入主题词库浏览新增候选，或访问`/#/words/wl-0081`、`/#/words/wl-0200`。所有新词均显示draft。
2. 翻卡核对释义、复数、例句和译文，展开语法说明，尝试德语朗读；浏览后学习记录不应增加。
3. 按[120词完整审核表](review-table.md)审阅：每条有词性、释义、名词词形或动词六人称、双语例句、语法说明、真实来源、draft状态及待人工确认内容。新增动词可直接查看`/#/words/wl-0201`、`/#/words/wl-0231`、`/#/words/wl-0239`。
4. 正式新词、直接测试、FSRS、词性训练仍用旧80词。自动化测试在内存发布态夹具中逐一验证全部120词的普通/直接检测和真实FSRS，并验证60个新增名词可被词性题库筛选；夹具不写入生产审批。
5. 人工终审后再按既有`lexicon:review`批量登记真实审核和发布批准。本轮未降低人工门槛，未生成伪造的审批模板内容；未确认项不得直接transition到published。

## 兼容性与发布边界

[v20-baseline.json](v20-baseline.json)记录原80词逐条内容哈希及原审批文件哈希。备份按被引用词条ID及其内容版本校验，追加新ID不需要数据库迁移；原用户会话与FSRS完整状态沿用。

本轮构建是供本地验收的V2.1候选，尚不是200词正式发布包。没有推送、部署或改动既有参赛材料。Safari、Firefox及真实手机未在本轮运行。

## 检查命令

```powershell
npm run lexicon:validate
node scripts/verify-v21-sources.mjs
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm run test:e2e
```

本轮Windows检查全部通过：词库校验、来源事实校验、类型检查、Lint、格式、225项单元/组件测试、生产构建及116项Chromium回归。完整真实命令、输出、退出码、时间及源码哈希见[均衡版验证汇总](verification-balance.json)。覆盖新增动词六人称/测验答案、未来混合顺序、原80词和保留候选哈希、旧备份/FSRS/存储、正式/演示隔离及离线。Safari、Firefox和真机未在本轮验证。

[verification.json](verification.json)与[regression-artifacts.json](regression-artifacts.json)继续作为首次扩充时的历史报告。新一轮回归的历史目录产物已复制校验339项后恢复HEAD原件，记录在[本轮产物校验](balance-regression-artifacts.json)。生产构建仍有主包超过500kB的非阻断提示，实际PWA缓存28项、1328.45KiB；本轮未调整打包架构。

[截图目录](screenshots/)保留首次扩充截图，本轮新截图使用balance-前缀，避免覆盖原有证据。测试生成的历史阶段输出另存后恢复原件，不修改省赛材料。
