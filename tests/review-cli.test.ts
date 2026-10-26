import { afterEach, describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  unlinkSync,
  readdirSync,
  rmdirSync,
} from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { fixtureApproval } from './approval-fixture'
import { entrySchema, publishedEntries } from '../src/domain/lexicon/schema'
import {
  eligiblePool,
  applyLearningCommand,
} from '../src/domain/learning/engine'
import { emptyLearningState } from '../src/domain/learning/model'
import { reviewCommand, testNow } from './review-fixture'
import type { LearningState } from '../src/domain/learning/model'

const folders: string[] = []
function setup() {
  const folder = path.join('.competition-local', `review-test-${randomUUID()}`)
  mkdirSync(folder, { recursive: true })
  folders.push(folder)
  const candidates = JSON.parse(
    readFileSync('src/content/lexicon/candidates.json', 'utf8'),
  )
  const entry = entrySchema.parse(candidates.entries[0])
  entry.review = {
    status: 'draft',
    pendingChecks: ['纯CLI结构夹具，非实际人审'],
  }
  const catalog = path.join(folder, 'candidates.json'),
    registry = path.join(folder, 'human-reviews.json'),
    evidence = path.join(folder, 'evidence.md'),
    batchFile = path.join(folder, 'batch.json')
  writeFileSync(catalog, JSON.stringify({ ...candidates, entries: [entry] }))
  writeFileSync(registry, JSON.stringify({ schemaVersion: 1, records: [] }))
  writeFileSync(
    evidence,
    '结构测试证据，不是人工审核或授权，不得用于真实发布。',
  )
  const batch = {
    schemaVersion: 1,
    records: (['language-review', 'publication-approval'] as const).map(
      (kind) => ({
        ...fixtureApproval(entry, kind),
        evidenceRef: evidence.replaceAll('\\', '/'),
      }),
    ),
  }
  writeFileSync(batchFile, JSON.stringify(batch))
  const run = (...args: string[]) =>
    spawnSync(
      process.execPath,
      [
        'scripts/lexicon-review.mjs',
        ...args,
        '--catalog',
        catalog,
        '--registry',
        registry,
      ],
      { encoding: 'utf8', windowsHide: true },
    )
  return { folder, catalog, registry, batchFile, batch, run }
}
afterEach(() => {
  for (const folder of folders.splice(0)) {
    // 仅清理本用例创建的文件，不跨目录或递归删除。
    for (const file of readdirSync(folder)) unlinkSync(path.join(folder, file))
    rmdirSync(folder)
  }
})
describe('批量审核CLI与正式学习门槛（临时测试夹具）', () => {
  it('ID文件批量选择可复用；拒绝null、空列表、重复、未知ID及冲突参数', () => {
    const f = setup(),
      file = path.join(f.folder, 'ids.json')
    for (const input of [
      null,
      [],
      ['wl-0001', 'wl-0001'],
      ['wl-9999'],
      { ids: ['wl-0001'] },
    ]) {
      writeFileSync(file, JSON.stringify(input))
      expect(f.run('inspect', '--ids-file', file).status).toBe(1)
    }
    writeFileSync(file, JSON.stringify(['wl-0001']))
    expect(f.run('inspect', '--ids-file', file).status).toBe(0)
    expect(
      f.run('inspect', '--ids', 'wl-0001', '--ids-file', file).status,
    ).toBe(1)
    const before = readFileSync(f.catalog, 'utf8')
    expect(
      f.run('transition', '--ids-file', file, '--to', 'published', '--apply')
        .status,
    ).toBe(1)
    expect(readFileSync(f.catalog, 'utf8')).toBe(before)
  }, 15000)
  it('批量内任意一词缺证据时整批不升级，保留原始词库', () => {
    const f = setup(),
      data = JSON.parse(readFileSync(f.catalog, 'utf8'))
    const second = JSON.parse(
      readFileSync('src/content/lexicon/candidates.json', 'utf8'),
    ).entries[1]
    second.review = {
      status: 'draft',
      pendingChecks: ['第二词缺审批的合成夹具'],
    }
    data.entries.push(second)
    writeFileSync(f.catalog, JSON.stringify(data))
    expect(f.run('register', '--file', f.batchFile, '--apply').status).toBe(0)
    const before = readFileSync(f.catalog, 'utf8'),
      file = path.join(f.folder, 'ids.json')
    writeFileSync(file, JSON.stringify(['wl-0001', 'wl-0002']))
    expect(
      f.run('transition', '--ids-file', file, '--to', 'reviewed', '--apply')
        .status,
    ).toBe(1)
    expect(readFileSync(f.catalog, 'utf8')).toBe(before)
  })
  it('直接保存UTF-8空审核模板，拒绝覆盖和越界', () => {
    const f = setup(),
      output = path.join(f.folder, 'template.json')
    expect(
      f.run('template', '--ids', 'wl-0001', '--output', output).status,
    ).toBe(0)
    expect(
      JSON.parse(readFileSync(output, 'utf8')).records[0].verification.passed,
    ).toBe(false)
    expect(
      f.run('template', '--ids', 'wl-0001', '--output', output).status,
    ).toBe(1)
    expect(
      f.run(
        'template',
        '--ids',
        'wl-0001',
        '--output',
        '../outside-template.json',
      ).status,
    ).toBe(1)
  })
  it('模板不补人/日期/通过，缺审批拒绝且不写入', () => {
    const f = setup(),
      before = readFileSync(f.catalog, 'utf8')
    const template = f.run('template', '--ids', 'wl-0001')
    expect(template.status).toBe(0)
    const records = JSON.parse(template.stdout).records
    expect(records[0].reviewerId).toBe('')
    expect(records[0].performedAt).toBe('')
    expect(records[0].verification.passed).toBe(false)
    const failed = f.run(
      'transition',
      '--ids',
      'wl-0001',
      '--to',
      'reviewed',
      '--apply',
    )
    expect(failed.status).toBe(1)
    expect(failed.stderr).toContain('缺失')
    expect(readFileSync(f.catalog, 'utf8')).toBe(before)
  })
  it('完整证据先登记再逐步升级，预检不写回；发布集合可完成真实领域学习建FSRS卡', () => {
    const f = setup(),
      empty = readFileSync(f.registry, 'utf8')
    const selectedIds = path.join(f.folder, 'approved-ids.json')
    writeFileSync(selectedIds, JSON.stringify(['wl-0001']))
    expect(f.run('register', '--file', f.batchFile).status).toBe(0)
    expect(readFileSync(f.registry, 'utf8')).toBe(empty)
    expect(f.run('register', '--file', f.batchFile, '--apply').status).toBe(0)
    expect(
      JSON.parse(readFileSync(f.catalog, 'utf8')).entries[0].review.status,
    ).toBe('draft')
    expect(
      f.run('transition', '--ids', 'wl-0001', '--to', 'published', '--apply')
        .status,
    ).toBe(1)
    expect(
      f.run(
        'transition',
        '--ids-file',
        selectedIds,
        '--to',
        'reviewed',
        '--apply',
      ).status,
    ).toBe(0)
    const before = readFileSync(f.catalog, 'utf8')
    expect(
      f.run('check', '--ids-file', selectedIds, '--to', 'published').status,
    ).toBe(0)
    expect(readFileSync(f.catalog, 'utf8')).toBe(before)
    expect(
      f.run(
        'transition',
        '--ids-file',
        selectedIds,
        '--to',
        'published',
        '--apply',
      ).status,
    ).toBe(0)
    const pool = publishedEntries(
      JSON.parse(readFileSync(f.catalog, 'utf8')),
      JSON.parse(readFileSync(f.registry, 'utf8')),
    )
    expect(pool).toHaveLength(1)
    expect(eligiblePool(pool, 'real')).toHaveLength(1)
    expect(eligiblePool(pool, 'demo')).toHaveLength(0)
    let state: LearningState = emptyLearningState('real')
    const move = (intent: Record<string, unknown>) => {
      state = applyLearningCommand(
        state,
        reviewCommand(state, intent, testNow),
        pool,
      )
    }
    move({ type: 'start', sessionId: 'test-approved-learning' })
    for (
      let guard = 0;
      guard < 20 && state.session?.phase !== 'complete';
      guard++
    ) {
      const phase = state.session!.phase
      if (phase === 'introduce') {
        move({ type: 'flip' })
        move({ type: 'quiz' })
      } else if (phase === 'question')
        move({ type: 'answer', choiceKey: state.session!.question!.correctKey })
      else move({ type: 'next' })
    }
    expect(state.progress['wl-0001']?.firstCompletedAt).toBeTruthy()
    expect(state.memoryCards['wl-0001']?.card.reps).toBe(0)
    const learnedAt = state.progress['wl-0001']!.firstCompletedAt
    move({ type: 'start-review' })
    move({ type: 'review-flip' })
    move({ type: 'review-rate', rating: 'Good' })
    expect(state.memoryCards['wl-0001']?.card.reps).toBe(1)
    expect(state.reviewLogs).toHaveLength(1)
    expect(state.progress['wl-0001']!.firstCompletedAt).toBe(learnedAt)
  }, 15000)
  it.each([
    'version',
    'snapshot',
    'rights',
    'independence',
    'future',
    'empty-evidence',
  ])('拒绝不完整/失效证据：%s', (variant) => {
    const f = setup()
    const language = f.batch.records[0]!,
      publication = f.batch.records[1]!
    if (variant === 'version') language.contentVersion = '99.0.0'
    if (variant === 'snapshot') language.verification!.contentSnapshot = 'stale'
    if (
      variant === 'rights' &&
      publication.verification?.kind === 'publication'
    )
      publication.verification.rightsPassed = false
    if (
      variant === 'independence' &&
      language.verification?.kind === 'language'
    )
      language.verification.independentSourcesConfirmed = false
    if (variant === 'future') language.performedAt = '2099-01-01T00:00:00.000Z'
    if (variant === 'empty-evidence')
      writeFileSync(path.join(f.folder, 'evidence.md'), '')
    writeFileSync(f.batchFile, JSON.stringify(f.batch))
    const before = readFileSync(f.registry, 'utf8')
    expect(f.run('register', '--file', f.batchFile, '--apply').status).toBe(1)
    expect(readFileSync(f.registry, 'utf8')).toBe(before)
  })
  it('批次重复ID、未知词、越界证据和重复登记不静默覆盖', () => {
    const f = setup()
    expect(
      f.run('check', '--ids', 'wl-0001,wl-0001', '--to', 'published').status,
    ).toBe(1)
    expect(f.run('inspect', '--ids', 'wl-9999').status).toBe(1)
    f.batch.records[0]!.evidenceRef = '../outside.md'
    writeFileSync(f.batchFile, JSON.stringify(f.batch))
    expect(f.run('register', '--file', f.batchFile, '--apply').status).toBe(1)
  })
})
