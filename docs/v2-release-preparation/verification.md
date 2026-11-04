# V2.0最终发布候选验证

## 整合与材料

在独立Windows工作树创建codex/v2-release-2.0.0，从master 2f5dc46执行ff-only，继承到aa8a772；19笔V2功能与审查提交完整保留。发布内容提交b49ee9dc73f174600c459948f6ec508af4534df4。没有改动应用源码、词库、依赖、PWA配置、数据库或已提交的submission材料。

master的14个未提交文件原位保留；76文件共185232039字节的私有备份包括原submission、AI证据、桌面正式视频和PPT。复制后核对全部SHA256。完整逐项用途在materials-inventory.md，哈希在materials-protection.json。

## 本轮命令

| 命令                        | 实际结果                                                         |
| --------------------------- | ---------------------------------------------------------------- |
| npm ci --no-audit --no-fund | 按锁文件安装546个包，项目钩子安装成功                            |
| npm run check               | TypeScript、ESLint、Prettier全部通过；32文件、212项单元/组件通过 |
| npm run build:friends       | 隔离朋友测试构建通过，供既有分发回归使用                         |
| npm run build:release       | 标准2.0.0生产构建通过，80 published、8主题                       |
| npm run test:e2e            | 113项Chromium全部通过，用时3.2分钟                               |

类型、检查与构建原始输出位于docs/competition/test-results，本阶段reportRefs关联原始命令、退出码、时间、HEAD及源码哈希。

浏览器实际访问的release-info已核对为b49ee9d。覆盖320px、390px手机及1280×720、1366×768、1920×1080等桌面，浅深色、主题持久化、原有学习/FSRS及四阶段功能均通过。三项发布专用审查再次验证：实际线上V1夹具生成的双库数据3→4升级、SW资源切换、离线重启、回退V1拒绝读取但保留v4数据；新用户初始化、真实旧备份和V2完整备份；旧标签页阻塞后的提示与安全重试。实际结果见本目录三个verification.json。

浏览器生成的旧阶段输出已逐文件另存regression-output，然后从HEAD恢复旧文件；本轮新截图保存在regression-captures。旧证据与已提交材料不被新结果覆盖。

初次启动检查辅助脚本时，PowerShell拼接路径多出加号，出现MODULE_NOT_FOUND，尚未运行测试。重命名该本地临时脚本后重新执行成功；未改应用或测试断言。本轮未发现需要修改产品代码的问题。

构建仍有两个既有提示：主JS超过500kB；appearance-init.js为主题首屏初始化使用的普通阻塞脚本，未按ES Module打包。构建退出码0，主题初始化及离线由浏览器回归检查；本轮不扩展成代码拆包或UI改造。

## 最终网站包

标准包路径：.competition-local/releases/wortly-v2.0.0-dff8cf30e6.zip。1196073字节，27文件；SHA256：ff6df995afcb36bc13241017e1f51c4b01fc3a611d2ce24d161e295dc829dcb6。

CRC、真实解压、逐文件哈希与根目录结构通过。与上一轮候选资源逐文件比较，仅release-info.json的提交号和构建时间变化；sourceDigest相同。包不含源码、测试、参赛文档、视频、node_modules、.git或学习备份。完整记录见package-check.json。

构建绑定b49ee9d；后续验证报告和证据检查点仅追加文档，不改变程序资源。不要把后续文档HEAD误填为包内sourceCommit。原审查工作树的旧候选包未被覆盖。

## 发布前人工事项

负责人已在本轮确认：Cloudflare仍为wortly Pages、Direct Upload、wortly.pages.dev；未登录控制台执行部署。GitHub仍使用zrfcdlx0930/wortly，普通快进推送与Pages生产上传分别执行。

额外读取公开站点元信息首次遇到ECONNRESET（TLS连接建立前中断），再次只读访问成功，release-info及Manifest均为HTTP200，线上仍是1.0.0、4aa1f4a；远程master仍为2f5dc46。本地113项浏览器回归使用独立服务器及既有真实V1资源夹具。成功访问结果及远程HEAD复核见targets.json。

确认上线前，每个实际浏览器导出旧版学习JSON并保管；使用演示时另备份。Safari、Firefox、真实手机及原生PWA安装升级尚未验证。首次上线后在原域名的已有用户上核对进度、FSRS due、词性记录、新备份及离线重启。

严重故障只恢复DB4兼容的已验证V2包或前向修复，不回滚未经v4兼容处理的V1，不删除数据库。具体顺序见release-plan.md。

本轮提交：b49ee9d（安全整合与材料保护）、ff7ff5c（最终包、完整测试及发布证据）。接下来的文档检查点只冻结索引，不改变b49ee9d绑定的生产资源。发布分支收尾后应为干净；原master仍保留14个未提交文件，未移动HEAD。
