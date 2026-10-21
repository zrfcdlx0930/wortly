# 第三方软件、字体与素材归属

由`npm run licenses:generate`从锁定依赖与本机实际许可文件生成；`npm run licenses:check`只读核对，运行/SW依赖缺许可时失败。不是对未访问网站或AI词条的法律授权声明。

| 分发相关包                       | 版本   | 声明许可 | 原文位置                                              |
| -------------------------------- | ------ | -------- | ----------------------------------------------------- |
| @fontsource-variable/nunito-sans | 5.3.0  | OFL-1.1  | node_modules/@fontsource-variable/nunito-sans/LICENSE |
| @phosphor-icons/react            | 2.1.10 | MIT      | node_modules/@phosphor-icons/react/LICENSE            |
| cookie                           | 1.1.1  | MIT      | node_modules/cookie/LICENSE                           |
| react                            | 19.3.1 | MIT      | node_modules/react/LICENSE                            |
| react-dom                        | 19.3.1 | MIT      | node_modules/react-dom/LICENSE                        |
| react-router                     | 7.18.4 | MIT      | node_modules/react-router/LICENSE.md                  |
| react-router-dom                 | 7.18.4 | MIT      | node_modules/react-router-dom/LICENSE.md              |
| scheduler                        | 0.28.0 | MIT      | node_modules/scheduler/LICENSE                        |
| set-cookie-parser                | 2.7.2  | MIT      | node_modules/set-cookie-parser/LICENSE                |
| ts-fsrs                          | 5.4.2  | MIT      | node_modules/ts-fsrs/LICENSE                          |
| workbox-background-sync          | 7.4.1  | MIT      | node_modules/workbox-background-sync/LICENSE          |
| workbox-broadcast-update         | 7.4.1  | MIT      | node_modules/workbox-broadcast-update/LICENSE         |
| workbox-build                    | 7.4.1  | MIT      | node_modules/workbox-build/LICENSE                    |
| workbox-cacheable-response       | 7.4.1  | MIT      | node_modules/workbox-cacheable-response/LICENSE       |
| workbox-core                     | 7.4.1  | MIT      | node_modules/workbox-core/LICENSE                     |
| workbox-expiration               | 7.4.1  | MIT      | node_modules/workbox-expiration/LICENSE               |
| workbox-google-analytics         | 7.4.1  | MIT      | node_modules/workbox-google-analytics/LICENSE         |
| workbox-navigation-preload       | 7.4.1  | MIT      | node_modules/workbox-navigation-preload/LICENSE       |
| workbox-precaching               | 7.4.1  | MIT      | node_modules/workbox-precaching/LICENSE               |
| workbox-range-requests           | 7.4.1  | MIT      | node_modules/workbox-range-requests/LICENSE           |
| workbox-recipes                  | 7.4.1  | MIT      | node_modules/workbox-recipes/LICENSE                  |
| workbox-routing                  | 7.4.1  | MIT      | node_modules/workbox-routing/LICENSE                  |
| workbox-strategies               | 7.4.1  | MIT      | node_modules/workbox-strategies/LICENSE               |
| workbox-streams                  | 7.4.1  | MIT      | node_modules/workbox-streams/LICENSE                  |
| workbox-sw                       | 7.4.1  | MIT      | node_modules/workbox-sw/LICENSE                       |
| workbox-window                   | 7.4.1  | MIT      | node_modules/workbox-window/LICENSE                   |
| zod                              | 4.6.7  | MIT      | node_modules/zod/LICENSE                              |

完整原文随PWA公开文件[THIRD-PARTY-NOTICES.txt](../public/licenses/THIRD-PARTY-NOTICES.txt)分发；全部直接/间接开发包的实际核对状态见[清单](phase05/dependency-licenses.json)。只构建而不在客户端分发的包仍按锁文件和本机许可记录。

Nunito Sans字体使用SIL OFL1.1，自托管Latin/Latin Extended；Phosphor通用图标MIT；两份既有原文均与当前安装包比对。中文使用系统字体，不分发系统字体。Wortly的SVG/派生PNG为项目原创，没有第三方图片、音频、品牌或吉祥物素材。词典仅作参考，不转载整段释义、例句或词表；词条释义/例句/译文/说明为AI辅助独立起草，人工语言及发布使用权仍需单独核实。
