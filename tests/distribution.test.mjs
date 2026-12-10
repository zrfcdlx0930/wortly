import { describe, it, expect, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { inspectBuild } from '../scripts/prepare-distribution.mjs'
const temporary = []
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wortly-build-test-'))
  temporary.push(root)
  fs.mkdirSync(path.join(root, 'icons'))
  fs.mkdirSync(path.join(root, 'licenses'))
  for (const name of ['icon-192.png', 'icon-512.png', 'maskable-512.png'])
    fs.copyFileSync('public/icons/' + name, path.join(root, 'icons', name))
  const manifest = {
    name: 'Wortly · 朋友测试版',
    lang: 'zh-CN',
    id: './?edition=friends',
    scope: './',
    start_url: './#/competition',
    display: 'standalone',
    icons: [
      { src: 'icons/icon-192.png', sizes: '192x192' },
      { src: 'icons/maskable-512.png', sizes: '512x512', purpose: 'maskable' },
    ],
  }
  fs.writeFileSync(
    path.join(root, 'manifest.webmanifest'),
    JSON.stringify(manifest),
  )
  fs.writeFileSync(
    path.join(root, 'index.html'),
    '<html lang="zh-CN"><title>Wortly · 德语词汇学习</title><link rel="manifest" href="./manifest.webmanifest"><script src="./app.js"></script>',
  )
  fs.writeFileSync(
    path.join(root, 'app.js'),
    'console.log("fixture for package inspection only")',
  )
  fs.writeFileSync(
    path.join(root, 'sw.js'),
    'NavigationRoute index.html appearance-init.js test-guide.txt licenses/THIRD-PARTY-NOTICES.txt',
  )
  for (const name of [
    'appearance-init.js',
    'test-guide.txt',
    'licenses/THIRD-PARTY-NOTICES.txt',
  ])
    fs.writeFileSync(path.join(root, name), '')
  fs.writeFileSync(
    path.join(root, '_headers'),
    '/*\n  Cache-Control: no-cache\n',
  )
  return { root, manifest }
}
afterEach(() => {
  // 只移除本测试创建的系统临时目录，先验证绝对路径范围。
  for (const root of temporary.splice(0)) {
    if (!root.startsWith(path.join(os.tmpdir(), 'wortly-build-test-')))
      throw Error('临时目录越界')
    fs.rmSync(root, { recursive: true })
  }
})
describe('生产分发包检查', () => {
  it('接受独立朋友安装身份，拒绝当作正式包验收', () => {
    const { root } = fixture()
    expect(inspectBuild(root, true).edition).toBe('friends')
    expect(() => inspectBuild(root)).toThrow('应用清单身份')
  })
  it('拒绝丢失资源和错误图标尺寸', () => {
    const { root, manifest } = fixture()
    fs.unlinkSync(path.join(root, 'app.js'))
    expect(() => inspectBuild(root, true)).toThrow('缺少引用资源')
    fs.writeFileSync(path.join(root, 'app.js'), '')
    manifest.icons[0].sizes = '512x512'
    fs.writeFileSync(
      path.join(root, 'manifest.webmanifest'),
      JSON.stringify(manifest),
    )
    expect(() => inspectBuild(root, true)).toThrow('图标尺寸')
  })
  it('拒绝源码映射和仅供自动化的发布夹具', () => {
    const { root } = fixture()
    fs.writeFileSync(path.join(root, 'app.js'), 'wl-9901')
    expect(() => inspectBuild(root, true)).toThrow('测试夹具')
    fs.writeFileSync(path.join(root, 'app.js'), '')
    fs.writeFileSync(path.join(root, 'app.js.map'), '{}')
    expect(() => inspectBuild(root, true)).toThrow('非生产资源')
  })
  it('拒绝外部资源和未缓存的核心说明', () => {
    const { root } = fixture()
    fs.writeFileSync(
      path.join(root, 'index.html'),
      '<html lang="zh-CN"><title>Wortly · 德语词汇学习</title><script src="https://example.invalid/private.js"></script>',
    )
    expect(() => inspectBuild(root, true)).toThrow('包内相对路径')
    fs.writeFileSync(
      path.join(root, 'index.html'),
      '<html lang="zh-CN"><title>Wortly · 德语词汇学习</title><script src="./app.js"></script>',
    )
    fs.writeFileSync(path.join(root, 'sw.js'), 'NavigationRoute index.html')
    expect(() => inspectBuild(root, true)).toThrow('未预缓存')
  })
})
