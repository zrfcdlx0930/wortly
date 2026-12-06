# Wortly V2.1

面向中文母语德语A1初学者的词汇与基础语法学习PWA。背词是主线，双语例句、冠词、词形和简短语法在词卡内按需展开。

[线上入口核对与 Cloudflare 上传](docs/public-release/cloudflare-upload.md) · [源码仓库](https://github.com/zrfcdlx0930/wortly) · [既有作品介绍](submission/Wortly-作品介绍.pdf) · [既有技术文档](submission/Wortly-技术文档.pdf) · [AI协作证据](submission/evidence/ai-collaboration-index.md)

当前版本保留原版卡片布局，采用普鲁士蓝，提供浅色、深色与跟随系统三种外观。作品介绍与技术文档已整理为连续排版的评委阅读版。

![当前原版布局与普鲁士蓝首页](docs/public-release/screenshots/1366-light-home.png)

仓库当前版本为V2.1；GitHub推送与Cloudflare Pages Direct Upload分别执行，网站更新由负责人手动完成。已提交的PDF、视频及材料副本保留原状。

## 能做什么

- **200词、8主题**：稳定ID、德中双语例句、按词性的词形与语法；正式学习只读取published词条。
- **每日新词与测验**：默认10词，可选5/10/15/20，每组最多5词；错误按meaning/gender/plural/present/case等维度记录，有限短期重练。
- **真正的FSRS**：一词一张长期卡，先回忆、再翻面、由用户选Again/Hard/Good；强化客观题不重复评分长期记忆。
- **本地可靠性**：IndexedDB事务、唯一事件和revision防重复，刷新恢复会话；JSON备份预览后确认完整覆盖，失败回滚。
- **PWA与德语朗读**：缓存后离线启动、学习和复习；德语声音由浏览器/设备提供，缺声音时友好降级。
- **正式/演示隔离**：普通首页不提供演示跳转，`/#/competition`为独立指南；演示使用独立数据库，不混入正式统计。

## 10分钟快速复现

前提：Node.js24+和npm已安装，依赖网络可达。以正常网络和已有运行环境为条件，不保证所有冷网络或新机器同速。本轮命令结果以[发布验证报告](docs/v21-release/verification.json)为准。

进入仓库或解压源码目录：

```powershell
node --version
npm ci --no-audit --no-fund
npm run dev
```

打开终端输出的Local地址，默认`http://127.0.0.1:5173`，占用时按终端实际端口访问。Ctrl+C停止服务。正常使用不必反复npm ci。

生产版本：

```powershell
npm run build
npm run preview -- --port 4173 --strictPort
```

打开`http://127.0.0.1:4173`。不要双击index.html验证PWA。首次成功联网并等待缓存后，在开发者工具切换Offline再刷新；第一次从未缓存时不保证离线。不要清除站点数据来更新界面，先导出备份，再使用应用“更新”提示。

**无需.env、API Key、账号或业务后端。** 可选测试变量`WORTLY_TEST_PORT`、`WORTLY_UI_CAPTURE_DIR`只用于端口/截图；朋友包由脚本设置`WORTLY_FRIENDS_BUILD`，不是普通运行前置条件。

## 实际技术与架构

React19.3.1、TypeScript6.0.3、Vite8.3.4、React Router7.18.4、Tailwind4.3.3、Zod4.6.7、ts-fsrs5.4.2；Vitest5.0.5、Playwright1.64.1。具体以package.json和锁文件为准。

```text
src/pages + src/features       界面、词卡、LearningProvider
            |
src/domain                     学习 / 词库 / 复习 / 备份纯领域
            |
src/storage                    原生IndexedDB事务与兼容迁移
```

没有Dexie、云数据库或运行时大模型API。语法解释来自本地词条；TTS是SpeechSynthesis设备能力，FSRS是开源调度算法，均不描述成大语言模型功能。首次完成不等于长期掌握。

## 测试与检查

```powershell
npm run typecheck
npm run lint
npm run format:check
npm test
npx playwright install chromium
npm run build:friends
npm run build
npm run test:e2e
```

浏览器回归针对真实生产预览，包含学习、FSRS、持久化、隔离、备份恢复、离线和SW更新。原生安装与跨设备另有条件，不能把本机Chromium当成Safari/Firefox/真实手机已通过。实际数字、失败与修正见[验证报告](docs/v21-release/verification.json)及[原始测试索引](docs/competition/evidence-index.md)。

## 数据、隐私与模式

- 正式数据库`wortly-learning-v1`，演示数据库`wortly-learning-demo-v1`；当前V2开发分支使用原生IndexedDB v4，仅新增独立词性训练存储，保留迁移和快照，不删除旧库重建。
- `/#/learn`、`/#/review`、`/#/reinforce`是正式入口；对应`/demo`后缀为隔离演示。`/#/demo`是早期内存三词样板，不能混称持久化引擎。
- 进度只在当前浏览器/来源保存，不自动云同步；换端口、换浏览器或清除站点会影响可见记录。备份需妥善保管，本地保存不等于加密保险箱。
- 设置可切浅色、深色、跟随系统，保留已保存偏好，无保存时默认浅色；主题LocalStorage独立于学习JSON备份。
- 备份恢复先校验、预览、确认完整覆盖；不静默合并或丢弃异常记录。
- 当前开发版导出格式2/存储4，包含词性训练记录；兼容旧格式1/存储3，旧备份恢复时词性为空。旧应用不能读取新版数据库或备份，请更新应用后恢复。
- V2词性训练从首页「Der / Die / Das 词性训练」进入，正式102名词；比赛入口为`/#/gender/demo`。专项成绩与原学习进度、FSRS独立。[实现规则与验收](docs/v2-gender-training/manual-check.md)

## AI Agent与人的分工

用户负责产品目标、需求约束、交互判断、语言/发布决定和人工验收；Codex参与增量代码实现、测试设计、调试与迭代。既不声称全部人工手写，也不声称AI能替代人审。

每轮保存真实原Prompt与有限可见消息，记录关键取舍、真实失败、测试输出和Git关联；按功能节点提交，不改作者/时间、不重写历史。用户曾否决目录式UI，现已恢复原布局，未把被回退版本当最终功能宣传。

[Git演进](submission/evidence/git-evolution.md) · [核心协作索引](submission/evidence/ai-collaboration-index.md) · [比赛归档规范](AGENTS.md) · [视频脚本](submission/Wortly-演示视频脚本.md)

既有演示视频和AI协作材料原样保留，本轮不覆盖、不重新制作；完整原始文字链的状态见比赛证据索引，有限快照和摘要不冒充完整导出。V2.1更新源码与词库统计，已提交材料的内容不自动改写。

## 许可与限制

200词按真实项目负责人声明和审批发布，不能宣称第三方德语专家或机构认证；200词也不代表完整A1课程。第三方软件、字体许可原文见[归属清单](public/licenses/index.html)；参考3D效果后的独立实现说明见[来源记录](docs/phase072-flip3d/decisions.md)。不把公开访问当复制许可，不隐藏开源依赖。本项目整体源码许可由负责人决定，未擅自套用第三方许可证。

无登录、聊天、AI出题、付费服务或云同步。离线语音依赖设备，本机存储仍需主动备份。当前材料与网址的发布状态见[发布准备与确认清单](docs/public-release/release-plan.md)。

更长的阶段命令与开发说明保留在[历史README](docs/public-release/README-history-20261029.md)，历史状态不代表当前完成情况。
