# Wortly阶段07.2交付与视觉对照

本轮是既有界面的精修，不是品牌重做。保留薄荷绿、暖白、中文与Nunito Sans混排，没有吉祥物、新字体、图片或动画依赖。只完成07.2，不进入07.3。

## 主要变化

- 共享间距4/8/12/16/24/32px、主体卡片24px圆角、轻阴影、主次按钮与原生字段状态；清晰的深绿键盘焦点不变。首页增加真实的今日首次学习进度；今天的日期轮廓不表示已学习。
- 桌面词库压缩图标和重复留白，让8个主题的核心内容/入口更容易在首屏查看；学习与词卡保留双栏。低高度记录页统计图标/标题并排，数字保持突出；不缩字或裁切来强求一屏。
- 翻面220ms、答题/反馈150–220ms、完成反馈260ms，进度以260ms scaleX过渡；没有全站入场编排或持续动画。减少动效时取消动画与过渡，文字、图标和颜色反馈保留。
- 德语单词旁的扬声器按钮点击后立即显示“准备中”，设备真正onstart才显示“朗读中”，结束后恢复可重播。保持按钮宽度、同步防重入、迟到回调隔离、超时与错误降级，不自动翻卡/作答/评分。
- 保留明细折叠及全部原始数据、来源/审核说明、备份预览/确认。设置的长说明、80词列表、展开语法/来源、手机页面仍可自然滚动；桌面只有主内容滚动，导航独立占位。

## 真实前后截图

来自生产构建的真实Chromium页面；缓存提示和焦点等运行状态可能不同，用于布局对照，不冒充严格像素基准。手机是浏览器模拟视口，不是实体手机。

| 页面              | 改版前                                 | 改版后                                |
| ----------------- | -------------------------------------- | ------------------------------------- |
| 1366×768首页      | [前](before/1366x768-home.png)         | [后](after/1366x768-home.png)         |
| 1366×768主题词库  | [前](before/1366x768-library.png)      | [后](after/1366x768-library.png)      |
| 1280×720主题入口  | [前](before/1280x720-library.png)      | [后](after/1280x720-library.png)      |
| 1366×768学习记录  | [前](before/1366x768-records.png)      | [后](after/1366x768-records.png)      |
| 1366×768设置      | [前](before/1366x768-settings.png)     | [后](after/1366x768-settings.png)     |
| 1366×768完成反馈  | [前](before/1366x768-complete.png)     | [后](after/1366x768-complete.png)     |
| 390px学习卡片背面 | [前](before/390x844-learning-back.png) | [后](after/390x844-learning-back.png) |
| 320px测验         | [前](before/320x844-question.png)      | [后](after/320x844-question.png)      |

[320px朗读准备反馈](after/320-speech-preparing.png) · [390px反馈](after/390-speech-preparing.png) · [1366px反馈](after/1366-speech-preparing.png)。这三张使用明确的延迟设备API夹具，不是假装真实设备录音。

## 实际失败、修复与检查

首轮完整浏览器49通过、7失败：语法展开底色更换后人称标签对比度4.42低于4.5、1280×720词库入口底部超过内容区约4px、缓存提示占位时首页略超高。修复对比色与间距后第二轮55通过、1失败；首页通过后暴露同一测试后续的记录页高度问题。保留44px明细点击目标，改为紧凑统计排列，未删除数据、测试或放宽阈值。

实际输出、最后结果见[测试报告](test-results.md)。[首轮失败证据](first-pass-failures/)和[记录页失败证据](second-pass-failures/)保留；原始断言文本另存txt以免格式化修改其内容。完整失败/成功日志在比赛归档中。没有声称自动无障碍扫描等于所有辅助设备均已验收。

失败目录使用便于工具处理的ASCII归档名，原路径和未变的字节哈希见[路径映射](failure-path-mapping.json)。应用源码与测试哈希不受目录规范影响。本地功能提交为db5f502（朗读）与94d9ee5（视觉/动效及浏览器验证）；最终纯文档检查点的哈希由Git历史保存，避免自引用循环。

复现本轮生产构建与截图测试（PowerShell，先按README安装依赖及Chromium）：

```powershell
npm run evidence:run -- --profile build
$env:WORTLY_UI_CAPTURE_DIR='docs/phase072/after'
npm run evidence:run -- --profile e2e
```

输出目录参数只改变experience.spec.ts的证据位置，不改变应用运行模式。正式构建仍保持80draft；既有测试另外建立专用隔离发布态夹具，不能作为真实审核或发布记录。

## 修改边界与文件

界面变更集中于src/styles/tokens.css、src/styles/app.css、src/components/ui.tsx、src/pages/HomePage.tsx、src/features/speech/Speech.tsx及其测试；浏览器测试为e2e/experience.spec.ts、e2e/speech.spec.ts。设计与产品说明更新于DESIGN.md、PRODUCT.md、README.md。

以ce29007核对src/domain、src/storage、src/content、src/features/learning、src/features/review及src/app未改；关键文件哈希、测试源码哈希和截图哈希见[范围核对](scope-verification.json)。80词保持draft、真实审批0，不修改语言正文、FSRS调度、IndexedDB结构或正式/演示隔离。回归测试生成的旧阶段输出移入[本轮regression](regression/)，旧阶段已提交快照恢复原字节，映射在[保存清单](regression-preservation.json)，不删除真实证据追求干净。

## 本机预览与建议人工查看

运行`npm run dev`，打开终端实际Local地址，按下列路径查看：

1. `/#/`、`/#/library`、`/#/records`、`/#/settings`：桌面信息层级、主题密度与按钮/字段质感。
2. `/#/learn/demo`：翻卡、展开语法、选择选项、反馈与一组完成；看动效是否自然。只有本机独立演示库会改变。
3. `/#/words/wl-0004`：在实际设备点击德语词旁的扬声器，检查准备/播放/结束反馈及重播。设备自身约1秒的启动延迟未承诺缩短；没有德语声音时保留文字降级。
4. `/#/study/demo`：新词/复习/强化入口；只在主动翻卡后手动评分。使用键盘Tab/Enter并开启系统减少动效，再看320/390px手机阅读体验。

本轮没有新增人工验收结论。Safari、Firefox、实体手机与实际系统听音仍待人工查看；视觉舒适度属于主观确认，不影响已验证功能边界。原始对话待导出；[本轮Prompt与摘要](../competition/prompt-history/phase072-ui-polish/work-summary.md)和[证据索引](../competition/evidence-index.md)保留真实过程。
