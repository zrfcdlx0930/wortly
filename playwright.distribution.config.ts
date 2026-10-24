import { defineConfig } from '@playwright/test'
import base from './playwright.config'
const port = Number(process.env.WORTLY_TEST_PORT ?? 43173)
const friendsPort = Number(process.env.WORTLY_FRIENDS_PORT ?? 43183)
if (
  ![port, friendsPort].every(
    (value) => Number.isInteger(value) && value >= 1024 && value <= 65535,
  ) ||
  port === friendsPort
)
  throw Error('测试端口无效或重复')
// 只使用独立自动化配置，不连接用户平时浏览器的个人资料。
export default defineConfig({
  ...base,
  testMatch: [
    'distribution.spec.ts',
    'pwa-native.spec.ts',
    'integration.spec.ts',
  ],
  testIgnore: [],
  workers: 1,
  outputDir: 'test-results/desktop',
  use: { ...base.use, baseURL: `http://127.0.0.1:${port}` },
  projects: [
    { name: 'chrome', use: { channel: 'chrome' } },
    { name: 'msedge', use: { channel: 'msedge' } },
  ],
  webServer: [
    {
      command: `npm run preview -- --port ${port} --strictPort`,
      url: `http://127.0.0.1:${port}`,
      reuseExistingServer: false,
    },
    {
      command: `npm run preview -- --outDir .competition-local/releases/friends-site --port ${friendsPort} --strictPort`,
      url: `http://127.0.0.1:${friendsPort}`,
      reuseExistingServer: false,
    },
  ],
})
