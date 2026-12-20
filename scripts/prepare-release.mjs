import fs from 'node:fs'
import achievement from '../docs/achievement/release/lock.json' with { type: 'json' }
import {
  restoreAchievementRelease,
  restorePreviousAssets,
} from './achievement-release.mjs'
import previous from '../docs/zitat/release/previous.json' with { type: 'json' }
import live from '../docs/v3-beta5/live-info.json' with { type: 'json' }
import expected from '../docs/v3-beta5/live-files.json' with { type: 'json' }
import { assets } from './audio/release-lock.mjs'
import { matchPublishedOrder } from './audio/order.mjs'
import { applyPatch, ensureInputs } from './audio/inputs.mjs'
import { prepareKerstin } from './audio/release.mjs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { crc32 } from 'node:zlib'
import { spawnSync, execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { inspectBuild } from './prepare-distribution.mjs'
import { publishedEntries } from '../src/domain/lexicon/schema.ts'
import { buildBetaVocabulary } from '../src/content/lexicon/production/beta-vocabulary.ts'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
function files(root, prefix = '') {
  return fs
    .readdirSync(path.join(root, prefix), { withFileTypes: true })
    .flatMap((entry) => {
      if (entry.isSymbolicLink()) throw Error('生产包不接受符号链接')
      const name = prefix + entry.name
      return entry.isDirectory() ? files(root, name + '/') : [name]
    })
    .sort()
}
// ZIP根目录直接包含index.html，无嵌套目录，不引入额外压缩依赖。
export function writeSiteZip(root, target, now = new Date()) {
  const chunks = [],
    directory = []
  let offset = 0
  const date =
    ((now.getUTCFullYear() - 1980) << 9) |
    ((now.getUTCMonth() + 1) << 5) |
    now.getUTCDate()
  const time =
    (now.getUTCHours() << 11) |
    (now.getUTCMinutes() << 5) |
    Math.floor(now.getUTCSeconds() / 2)
  const names = files(root)
  for (const name of names) {
    const filename = Buffer.from(name),
      bytes = fs.readFileSync(path.join(root, name))
    const checksum = crc32(bytes) >>> 0
    const header = Buffer.alloc(30)
    header.writeUInt32LE(0x04034b50)
    header.writeUInt16LE(20, 4)
    header.writeUInt16LE(0x800, 6)
    header.writeUInt16LE(time, 10)
    header.writeUInt16LE(date, 12)
    header.writeUInt32LE(checksum, 14)
    header.writeUInt32LE(bytes.length, 18)
    header.writeUInt32LE(bytes.length, 22)
    header.writeUInt16LE(filename.length, 26)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x800, 8)
    central.writeUInt16LE(time, 12)
    central.writeUInt16LE(date, 14)
    central.writeUInt32LE(checksum, 16)
    central.writeUInt32LE(bytes.length, 20)
    central.writeUInt32LE(bytes.length, 24)
    central.writeUInt16LE(filename.length, 28)
    central.writeUInt32LE(offset, 42)
    chunks.push(header, filename, bytes)
    directory.push(central, filename)
    offset += header.length + filename.length + bytes.length
  }
  const centralBytes = Buffer.concat(directory),
    end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(names.length, 8)
  end.writeUInt16LE(names.length, 10)
  end.writeUInt32LE(centralBytes.length, 12)
  end.writeUInt32LE(offset, 16)
  fs.writeFileSync(target, Buffer.concat([...chunks, centralBytes, end]))
}

async function prepare() {
  if (process.argv.length !== 2) throw Error('用法：npm run build:release')
  const edition = 'standard'
  const catalog = JSON.parse(
    fs.readFileSync('src/content/lexicon/candidates.json', 'utf8'),
  )
  const registry = JSON.parse(
    fs.readFileSync('src/content/lexicon/human-reviews.json', 'utf8'),
  )
  const words = publishedEntries(catalog, registry)
  if (words.length !== 200 || words.length !== catalog.entries.length)
    throw Error('基础正式目录必须有 200 个校验通过的词条')
  const { entries, byLevel } = buildBetaVocabulary(words)
  const bilingualExamples = entries.reduce(
    (sum, word) => sum + word.examples.length,
    0,
  )
  if (bilingualExamples !== 8000)
    throw Error('Beta 1 必须包含 8,000 组德中例句')
  await ensureInputs()
  const recordings = prepareKerstin(entries)
  await applyPatch(recordings)
  const sources = ['src', 'public']
    .flatMap((folder) => files(folder).map((name) => folder + '/' + name))
    .concat([
      'index.html',
      'tailwind.css',
      'tsconfig.json',
      'tsconfig.app.json',
      'tsconfig.node.json',
      'vite.config.ts',
      'package.json',
      'package-lock.json',
      'scripts/prepare-release.mjs',
      'scripts/achievement-release.mjs',
      'docs/achievement/release/lock.json',
      'docs/zitat/release/previous.json',
      'scripts/audio/release.mjs',
      'scripts/audio/inputs.mjs',
      'scripts/audio/order.mjs',
      'scripts/audio/release-lock.mjs',
      '.competition-local/audio/production.json',
      'scripts/prepare-distribution.mjs',
    ])
    .sort()
  const sourceDigest = sha(
    [
      edition,
      ...sources.map((file) => file + ':' + sha(fs.readFileSync(file))),
    ].join('\n'),
  )
  const version = JSON.parse(fs.readFileSync('package.json', 'utf8')).version
  const reproduce = version === live.version
  const isAchievement = version === achievement.info.version
  const isZitat = version === '3.0.0-beta.5-zitat.1'
  const published = isAchievement ? achievement.info : reproduce ? live : null
  const buildId =
    published?.buildId ?? `wortly-v${version}-${sourceDigest.slice(0, 10)}`
  if (!process.env.npm_execpath) throw Error('请运行npm run build:release')
  const built = spawnSync(
    process.execPath,
    [process.env.npm_execpath, 'run', 'build'],
    {
      stdio: 'inherit',
      windowsHide: true,
      env: {
        ...process.env,
        WORTLY_FRIENDS_BUILD: '0',
        VITE_APP_BUILD: buildId,
        VITE_WORTLY_AUDIO_VOICE: 'kerstin',
      },
    },
  )
  if (built.error || built.status !== 0)
    throw built.error ?? Error('正式构建失败')
  const root = path.resolve('.competition-local/releases')
  fs.mkdirSync(root, { recursive: true })
  const directoryPrefix = path.resolve(root, buildId)
  if (!directoryPrefix.startsWith(root + path.sep)) throw Error('输出越界')
  fs.mkdirSync('dist/audio/kerstin', { recursive: true })
  for (const [hash, file] of recordings)
    fs.copyFileSync(file, 'dist/audio/kerstin/' + hash + '.mp3')
  // 仅文档检查点不会改变应用身份。ZIP 文件时间也固定为同一来源提交时间。
  const [sourceCommit, epoch] = execFileSync(
    'git',
    [
      'log',
      '-1',
      '--format=%H %ct',
      '--',
      'src',
      'public',
      ...sources.filter(
        (file) => !/^(src|public|\.competition-local)\//.test(file),
      ),
    ],
    { encoding: 'utf8', windowsHide: true },
  )
    .trim()
    .split(' ')
  const releaseTime = published
    ? new Date(published.builtAt)
    : new Date(Number(epoch) * 1000)
  const info = published ?? {
    voice: 'de_DE-kerstin-low',
    audioFiles: recordings.size,
    edition,
    version,
    buildId,
    builtAt: releaseTime.toISOString(),
    sourceCommit,
    sourceDigest,
    published: entries.length,
    legacyWordCount: words.length,
    studyWords: entries.length,
    wordsByLevel: byLevel,
    bilingualExamples,
    topics: 8,
    deployed: false,
  }
  fs.writeFileSync(
    'dist/release-info.json',
    JSON.stringify(info, null, 2) + '\n',
  )
  if (reproduce) {
    const sw = 'dist/sw.js'
    fs.writeFileSync(
      sw,
      matchPublishedOrder(fs.readFileSync(sw, 'utf8'), assets.order),
    )
  }
  if (isAchievement) restoreAchievementRelease('dist')
  if (isZitat) restorePreviousAssets('dist', previous)
  const inspected = inspectBuild('dist', false)
  if (reproduce) {
    const site = inspected.files.filter(
      (x) => !x.file.endsWith('.mp3') && x.file !== '_headers',
    )
    if (
      site.length !== Object.keys(expected).length ||
      site.some((x) => expected[x.file] !== x.sha256)
    )
      throw Error('与官网热修版资源不一致。发布新应用前请变更版本号。')
  }
  const chunks = inspected.files.filter(({ file }) =>
    /^assets\/beta-vocabulary-.*\.js$/.test(file),
  )
  const worker = fs.readFileSync('dist/sw.js', 'utf8')
  if (worker.includes('.mp3')) throw Error('不允许预缓存全库音频')
  const activeChunks = chunks.filter(
    ({ file }) =>
      !(isAchievement && file in achievement.previous.assets) &&
      !(isZitat && file in previous.assets),
  )
  if (
    !activeChunks.length ||
    activeChunks.some(({ file }) => !worker.includes(file))
  )
    throw Error('Beta 1 词库资源未进入离线预缓存')
  const directory = fs.mkdtempSync(directoryPrefix + '-')
  fs.cpSync('dist', directory, { recursive: true })
  const zip = directory + '.zip'
  // 成就版兼容包在应用构建后单独发布，ZIP 和应用元数据的时间各自沿用原记录。
  writeSiteZip(
    directory,
    zip,
    isAchievement ? new Date(achievement.zipTime) : releaseTime,
  )
  const zipSha256 = sha(fs.readFileSync(zip))
  if (isAchievement && zipSha256 !== achievement.zipSha256)
    throw Error('成就版 ZIP 与官网发布记录不一致，拒绝作为同版交付。')
  const report = {
    ...inspected,
    ...info,
    reproductionCommit: sourceCommit,
    reproductionDigest: sourceDigest,
    directory: path.relative('.', directory).replaceAll('\\', '/'),
    zip: path.relative('.', zip).replaceAll('\\', '/'),
    zipBytes: fs.statSync(zip).size,
    zipSha256,
  }
  fs.writeFileSync(
    path.join(root, 'release-check.json'),
    JSON.stringify(report, null, 2) + '\n',
  )
  console.log(
    JSON.stringify({
      buildId,
      directory: report.directory,
      zip: report.zip,
      studyWords: entries.length,
      deployed: false,
    }),
  )
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  prepare().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
