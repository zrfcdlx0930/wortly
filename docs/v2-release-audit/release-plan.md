# V2.0安全发布与回退预案（待负责人确认执行）

## 结论与发布门槛

技术审查通过，结论为**有条件发布**。线上实际DB3到V2 DB4、真实旧备份、新备份、刷新/关闭重启、正式/演示、多标签和SW切换均已实测。没有需要通过删除数据解决的问题。当前没有执行合并、推送或部署。

执行前落实三件事：用户从实际使用的浏览器/设备导出备份；保全原master未提交材料后确认合并目标；确认Cloudflare已有wortly项目的后台部署来源和生产目标。Safari、Firefox、真实手机/PWA安装仍待人工，负责人需决定首发支持范围。

## 1. 先保存真实用户数据

- 在原https://wortly.pages.dev/的设置导出正式JSON，确认下载文件非空并单独保管。用过演示时从/#/settings/demo另导出一份。每个浏览器/设备的数据独立，Chrome/Edge不互相同步；测试样本备份不代替用户自己的备份。
- 不清除站点数据、不卸载时勾选删除浏览数据，不为解决缓存问题删IndexedDB。备份含学习行为信息，不上传公开Git仓库。
- 外观主题独立保存在LocalStorage：同源升级保留，学习JSON跨浏览器恢复不包含外观选择。每日目标和发音偏好在学习备份中。
- 旧文件format1/storage3可导入V2，词性训练恢复为空。新文件format2/storage4包含原学习/FSRS/复习事件/薄弱点/设置及词性事件和未完成会话，不能直接给V1使用。

## 2. 保全并合并源码历史

本轮已验收功能从master顺序继承16个真实提交，新增的发布修复与审查提交继续追加。禁止squash、rebase/amend改写旧历史或force push。

原master工作树目前有既有归档改动和未跟踪PPT材料，不能直接覆盖。先复制保全这些材料并核对哈希，再由负责人确认它们是另行提交还是按明确路径暂存；不要自动stash整个工作区或删除材料。恢复材料时也不要用旧stages.json覆盖新归档索引。

获得后续执行授权后，重新读取远程HEAD并检查差异；若master仍是本次已核实的2f5dc46且为审查分支祖先，在安全工作区执行fast-forward-only合并至已批准的审查/发布分支头。若远程新增提交则停止直接快进，正常处理合并冲突并保留双方历史，重新测试。给最终确认的发布commit建立v2.0.0标签；不移动已有标签。V1参赛提交与原视频保留。

## 3. 构建并冻结最终包

本轮已修复版本硬编码，package与锁文件根版本为2.0.0，依赖版本全部不变；打包器读取项目版本。候选包信息见candidate-check.json。候选绑定内容修复commit bd2af41；审查文档后续提交不改变程序源码，正式合并/打标后应重新构建，使release-info绑定最终发布commit。

Windows Node24环境，先按锁文件安装（新检出时npm ci、evidence:install/doctor），再运行：

```powershell
npm run check
npm run build:friends
npm run build:release
npm run test:e2e
```

完整审查还需要解压本报告fixtures/online-v1-db3-test-fixture.zip到.competition-local/releases/v2-audit-old-site；这是保存的线上旧程序，只作升级测试，禁止拿它部署。既有旧标准版夹具phase078-previous-site仍按项目原测试准备流程保留。

build:release生成的正式标准包ZIP根必须直接有index.html、sw.js、manifest、assets、icons、licenses等；不要上传源码/参赛材料ZIP。release-check与candidate-check记录SHA256，验证真实解压和全部静态引用，确认version2.0.0、sourceCommit=最终发布commit、published80/topics8。ZIP不含用户JSON、.git、node_modules、原视频或旧站测试夹具。

## 4. GitHub同步（本轮不执行）

仓库已公开：https://github.com/zrfcdlx0930/wortly，当前远程master实测仍为2f5dc46。最终确认后普通push master及新发布标签，保留完整历史；无需公开浏览器资料、用户备份、私有收件目录或176MB原视频。

重新验证远程HEAD/标签、README、源码与测试。GitHub push与Cloudflare更新是两件事，不能把push成功当网站更新。

## 5. Cloudflare现有Pages项目（本轮不执行）

现有资料与用户历史说明为Direct Upload，仓库没有自动部署工作流。本轮没有Cloudflare CLI/账号凭据或适用的Pages管理连接，未登录后台，因此发布时仍需在控制台确认：项目wortly、Pages而非Workers、既有正式域名wortly.pages.dev、上传目标Production。不能仅凭公开静态文件断言后台集成设置。

依据Cloudflare [Direct Upload官方说明](https://developers.cloudflare.com/pages/get-started/direct-upload/)，向已有项目创建新部署，选择Production，上传经校验的最终V2标准生产ZIP或其根目录。不要创建新项目、更换域名或上传V1测试夹具。压缩包可用于控制台拖放；Wrangler接受目录，不接受ZIP。

如果先做Preview试发，预览域名与正式站的数据隔离，不能靠预览空数据证明原站迁移；本轮已有同源旧站→V2自动化，正式站仍要做真实设备确认。

## 6. 上线后核验

- 读取正式域名release-info.json，核对version/sourceCommit/buildId/sourceDigest，不以“能打开首页”代替版本确认。deployed:false是打包时静态字段，不单独代表网站是否已上传。
- 新无痕用户、一个原有学习用户、一个已有PWA分别检查。原用户联网等待“更新”，保存完成后再点；勿清数据消除旧缓存。确认首页新词性入口、浅深色、3D/测验/即时重试/直接测试/词性结果。
- 与旧备份核对已学词、目标、复习次数、FSRS下一次due和未完成会话。正式数据库名仍wortly-learning-v1，原名不变而内部版本升4；演示库同理，首次进入对应模式时独立升级。
- 再导出V2备份，确认包含词性；等缓存就绪后断网重载、学习及复习，恢复在线后检查更新。真实手机、Safari/Firefox和原生安装环境如未验收，明确标支持范围。

## 7. 严重问题的安全回退

**禁止把Cloudflare直接回退V1当作V2的数据回退。** 官方[网站回滚](https://developers.cloudflare.com/pages/configuration/rollbacks/)切换生产部署，不会把用户本机IndexedDB降级。本轮故意实测V2→V1：旧程序open3被拒绝，界面显示“当前应用早于本地数据库版本”；原v4 state/events/preferences/gender全部保留。重新发布V2后可读，并离线重启继续。

一旦可能已有任何用户升级，默认按存在v4处理，不能判断无人升级就贸然退旧包。准备保留DB4/备份格式2支持的已验证V2候选作为恢复基线；严重问题采用v4兼容的前向小补丁（如2.0.1），或在v4存储实现上仅回退展示变更。给修复构建新的内容/构建标识，验证SW资源更新，不只改未缓存的release-info。

已验证候选若需正式部署，重新绑定批准commit并构建，不自动拿本轮未批准包上线。不能执行删除数据库、重建空库、手动移除gender存储或强制把版本改3。浏览器会拒绝低版本打开，参考[IDBFactory.open](https://developer.mozilla.org/en-US/docs/Web/API/IDBFactory/open)。

如旧包已错误上线而用户只看到版本错误，保留浏览器数据，重新发布v4兼容包、联网更新即可恢复本轮已测场景。若实际数据本身损坏，先保全资料目录和现有备份再排障；V1旧备份只能恢复导出时状态，不能无损带回升级后的新记录或词性数据。完整覆盖恢复仍须用户确认，不自动覆盖。
