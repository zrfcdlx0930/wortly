import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'

const url =
  'https://github.com/zrfcdlx0930/wortly/releases/download/v3.0.0-beta.4/wortly-kerstin-beta4-inputs.zip'
const digest =
  '99cf5b8c8b290ec7c7349a6bd3751b0df94ae169d5a60406a181c54041a2d382'
const prefix = '.competition-local/audio/'
const revision = '474e1b5e3c10d640'
const sha = (data) => createHash('sha256').update(data).digest('hex')

async function download() {
  console.log('从 GitHub Release 获取 Kerstin 构建素材，约 249 MB')
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(900000) })
      if (!response.ok) throw Error('HTTP ' + response.status)
      return Buffer.from(await response.arrayBuffer())
    } catch (error) {
      if (attempt === 3)
        throw Error(
          '素材下载失败 ' +
            error.message +
            '。请手动下载到 .competition-local/kerstin.zip 后重试：' +
            url,
        )
      await delay(attempt * 1500)
    }
  }
}

export async function ensureInputs() {
  const parts = Array.from(
    { length: 4 },
    (_, n) => prefix + 'part-' + n + '.json',
  )
  if (
    parts.every((file) => fs.existsSync(file)) &&
    fs.existsSync(prefix + revision)
  )
    return
  const cache = '.competition-local/kerstin.zip'
  const bytes = fs.existsSync(cache) ? fs.readFileSync(cache) : await download()
  if (sha(bytes) !== digest)
    throw Error('语音素材 ZIP 的 SHA-256 不匹配，请核对 ' + url)
  // 只读取已锁定哈希、本项目 writeSiteZip 生成的不压缩条目。先验整包，再写缺少的输入。
  for (let offset = 0; bytes.readUInt32LE(offset) === 0x04034b50;) {
    const size = bytes.readUInt32LE(offset + 18)
    const begin = offset + 30
    const body = begin + bytes.readUInt16LE(offset + 26)
    const name = bytes.toString('utf8', begin, body)
    offset = body + size
    if (
      !parts.includes(name) &&
      !/^\.competition-local\/audio\/474e1b5e3c10d640\/[0-9a-f]{64}\.mp3$/.test(
        name,
      )
    )
      continue
    if (!fs.existsSync(name)) {
      fs.mkdirSync(path.dirname(name), { recursive: true })
      fs.writeFileSync(name, bytes.subarray(body, offset), { flag: 'wx' })
    }
  }
}
