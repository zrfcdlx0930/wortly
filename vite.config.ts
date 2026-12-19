import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// 朋友测试包有独立安装身份与启动入口，词库和数据库隔离规则不变。
const friends = process.env.WORTLY_FRIENDS_BUILD === '1'
let outputDir: string
export default defineConfig({
  base: './',
  preview: { proxy: {} },
  server: {
    proxy: {
      '^/audio/kerstin/[a-f0-9]{64}\\.mp3$': {
        target:
          process.env.WORTLY_AUDIO_ORIGIN || 'https://wortly.zrfcdlx.ccwu.cc',
        changeOrigin: true,
        configure(proxy) {
          // 代理只转发静态音频，避免向官网发送开发站点凭据。
          proxy.on('proxyReq', (req) => {
            req.removeHeader('cookie')
            req.removeHeader('authorization')
          })
        },
      },
    },
  },
  plugins: [
    {
      name: 'wortly-startup',
      configResolved(config) {
        outputDir = resolve(config.root, config.build.outDir)
      },
      apply: 'build',
      transformIndexHtml(html, { bundle }) {
        // 四级复习需要完整目录，直接并行取回带内容哈希的词库。
        const vocabulary = Object.keys(bundle!).find((file) =>
          /^assets\/beta-vocabulary-.*\.js$/.test(file),
        )
        // 独立测试夹具只含一条内置词条，无独立词库请求。
        if (!vocabulary) return html
        const theme = readFileSync('public/appearance-init.js', 'utf8')
        return html.replace(
          '<script src="./appearance-init.js"></script>',
          () =>
            '<script>' +
            theme +
            '</script>\n<link rel="modulepreload" crossorigin href="./' +
            vocabulary +
            '">',
        )
      },
    },
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'icons/*.png',
        'icons/*.svg',
        'licenses/*.txt',
        'test-guide.txt',
      ],
      manifest: {
        id: friends ? './?edition=friends' : './',
        name: friends ? 'Wortly · 朋友测试版' : 'Wortly · 德语词汇学习',
        short_name: friends ? 'Wortly 体验' : 'Wortly',
        description: 'Wortly V3.0 Beta 5 · A1–B2 德语词汇与语法。',
        lang: 'zh-CN',
        theme_color: '#F5F6F4',
        background_color: '#F5F6F4',
        display: 'standalone',
        start_url: friends ? './#/competition' : './',
        scope: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // 包含离线朗读索引的应用分块允许到 4 MiB，MP3 单独按需缓存。
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // 等待用户确认激活；本地事务由界面等待完成，旧版打开新库会拒绝写入。
        skipWaiting: false,
        clientsClaim: true,
        globPatterns: [
          '**/*.{js,css,html,svg,png,woff2}',
          'assets/zitat-*.txt',
        ],
        // 沿用成就版按正文摘要更新和校验的做法，防止回退页冒充离线资源。
        manifestTransforms: [
          async (entries) => ({
            manifest: entries.map((entry) => {
              if (!/^(index\.html|assets\/.*\.(?:js|css|txt))$/.test(entry.url))
                return entry
              const hash = createHash('sha256')
                .update(readFileSync(resolve(outputDir, entry.url)))
                .digest()
              return {
                ...entry,
                revision: hash.toString('hex'),
                integrity: 'sha256-' + hash.toString('base64'),
              }
            }),
          }),
        ],
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,mjs}'],
    clearMocks: true,
  },
})
