// 固定已发布 Beta 5 的复现规则，不改变构建输入、Git 标签或已发布附件。
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { matchPublishedOrder as normalize } from './audio/order.mjs'
import { verifiedInput } from './audio/inputs.mjs'
import { assets } from './audio/release-lock.mjs'
import { pathToFileURL } from 'node:url'
import { writeSiteZip } from './prepare-release.mjs'

const releaseDir = '.competition-local/releases'
const zipSha =
  'dd33c1f2854f6eb2d94bb37c6c542f30ba47897884232114dbf9eb196805ebb2'
const commit = 'a01a2c89e48c774d2aaae23843eae500ca06fb1d'
const buildId = 'wortly-v3.0.0-beta.5-b0a041d297'
const builtAt = '2026-12-15T15:35:22.000Z'
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
// 仅按发布版的 URL 顺序重排。素材哈希、JS 逻辑和 ZIP 时间来自本次源码构建。
const order = [
  'index.html',
  'appearance-init.js',
  'icons/wortly.svg',
  'icons/satz.svg',
  'icons/maskable-512.png',
  'icons/icon-512.png',
  'icons/icon-192.png',
  'icons/apple-touch-icon.png',
  'assets/XCircle.es-Dv5Kv_jf.js',
  'assets/workbox-window.prod.es5-Bd17z0YL.js',
  'assets/StudyPage-BWSAj4yP.js',
  'assets/schema-Bhj4Ww1v.js',
  'assets/ReviewPage-BlkeTfV7.js',
  'assets/nunito-sans-latin-wght-normal-BWQ3gi2K.woff2',
  'assets/nunito-sans-latin-ext-wght-normal-DMEAsnHD.woff2',
  'assets/LearningStatus-DtWxlCzt.css',
  'assets/LearningStatus-C4o3x_HW.js',
  'assets/LearningPage-6BNr5dOm.js',
  'assets/index-DmbzR-hR.css',
  'assets/index-BRZDqpIg.js',
  'assets/GrammarPage-jKNFp585.js',
  'assets/GrammarPage-DMZc9zi9.css',
  'assets/GenderPage-Cn9b-Iv6.js',
  'assets/beta-vocabulary-D3a6i_Cy.js',
  'test-guide.txt',
  'licenses/kerstin.txt',
  'licenses/Nunito-Sans-OFL.txt',
  'licenses/Phosphor-MIT.txt',
  'licenses/THIRD-PARTY-NOTICES.txt',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/satz.svg',
  'icons/wortly.svg',
  'manifest.webmanifest',
]

export function matchPublishedOrder(worker) {
  return normalize(worker, order)
}
function verifyZip() {
  const report = JSON.parse(
    fs.readFileSync(releaseDir + '/release-check.json', 'utf8'),
  )
  const {
    directory,
    sourceCommit,
    buildId: actualId,
    builtAt: actualTime,
  } = report
  if (sourceCommit !== commit || actualId !== buildId || actualTime !== builtAt)
    throw Error('构建来源不是本脚本锁定的 Beta 5 发布版本')
  const dir = path.resolve(directory)
  if (!dir.startsWith(path.resolve(releaseDir) + path.sep))
    throw Error('构建目录不在发布输出内')
  const info = JSON.parse(
    fs.readFileSync(path.join(dir, 'release-info.json'), 'utf8'),
  )
  if (
    info.sourceCommit !== commit ||
    info.buildId !== buildId ||
    info.builtAt !== builtAt
  )
    throw Error('成品内的发布元数据不一致')
  const temp = fs.mkdtempSync(path.join(releaseDir, 'beta5-verify-'))
  try {
    const stage = path.join(temp, 'site')
    fs.cpSync(dir, stage, { recursive: true })
    const worker = path.join(stage, 'sw.js')
    fs.writeFileSync(
      worker,
      matchPublishedOrder(fs.readFileSync(worker, 'utf8')),
    )
    const zip = path.join(temp, 'site.zip')
    writeSiteZip(stage, zip, new Date(builtAt))
    const actual = sha(fs.readFileSync(zip))
    if (actual !== zipSha)
      throw Error(
        '成品 ZIP SHA-256 不匹配，实际为 ' + actual + '；不保留未验证 ZIP',
      )
    const output = path.join(releaseDir, buildId + '-verified.zip')
    if (fs.existsSync(output)) {
      if (sha(fs.readFileSync(output)) !== zipSha)
        throw Error('目标文件已存在且哈希不同，未覆盖：' + output)
    } else fs.copyFileSync(zip, output, fs.constants.COPYFILE_EXCL)
    console.log('与 GitHub Beta 5 发布包完全一致：' + actual + '\n' + output)
  } finally {
    fs.rmSync(temp, { recursive: true, force: true })
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  try {
    if (process.argv[2] === '--inputs' && process.argv.length === 3)
      await verifiedInput(assets.base)
    else if (process.argv.length === 2) verifyZip()
    else throw Error('用法：node scripts/verify-beta5-rebuild.mjs [--inputs]')
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
