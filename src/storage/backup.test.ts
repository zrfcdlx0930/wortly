import { describe, it, expect, vi } from 'vitest'
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import {
  IndexedLearningRepository,
  learningDatabaseNames,
} from './learning-repository'
import { demoLearningFixtures } from '../features/learning/catalog'
import {
  defaultPreferences,
  learningStorageVersion,
  parseBackup,
  validateBackup,
} from '../domain/backup/model'
import { reviewCommand, testNow } from '../../tests/review-fixture'
import { recordSummary } from '../domain/learning/records'
import { emptyLearningState } from '../domain/learning/model'

async function learned() {
  const factory = new IDBFactory(),
    repo = new IndexedLearningRepository('demo', factory)
  let state = await repo.load()
  const move = async (payload: Record<string, unknown>) => {
    state = (
      await repo.execute(
        reviewCommand(state, payload, testNow),
        demoLearningFixtures,
      )
    ).state
  }
  await move({ type: 'start' })
  let wrong = false
  for (
    let guard = 0;
    guard < 120 && state.session?.phase !== 'complete';
    guard++
  ) {
    const session = state.session!
    if (session.phase === 'introduce') {
      await move({ type: 'flip' })
      await move({ type: 'quiz' })
    } else if (session.phase === 'question') {
      const q = session.question!,
        fail = !wrong && q.dimension === 'gender'
      if (fail) wrong = true
      await move({
        type: 'answer',
        choiceKey: fail
          ? q.choices.find((c) => c.key !== q.correctKey)!.key
          : q.correctKey,
      })
    } else await move({ type: 'next' })
  }
  await move({ type: 'start-review' })
  await move({ type: 'review-flip' })
  await move({ type: 'review-rate', rating: 'Good' })
  await repo.savePreferences(
    { version: 1, ttsEnabled: true, voiceURI: 'test-local-voice' },
    state.revision,
  )
  state = await repo.load()
  return { factory, repo, state, move }
}

describe('备份完整覆盖与事务保护', () => {
  it('导出保留旧版本记录，不冒充已兼容；新词库恢复明确拒绝', async () => {
    const { repo } = await learned(),
      changed = demoLearningFixtures.map((entry) => ({
        ...entry,
        contentVersion: '99.0.0',
      })),
      backup = await repo.exportBackup(changed)
    expect(backup.catalog[0]?.contentVersion).not.toBe('99.0.0')
    expect(() => validateBackup(backup, 'demo', changed)).toThrow('版本不兼容')
    repo.close()
  })
  it('持久化事件区分首学/重练/FSRS，重复事件、设置与刷新不增加次数', async () => {
    const { repo } = await learned(),
      snapshot = await repo.readSnapshot(),
      stats = recordSummary(snapshot)
    expect(stats.initial).toBeGreaterThan(0)
    expect(stats.short).toBeGreaterThan(0)
    expect(stats.reinforcement).toBe(0)
    expect(stats.reviews).toBe(1)
    expect(stats.sessions).toBe(2)
    const flip = snapshot.events.find((event) => event.type === 'review-flip')!
    expect(flip.wordId).toBe(snapshot.state.reviewSession?.wordIds[0])
    expect(
      recordSummary({
        ...snapshot,
        events: [...snapshot.events, ...snapshot.events],
      }),
    ).toEqual(stats)
    expect(recordSummary(await repo.readSnapshot())).toEqual(stats)
    repo.close()
  })
  it('完整导出→覆盖→关闭刷新保留进度/FSRS/弱项/设置/已评分会话；旧操作失效', async () => {
    const { repo, factory } = await learned(),
      original = await repo.readSnapshot()
    const backup = await repo.exportBackup(demoLearningFixtures, testNow)
    const local = await repo.load()
    await repo.execute(
      reviewCommand(local, { type: 'set-goal', goal: 20 }),
      demoLearningFixtures,
    )
    const before = await repo.load()
    await repo.restoreBackup(backup, demoLearningFixtures, before.revision)
    const restored = await repo.readSnapshot()
    expect(restored).toEqual({
      ...original,
      gender: { ...original.gender!, revision: original.gender!.revision + 1 },
      grammar: {
        ...original.grammar!,
        revision: original.grammar!.revision + 1,
      },
      state: { ...original.state, revision: before.revision + 1 },
    })
    expect(restored.state.reviewSession?.phase).toBe('rated')
    expect(
      Object.values(restored.state.memoryCards).some((m) => m.card.reps === 1),
    ).toBe(true)
    expect(
      Object.values(restored.state.weakness).some((by) => by.gender?.active),
    ).toBe(true)
    expect(
      (
        await repo.execute(
          reviewCommand(before, { type: 'set-goal', goal: 5 }),
          demoLearningFixtures,
        )
      ).status,
    ).toBe('conflict')
    await expect(
      repo.restoreBackup(backup, demoLearningFixtures, before.revision),
    ).rejects.toThrow('预览后')
    repo.close()
    const reopen = new IndexedLearningRepository('demo', factory)
    expect(await reopen.readSnapshot()).toEqual(restored)
    reopen.close()
  })
  it('100 词目标和今日计划可备份恢复，保留已评分的词卡', async () => {
    const { repo, factory, move } = await learned()
    const original = await repo.readSnapshot()
    await move({ type: 'set-goal', goal: 100 })
    const exported = await repo.exportBackup(demoLearningFixtures, testNow)
    const backup = parseBackup(
      JSON.stringify(exported),
      'demo',
      demoLearningFixtures,
    ).backup
    const updated = await repo.load()
    expect(updated.goal).toBe(100)
    expect(Object.values(updated.plans)[0]?.goal).toBe(100)
    await move({ type: 'set-goal', goal: 20 })
    await repo.restoreBackup(
      backup,
      demoLearningFixtures,
      (await repo.load()).revision,
    )
    repo.close()
    const reopened = new IndexedLearningRepository('demo', factory)
    const restored = await reopened.readSnapshot()
    expect(restored.state.goal).toBe(100)
    expect(restored.state.plans).toEqual(updated.plans)
    expect(restored.state.progress).toEqual(original.state.progress)
    expect(restored.state.memoryCards).toEqual(original.state.memoryCards)
    expect(restored.state.reviewLogs).toEqual(original.state.reviewLogs)
    reopened.close()
  })
  it('预览后其他标签页写入则拒绝；事务中途失败回滚所有数据', async () => {
    const { repo, factory } = await learned(),
      backup = await repo.exportBackup(demoLearningFixtures)
    const previous = await repo.readSnapshot(),
      other = new IndexedLearningRepository('demo', factory)
    await other.savePreferences(defaultPreferences(), previous.state.revision)
    await expect(
      repo.restoreBackup(backup, demoLearningFixtures, previous.state.revision),
    ).rejects.toThrow('预览后')
    const before = await repo.readSnapshot()
    const add = vi
      .spyOn(IDBObjectStore.prototype, 'add')
      .mockImplementationOnce(() => {
        throw new DOMException('模拟磁盘写入失败', 'QuotaExceededError')
      })
    await expect(
      repo.restoreBackup(backup, demoLearningFixtures, before.state.revision),
    ).rejects.toThrow()
    add.mockRestore()
    expect(await repo.readSnapshot()).toEqual(before)
    other.close()
    repo.close()
  })
  it('正式与演示备份互相拒绝，未知词/版本/日期/FSRS/关联损坏均不写入', async () => {
    const { repo } = await learned(),
      backup = await repo.exportBackup(demoLearningFixtures),
      before = await repo.readSnapshot()
    expect(() => validateBackup(backup, 'real', [])).toThrow('模式')
    const variants: Array<(b: typeof backup) => void> = [
      (b) => {
        ;(b as { formatVersion: number }).formatVersion = 99
      },
      (b) => {
        b.catalog[0]!.contentVersion = '99.0.0'
      },
      (b) => {
        b.catalog[0]!.id = 'unknown'
      },
      (b) => {
        b.payload.state.memoryCards[
          Object.keys(b.payload.state.memoryCards)[0]!
        ]!.card.due = 'invalid'
      },
      (b) => {
        b.payload.state.memoryCards[
          Object.keys(b.payload.state.memoryCards)[0]!
        ]!.card.stability = -1
      },
      (b) => {
        b.payload.state.activityDays = ['2026-02-30']
      },
      (b) => {
        b.payload.events.push(b.payload.events[0]!)
      },
      (b) => {
        b.payload.state.reviewLogs[0]!.id = 'missing-event'
      },
      (b) => {
        b.payload.state.reviewSession!.index = 999
      },
      (b) => {
        const id = b.payload.state.reviewSession!.wordIds[0]!
        b.payload.state.reviewSession!.cardRevisions[id] = 999
      },
      (b) => {
        b.payload.state.progress[
          Object.keys(b.payload.state.progress)[0]!
        ]!.dimensions.meaning!.correct = 999
      },
    ]
    for (const change of variants) {
      const bad = structuredClone(backup)
      change(bad)
      await expect(
        repo.restoreBackup(bad, demoLearningFixtures, before.state.revision),
      ).rejects.toThrow()
      expect(await repo.readSnapshot()).toEqual(before)
    }
    expect(() =>
      parseBackup('{not-json', 'demo', demoLearningFixtures),
    ).toThrow('JSON')
    repo.close()
  })
  it('v2 升级保留 root 和 events；未来版本只拒绝、不删库', async () => {
    const factory = new IDBFactory()
    await new Promise<void>((resolve, reject) => {
      const r = factory.open(learningDatabaseNames.real, 2)
      r.onupgradeneeded = () => {
        r.result.createObjectStore('state')
        r.result.createObjectStore('events', { keyPath: 'id' })
        r.result.createObjectStore('migration-backups')
      }
      r.onsuccess = () => {
        const db = r.result,
          tx = db.transaction(['state', 'events'], 'readwrite'),
          state = emptyLearningState('real')
        state.goal = 15
        state.revision = 1
        tx.objectStore('state').put(state, 'root')
        tx.objectStore('events').add({
          id: 'legacy-setting-test',
          scope: 'real',
          at: '2026-10-20T00:00:00.000Z',
          type: 'set-goal',
        })
        tx.oncomplete = () => {
          db.close()
          resolve()
        }
        tx.onabort = () => reject(tx.error)
      }
      r.onerror = () => reject(r.error)
    })
    const repo = new IndexedLearningRepository('real', factory)
    expect((await repo.readSnapshot()).state.goal).toBe(15)
    expect((await repo.readSnapshot()).events).toHaveLength(1)
    expect((await repo.readSnapshot()).preferences).toEqual(
      defaultPreferences(),
    )
    repo.close()
    await new Promise<void>((resolve) => {
      const r = factory.open(
        learningDatabaseNames.real,
        learningStorageVersion + 1,
      )
      r.onsuccess = () => {
        r.result.close()
        resolve()
      }
    })
    await expect(repo.load()).rejects.toThrow('早于')
    repo.close()
  })
  it('空正式备份可用，不带演示事件；非法JSON/过大文件拒绝', async () => {
    const repo = new IndexedLearningRepository('real', new IDBFactory()),
      b = await repo.exportBackup([])
    expect(b.scope).toBe('real')
    expect(b.payload.events).toEqual([])
    expect(b.catalog).toEqual([])
    expect(parseBackup(JSON.stringify(b), 'real', []).backup).toEqual(b)
    expect(() =>
      parseBackup(' '.repeat(20 * 1024 * 1024 + 1), 'real', []),
    ).toThrow('20MB')
    repo.close()
  })
})
