# 本阶段文件清单

本次在仅有 `.git` 的目录中新增以下文件，没有覆盖既有应用代码。依赖目录、生产产物、临时测试报告不提交 Git。

后续阶段 01 UI 优化另新增根目录 `tailwind.css`、`src/domain/initial-learning-state.ts`、`src/pages/initial-state.test.tsx`、`e2e/ui-layout.spec.ts`、`scripts/capture-ui.mjs` 和 `docs/ui-optimization/`，具体修改及当前测试结果见 [本次 UI 优化报告](ui-optimization/report.md)。下文保留初次交付文件清单。

## 工程配置

| 文件                                                       | 职责                              |
| ---------------------------------------------------------- | --------------------------------- |
| `package.json`、`package-lock.json`、`.npmrc`              | 命令、精确依赖与锁定安装          |
| `tsconfig.json`、`tsconfig.app.json`、`tsconfig.node.json` | 严格类型与环境划分                |
| `vite.config.ts`                                           | React、Tailwind、Vitest、PWA 配置 |
| `playwright.config.ts`                                     | 生产预览与浏览器测试              |
| `eslint.config.js`                                         | TypeScript、React Hooks 代码检查  |
| `.prettierrc.json`、`.prettierignore`                      | 代码与文档格式                    |
| `.gitignore`、`.gitattributes`                             | 敏感/生成文件排除、统一换行       |
| `index.html`                                               | 中文页面入口、主题色和图标        |

## 应用源文件

```text
src/
  main.tsx
  app/App.tsx
  components/
    ui.tsx
    ui.test.tsx
    PwaNotice.tsx
    ThemeIcon.tsx
  domain/demo-content.ts
  features/card-demo/
    demo-machine.ts
    demo-machine.test.ts
    DemoPage.tsx
    DemoPage.test.tsx
  pages/
    HomePage.tsx
    LibraryPage.tsx
    RecordsPage.tsx
    SettingsPage.tsx
  styles/
    tokens.css
    app.css
    fonts.css
  test/setup.ts
e2e/app.spec.ts
```

## 原创图标与许可

```text
scripts/generate-icons.mjs
public/icons/
  wortly.svg
  icon-192.png
  icon-512.png
  maskable-512.png
  apple-touch-icon.png
public/licenses/
  Nunito-Sans-OFL.txt
  Phosphor-MIT.txt
```

## 文档与证据

`README.md`、`PRODUCT.md`、`DESIGN.md`、`.impeccable/design.json`、`docs/architecture.md`、`docs/assets.md`、`docs/development-log.md`、`docs/test-results.md`、本文件。

`docs/screenshots/`：每个 320、390、1280 宽度分别对应 `home`、`library`、`records`、`settings`、`demo`、`demo-back`，共 18 张 PNG；另有 `offline-demo.png`，总共 19 张。

`dist/` 为 `npm run build` 实际生成的可发布产物，其中包含 Manifest、Service Worker、带哈希的 JS/CSS、字体、图标及许可文件。该目录被 Git 忽略，可随时重建。
