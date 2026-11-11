import { afterEach, describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  readFileSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { randomUUID } from 'node:crypto'
import path from 'node:path'

// 无效JSON是负向校验夹具，不是人为制造的产品Bug。
const files: string[] = []
const directories: string[] = []
function inputFile(content: string) {
  const directory = path.resolve(
    '.competition-local',
    `lexicon-cli-${randomUUID()}`,
  )
  mkdirSync(directory, { recursive: true })
  directories.push(directory)
  const file = path.join(directory, 'fixture.json')
  writeFileSync(file, content)
  files.push(file)
  return file
}
const run = (args: string[] = []) =>
  spawnSync(process.execPath, ['scripts/validate-lexicon.mjs', ...args], {
    cwd: process.cwd(),
    encoding: 'utf8',
    windowsHide: true,
  })
afterEach(() => {
  for (const file of files.splice(0)) unlinkSync(file)
  for (const directory of directories.splice(0)) rmdirSync(directory)
})
describe('项目JSON命令行校验', () => {
  it('真实候选文件通过并报告draft与发布数量', () => {
    const result = run()
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('draft 120，reviewed 0，published 80')
  })
  it('非法JSON给出清晰错误并以非零码退出', () => {
    const result = run(['--file', inputFile('{invalid')])
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('JSON格式错误')
  })
  it('项目内导入重复ID明确失败，不覆盖原文件', () => {
    const data = JSON.parse(
      readFileSync('src/content/lexicon/candidates.json', 'utf8'),
    )
    data.entries.push(structuredClone(data.entries[0]))
    const file = inputFile(JSON.stringify(data))
    const before = readFileSync(file, 'utf8')
    const result = run(['--file', file])
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('ID重复')
    expect(readFileSync(file, 'utf8')).toBe(before)
  })
  it('目录不能伪装成已取得许可的证据文件', () => {
    const data = JSON.parse(
      readFileSync('src/content/lexicon/candidates.json', 'utf8'),
    )
    data.entries[0].sources[0].license = {
      status: 'permission-recorded',
      note: '负向测试夹具，不是真实许可',
      evidenceRef: 'docs',
    }
    const result = run(['--file', inputFile(JSON.stringify(data))])
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('必须是项目内的实际文件')
  })
})
