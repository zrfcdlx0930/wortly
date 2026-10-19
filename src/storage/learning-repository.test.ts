import { IDBFactory } from 'fake-indexeddb'
import { describe, expect, it, vi } from 'vitest'
import {
  IndexedLearningRepository,
  learningDatabaseNames,
} from './learning-repository'
import { demoLearningFixtures } from '../features/learning/catalog'
import { dimensionTotals, learningStats } from '../domain/learning/engine'
import type {
  LearningCommand,
  LearningScope,
  LearningState,
} from '../domain/learning/model'

// 时间仅供测试夹具，不是生产学习或人工审核记录。
let serial = 0
function command(
  state: LearningState,
  payload: Record<string, unknown>,
  id = `storage-test-${++serial}`,
): LearningCommand {
  return {
    id,
    scope: state.scope,
    expectedRevision: state.revision,
    day: '2026-10-20',
    at: '2026-10-20T10:00:00Z',
    ...payload,
  } as LearningCommand
}
async function step(
  repo: IndexedLearningRepository,
  payload: Record<string, unknown>,
) {
  return (
    await repo.execute(
      command(await repo.load(), payload),
      demoLearningFixtures,
    )
  ).state
}
async function stored(
  factory: IDBFactory,
  scope: LearningScope,
  store: 'state' | 'events',
) {
  return new Promise<unknown[]>((resolve, reject) => {
    const open = factory.open(learningDatabaseNames[scope])
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction(store)
      const request = tx.objectStore(store).getAll()
      tx.oncomplete = () => {
        db.close()
        resolve(request.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
    open.onerror = () => reject(open.error)
  })
}
describe('IndexedDB进度、恢复与事务幂等', () => {
  it('初次读取真实空状态，不产生虚构学习事件', async () => {
    const factory = new IDBFactory()
    const repo = new IndexedLearningRepository('real', factory)
    const state = await repo.load()
    expect(state.goal).toBe(10)
    expect(learningStats(state, '2026-10-20').learned).toBe(0)
    expect(await stored(factory, 'real', 'events')).toEqual([])
    repo.close()
  })
  it('并发重复提交同一答案只记一次，关闭连接后恢复反馈与事件', async () => {
    const factory = new IDBFactory()
    const repo = new IndexedLearningRepository('demo', factory)
    await step(repo, { type: 'start', sessionId: 'storage-session' })
    await step(repo, { type: 'flip' })
    const before = await step(repo, { type: 'quiz' })
    const answer = command(
      before,
      { type: 'answer', choiceKey: before.session!.question!.correctKey },
      'same-answer',
    )
    const results = await Promise.all([
      repo.execute(answer, demoLearningFixtures),
      repo.execute(answer, demoLearningFixtures),
    ])
    expect(results.map((result) => result.status).sort()).toEqual([
      'applied',
      'duplicate',
    ])
    expect(dimensionTotals(await repo.load()).meaning.attempts).toBe(1)
    expect(await stored(factory, 'demo', 'events')).toHaveLength(4)
    repo.close()
    const reopened = new IndexedLearningRepository('demo', factory)
    expect((await reopened.load()).session?.phase).toBe('feedback')
    expect((await reopened.load()).session?.feedback?.correct).toBe(true)
    expect((await reopened.execute(answer, demoLearningFixtures)).status).toBe(
      'duplicate',
    )
    expect(dimensionTotals(await reopened.load()).meaning.attempts).toBe(1)
    reopened.close()
  })
  it('两个页面用不同事件ID争抢同一步骤，也只接受一个答案', async () => {
    const factory = new IDBFactory()
    const first = new IndexedLearningRepository('demo', factory)
    const second = new IndexedLearningRepository('demo', factory)
    await step(first, { type: 'start', sessionId: 'two-tabs' })
    await step(first, { type: 'flip' })
    const state = await step(first, { type: 'quiz' })
    const payload = {
      type: 'answer',
      choiceKey: state.session!.question!.correctKey,
    }
    const results = await Promise.all([
      first.execute(command(state, payload), demoLearningFixtures),
      second.execute(command(state, payload), demoLearningFixtures),
    ])
    expect(results.map((result) => result.status).sort()).toEqual([
      'applied',
      'conflict',
    ])
    expect(dimensionTotals(await second.load()).meaning.attempts).toBe(1)
    first.close()
    second.close()
  })
  it('无效答案使整个事务回滚，不出现只有事件或只有分数的写入', async () => {
    const factory = new IDBFactory()
    const repo = new IndexedLearningRepository('demo', factory)
    await step(repo, { type: 'start', sessionId: 'rollback' })
    await step(repo, { type: 'flip' })
    const before = await step(repo, { type: 'quiz' })
    const eventsBefore = await stored(factory, 'demo', 'events')
    await expect(
      repo.execute(
        command(before, { type: 'answer', choiceKey: 'not-an-option' }),
        demoLearningFixtures,
      ),
    ).rejects.toThrow('不属于当前题目')
    expect(await repo.load()).toEqual(before)
    expect(await stored(factory, 'demo', 'events')).toEqual(eventsBefore)
    repo.close()
  })
  it('目标持久化，演示记录/重置与正式数据库完全隔离', async () => {
    const factory = new IDBFactory()
    const real = new IndexedLearningRepository('real', factory)
    const demo = new IndexedLearningRepository('demo', factory)
    await step(real, { type: 'set-goal', goal: 15 })
    await step(demo, { type: 'start', sessionId: 'isolated' })
    await step(demo, { type: 'flip' })
    await step(demo, { type: 'quiz' })
    const question = (await demo.load()).session!.question!
    await step(demo, { type: 'answer', choiceKey: question.correctKey })
    expect(dimensionTotals(await real.load()).meaning.attempts).toBe(0)
    expect((await real.load()).goal).toBe(15)
    await step(demo, { type: 'reset-demo' })
    expect((await demo.load()).session).toBeNull()
    expect((await real.load()).goal).toBe(15)
    await expect(
      real.execute(
        {
          ...command(await real.load(), { type: 'set-goal', goal: 5 }),
          scope: 'demo',
        },
        demoLearningFixtures,
      ),
    ).rejects.toThrow('命名空间')
    await expect(step(real, { type: 'reset-demo' })).rejects.toThrow(
      '不能通过演示重置',
    )
    real.close()
    demo.close()
  })
  it('不兼容记录明确失败并保留原始数据，不静默回退为0', async () => {
    const factory = new IDBFactory()
    const repo = new IndexedLearningRepository('real', factory)
    await repo.load()
    await new Promise<void>((resolve, reject) => {
      const request = factory.open(learningDatabaseNames.real)
      request.onsuccess = () => {
        const db = request.result
        const tx = db.transaction('state', 'readwrite')
        tx.objectStore('state').put(
          { schemaVersion: 999, original: 'test-fixture' },
          'root',
        )
        tx.oncomplete = () => {
          db.close()
          resolve()
        }
        tx.onabort = () => reject(tx.error)
      }
    })
    await expect(repo.load()).rejects.toThrow('原数据已保留')
    expect(await stored(factory, 'real', 'state')).toEqual([
      { schemaVersion: 999, original: 'test-fixture' },
    ])
    repo.close()
  })
  it('浏览器缺少IndexedDB时明确报错，不冒充已保存', async () => {
    vi.stubGlobal('indexedDB', undefined)
    try {
      await expect(
        new IndexedLearningRepository('real').load(),
      ).rejects.toThrow('无法保存学习进度')
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
