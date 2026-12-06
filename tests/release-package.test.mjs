import { describe, it, expect, vi } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { crc32 } from 'node:zlib'
import { assertBuildIdentity } from '../scripts/prepare-distribution.mjs'
import { writeSiteZip } from '../scripts/prepare-release.mjs'
import { verifyDeployedBuild } from '../scripts/verify-release.mjs'

describe('正式静态包ZIP', () => {
  it('ZIP根目录有index.html，CRC/长度与实际文件相符，无外层目录', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wortly-zip-'))
    try {
      fs.writeFileSync(path.join(root, 'index.html'), '<main>Wortly</main>')
      fs.mkdirSync(path.join(root, 'assets'))
      fs.writeFileSync(
        path.join(root, 'assets/app.js'),
        'export const version=1',
      )
      const zip = path.join(root, '..', path.basename(root) + '.zip')
      try {
        writeSiteZip(root, zip)
        const bytes = fs.readFileSync(zip),
          names = []
        let cursor = 0
        while (bytes.readUInt32LE(cursor) === 0x04034b50) {
          const length = bytes.readUInt32LE(cursor + 18),
            n = bytes.readUInt16LE(cursor + 26),
            name = bytes.subarray(cursor + 30, cursor + 30 + n).toString()
          const data = bytes.subarray(cursor + 30 + n, cursor + 30 + n + length)
          expect(bytes.readUInt32LE(cursor + 14)).toBe(crc32(data) >>> 0)
          names.push(name)
          cursor += 30 + n + length
        }
        expect(names).toEqual(['assets/app.js', 'index.html'])
        expect(bytes.readUInt32LE(bytes.length - 22)).toBe(0x06054b50)
        expect(bytes.readUInt16LE(bytes.length - 12)).toBe(2)
      } finally {
        if (fs.existsSync(zip)) fs.unlinkSync(zip)
      }
    } finally {
      // 仅删除本测试刚创建的两个明确文件及空目录，不递归操作计算路径。
      fs.unlinkSync(path.join(root, 'assets/app.js'))
      fs.rmdirSync(path.join(root, 'assets'))
      fs.unlinkSync(path.join(root, 'index.html'))
      fs.rmdirSync(root)
    }
  })
})

describe('Cloudflare 德语生产包核对', () => {
  const html = '<html lang="zh-CN"><title>Wortly · 德语词汇学习</title></html>'
  const manifest = {
    name: 'Wortly · 德语词汇学习',
    lang: 'zh-CN',
    display: 'standalone',
    id: './',
    start_url: './',
    scope: './',
  }

  it('接受中文界面的德语生产包，拒绝同名英语版本和语言标识错误', () => {
    expect(() => assertBuildIdentity(html, manifest)).not.toThrow()
    expect(() =>
      assertBuildIdentity(html, {
        ...manifest,
        name: 'wortly – Englisch lernen',
        lang: 'de',
        start_url: '/learn',
      }),
    ).toThrow('应用清单身份、语言或启动路径不匹配')
    expect(() =>
      assertBuildIdentity(html.replace('zh-CN', 'de'), manifest),
    ).toThrow('首页标题或语言不符合 Wortly 德语学习应用')
    expect(() =>
      assertBuildIdentity(
        html.replace('德语词汇学习', '英语词汇学习'),
        manifest,
      ),
    ).toThrow('首页标题或语言不符合 Wortly 德语学习应用')
  })

  it('保持朋友包的安装身份和启动路径', () => {
    const friends = {
      ...manifest,
      name: 'Wortly · 朋友测试版',
      id: './?edition=friends',
      start_url: './#/competition',
    }
    expect(() => assertBuildIdentity(html, friends, true)).not.toThrow()
    expect(() => assertBuildIdentity(html, friends)).toThrow('应用清单')
  })

  it('验证指定域名和发布文件，拒绝应用清单或实际入口脚本不一致', async () => {
    const assets = new Map([
      ['/', html],
      ['/manifest.webmanifest', JSON.stringify(manifest)],
      ['/release-info.json', '{"buildId":"build-1"}'],
      ['/sw.js', 'worker-1'],
      ['/assets/index-build.js', 'entry-1'],
    ])
    const files = Array.from(assets, ([url, body]) => ({
      file: url === '/' ? 'index.html' : url.slice(1),
      sha256: createHash('sha256').update(body).digest('hex'),
    }))
    const fetchAsset = vi.fn(
      async (url) => new Response(assets.get(url.pathname)),
    )
    vi.stubGlobal('fetch', fetchAsset)
    try {
      await expect(
        verifyDeployedBuild('http://wrong.pages.dev', files),
      ).rejects.toThrow('HTTPS')
      expect(fetchAsset).not.toHaveBeenCalled()
      await expect(
        verifyDeployedBuild('https://preview.pages.dev/', files),
      ).resolves.toBeUndefined()
      expect(fetchAsset).toHaveBeenCalledTimes(5)
      expect(
        fetchAsset.mock.calls.every(
          ([url]) => url.host === 'preview.pages.dev',
        ),
      ).toBe(true)
      assets.set(
        '/manifest.webmanifest',
        '{"name":"wortly – Englisch lernen","lang":"de"}',
      )
      await expect(
        verifyDeployedBuild('https://preview.pages.dev/', files),
      ).rejects.toThrow('manifest.webmanifest')
      assets.set('/manifest.webmanifest', JSON.stringify(manifest))
      assets.delete('/assets/index-build.js')
      await expect(
        verifyDeployedBuild('https://preview.pages.dev/', files),
      ).rejects.toThrow('assets/index-build.js')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
