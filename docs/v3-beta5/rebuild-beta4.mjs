import { matchPublishedOrder } from '../../scripts/audio/order.mjs'
import { execFileSync, execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { writeSiteZip } from '../../scripts/prepare-release.mjs'
import { ensureInputs } from '../../scripts/audio/inputs.mjs'
import { prepareKerstin } from '../../scripts/audio/release.mjs'
import { buildBetaVocabulary } from '../../src/content/lexicon/production/beta-vocabulary.ts'
import { publishedEntries } from '../../src/domain/lexicon/schema.ts'
import info from './beta4-release-info.json' with { type: 'json' }
import assets from './assets.json' with { type: 'json' }

// 在全新目录中编译历史源码。历史站点元数据和 ZIP 的 DOS 时间来自原始发布文件。
const root = path.resolve('.competition-local/releases')
fs.mkdirSync(root, { recursive: true })
const dir = fs.mkdtempSync(path.join(root, 'rebuild-beta4-'))
const tar = path.join(dir, 'sources.tar')
execFileSync('git', [
  'archive',
  '--format=tar',
  '--output=' + tar,
  info.sourceCommit,
  'src',
  'scripts',
  'public',
  'index.html',
  'vite.config.ts',
  'tailwind.css',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'tsconfig.node.json',
  'tsconfig.app.json',
  'docs/content-review',
  'docs/v21-release',
  'playwright.config.ts',
  'playwright.distribution.config.ts',
  'tests',
  'e2e',
])
execFileSync('tar', ['-xf', tar, '-C', dir])
const catalog = (file) =>
  JSON.parse(
    fs.readFileSync(path.join(dir, 'src/content/lexicon', file), 'utf8'),
  )
const { entries } = buildBetaVocabulary(
  publishedEntries(catalog('candidates.json'), catalog('human-reviews.json')),
)
await ensureInputs()
const clips = prepareKerstin(entries)
const audio = path.join(dir, '.competition-local/audio')
fs.mkdirSync(audio, { recursive: true })
fs.copyFileSync(
  '.competition-local/audio/production.json',
  path.join(audio, 'production.json'),
)
execSync('npm ci --ignore-scripts --no-audit --no-fund --prefer-offline', {
  cwd: dir,
  stdio: 'inherit',
})
execSync('npm run build', {
  cwd: dir,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_APP_BUILD: info.buildId,
    VITE_WORTLY_AUDIO_VOICE: 'kerstin',
    WORTLY_FRIENDS_BUILD: '0',
  },
})
const dist = path.join(dir, 'dist')
fs.mkdirSync(path.join(dist, 'audio/kerstin'), { recursive: true })
for (const [hash, file] of clips)
  fs.copyFileSync(file, path.join(dist, 'audio/kerstin', hash + '.mp3'))
fs.writeFileSync(
  path.join(dist, 'release-info.json'),
  JSON.stringify(info, null, 2) + '\n',
)
const worker = path.join(dist, 'sw.js')
fs.writeFileSync(
  worker,
  matchPublishedOrder(fs.readFileSync(worker, 'utf8'), [
    'index.html',
    'appearance-init.js',
    'icons/wortly.svg',
    'icons/maskable-512.png',
    'icons/icon-512.png',
    'icons/icon-192.png',
    'icons/apple-touch-icon.png',
    'assets/XCircle.es-Bih3WQRO.js',
    'assets/workbox-window.prod.es5-Bd17z0YL.js',
    'assets/StudyPage-Kus-J2Jz.js',
    'assets/schema-Bhj4Ww1v.js',
    'assets/ReviewPage-CO6KMHay.js',
    'assets/nunito-sans-latin-wght-normal-BWQ3gi2K.woff2',
    'assets/nunito-sans-latin-ext-wght-normal-DMEAsnHD.woff2',
    'assets/LearningStatus-DtWxlCzt.css',
    'assets/LearningStatus-BhscJ1fJ.js',
    'assets/LearningPage-DOQi9Y_p.js',
    'assets/index-Ccu3mTIR.css',
    'assets/index-BMxoYquC.js',
    'assets/GrammarPage-DMZc9zi9.css',
    'assets/GrammarPage-Ce5n3ayJ.js',
    'assets/GenderPage-DxcqY2OP.js',
    'assets/beta-vocabulary-DhRV2m14.js',
    'test-guide.txt',
    'icons/apple-touch-icon.png',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/maskable-512.png',
    'icons/wortly.svg',
    'licenses/kerstin.txt',
    'licenses/Nunito-Sans-OFL.txt',
    'licenses/Phosphor-MIT.txt',
    'licenses/THIRD-PARTY-NOTICES.txt',
    'manifest.webmanifest',
  ]),
)
const zip = dir + '.zip'
writeSiteZip(dist, zip, new Date('2026-12-14T05:33:04Z'))
const digest =
  'sha256:' + createHash('sha256').update(fs.readFileSync(zip)).digest('hex')
console.log(path.relative('.', zip), digest)
if (digest !== assets.find((a) => a.name === info.buildId + '.zip').digest)
  throw Error('与 Beta 4 原包不一致，请核对构建环境')
