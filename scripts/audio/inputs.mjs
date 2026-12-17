import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { assets } from './release-lock.mjs'

const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
const prefix = '.competition-local/audio/'
const revision = '474e1b5e3c10d640'

// 用 Node 的 HTTPS 和固定大小分片，断线后只需重取未完成的部分。
export async function verifiedInput(asset) {
  const { cache, bytes, digest, url } = asset
  const target = '.competition-local/' + cache
  if (fs.existsSync(target)) {
    const b = fs.readFileSync(target)
    if (sha(b) !== digest) throw Error('本地素材校验失败，请移走 ' + target)
    return b
  }
  const size = 8 * 1024 * 1024
  const dir = target + '.parts'
  fs.mkdirSync(dir, { recursive: true })
  const files = Array.from(
    { length: Math.ceil(bytes / size) },
    (_, i) => dir + '/' + i,
  )
  let next = 0
  async function worker() {
    while (next < files.length) {
      const i = next++,
        file = files[i],
        start = i * size,
        end = Math.min(bytes, start + size) - 1
      if (
        fs.statSync(file, { throwIfNoEntry: false })?.size ===
        end - start + 1
      )
        continue
      for (let attempt = 1; attempt <= 6; attempt++) {
        try {
          const r = await fetch(url, {
            headers: { Range: 'bytes=' + start + '-' + end },
            signal: AbortSignal.timeout(120000),
          })
          if (
            r.status !== 206 ||
            r.headers.get('content-range') !==
              'bytes ' + start + '-' + end + '/' + bytes
          )
            throw Error('分片响应错误 HTTP ' + r.status)
          const data = Buffer.from(await r.arrayBuffer())
          if (data.length !== end - start + 1) throw Error('分片长度错误')
          fs.writeFileSync(file, data)
          console.log(cache, '分片完成', i + 1, '/', files.length)
          break
        } catch (error) {
          if (attempt === 6)
            throw Error(
              '素材下载中断，重跑即可续传，或将 ' + url + ' 保存到 ' + target,
              { cause: error },
            )
          await delay(1200 * attempt)
        }
      }
    }
  }
  await Promise.all([worker(), worker(), worker()])
  const b = Buffer.concat(files.map((f) => fs.readFileSync(f)))
  if (sha(b) !== digest) throw Error('素材哈希不符，请移走 ' + dir + ' 后重试')
  fs.writeFileSync(target, b, { flag: 'wx' })
  return b
}

// 两个输入包都经过整包 SHA-256 校验，仅读取本项目未压缩 ZIP 中的指定文件。
function unpack(bytes, accept) {
  for (let offset = 0; bytes.readUInt32LE(offset) === 0x04034b50;) {
    const size = bytes.readUInt32LE(offset + 18),
      begin = offset + 30,
      body = begin + bytes.readUInt16LE(offset + 26)
    const name = bytes.toString('utf8', begin, body)
    offset = body + size
    const file = accept(name)
    if (!file) continue
    if (!fs.existsSync(file)) {
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, bytes.subarray(body, offset), { flag: 'wx' })
    }
  }
}
export async function ensureInputs() {
  const parts = Array.from(
    { length: 4 },
    (_, i) => prefix + 'part-' + i + '.json',
  )
  const root = prefix + revision
  if (
    parts.every((f) => fs.existsSync(f)) &&
    fs.existsSync(root) &&
    fs.readdirSync(root).filter((n) => n.endsWith('.mp3')).length >= 13859
  )
    return
  unpack(await verifiedInput(assets.base), (name) =>
    parts.includes(name) ||
    /^\.competition-local\/audio\/474e1b5e3c10d640\/[0-9a-f]{64}\.mp3$/.test(
      name,
    )
      ? name
      : null,
  )
}

export async function applyPatch(recordings) {
  const original = JSON.parse(fs.readFileSync(prefix + 'production.json'))
  const bytes = fs.readFileSync('src/features/speech/kerstin-index.json')
  if (sha(bytes) !== assets.index) throw Error('音频索引与官网热修版不一致')
  const index = JSON.parse(bytes)
  const changes = Object.entries(original).filter(
    ([key, row]) => row[1] !== index[key][1],
  )
  if (
    changes.length !== 2001 ||
    Object.keys(index).length !== Object.keys(original).length
  )
    throw Error('热修槽位数量不符')
  const dir = prefix + 'hotfix/'
  if (changes.some(([key]) => !fs.existsSync(dir + index[key][1] + '.mp3'))) {
    unpack(await verifiedInput(assets.patch), (name) =>
      /^audio\/kerstin\/[0-9a-f]{64}\.mp3$/.test(name)
        ? dir + path.basename(name)
        : null,
    )
  }
  for (const [key, [text]] of changes) {
    const [actual, hash, length] = index[key]
    const file = dir + hash + '.mp3',
      clip = fs.readFileSync(file)
    if (text !== actual || clip.length !== length || sha(clip) !== hash)
      throw Error('音频热修校验失败 ' + key)
    recordings.set(hash, file)
  }
  if (recordings.size !== 15860) throw Error('归档音频总数不符')
  fs.writeFileSync(prefix + 'production.json', bytes)
}
