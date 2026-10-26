# 手动更新现有Cloudflare站点

本轮只生成本地生产包，没有登录Cloudflare、上传资源、更改站点或推送Git。

## 上传文件

使用仓库内`.competition-local/releases/wortly-v1.0.0-ddf11c6052.zip`，或同名文件夹的**全部内容**；ZIP根目录直接有index.html，不含仓库、Git、docs、浏览器资料或本地学习备份。普通版本安装身份继续为`./`，应用名Wortly · 德语词汇学习，80词正式发布。

## 最简步骤

1. 更新前先在现有站点设置页导出正式学习备份；如果使用过演示，也在独立演示设置导出其备份。不要清除站点数据。
2. 登录Cloudflare，打开**现有**Workers & Pages中的Wortly Pages项目，选择创建新部署（Create a new deployment），选择Production生产环境。
3. 上传上述ZIP，检查根目录有index.html、sw.js、manifest.webmanifest、_headers、assets及icons，再保存并部署。继续使用原项目、域名和路径，不新建另一个站点来替代更新。
4. 部署完成后打开原网址，联网等待“新版本已就绪”，点击“更新”；保存/恢复期间会延后重载。检查正式词库80词、已有设置及进度，再断网刷新验证缓存。

[Cloudflare官方Direct Upload说明](https://developers.cloudflare.com/pages/get-started/direct-upload/)支持控制台上传文件夹或ZIP及向已有项目建立新部署。如果现有项目是Git集成方式，控制台不支持拖拽上传，需沿用原集成流程或由你授权Wrangler部署；本轮没有擅自切换项目类型或执行这些操作。

`_headers`保留静态资源no-cache重验证，SW保留显式确认更新、旧缓存清理和导航回退。[Cloudflare Headers说明](https://developers.cloudflare.com/pages/configuration/headers/)。真实HTTPS响应头、原生安装和线上更新效果需上传后检查，本机测试不能替代线上验收。

浏览器学习数据属于原来的站点来源；改域名、改浏览器或清除站点数据不会自动迁移IndexedDB。本次没有改数据库结构、名称或删除数据。旧标准版到新版的本地SW验证见本阶段报告；若你之前使用朋友专用安装版本，其Manifest身份不同，不能把本次标准版测试当作该安装身份已实机验证。
