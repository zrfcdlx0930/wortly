import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { spawnSync, execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
function files(root, prefix = '') {
  return fs
    .readdirSync(path.join(root, prefix), { withFileTypes: true })
    .flatMap((entry) => {
      const name = prefix + entry.name
      if (entry.isSymbolicLink()) throw Error('分发包不接受符号链接：' + name)
      return entry.isDirectory() ? files(root, name + '/') : [name]
    })
    .sort()
}
export function assertBuildIdentity(html, manifest, friends = false) {
  const standardName = 'Wortly · 德语词汇学习'
  if (
    html.match(/<title>([^<]+)<\/title>/i)?.[1] !== standardName ||
    html.match(/<html\b[^>]*\slang="([^"]+)"/i)?.[1] !== 'zh-CN'
  )
    throw Error('首页标题或语言不符合 Wortly 德语学习应用')
  if (
    manifest.name !== (friends ? 'Wortly · 朋友测试版' : standardName) ||
    manifest.lang !== 'zh-CN' ||
    manifest.display !== 'standalone' ||
    manifest.scope !== './' ||
    manifest.id !== (friends ? './?edition=friends' : './') ||
    manifest.start_url !== (friends ? './#/competition' : './')
  )
    throw Error('应用清单身份、语言或启动路径不匹配')
}

export function inspectBuild(directory, friends = false) {
  const root = path.resolve(directory)
  const names = files(root)
  for (const name of names) {
    if (
      name !== '_headers' &&
      !/^audio\/kerstin\/[a-f0-9]{64}\.mp3$/.test(name) &&
      !/\.(html|js|css|webmanifest|png|svg|woff2|txt|json)$/.test(name)
    )
      throw Error('非生产资源：' + name)
    if (
      /^\.|(?:^|\/)(?:src|docs|tests|node_modules|\.git)\//.test(name) ||
      name.endsWith('.map')
    )
      throw Error('禁止分发源码或私人目录：' + name)
  }
  const local = (ref, base = 'index.html') => {
    const url = new URL(ref, 'https://build.invalid/' + base)
    if (url.origin !== 'https://build.invalid' || url.search || url.hash)
      throw Error('资源不是包内相对路径：' + ref)
    const name = decodeURIComponent(url.pathname.slice(1))
    if (!names.includes(name)) throw Error('缺少引用资源：' + name)
    return name
  }
  const read = (name) => fs.readFileSync(path.join(root, name), 'utf8')
  const html = read('index.html')
  const manifest = JSON.parse(
    read(
      local(
        html.match(/<link[^>]*rel="manifest"[^>]*href="([^"]+)"/)?.[1] ??
          'manifest.webmanifest',
      ),
    ),
  )
  assertBuildIdentity(html, manifest, friends)
  for (const [ref] of [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(
    (match) => [match[1]],
  )) {
    if (!ref.startsWith('#')) local(ref)
  }
  for (const icon of manifest.icons) {
    const bytes = fs.readFileSync(path.join(root, local(icon.src)))
    if (
      bytes.length < 24 ||
      bytes.toString('hex', 0, 8) !== '89504e470d0a1a0a' ||
      `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}` !== icon.sizes
    )
      throw Error('图标尺寸或格式不符：' + icon.src)
  }
  if (
    !manifest.icons.some((icon) => icon.sizes === '192x192') ||
    !manifest.icons.some(
      (icon) => icon.sizes === '512x512' && icon.purpose === 'maskable',
    )
  )
    throw Error('缺少安装图标')
  const sw = read('sw.js')
  for (const required of [
    'index.html',
    'appearance-init.js',
    'test-guide.txt',
    'licenses/THIRD-PARTY-NOTICES.txt',
  ])
    if (!names.includes(required) || !sw.includes(required))
      throw Error('关键资源未预缓存：' + required)
  if (!sw.includes('NavigationRoute') || !sw.includes('index.html'))
    throw Error('离线导航回退缺失')
  if (!/Cache-Control: no-cache/.test(read('_headers')))
    throw Error('缺少宿主缓存重验证规则')
  for (const name of names.filter((name) => /\.(js|css)$/.test(name))) {
    const text = read(name)
    if (/隔离自动测试夹具|wl-9901/.test(text))
      throw Error('测试夹具混入生产包：' + name)
    if (name.endsWith('.css'))
      for (const match of text.matchAll(/url\((?:["']?)([^)"']+)["']?\)/g))
        if (!match[1].startsWith('data:')) local(match[1], name)
  }
  return {
    edition: friends ? 'friends' : 'standard',
    files: names.map((file) => {
      const bytes = fs.readFileSync(path.join(root, file))
      return { file, bytes: bytes.length, sha256: sha(bytes) }
    }),
  }
}

function prepare() {
  const output = path.resolve('.competition-local/releases/friends-site')
  const root = path.resolve('.')
  if (
    !output.startsWith(root + path.sep) ||
    output !== path.join(root, '.competition-local', 'releases', 'friends-site')
  )
    throw Error('构建目录越界')
  const git = (...args) =>
    execFileSync('git', args, { encoding: 'utf8', windowsHide: true }).trim()
  const sources = ['src', 'public']
    .flatMap((dir) => files(dir).map((name) => dir + '/' + name))
    .concat([
      'index.html',
      'tailwind.css',
      'vite.config.ts',
      'package.json',
      'package-lock.json',
      'scripts/prepare-distribution.mjs',
    ])
    .sort()
  const sourceDigest = sha(
    sources.map((file) => file + ':' + sha(fs.readFileSync(file))).join('\n'),
  )
  const baseCommit = git('rev-parse', 'HEAD')
  const buildId = `friends-${baseCommit.slice(0, 7)}-${sourceDigest.slice(0, 10)}`
  if (!process.env.npm_execpath) throw Error('请通过npm run build:friends执行')
  const result = spawnSync(
    process.execPath,
    [process.env.npm_execpath, 'run', 'build', '--', '--outDir', output],
    {
      stdio: 'inherit',
      windowsHide: true,
      env: {
        ...process.env,
        WORTLY_FRIENDS_BUILD: '1',
        VITE_APP_BUILD: buildId,
      },
    },
  )
  if (result.error) throw result.error
  if (result.status !== 0) throw Error('朋友测试生产构建失败')
  const builtAt = new Date().toISOString()
  const info = {
    edition: 'friends',
    buildId,
    builtAt,
    baseCommit,
    sourceDigest,
    words: JSON.parse(
      fs.readFileSync('src/content/lexicon/candidates.json', 'utf8'),
    ).entries.reduce((counts, entry) => {
      counts[entry.review.status] = (counts[entry.review.status] ?? 0) + 1
      return counts
    }, {}),
  }
  fs.writeFileSync(
    path.join(output, 'release-info.json'),
    JSON.stringify(info, null, 2) + '\n',
  )
  const report = { ...info, ...inspectBuild(output, true), deployed: false }
  fs.writeFileSync(
    '.competition-local/releases/distribution-check.json',
    JSON.stringify(report, null, 2) + '\n',
  )
  console.log(
    JSON.stringify({
      buildId,
      directory: '.competition-local/releases/friends-site',
      files: report.files.length,
      deployed: false,
    }),
  )
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  try {
    if (process.argv[2] === '--check')
      console.log(
        JSON.stringify(
          inspectBuild('.competition-local/releases/friends-site', true),
        ),
      )
    else prepare()
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
