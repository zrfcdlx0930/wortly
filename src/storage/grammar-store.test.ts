import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { expect, it, vi } from 'vitest'
import { parseBackup } from '../domain/backup/model'
import { emptyGenderState } from '../domain/gender/model'
import { grammarCatalogs } from '../domain/grammar/library'
import { grammarQuestion, pointProgress } from '../domain/grammar/progress'
import type {
  GrammarCommand,
  GrammarProgress,
} from '../domain/grammar/progress'
import { demoLearningFixtures } from '../features/learning/catalog'
import { reviewCommand, reviewFixture } from '../../tests/review-fixture'
import {
  IndexedLearningRepository,
  learningDatabaseNames,
} from './learning-repository'

const at = '2026-10-20T10:00:00.000Z'
const pointId = 'present-conjugation'
const pool = demoLearningFixtures
type Intent<C extends GrammarCommand = GrammarCommand> =
  C extends GrammarCommand
    ? Omit<C, 'at' | 'scope' | 'expectedRevision'>
    : never

function position(progress: GrammarProgress) {
  return { sessionId: progress.session!.id, step: progress.session!.step }
}
function correctAnswer(progress: GrammarProgress) {
  const session = progress.session!
  const question = grammarQuestion(
    grammarCatalogs.demo,
    session.items[session.step]!,
  )!
  if (question.kind === 'choice')
    return { kind: 'choice' as const, optionId: question.correctOptionId }
  if (question.kind === 'fill')
    return {
      kind: 'fill' as const,
      values: Object.fromEntries(
        question.blanks.map((blank) => [blank.id, blank.accepted[0]!]),
      ),
    }
  return { kind: 'order' as const, ids: question.acceptedOrders[0]! }
}
async function send(repo: IndexedLearningRepository, intent: Intent) {
  const snapshot = await repo.readSnapshot()
  return repo.executeGrammar({
    ...intent,
    scope: repo.scope,
    at,
    expectedRevision: snapshot.grammar!.revision,
  })
}
const start = (
  repo: IndexedLearningRepository,
  mode: 'practice' | 'reinforce' = 'practice',
) =>
  send(repo, { type: 'start', sessionId: crypto.randomUUID(), pointId, mode })
const answer = (repo: IndexedLearningRepository, progress: GrammarProgress) =>
  send(repo, {
    type: 'answer',
    ...position(progress),
    answer: correctAnswer(progress),
  })
const finish = (repo: IndexedLearningRepository, progress: GrammarProgress) =>
  send(repo, { type: 'finish', ...position(progress) })

it('升级 v4 增加两张语法表，保留已存学习记录、FSRS、词性和等级', async () => {
  const factory = new IDBFactory()
  const { state } = reviewFixture('demo')
  const savedGender = { ...emptyGenderState('demo'), revision: 8 }
  await new Promise<void>((resolve, reject) => {
    const open = factory.open(learningDatabaseNames.demo, 4)
    open.onupgradeneeded = () => {
      const db = open.result
      db.createObjectStore('state').put(state, 'root')
      db.createObjectStore('events', { keyPath: 'id' })
      db.createObjectStore('preferences').put('A2', 'selectedLevel')
      db.createObjectStore('migration-backups')
      db.createObjectStore('gender').put(savedGender, 'root')
    }
    open.onsuccess = () => {
      open.result.close()
      resolve()
    }
    open.onerror = () => reject(open.error)
  })
  const repo = new IndexedLearningRepository('demo', factory)
  const before = await repo.readSnapshot()
  expect(before.state).toEqual(state)
  expect(before.gender).toEqual(savedGender)
  expect(before.selectedLevel).toBe('A2')
  expect(before.grammar).toMatchObject({
    revision: 0,
    attempts: [],
    session: null,
  })
  const started = await start(repo)
  await answer(repo, started.progress)
  const after = await repo.readSnapshot()
  expect(after.state).toEqual(state)
  expect(after.gender).toEqual(savedGender)
  expect(after.events).toEqual(before.events)
  expect(after.grammar!.attempts).toHaveLength(1)
  repo.close()
})

it('同题跨连接提交只记一次；同场答对不解除弱项，两次后续独立成功解除并保留错误', async () => {
  const factory = new IDBFactory()
  const repo = new IndexedLearningRepository('demo', factory)
  const other = new IndexedLearningRepository('demo', factory)
  const beginning = (await start(repo)).progress
  const malformed = await send(repo, {
    type: 'answer',
    ...position(beginning),
    answer: { kind: 'choice', optionId: 'unknown' },
  })
  expect(malformed.status).toBe('invalid')
  expect(malformed.progress.revision).toBe(beginning.revision)
  const wrong: GrammarCommand = {
    type: 'answer',
    scope: 'demo',
    at,
    ...position(beginning),
    expectedRevision: beginning.revision,
    answer: { kind: 'choice', optionId: 'a' },
  }
  const [first, replay] = await Promise.all([
    repo.executeGrammar(wrong),
    other.executeGrammar({ ...wrong, answer: correctAnswer(beginning) }),
  ])
  expect([first.status, replay.status].sort()).toEqual(['applied', 'duplicate'])
  // 写事务先提交原答案，另一标签返回同一笔记录。
  expect(first.attempt).toEqual(replay.attempt)
  expect(first.attempt!.outcome).toBe('incorrect')
  expect(first.progress.attempts).toHaveLength(1)
  const next = await send(repo, { type: 'next', ...position(first.progress) })
  const sameSession = await answer(repo, next.progress)
  const active = pointProgress(sameSession.progress.attempts).get(pointId)!
  expect(active.weak).toBe(true)
  expect(active.successfulSessions.size).toBe(0)
  await finish(repo, sameSession.progress)

  let state = sameSession.progress
  for (let index = 1; index <= 2; index++) {
    state = (await start(repo, 'reinforce')).progress
    state = (await answer(repo, state)).progress
    const weak = pointProgress(state.attempts).get(pointId)!
    expect(weak.successfulSessions.size).toBe(index)
    expect(weak.weak).toBe(index === 1)
    expect(weak.wrong).toBe(1)
    await finish(repo, state)
  }
  const third = (await start(repo)).progress
  const afterAgain = await send(repo, {
    type: 'answer',
    ...position(third),
    answer: { kind: 'choice', optionId: 'a' },
  })
  expect(
    pointProgress(afterAgain.progress.attempts).get(pointId),
  ).toMatchObject({
    wrong: 2,
    weak: true,
    successfulSessions: new Set(),
  })
  repo.close()
  other.close()
})

it('v3/存储 5 往返、存储 4 旧档补齐、恢复前并发检查和事务失败回滚', async () => {
  const repo = new IndexedLearningRepository('demo', new IDBFactory())
  const session = (await start(repo)).progress
  await answer(repo, session)
  const backup = await repo.exportBackup(pool)
  expect(backup).toMatchObject({
    formatVersion: 3,
    storageVersion: 5,
    payload: { grammar: { session: { phase: 'feedback' } } },
  })
  expect(() => parseBackup(JSON.stringify(backup), 'real', [])).toThrow(
    '模式不匹配',
  )
  const { grammar, ...legacyPayload } = backup.payload
  expect(grammar.attempts).toHaveLength(1)
  const legacy = parseBackup(
    JSON.stringify({ ...backup, storageVersion: 4, payload: legacyPayload }),
    'demo',
    pool,
  )
  expect(legacy.backup.payload.grammar.attempts).toEqual([])
  expect(legacy.backup.payload.selectedLevel).toBe(backup.payload.selectedLevel)
  expect(legacy.warnings).toContain('旧版备份的语法记录恢复为空。')
  const tampered = structuredClone(backup)
  tampered.payload.grammar.attempts[0]!.question.version = '2.0.0'
  expect(() => parseBackup(JSON.stringify(tampered), 'demo', pool)).toThrow(
    '版本不兼容',
  )
  const old = await repo.readSnapshot()
  await finish(repo, old.grammar!)
  const now = await repo.readSnapshot()
  const restore = () =>
    repo.restoreBackup(
      backup,
      pool,
      now.state.revision,
      now.gender!.revision,
      now.grammar!.revision,
    )
  await expect(
    repo.restoreBackup(
      backup,
      pool,
      now.state.revision,
      now.gender!.revision,
      old.grammar!.revision,
    ),
  ).rejects.toThrow('预览后')
  const original = IDBObjectStore.prototype.add
  const failed = vi
    .spyOn(IDBObjectStore.prototype, 'add')
    .mockImplementation(function (this: IDBObjectStore, ...args) {
      if (this.name === 'grammar-attempts') throw new Error('模拟语法事务失败')
      return original.apply(this, args)
    })
  try {
    await expect(restore()).rejects.toThrow('模拟语法事务失败')
  } finally {
    failed.mockRestore()
  }
  expect(await repo.readSnapshot()).toEqual(now)
  await restore()
  const restored = await repo.readSnapshot()
  expect(restored.grammar).toEqual({
    ...grammar,
    revision: now.grammar!.revision + 1,
  })
  expect(restored.state.memoryCards).toEqual(now.state.memoryCards)
  await repo.execute(
    reviewCommand(restored.state, { type: 'reset-demo' }),
    pool,
  )
  const cleared = (await repo.readSnapshot()).grammar!
  expect(cleared).toMatchObject({
    session: null,
    attempts: [],
    sessionNumber: 0,
    revision: restored.grammar!.revision + 1,
  })
  const stale = await repo.executeGrammar({
    type: 'next',
    scope: 'demo',
    at,
    ...position(restored.grammar!),
    expectedRevision: restored.grammar!.revision,
  })
  expect(stale.status).toBe('conflict')
  repo.close()
})
