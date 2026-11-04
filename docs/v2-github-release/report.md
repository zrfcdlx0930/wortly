# Wortly V2.0 GitHub正式更新

本轮负责人明确授权普通合并及推送现有GitHub仓库，不授权Cloudflare部署。发布候选为codex/v2-release-2.0.0的02a90cd；版本2.0.0，程序资源绑定b49ee9d。

## 安全合并

原材料工作区的14个未提交文件涉及旧归档索引和PPT证据。为避免将旧索引覆盖V2，先在同一旧提交2f5dc46创建codex/v1-submission-materials保护分支，文件原位保留。原发布工作区切换到已释放的master，执行git merge --ff-only codex/v2-release-2.0.0。master正常快进至02a90cd，22笔未推送提交完整保留，未发生冲突。保护分支不推送。

原76文件私有备份、14文件状态及原生产ZIP在操作前均核对哈希。没有stash、reset、clean、重写历史或复制旧stages.json覆盖新索引。原省赛提交材料、视频均不改动。

## 验证与发布边界

Windows原环境合并后重新运行：npm run check全部通过（TypeScript、ESLint、Prettier、32文件/212项单元组件）；npm run build:friends、npm run build通过；npm run test:e2e共113项Chromium全部通过，用时3.4分钟。覆盖320/390px及桌面、浅深色、即时纠正/直接测试/词性训练、FSRS、v3→v4、新旧备份、离线/更新、双库和多标签。Safari、Firefox、真实手机未验证。

标准构建使用候选的VITE_APP_BUILD标识，26个重新生成的程序资源哈希与原候选全部一致；dist保留原release-info，明确其sourceCommit仍为b49ee9d，不虚构新来源。原生产ZIP保持SHA256 ff6df995afcb36bc13241017e1f51c4b01fc3a611d2ce24d161e295dc829dcb6，不覆盖、不删除。既有普通脚本与大包构建提示保留，未引入代码拆包或功能修改。

本轮生成的历史阶段输出另存regression-output并从HEAD恢复旧文件；本轮直接截图在regression-captures。验证结论只来自实际日志及三个verification.json。

待推送内容检查覆盖可达源码历史文本、环境文件/缓存/学习备份路径、公开证据及实际推送范围。原Git作者信息与真实记录保留，不改写为新历史。

实际历史扫描2293个文本对象，凭据候选0、环境配置文件0。2610个原待推送差异路径中，缓存、个人学习备份、视频/PPT及新增submission材料均为0；新发布文档另由提交钩子检查。GitHub连接只读核实既有公开仓库、默认master及push权限，未创建新仓库。全程未发生合并冲突或应用Bug。

推送前再次读取远程master；若不是已核对的2f5dc46，停止。只普通push master到已有origin，不推送保护分支或其他refs，不使用force。推送结果和最终HEAD以真实GitHub读取为准，不能预填成功。

## 真实推送结果

复核提交68096106e41984cf4c789ae69d20133225d5e66e已通过普通git push origin master:master上传，退出码0；实际远程从2f5dc46快进至6809610，读取远程HEAD与本地一致。推送前完整扫描2319个历史文本对象，凭据候选与环境文件均0。推送回执见push-result.json，原始输出见docs/competition/test-results/2026-11-04T13-32-56-704Z-github-push.log，附加扫描见security-pre-push.json。

GitHub连接器读取文件遇到客户端传输错误后，改用公开raw链接与Git服务验证。package.json、README.md均HTTP200、内容哈希与6809610一致，版本2.0.0。验证见github-verification.json。文档检查点随后仅追加发布证据并正常同步，不改程序或已验收候选ZIP；最终检查点HEAD由真实Git历史及交付回复标识，避免自引用。

## 手动Cloudflare部署

本轮不更新线上。负责人随后在现有wortly Pages项目创建Production部署，使用上一轮校验过的标准网站ZIP；GitHub更新不触发Direct Upload自动上线。先导出实际用户学习备份，上传后检查release-info的version/sourceCommit及原用户进度，缓存就绪后测试离线。已升级DB4的用户只能恢复DB4兼容版本，不能直接回退V1。

Safari、Firefox、真实手机及原生PWA安装升级继续列为待人工验证。完整客户端原始对话待导出，本轮仅保存实际可获取的可见消息。

原始推送输出存放在docs/competition/test-results/2026-11-04T13-32-56-704Z-github-push.log。收尾空白检查曾拦截porcelain固有的空格/制表格式，改用项目既有原始日志存放约定，保留字节与校验记录；未改应用、测试或检查标准。
