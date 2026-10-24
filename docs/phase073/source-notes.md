# 本轮实际查阅的外部说明

本轮通过web.open实际读取以下官方页面，只据此整理安装与部署步骤，不构成80词语言核验或来源使用权批准。页面读取的准确时刻不另造；实际工具过程保留在当前会话，归档时间不冒充页面访问时间。菜单可能随版本变化，线上托管效果仍待部署确认。

| 官方页面                                                                                                     | 本轮使用范围                                                |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| [Chrome使用Web应用](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DDesktop&hl=zh-Hans) | 电脑安装、应用管理与卸载；删除站点数据的影响                |
| [Edge使用PWA](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/ux)                      | 地址栏安装、edge://apps管理、Windows集成                    |
| [Edge PWA开发入门](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/)            | 静态HTTPS托管、localhost例外、部署新版本更新                |
| [Cloudflare Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)               | 上传预构建目录/ZIP，无需连接Git仓库；后续新部署             |
| [Cloudflare Headers](https://developers.cloudflare.com/pages/configuration/headers/)                         | public/_headers复制到产物后由宿主解释；no-cache/noindex配置 |

Chrome DevTools协议网站本轮仅返回动态查看器/重定向，未据此声称读取完整PWA方法文档；尝试读取GitHub协议JSON返回404，没有用失败访问伪造外部证据。原生自动化方法参数直接核对本项目已安装playwright-core/types/protocol.d.ts的PWA域定义，能力与实际调用结果另见浏览器报告。

Microsoft支持页无ID的试探URL返回404，最终安装说明采用上表实际可读的Microsoft Learn页面。仅访问说明页面不代表已经部署、登录账户、完成朋友测试或取得任何词典许可。
