# Wortly V2.1 词库扩充候选

## 本轮结果与验收入口

- 独立分支 `codex/v2.1-lexicon`，从已发布的 V2.0 `master` 创建。
- 内容共200词：原80个published保持ID、单词内容版本、主题、正文及审批记录不变；新增120个draft，ID为wl-0081至wl-0200。
- 新增100名词（der 30 / die 40 / das 30）、20形容词。总词性为142名词、23动词、26形容词、3介词、6副词。
- 8主题共200词：问候18、食物32、家庭21、居家31、城市34、时间20、日常29、兴趣15。不要求为凑齐每主题数量而加入生僻词。
- 正式学习和词性训练仍只加载原80个已发布词；新增内容可从主题词库预览。学习业务、数据库v4、备份格式、演示夹具及PWA配置均未修改。

## 来源与核对范围

[source-verification.json](source-verification.json) 保存120个实际HTTP成功访问的Wiktionary页面、访问时间、响应内容SHA256、可取得的页面修订号和名词词形模板事实，以及歌德A1词表的来源、SHA256和逐词页码。完整第三方HTML和PDF保留在本地忽略目录，不纳入应用资源或提交。

词典页面按其公开条目参考词性、性别、复数；歌德学院[Start Deutsch 1 Wortliste](https://www.goethe.de/pro/relaunch/prf/de/A1_SD1_Wortliste_02.pdf)用于A1范围筛选。页码记录区分为“词语出现定位”，没有把例句或词组中出现伪称为独立词条标题。HTTP成功、自动表格比对与AI语言整理不登记为人工审阅。

中文释义、德语例句、译文、用法说明由Codex本轮独立起草。只参考语言事实，未批量复制词典定义、词典例句或歌德词表正文。新增内容的人工终审及项目使用范围确认尚未完成，`human-reviews.json`未新增记录，旧80词的负责人批准未套用到新词。

### 重点核对

- Bank限定银行义，复数Banken，不采用长椅义的Bänke。
- Land限定国家义，选择Länder；Praxis限定诊所义，选择Praxen。
- E-Mail采用德国常见die；Taxi、Foto采用das，并在说明中明确本条选择。
- Balkon采用Balkone，保留来源列出的其他形式；Junge采用Jungen。
- Euro采用词汇复数Euros，同时解释金额中fünf Euro的计量用法。
- Reis、Fleisch、Käse、Butter、Öl、Salz、Obst、Gemüse、Bier、Post、Geld、Arbeit限定常见日常义，不以特殊复数出题；来源模板事实仍保留。这里不是断言这些词在所有语境都没有复数。
- Frühstück有复数Frühstücke，正常保存，不因为表示一餐就误写为无复数。
- Großmutter/Großvater的亲属范围、Person/Mädchen的语法性别与自然性别差别已写入说明。

## 人工验收

1. 启动`npm run dev`，进入主题词库浏览新增候选，或访问`/#/words/wl-0081`、`/#/words/wl-0200`。所有新词均显示draft。
2. 翻卡核对释义、复数、例句和译文，展开语法说明，尝试德语朗读；浏览后学习记录不应增加。
3. 按[120词集中验收表](review-table.md)一次审阅整组，优先看上述范围说明和亲属译文。
4. 正式新词、直接测试、FSRS、词性训练仍用旧80词。自动化测试在内存发布态夹具中逐一验证全部120词的普通/直接检测和真实FSRS，并验证100个新增名词可被词性题库筛选；夹具不写入生产审批。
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

本轮Windows完整检查已通过：类型、Lint、格式、218项单元/组件测试、生产构建、116项Chromium测试。真实输出及退出码见[验证汇总](verification.json)引用的阶段报告；首次失败与修复过程保留在比赛归档中。

本轮[截图目录](screenshots/)包含320px、390px及1366px离线候选词卡和主题列表。339个历史阶段回归截图/测量文件已恢复原版，本轮重跑副本保存在本地；[副本校验清单](regression-artifacts.json)可核对真实输出哈希。生产构建仍有主包超过500kB的提示，PWA实际缓存28项、约1.29MiB，离线回归通过。本轮未调整打包架构。
