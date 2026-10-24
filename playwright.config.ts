import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.WORTLY_TEST_PORT ?? 4173)
if (!Number.isInteger(port) || port < 1024 || port > 65535)
  throw Error('测试端口无效')
export default defineConfig({
  testDir: './e2e',
  testIgnore: '**/pwa-native.spec.ts',
  fullyParallel: true,
  // 多视口截图和axe扫描较重，限制本机并发，避免挤占日常开发资源。
  workers: process.env.CI ? 2 : 4,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    serviceWorkers: 'allow',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run preview -- --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !process.env.CI,
  },
})
