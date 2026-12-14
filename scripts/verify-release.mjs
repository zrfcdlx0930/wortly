import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')

export async function verifyDeployedBuild(url, files) {
  const site = new URL(url)
  if (
    site.protocol !== 'https:' ||
    site.username ||
    site.password ||
    site.pathname !== '/' ||
    site.search ||
    site.hash
  )
    throw Error('请填写 Cloudflare 控制台确认的 HTTPS 站点首页地址')

  const entry = files.find(({ file }) => /^assets\/index-[^/]+\.js$/.test(file))
  if (!entry) throw Error('发布清单缺少应用入口脚本')
  const required = [
    'index.html',
    'manifest.webmanifest',
    'release-info.json',
    'sw.js',
  ]
  for (const file of required)
    if (!files.some((item) => item.file === file))
      throw Error('发布清单缺少文件：' + file)
  // 全部音频在打包时逐一校验，线上只抽查三个音频，避免并发请求全库。
  const audio = files.filter((item) => item.file.endsWith('.mp3'))
  const checks = files.filter(
    (item) => item.file !== '_headers' && !item.file.endsWith('.mp3'),
  )
  if (audio.length)
    checks.push(audio[0], audio[Math.floor(audio.length / 2)], audio.at(-1))
  await Promise.all(
    checks.map(async ({ file, sha256: expected }) => {
      // Pages 将 /index.html 规范化为 /，直接请求首页能保留同源校验。
      const response = await fetch(
        new URL(file === 'index.html' ? '/' : '/' + file, site),
        {
          cache: 'no-store',
          redirect: 'error',
          signal: AbortSignal.timeout(15_000),
        },
      )
      if (!response.ok)
        throw Error(`站点的 ${file} 返回 HTTP ${response.status}`)
      if (sha256(Buffer.from(await response.arrayBuffer())) !== expected)
        throw Error(`站点的 ${file} 与本地德语生产包不一致`)
    }),
  )
}

async function main() {
  const [url, ...extra] = process.argv.slice(2)
  if (extra.length || url?.startsWith('--'))
    throw Error('用法：npm run release:verify -- [站点首页地址]')
  const report = JSON.parse(
    readFileSync(
      path.join('.competition-local/releases', 'release-check.json'),
      'utf8',
    ),
  )
  if (
    report.edition !== 'standard' ||
    sha256(readFileSync(report.zip)) !== report.zipSha256
  )
    throw Error('生产 ZIP 与发布清单不匹配，请重新运行 npm run build:release')
  console.log(`德语生产 ZIP 校验通过：${report.zip}（${report.buildId}）`)
  if (url) {
    await verifyDeployedBuild(url, report.files)
    console.log(`站点首页、PWA、版本和应用资源及音频抽查通过：${url}`)
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
