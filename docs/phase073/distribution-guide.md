# 两位朋友测试与部署准备

本轮仅本地准备，没有HTTPS线上地址、远程推送或朋友实测结论。80词全部draft，内容语言与使用权未获发布批准；演示可以测试功能，不能当作已审核德语教学版本推广。

## 准备生产包

使用Node24及既有Windows环境，在仓库根目录：

```powershell
npm ci
npm run build
npm run build:friends
npm run distribution:check
npm run preview -- --outDir .competition-local/releases/friends-site --port 43183 --strictPort
```

本机打开`http://127.0.0.1:43183/#/competition`。已安装依赖时不必重装。生产包在`.competition-local/releases/friends-site/`，审计在相邻distribution-check.json；test-guide.txt是可发给朋友的说明与反馈模板。构建标识包含当时HEAD和源码指纹；有未提交源码时不能把HEAD说成包的完整源码，核对源码指纹及本阶段实际测试报告。不要把自动化生成的test-results/phase06-isolated-builds用于分发，其中是虚构发布状态的结构夹具。

标准`npm run build`仍输出dist，保持原Wortly安装名称和正式首页。朋友包使用独立manifest id“?edition=friends”，安装名“Wortly · 朋友测试版”，从演示指南启动；不更改原数据库。两个安装身份在同一来源共用站点存储，正式与演示仍是原来两个数据库；浏览器、电脑和不同域名之间不自动同步。

## 推荐的待确认托管方式

推荐使用[Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)上传预构建资源，无需公开Git仓库，也无需向项目写入账户凭据。该方式支持目录或ZIP；后续可以在同一个项目再次上传新版本。实际账号、平台及部署需由用户另行确认，本轮没有登录、创建项目或上传。

确认后在Cloudflare账户的Workers & Pages选择Pages的Direct Upload，上传friends-site的**内容**，保证站点根目录直接包含index.html、sw.js、manifest.webmanifest、_headers等。不要把仓库、docs、.git、.competition-local整个目录或浏览器测试资料上传。若用ZIP，ZIP根目录同样必须是index.html，不能再套friends-site文件夹。

保持固定的HTTPS域名，给两位朋友发送`https://实际域名/#/competition`。先在该实际地址重新检查安装、断网重开和更新，再扩大分发；本机回环地址验证不能冒充线上HTTPS实测。变更域名会创建新站点存储，旧进度需手动备份迁移。

[_headers机制](https://developers.cloudflare.com/pages/configuration/headers/)已准备no-cache重验证及noindex提示；实际宿主响应头需部署后确认。noindex不是密码或隐私保护。只上传生产包避免上传Git历史，但浏览器必须下载JS和80draft预览内容，这些客户端资源可被查看，不等于源代码或词库保密。若要限制只有两位朋友访问，需要用户确认额外访问控制，不擅自配置登录服务。

## Chrome与Edge安装、更新和卸载

首次联网打开HTTPS体验链接，等到“页面已缓存”。使用普通窗口，企业策略或隐私窗口可能限制安装。安装是可选项，不安装也能体验。应用设置页与演示指南在收到浏览器真实安装事件时显示“安装Wortly”；没有该按钮时使用浏览器菜单。

- Chrome：地址栏安装图标，或菜单“投放、保存和分享→将网页安装为应用”。管理/卸载可使用应用菜单或chrome://apps。以当前浏览器实际菜单为准。[Chrome官方说明](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DDesktop&hl=zh-Hans)
- Edge：地址栏安装图标，或菜单中的应用安装入口；在edge://apps查看、打开或卸载。安装到系统后可从开始菜单启动。[Edge官方说明](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/ux)
- 断网重开：成功缓存后关闭应用窗口，断网并重新打开；演示学习、测验、已缓存词卡与复习应能使用。首次未缓存、缓存被清理/回收时不能保证启动。TTS依赖本地德语声音，外部词典链接需要网络。
- 更新：负责人确认并在同一HTTPS项目上传新包；朋友联网打开或切回应用，看到“新版本已就绪”后点击“更新”，等待当前保存/恢复事务结束。检查演示页构建标识变化与原进度保留；没看到提示先确认在线并重新切回窗口，不清站点数据强行“修复”。名称/图标的系统更新可能另有浏览器提示。
- 卸载前：在演示设置导出JSON备份。浏览器可能询问是否同时清除站点数据；清除后不能承诺保留进度。卸载应用本身和清理网站数据不是同一个操作。

本机协议自动化的安装/独立窗口/卸载与菜单人工点击分别记录，结果见test-results.md。Safari、Firefox、真实手机和朋友电脑不能沿用本机结论。

## 发给朋友的最短体验顺序

1. 从体验链接进入指南，在“演示备份与设置”设5词。
2. 开始隔离学习；翻卡、朗读、展开语法、做测验，可故意错一次冠词；中途刷新确认恢复。
3. 完成一组后从体验链接进入“复习与强化演示”，主动回想→翻面→Again/Hard/Good。无到期词时在学习设置说明中推进演示时间24小时。
4. 缓存后断网重开；切换主题与查看3D卡片。回正式记录应仍为0，正式学习为空属于预期。
5. 用[test-guide.txt](../../public/test-guide.txt)末尾模板反馈。更新项需负责人提供下一版再测，尚未测试时填写“未测试”。

| 测试者 | 建议浏览器     | 当前状态                 |
| ------ | -------------- | ------------------------ |
| A      | Windows Chrome | 待用户转发并收集真实反馈 |
| B      | Windows Edge   | 待用户转发并收集真实反馈 |

不填写朋友姓名、虚构日期或替朋友勾选通过；反馈无需附私人账号或完整学习备份。
