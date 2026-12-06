import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { crc32 } from 'node:zlib'
import { spawnSync, execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { inspectBuild } from './prepare-distribution.mjs'
import { publishedEntries } from '../src/domain/lexicon/schema.ts'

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
  const args = process.argv.slice(2)
  const local = args[0] === '--local-vocabulary'
  if (args.length !== Number(local))
    throw Error('用法：npm run build:release -- [--local-vocabulary]')
  const edition = local ? 'local-vocabulary' : 'standard'
  const catalog = JSON.parse(
    fs.readFileSync('src/content/lexicon/candidates.json', 'utf8'),
  )
  const registry = JSON.parse(
    fs.readFileSync('src/content/lexicon/human-reviews.json', 'utf8'),
  )
  const words = publishedEntries(catalog, registry)
  if (words.length !== 200 || words.length !== catalog.entries.length)
    throw Error('基础正式目录必须有 200 个校验通过的词条')
  const localVocabulary = local
    ? (
        await import('../src/content/lexicon/production/local-candidate.ts')
      ).buildLocalVocabulary(words)
    : null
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
  const idPrefix = local ? 'wortly-local-vocabulary' : 'wortly'
  const buildId = `${idPrefix}-v${version}-${sourceDigest.slice(0, 10)}`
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
        VITE_WORTLY_LOCAL_VOCABULARY: local ? '1' : '0',
        VITE_APP_BUILD: buildId,
      },
    },
  )
  if (built.error || built.status !== 0)
    throw built.error ?? Error('正式构建失败')
  const root = path.resolve('.competition-local/releases')
  fs.mkdirSync(root, { recursive: true })
  const directoryPrefix = path.resolve(root, buildId)
  if (!directoryPrefix.startsWith(root + path.sep)) throw Error('输出越界')
  const info = {
    edition,
    version,
    buildId,
    builtAt: new Date().toISOString(),
    sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], {
      encoding: 'utf8',
      windowsHide: true,
    }).trim(),
    sourceDigest,
    published: words.length,
    ...(localVocabulary && {
      studyWords: localVocabulary.entries.length,
      wordsByLevel: localVocabulary.byLevel,
    }),
    topics: 8,
    deployed: false,
  }
  fs.writeFileSync(
    'dist/release-info.json',
    JSON.stringify(info, null, 2) + '\n',
  )
  const inspected = inspectBuild('dist', false)
  if (local) {
    const chunks = inspected.files.filter(({ file }) =>
      /^assets\/local-candidate-.*\.js$/.test(file),
    )
    const worker = fs.readFileSync('dist/sw.js', 'utf8')
    if (!chunks.length || chunks.some(({ file }) => !worker.includes(file)))
      throw Error('本地候选词库资源未进入离线预缓存')
  }
  const directory = fs.mkdtempSync(directoryPrefix + '-')
  fs.cpSync('dist', directory, { recursive: true })
  const zip = directory + '.zip'
  writeSiteZip(directory, zip)
  const report = {
    ...inspected,
    ...info,
    directory: path.relative('.', directory).replaceAll('\\', '/'),
    zip: path.relative('.', zip).replaceAll('\\', '/'),
    zipSha256: sha(fs.readFileSync(zip)),
  }
  fs.writeFileSync(
    path.join(
      root,
      local ? 'local-vocabulary-check.json' : 'release-check.json',
    ),
    JSON.stringify(report, null, 2) + '\n',
  )
  console.log(
    JSON.stringify({
      buildId,
      directory: report.directory,
      zip: report.zip,
      studyWords: localVocabulary?.entries.length ?? words.length,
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
