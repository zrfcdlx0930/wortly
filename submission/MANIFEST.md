# Wortly参赛材料目录

## 评委阅读文件

| 文件                         | 内容                                                        |
| ---------------------------- | ----------------------------------------------------------- |
| Wortly-作品介绍.pdf          | 3页，产品定位、学习闭环、优势、AI协作及七项参赛内容         |
| Wortly-技术文档.pdf          | 6页，架构、数据可靠性、FSRS、离线、意图控制、真实修复与复现 |
| materials-source.json        | 两份PDF的可编辑正文；指导教师为刘莹                         |
| tools/generate_materials.py  | 连续排版，无重复页眉页脚                                    |
| evidence/pdf-validation.json | 9页渲染、字体与布局检查结果                                 |

## 运行、截图与证据

- 源码：https://github.com/zrfcdlx0930/wortly，Public，master；完整原始开发历史已保留推送。
- 在线体验：https://wortly.pages.dev/。网站正式更新独立执行，当前部署记录见docs/public-release/。
- README包含环境、安装、运行、构建、测试和离线操作。
- evidence/screenshots/保存14张真实稳定版截图，screenshots.json记录路由、来源与哈希。
- evidence/project-audit.json、reproduction.json保留业务版本、回归与干净目录复现。
- evidence/ai-collaboration-index.md、ai-dialogues/关联真实任务与可见消息，原始副本字节保持。
- evidence/git-evolution.md与仓库Git历史保留真实开发节点。
- 三组已有AI协作录屏由负责人单独保管，本轮未修改；正式演示视频按拍摄脚本另行制作。

## 材料包

生成包保存在忽略目录.competition-local/releases/。便捷project目录含源码、PDF和当前截图，history/wortly-history.bundle可恢复完整真实Git历史，VALIDATION.json记录文件与哈希。

便捷源码不打包node_modules、dist、私有收件目录或历史文档截图重复副本；完整历史截图仍在Git bundle。网站Direct Upload ZIP只含生产静态资源，与本材料包分开。

本轮PDF改写未修改应用、词库或学习数据。应用稳定版190项单元/组件与82项Chromium结果引用既有真实报告；本次新执行PDF生成、渲染、字体、章节、格式与业务零差异核对。
