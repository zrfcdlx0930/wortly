import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { matchPublishedOrder } from './audio/order.mjs'
import lock from '../docs/achievement/release/lock.json' with { type: 'json' }

const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')

// 网页升级时旧缓存可能把回退页当成脚本。换用文件摘要作为缓存键，同时校验响应正文。
export function renewPrecache(worker, directory) {
  const ordered = matchPublishedOrder(worker, lock.order)
  const pending = new Set(Object.keys(lock.renewed))
  const result = ordered.replace(
    /\{url:"([^"]+)",revision:(?:null|"[a-f0-9]+")\}/g,
    (entry, url) => {
      if (!pending.delete(url)) return entry
      const revision = digest(fs.readFileSync(path.join(directory, url)))
      if (revision !== lock.renewed[url])
        throw Error('与已发布的缓存资源不符，请为新版本更新发布清单：' + url)
      return JSON.stringify({
        url,
        revision,
        integrity: 'sha256-' + Buffer.from(revision, 'hex').toString('base64'),
      })
    },
  )
  if (pending.size)
    throw Error('离线清单缺少变更资源：' + [...pending].join(', '))
  return result
}

export function restoreAchievementRelease(directory) {
  const sw = path.join(directory, 'sw.js')
  const worker = renewPrecache(fs.readFileSync(sw, 'utf8'), directory)
  restorePreviousAssets(directory, lock.previous)
  fs.writeFileSync(sw, worker)
}

// 旧标签页在切换版本后仍可能请求原来的分块。重建后单独补入，不进新预缓存。
export function restorePreviousAssets(directory, previous) {
  const temp = fs.mkdtempSync(path.resolve('.competition-local/previous-'))
  const options = { cwd: temp, windowsHide: true, stdio: 'inherit' }
  try {
    const archive = path.join(temp, 'source.tar')
    execFileSync(
      'git',
      [
        'archive',
        '--format=tar',
        '--output=' + archive,
        previous.commit,
        '--',
        'src',
        'public',
        'index.html',
        'tailwind.css',
        'vite.config.ts',
        'package.json',
        'tsconfig.json',
        'tsconfig.app.json',
        'tsconfig.node.json',
      ],
      { windowsHide: true, stdio: 'inherit' },
    )
    execFileSync('tar', ['-xf', 'source.tar'], options)
    const audio = '.competition-local/audio/production.json'
    fs.mkdirSync(path.dirname(path.join(temp, audio)), { recursive: true })
    fs.copyFileSync(audio, path.join(temp, audio))
    execFileSync(
      process.execPath,
      [path.resolve('node_modules/vite/bin/vite.js'), 'build'],
      {
        ...options,
        env: {
          ...process.env,
          WORTLY_FRIENDS_BUILD: '0',
          VITE_APP_BUILD: previous.buildId,
          VITE_WORTLY_AUDIO_VOICE: 'kerstin',
        },
      },
    )
    for (const [file, expected] of Object.entries(previous.assets)) {
      const bytes = fs.readFileSync(path.join(temp, 'dist', file))
      if (digest(bytes) !== expected)
        throw Error('旧版兼容资源校验失败：' + file)
      fs.writeFileSync(path.join(directory, file), bytes, { flag: 'wx' })
    }
  } finally {
    fs.rmSync(temp, { recursive: true, force: true })
  }
}
