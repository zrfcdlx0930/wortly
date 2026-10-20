import { IDBFactory } from 'fake-indexeddb'
import { describe, it, expect } from 'vitest'
import {
  IndexedLearningRepository,
  learningDatabaseNames,
} from './learning-repository'
import { migrateLearningState } from './learning-migration'
import { applyLearningCommand } from '../domain/learning/engine'
import { emptyLearningState } from '../domain/learning/model'
import {
  reviewFixture,
  reviewCommand,
  legacyFixture,
  testNow,
} from '../../tests/review-fixture'
import { demoLearningFixtures } from '../features/learning/catalog'

async function installV1(
  factory: IDBFactory,
  root: unknown,
  events: unknown[] = [],
) {
  await new Promise<void>((resolve, reject) => {
    const request = factory.open(learningDatabaseNames.demo, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('state')
      request.result.createObjectStore('events', { keyPath: 'id' })
    }
    request.onsuccess = () => {
      const db = request.result,
        tx = db.transaction(['state', 'events'], 'readwrite')
      tx.objectStore('state').put(root, 'root')
      for (const event of events) tx.objectStore('events').add(event)
      tx.oncomplete = () => {
        db.close()
        resolve()
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
    request.onerror = () => reject(request.error)
  })
}
async function inspect(factory: IDBFactory) {
  return new Promise<{
    version: number
    root: unknown
    events: unknown[]
    backups: unknown[]
  }>((resolve, reject) => {
    const request = factory.open(learningDatabaseNames.demo)
    request.onsuccess = () => {
      const db = request.result
      const names = [
        'state',
        'events',
        ...(db.objectStoreNames.contains('migration-backups')
          ? ['migration-backups']
          : []),
      ]
      const tx = db.transaction(names)
      const root = tx.objectStore('state').get('root'),
        events = tx.objectStore('events').getAll()
      const backup = names.includes('migration-backups')
        ? tx.objectStore('migration-backups').getAll()
        : null
      tx.oncomplete = () => {
        const value = {
          version: db.version,
          root: root.result,
          events: events.result,
          backups: backup?.result ?? [],
        }
        db.close()
        resolve(value)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
    request.onerror = () => reject(request.error)
  })
}
describe('v1到v2真实IndexedDB事务迁移', () => {
  it('旧标签页阻止升级时明确报错，关闭后可重试且数据不丢失', async () => {
    const factory = new IDBFactory(),
      { state, pool } = reviewFixture()
    const old = legacyFixture(state)
    await installV1(factory, old)
    const held = await new Promise<IDBDatabase>((resolve, reject) => {
      const r = factory.open(learningDatabaseNames.demo)
      r.onsuccess = () => resolve(r.result)
      r.onerror = () => reject(r.error)
    })
    const repo = new IndexedLearningRepository('demo', factory)
    await expect(repo.load(pool)).rejects.toThrow('其他标签页阻止')
    const raw = await new Promise<unknown>((resolve, reject) => {
      const tx = held.transaction('state')
      const r = tx.objectStore('state').get('root')
      tx.oncomplete = () => resolve(r.result)
      tx.onabort = () => reject(tx.error)
    })
    expect(raw).toEqual(old)
    held.close()
    expect((await repo.load(pool)).progress).toEqual(old.progress)
    repo.close()
  })
  it('保留旧进度、事件、未完成会话和原始备份；FSRS仅初始化一次', async () => {
    const { state: initial, pool } = reviewFixture()
    let state = applyLearningCommand(
      initial,
      reviewCommand(initial, { type: 'start' }),
      pool,
    )
    state = applyLearningCommand(
      state,
      reviewCommand(state, { type: 'flip' }),
      pool,
    )
    const old = legacyFixture(state)
    old.goal = 15
    const id = pool[0]!.id
    old.progress[id]!.dimensions.gender = {
      attempts: 2,
      correct: 1,
      wrong: 1,
      retryAttempts: 1,
    }
    const event = {
      id: 'actual-old-event',
      scope: 'demo',
      at: testNow.toISOString(),
      type: 'answer',
      wordId: id,
      feedback: { dimension: 'gender', correct: false },
    }
    const factory = new IDBFactory()
    await installV1(factory, old, [event])
    const repo = new IndexedLearningRepository('demo', factory)
    const migrated = await repo.load(pool)
    expect(migrated.schemaVersion).toBe(2)
    expect(migrated.goal).toBe(15)
    expect(migrated.session).toEqual(old.session)
    expect(migrated.progress).toEqual(old.progress)
    expect(migrated.plans).toEqual(old.plans)
    expect(migrated.memoryCards[id]!.card.reps).toBe(0)
    expect(migrated.reviewLogs).toHaveLength(0)
    expect(migrated.weakness[id]!.gender).toMatchObject({
      active: true,
      successSessionIds: [],
      lastFailureAt: event.at,
    })
    expect(migrated.weakness[id]!.gender!.excludedSessionIds).toContain(
      old.session!.id,
    )
    expect(await repo.load(pool)).toEqual(migrated)
    const raw = await inspect(factory)
    expect(raw.version).toBe(2)
    expect(raw.events).toEqual([event])
    expect(raw.backups).toHaveLength(1)
    expect(raw.backups[0]).toMatchObject({
      rawState: old,
      fromDatabaseVersion: 1,
    })
    repo.close()
  })
  it('旧数据异常时原子中止升级，原始v1库和事件不删除', async () => {
    const factory = new IDBFactory()
    const bad = {
      schemaVersion: 1,
      scope: 'demo',
      progress: { original: 'not-a-valid-record' },
    }
    const event = { id: 'keep-event', payload: 'fixture' }
    await installV1(factory, bad, [event])
    await expect(
      new IndexedLearningRepository('demo', factory).load(demoLearningFixtures),
    ).rejects.toThrow('原数据已保留')
    const raw = await inspect(factory)
    expect(raw.version).toBe(1)
    expect(raw.root).toEqual(bad)
    expect(raw.events).toEqual([event])
    expect(raw.backups).toEqual([])
  })
  it('没有历史错误时间时保留未知，不把累计正确数当作独立恢复', () => {
    const { state, pool } = reviewFixture()
    const old = legacyFixture(state),
      id = pool[0]!.id
    old.progress[id]!.dimensions.gender = {
      attempts: 8,
      correct: 7,
      wrong: 1,
      retryAttempts: 5,
    }
    const next = migrateLearningState(old, 'demo')
    expect(next.weakness[id]!.gender).toMatchObject({
      active: true,
      successSessionIds: [],
      lastFailureAt: null,
      origin: 'legacy-aggregate',
    })
    expect(next.progress).toEqual(old.progress)
  })
})
describe('评分原子性、恢复与物理模式隔离', () => {
  async function setup() {
    const factory = new IDBFactory()
    const { state, pool } = reviewFixture()
    await installV1(factory, legacyFixture(state))
    const repo = new IndexedLearningRepository('demo', factory)
    return { factory, repo, pool }
  }
  async function prepared() {
    const context = await setup()
    let state = await context.repo.load(context.pool)
    state = (
      await context.repo.execute(
        reviewCommand(state, { type: 'start-review' }),
        context.pool,
      )
    ).state
    state = (
      await context.repo.execute(
        reviewCommand(state, { type: 'review-flip' }),
        context.pool,
      )
    ).state
    return { ...context, state }
  }
  it('相同事件并发评分只更新一次，关闭重开保留完整卡和评级结果', async () => {
    const { factory, repo, pool, state } = await prepared()
    const command = reviewCommand(
      state,
      { type: 'review-rate', rating: 'Hard' },
      testNow,
      'one-rating',
    )
    const result = await Promise.all([
      repo.execute(command, pool),
      repo.execute(command, pool),
    ])
    expect(result.map((r) => r.status).sort()).toEqual(['applied', 'duplicate'])
    const graded = await repo.load(pool),
      id = graded.reviewSession!.wordIds[0]!
    expect(graded.reviewLogs).toHaveLength(1)
    expect(graded.memoryCards[id]!.card.reps).toBe(1)
    repo.close()
    const reopened = new IndexedLearningRepository('demo', factory)
    expect(await reopened.load(pool)).toEqual(graded)
    expect((await reopened.execute(command, pool)).status).toBe('duplicate')
    expect(
      (await inspect(factory)).events.filter(
        (e) => (e as { type: string }).type === 'review-rate',
      ),
    ).toHaveLength(1)
    reopened.close()
  })
  it('不同事件抢同一步骤只接受一个；非法评级不会留下半条日志', async () => {
    const { factory, repo, pool, state } = await prepared()
    const other = new IndexedLearningRepository('demo', factory)
    const results = await Promise.all([
      repo.execute(
        reviewCommand(state, { type: 'review-rate', rating: 'Again' }),
        pool,
      ),
      other.execute(
        reviewCommand(state, { type: 'review-rate', rating: 'Good' }),
        pool,
      ),
    ])
    expect(results.map((r) => r.status).sort()).toEqual(['applied', 'conflict'])
    const current = await repo.load(pool)
    await expect(
      repo.execute(
        reviewCommand(current, { type: 'review-rate', rating: 'Good' }),
        pool,
      ),
    ).rejects.toThrow('翻面')
    expect(await repo.load(pool)).toEqual(current)
    expect(current.reviewLogs).toHaveLength(1)
    repo.close()
    other.close()
  })
  it('跨日刷新恢复原步骤，演示复习记录不写正式库', async () => {
    const { factory, repo, pool } = await setup()
    const real = new IndexedLearningRepository('real', factory)
    const original = await real.load()
    let current = await repo.load(pool)
    current = (
      await repo.execute(reviewCommand(current, { type: 'start-review' }), pool)
    ).state
    repo.close()
    const reopened = new IndexedLearningRepository('demo', factory)
    expect((await reopened.load(pool)).reviewSession).toEqual(
      current.reviewSession,
    )
    const tomorrow = new Date('2026-10-21T10:00:00Z')
    current = (
      await reopened.execute(
        reviewCommand(current, { type: 'review-flip' }, tomorrow),
        pool,
      )
    ).state
    current = (
      await reopened.execute(
        reviewCommand(
          current,
          { type: 'review-rate', rating: 'Good' },
          tomorrow,
        ),
        pool,
      )
    ).state
    expect(current.reviewLogs[0]!.day).toBe('2026-10-21')
    expect(await real.load()).toEqual(original)
    await expect(
      real.execute(
        {
          ...reviewCommand(emptyLearningState('real'), {
            type: 'demo-advance-time',
          }),
          scope: 'real',
        },
        pool,
      ),
    ).rejects.toThrow('仅隔离演示')
    real.close()
    reopened.close()
  })
  it('强化反馈与一次独立成功刷新可恢复，第二会话成功才解除且FSRS不变', async () => {
    const factory = new IDBFactory(),
      { state, pool } = reviewFixture()
    const old = legacyFixture(state),
      id = pool[0]!.id
    old.progress[id]!.dimensions.gender = {
      attempts: 1,
      correct: 0,
      wrong: 1,
      retryAttempts: 0,
    }
    await installV1(factory, old)
    let repo = new IndexedLearningRepository('demo', factory)
    let current = await repo.load(pool)
    const cards = structuredClone(current.memoryCards)
    const execute = async (payload: Record<string, unknown>) => {
      current = (await repo.execute(reviewCommand(current, payload), pool))
        .state
    }
    await execute({ type: 'start-reinforcement' })
    await execute({
      type: 'reinforcement-answer',
      choiceKey: current.reinforcementSession!.question!.correctKey,
    })
    repo.close()
    repo = new IndexedLearningRepository('demo', factory)
    const restored = await repo.load(pool)
    expect(restored).toEqual(current)
    expect(restored.weakness[id]!.gender).toMatchObject({
      active: true,
      successSessionIds: [current.reinforcementSession!.id],
    })
    await execute({ type: 'reinforcement-next' })
    await execute({ type: 'start-reinforcement' })
    await execute({
      type: 'reinforcement-answer',
      choiceKey: current.reinforcementSession!.question!.correctKey,
    })
    expect(current.weakness[id]!.gender!.active).toBe(false)
    expect(current.memoryCards).toEqual(cards)
    expect(current.reviewLogs).toHaveLength(0)
    repo.close()
  })
})
