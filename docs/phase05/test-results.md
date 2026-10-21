# 阶段05实际交付与验证

Windows PowerShell、Node24.20.0/npm11.19.0，基线0953aab，初始master干净。没有新增依赖、重建工程、重写Git、推送远程、视觉重设计或阶段06。

## 80词与审核结论

保留原10词对象/ID/主题/版本，新增70个AI辅助独立起草draft；8主题各10词，总量80。包版本0.2.0。当前80draft、0reviewed、0published、真实审批0条。阶段04用户只确认评分、持久化、强化三项，原文见[人工反馈](../phase04/human-acceptance.md)，不扩展为语言/许可验收。

[原10词及核心代码完整性](content-integrity.json)、[当前源码与测试指纹](scope-verification.json)记录实际比较。学习/FSRS/存储核心以及原10词演示夹具入口保持，不通过改变学习逻辑迎合词库扩充。

## 自动化结果

| 配置      | 实际最近结果 | 原始证据                                                                   |
| --------- | ------------ | -------------------------------------------------------------------------- |
| unit      | 通过         | [日志](../competition/test-results/2026-10-20T15-27-24-706Z-unit.log)      |
| lexicon   | 通过         | [日志](../competition/test-results/2026-10-20T05-26-51-707Z-lexicon.log)   |
| typecheck | 通过         | [日志](../competition/test-results/2026-10-20T15-28-58-250Z-typecheck.log) |
| lint      | 通过         | [日志](../competition/test-results/2026-10-20T15-30-00-825Z-lint.log)      |
| build     | 通过         | [日志](../competition/test-results/2026-10-20T15-16-53-813Z-build.log)     |
| e2e       | 通过         | [日志](../competition/test-results/2026-10-20T15-23-57-191Z-e2e.log)       |
| licenses  | 通过         | [日志](../competition/test-results/2026-10-20T15-31-08-971Z-licenses.log)  |
| format    | 通过         | [日志](../competition/test-results/2026-10-20T15-33-53-678Z-format.log)    |

最后unit为15文件109项；Chromium45项，含既有41项及4项新增。类型、ESLint及生产构建实际通过。格式最终记录见本表/比赛索引；未出现的配置不能视为通过。构建24项预缓存，主分块613.57kB（gzip171.86kB）有非阻断体积提示，未通过调高阈值隐藏。

自动检查覆盖80总量、8×10分布、A1候选标签、唯一ID/归一德语原形、Schema及词性专属字段；保留词形待核状态。CLI临时夹具验证缺审批、版本/正文不符、未确认独立性、未来时间、空/越界证据、使用权未通过、跳级、批次失败不写回、重复ID与UTF-8模板防覆盖。审批齐全后的临时词确实进入published集合、正式池并完成首学建立reps0的New卡；测试夹具不登记为人工事实。

Chromium验证8主题各10条及80个不同ID、不规则动词词卡、正式学习/复习空状态、浏览不改统计；原新词/FSRS/弱项/刷新/双击/跨天/旧库迁移/关闭浏览器离线重开及正式演示隔离回归通过。新增许可原文从设置打开并断网读取。桌面1280/1366/1440/1920与手机320/390，以及既有等效缩放/字体放大用例实际执行；不能冒充实体设备或真实浏览器缩放验收。

## 真实问题链

首轮unit的两个旧断言依赖10词集合：CLI数量更新80，学习“池不足目标”测试固定原10词夹具，不改状态机。新增结构化证据后，旧Schema夹具日期早于来源日期而失败，只修正测试日期，不放宽门槛。失败报告保留在本阶段索引，后续109通过。

沙箱内e2e命令长时间未生成结果后主动停止，没有通过报告；按本机GUI权限转沙箱外Chromium。首轮44通过、1失败，异步PWA提示实际拦截320px翻卡并超时；见[真实失败上下文](browser-failure.md)与[失败截图](screenshots/first-run-320-cache-notice.png)。测试按真实用户先关闭提示，并对齐既有多页截图90秒预算，不强制点击或改学习代码；重跑45通过。原trace含机器路径，仅保留本地忽略目录。没有为比赛故意制造产品Bug。

## 来源、许可与待人工核验

[80词集中表](../content-review/entry-register.md)为唯一当前逐词工作表；[实际访问日志](../content-review/reference-access-phase05.json)区分AI已读取/有限比对、定位失败、访问失败与待查入口。未复制第三方完整释义、例句、图像或词表，不以两个域名自动证明独立性，不声称A1官方认证。释义、例句、译文和语法为Codex候选起草，原Apfel译文/Wasser提示含用户初审修订；AI生成不保证无版权风险。

全部80词仍需真实人工语言核验、例句/中文/制作方式与相似性核对、实际来源独立性及使用权批准。高风险重点见[架构说明](architecture.md)：Wasser/Milch/Musik/Sport待核复数；Brot/Kaffee/Tee义项；Name/Uhr/关系词；不规则现在时与宾语格；in双格和mit/aus语境；副词同形多义。没有自动解决或删除原Wasser候选。

软件许可实际读取546个安装包，27份运行/SW相关原文随PWA分发。Nunito Sans与Phosphor既有许可归一换行后比对一致；未安装平台包明确未核对，开发包未找到原文也明确标记。[完整归属](../third-party-licenses.md)与[数据清单](dependency-licenses.json)不等于词条使用权授权。

## 启动、截图和操作

已有依赖时npm run dev，按终端Local地址进入/#/library/all浏览80候选；/#/study/demo仍用原10词隔离夹具。正式/#/learn与/#/review因0published合理为空。真实审核后的批量操作见[完整命令](../content-review/README.md)：inspect/template→实际填写证据→register预检/显式apply→reviewed→published→validate/重生成表/许可检查/构建。当前缺证据应明确拒绝，不补造审核人或日期。

8张新增正常状态截图在[screenshots](screenshots/)，另保留1张失败截图；已实际查看1366桌面与320手机。89个旧路径实际回归输出先另存[regression](regression/)再恢复旧快照，新生成的历史目录输出移入本阶段；见[保存清单](regression-preservation.json)。主题10词列表与手机词卡展开允许自然滚动；未用overflow裁切内容。

Safari、Firefox、实体手机、个人数据库人工迁移、真实新电脑十分钟计时：未验证。本轮没有人工语言/发布验收通过声明。完整原始对话待导出，可获取真实Prompt/可见消息/差异/测试由[比赛索引](../competition/evidence-index.md)关联。

## Git闭环

209c0f2：80词草稿与八主题检查。9bb4c18：批量审核和证据门槛。20050f4：许可分发、UTF-8模板及浏览回归。最后文档检查点自身哈希由真实Git历史保存，不递归写入自身索引。未推送远程。
