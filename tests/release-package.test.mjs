import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { crc32 } from 'node:zlib'
import { writeSiteZip } from '../scripts/prepare-release.mjs'

describe('正式静态包ZIP', () => {
  it('ZIP根目录有index.html，CRC/长度与实际文件相符，无外层目录', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wortly-zip-'))
    try {
      fs.writeFileSync(path.join(root, 'index.html'), '<main>Wortly</main>')
      fs.mkdirSync(path.join(root, 'assets'))
      fs.writeFileSync(
        path.join(root, 'assets/app.js'),
        'export const version=1',
      )
      const zip = path.join(root, '..', path.basename(root) + '.zip')
      try {
        writeSiteZip(root, zip)
        const bytes = fs.readFileSync(zip),
          names = []
        let cursor = 0
        while (bytes.readUInt32LE(cursor) === 0x04034b50) {
          const length = bytes.readUInt32LE(cursor + 18),
            n = bytes.readUInt16LE(cursor + 26),
            name = bytes.subarray(cursor + 30, cursor + 30 + n).toString()
          const data = bytes.subarray(cursor + 30 + n, cursor + 30 + n + length)
          expect(bytes.readUInt32LE(cursor + 14)).toBe(crc32(data) >>> 0)
          names.push(name)
          cursor += 30 + n + length
        }
        expect(names).toEqual(['assets/app.js', 'index.html'])
        expect(bytes.readUInt32LE(bytes.length - 22)).toBe(0x06054b50)
        expect(bytes.readUInt16LE(bytes.length - 12)).toBe(2)
      } finally {
        if (fs.existsSync(zip)) fs.unlinkSync(zip)
      }
    } finally {
      // 仅删除本测试刚创建的两个明确文件及空目录，不递归操作计算路径。
      fs.unlinkSync(path.join(root, 'assets/app.js'))
      fs.rmdirSync(path.join(root, 'assets'))
      fs.unlinkSync(path.join(root, 'index.html'))
      fs.rmdirSync(root)
    }
  })
})
