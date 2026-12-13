import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { describe, expect, it, vi } from 'vitest'
import { parseBackup } from '../domain/backup/model'
import { dailyPlan } from '../domain/learning/engine'
import { localDay } from '../domain/learning/model'
import { wordsAtLevel } from '../domain/lexicon/study-levels'
import type {
  StudyLevel,
  WordLevelMembership,
} from '../domain/lexicon/study-levels'
import { dueCards, recommendedFlow } from '../domain/review/queries'
import {
  demoLearningFixtures,
  learningPool,
} from '../features/learning/catalog'
import { levelPreviewFixtures } from '../features/learning/level-preview-fixtures'
import { reviewCommand, testNow } from '../../tests/review-fixture'
import { IndexedLearningRepository } from './learning-repository'

const day = localDay(testNow)
const a1 = demoLearningFixtures.slice(0, 5)
const [a2, b1, b2] = levelPreviewFixtures()
const pool = [...a1, a2!, b1!, b2!]
const sharedWord = a1[0]!
const memberships: readonly WordLevelMembership[] = [
  { wordId: sharedWord.id, level: 'A2' },
]
const newPool = (level: StudyLevel) => wordsAtLevel(pool, level, memberships)

async function move(
  repository: IndexedLearningRepository,
  payload: Record<string, unknown>,
  now = testNow,
) {
  const previous = await repository.load()
  return repository.execute(
    reviewCommand(previous, payload, now),
    pool,
    memberships,
  )
}

async function finishGroup(repository: IndexedLearningRepository) {
  let state = await repository.load()
  while (state.session?.phase !== 'complete') {
    const session = state.session!
    const payload =
      session.phase === 'introduce'
        ? { type: 'quiz', direct: true }
        : session.phase === 'question'
          ? { type: 'answer', choiceKey: session.question!.correctKey }
          : { type: 'next' }
    const result = await move(repository, payload)
    expect(result.status).toBe('applied')
    state = result.state
  }
  return state
}

describe('分级新词与跨级复习', () => {
  it('四级使用同一 ID 模型，正式词库保持 200 个 A1 词，样本只属于隔离演示', () => {
    const real = learningPool('real')
    expect(real).toHaveLength(200)
    expect(wordsAtLevel(real, 'A1')).toEqual(real)
    expect(
      (['A2', 'B1', 'B2'] as const).map((level) => wordsAtLevel(real, level)),
    ).toEqual([[], [], []])
    expect(newPool('A2').map((entry) => entry.id)).toEqual([
      sharedWord.id,
      a2!.id,
    ])
    expect(newPool('B1')).toEqual([b1])
    expect(newPool('B2')).toEqual([b2])
    expect(pool.every((entry) => entry.review.status === 'draft')).toBe(true)
  })

  it('四级分别开组和续做，跨级词不重学，复习覆盖各级', async () => {
    const factory = new IDBFactory()
    const repo = new IndexedLearningRepository('demo', factory)
    await move(repo, { type: 'start' })
    await move(repo, { type: 'quiz', direct: true })
    const before = await repo.readSnapshot()
    for (const [level, word] of [
      ['A2', a2!],
      ['B1', b1!],
      ['B2', b2!],
    ] as const) {
      const switched = await move(repo, {
        type: 'set-level',
        level,
        newSessionId: level,
      })
      expect(switched.state.session?.wordIds).toEqual([word.id])
      expect(switched.state.pausedNewSessions?.A1).toEqual(before.state.session)
      await move(repo, { type: 'quiz', direct: true })
    }
    const all = await repo.readSnapshot()
    repo.close()
    const reopened = new IndexedLearningRepository('demo', factory)
    expect(await reopened.readSnapshot()).toEqual(all)
    for (const level of ['B1', 'A2', 'B2', 'A1'] as const) {
      const switched = await move(reopened, {
        type: 'set-level',
        level,
        newSessionId: 'unused',
      })
      expect(switched.state.session).toEqual(
        level === 'B2'
          ? all.state.session
          : all.state.pausedNewSessions?.[level],
      )
    }
    const completed = await finishGroup(reopened)
    expect(Object.keys(completed.memoryCards)).toHaveLength(5)

    const a2Switch = await move(reopened, { type: 'set-level', level: 'A2' })
    expect(a2Switch.state.progress).toEqual(completed.progress)
    expect(a2Switch.state.memoryCards).toEqual(completed.memoryCards)
    expect(a2Switch.state.reviewLogs).toEqual([])
    expect(dailyPlan(a2Switch.state, newPool('A2'), day).wordIds).toEqual([
      ...completed.session!.wordIds,
      a2!.id,
    ])
    expect(recommendedFlow(a2Switch.state, pool, testNow, newPool('A2'))).toBe(
      'learn',
    )
    expect(a2Switch.state.session?.wordIds).toEqual([a2!.id])
    const after = await finishGroup(reopened)
    expect(Object.keys(after.memoryCards)).toHaveLength(6)
    expect(dueCards(after, pool, testNow).map((card) => card.wordId)).toEqual([
      ...completed.session!.wordIds,
      a2!.id,
    ])

    const review = await move(reopened, { type: 'start-review' })
    const active = review.state.reviewSession
    expect(active?.wordIds).toEqual([...completed.session!.wordIds, a2!.id])
    const duringReview = await move(reopened, {
      type: 'set-level',
      level: 'B2',
    })
    expect(duringReview.state.reviewSession).toEqual(active)
    expect(duringReview.state.memoryCards).toEqual(review.state.memoryCards)
    reopened.close()
  })

  it('每日目标跨级共享，旧标签页不能用过期的等级开始新组', async () => {
    const factory = new IDBFactory()
    const repo = new IndexedLearningRepository('demo', factory)
    const other = new IndexedLearningRepository('demo', factory)
    await move(repo, { type: 'set-goal', goal: 5 })
    await move(repo, { type: 'start' })
    const completed = await finishGroup(repo)
    const stale = reviewCommand(completed, { type: 'start' })
    await move(other, { type: 'set-level', level: 'B2' })
    expect((await repo.execute(stale, pool, memberships)).status).toBe(
      'conflict',
    )
    expect((await move(repo, { type: 'start' })).status).toBe('noop')
    const nextDay = new Date(testNow.getTime() + 24 * 60 * 60 * 1000)
    const next = await move(repo, { type: 'start' }, nextDay)
    expect(next.state.goal).toBe(5)
    expect(next.state.session?.wordIds).toEqual([b2!.id])
    repo.close()
    other.close()
  })

  it('v3 备份恢复等级并保留目标，会话和版本栅栏；v1/v2 缺省 A1', async () => {
    const repo = new IndexedLearningRepository('demo', new IDBFactory())
    await move(repo, { type: 'set-level', level: 'B1' })
    await move(repo, { type: 'start' })
    const before = await repo.readSnapshot()
    const backup = await repo.exportBackup(pool, testNow)
    expect(backup).toMatchObject({
      formatVersion: 3,
      storageVersion: 6,
      payload: { selectedLevel: 'B1' },
    })
    expect(() =>
      parseBackup(JSON.stringify(backup), 'real', learningPool('real')),
    ).toThrow('模式不匹配')
    await move(repo, { type: 'set-level', level: 'B2' })
    const latest = await repo.readSnapshot()
    await expect(
      repo.restoreBackup(backup, pool, before.state.revision),
    ).rejects.toThrow('预览后')
    await repo.restoreBackup(backup, pool, latest.state.revision)
    const restored = await repo.readSnapshot()
    expect(restored.selectedLevel).toBe('B1')
    expect(restored.state.session).toEqual(before.state.session)
    expect(restored.state.goal).toBe(before.state.goal)

    const empty = new IndexedLearningRepository('demo', new IDBFactory())
    const { payload, ...header } = await empty.exportBackup(pool, testNow)
    const { state, events, preferences, gender } = payload
    for (const legacy of [
      {
        ...header,
        formatVersion: 2,
        storageVersion: 4,
        payload: { state, events, preferences, gender },
      },
      {
        ...header,
        formatVersion: 1,
        storageVersion: 3,
        payload: { state, events, preferences },
      },
    ]) {
      const parsed = parseBackup(JSON.stringify(legacy), 'demo', pool)
      expect(parsed.backup.payload.selectedLevel).toBe('A1')
      expect(parsed.backup.payload.state).toEqual(state)
      expect(parsed.warnings).toContain('旧版备份的学习等级默认为 A1。')
    }
    empty.close()
    repo.close()
  })

  it('偏好写入失败时，已排入事务的当天计划也回滚', async () => {
    const repo = new IndexedLearningRepository('demo', new IDBFactory())
    await move(repo, { type: 'set-level', level: 'A2' })
    const before = await repo.readSnapshot()
    const put = IDBObjectStore.prototype.put
    const failingPut = vi
      .spyOn(IDBObjectStore.prototype, 'put')
      .mockImplementation(function (this: IDBObjectStore, ...args) {
        if (this.name === 'preferences')
          throw new DOMException('测试存储容量不足', 'QuotaExceededError')
        return put.apply(this, args)
      })
    try {
      await expect(
        move(repo, { type: 'set-level', level: 'B2' }),
      ).rejects.toThrow('测试存储容量不足')
    } finally {
      failingPut.mockRestore()
    }
    expect(await repo.readSnapshot()).toEqual(before)
    repo.close()
  })
})
