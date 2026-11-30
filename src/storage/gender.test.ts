import { IDBFactory, IDBObjectStore } from 'fake-indexeddb'
import { describe, it, expect, vi } from 'vitest'
import {
  IndexedLearningRepository,
  learningDatabaseNames,
} from './learning-repository'
import {
  learningPool,
  demoLearningFixtures,
} from '../features/learning/catalog'
import { genderStats } from '../domain/gender/model'
import type { GenderCommand } from '../domain/gender/model'
import { parseBackup, validateBackup } from '../domain/backup/model'
import { reviewFixture, reviewCommand } from '../../tests/review-fixture'

const at = '2026-11-02T13:00:00.000Z'
async function move(
  repo: IndexedLearningRepository,
  input: Record<string, unknown>,
) {
  const s = (await repo.readSnapshot()).gender!
  return repo.executeGender(
    {
      scope: repo.scope,
      expectedRevision: s.revision,
      at,
      sessionId: s.session?.id ?? 'gender-test',
      ...input,
    } as GenderCommand,
    learningPool(repo.scope),
  )
}
describe('词性独立事务、迁移与完整备份', () => {
  it('v3 升级到当前库保留原学习、FSRS、事件与偏好，词性训练不改写它们', async () => {
    const factory = new IDBFactory(),
      { state } = reviewFixture()
    const preferences = { version: 1, ttsEnabled: true, voiceURI: 'de-local' }
    const event = { id: 'old-setting', scope: 'demo', at, type: 'set-goal' }
    await new Promise<void>((resolve, reject) => {
      const r = factory.open(learningDatabaseNames.demo, 3)
      r.onupgradeneeded = () => {
        r.result.createObjectStore('state')
        r.result.createObjectStore('events', { keyPath: 'id' })
        r.result.createObjectStore('preferences')
        r.result.createObjectStore('migration-backups')
      }
      r.onsuccess = () => {
        const db = r.result,
          tx = db.transaction(['state', 'events', 'preferences'], 'readwrite')
        tx.objectStore('state').put(state, 'root')
        tx.objectStore('events').add(event)
        tx.objectStore('preferences').put(preferences, 'root')
        tx.oncomplete = () => {
          db.close()
          resolve()
        }
        tx.onabort = () => reject(tx.error)
      }
    })
    const repo = new IndexedLearningRepository('demo', factory),
      before = await repo.readSnapshot()
    expect(before.state).toEqual(state)
    expect(before.events).toEqual([event])
    expect(before.preferences).toEqual(preferences)
    expect(before.gender).toMatchObject({
      revision: 0,
      events: [],
      session: null,
    })
    await move(repo, { type: 'start', mode: 'normal' })
    await move(repo, { type: 'answer', index: 0, selected: 'das' })
    const after = await repo.readSnapshot()
    expect(after.state).toEqual(before.state)
    expect(after.events).toEqual(before.events)
    expect(after.preferences).toEqual(before.preferences)
    expect(after.gender!.events).toHaveLength(1)
    for (const payload of [
      { type: 'start-review' },
      { type: 'review-flip' },
      { type: 'review-rate', rating: 'Good' },
    ]) {
      const current = await repo.load()
      await repo.execute(reviewCommand(current, payload), demoLearningFixtures)
    }
    const rated = await repo.readSnapshot()
    expect(rated.state.reviewLogs).toHaveLength(1)
    expect(rated.gender).toEqual(after.gender)
    await move(repo, { type: 'next', index: 0 })
    expect((await repo.readSnapshot()).state).toEqual(rated.state)
    repo.close()
    const opened = await new Promise<IDBDatabase>((resolve) => {
      const r = factory.open(learningDatabaseNames.demo)
      r.onsuccess = () => resolve(r.result)
    })
    expect(opened.version).toBe(5)
    expect(opened.objectStoreNames.contains('gender')).toBe(true)
    opened.close()
  })
  it('两个连接同时答同一题只写一次，首次错误及混淆记录保留；关闭重开恢复', async () => {
    const factory = new IDBFactory(),
      a = new IndexedLearningRepository('real', factory),
      b = new IndexedLearningRepository('real', factory)
    await move(a, { type: 'start', mode: 'normal' })
    const s = (await a.readSnapshot()).gender!
    const command: GenderCommand = {
      type: 'answer',
      scope: 'real',
      expectedRevision: s.revision,
      at,
      sessionId: s.session!.id,
      index: 0,
      selected: 'das',
    }
    const results = await Promise.all([
      a.executeGender(command, learningPool('real')),
      b.executeGender(command, learningPool('real')),
    ])
    expect(results.map((r) => r.status).sort()).toEqual([
      'applied',
      'duplicate',
    ])
    const saved = (await a.readSnapshot()).gender!
    expect(genderStats(saved.events)['wl-0001']).toMatchObject({
      correct: 0,
      wrong: 1,
      confusions: { das: 1 },
    })
    a.close()
    b.close()
    const reopened = new IndexedLearningRepository('real', factory)
    expect((await reopened.readSnapshot()).gender).toEqual(saved)
    reopened.close()
  })
  it('新版完整备份保留未完成训练、原答案与学习状态，正式和演示互相拒绝', async () => {
    const repo = new IndexedLearningRepository('real', new IDBFactory())
    await move(repo, { type: 'start', mode: 'normal' })
    await move(repo, { type: 'answer', index: 0, selected: 'das' })
    const before = await repo.readSnapshot(),
      backup = await repo.exportBackup(learningPool('real'))
    expect(backup.formatVersion).toBe(3)
    expect(backup.storageVersion).toBe(5)
    const parsed = parseBackup(
      JSON.stringify(backup),
      'real',
      learningPool('real'),
    ).backup
    const restored = new IndexedLearningRepository('real', new IDBFactory()),
      empty = await restored.readSnapshot()
    await restored.restoreBackup(
      parsed,
      learningPool('real'),
      empty.state.revision,
      empty.gender!.revision,
    )
    const actual = await restored.readSnapshot()
    expect(actual.gender).toEqual({
      ...before.gender,
      revision: before.gender!.revision + 1,
    })
    expect(actual.state).toEqual({
      ...before.state,
      revision: before.state.revision + 1,
    })
    expect(actual.events).toEqual(before.events)
    expect(() => validateBackup(backup, 'demo', demoLearningFixtures)).toThrow(
      '模式',
    )
    const broken = structuredClone(backup)
    broken.payload.gender.events[0]!.article = 'die'
    await expect(
      restored.restoreBackup(
        broken,
        learningPool('real'),
        actual.state.revision,
        actual.gender!.revision,
      ),
    ).rejects.toThrow('答案')
    expect(await restored.readSnapshot()).toEqual(actual)
    repo.close()
    restored.close()
  })
  it('旧格式1/存储3备份可恢复原数据，新词性记录清空且预览给出提示', async () => {
    const repo = new IndexedLearningRepository('demo', new IDBFactory()),
      backup = await repo.exportBackup(demoLearningFixtures)
    // 按真实旧版协议构造无词性字段的兼容性夹具，不冒充用户导出的历史文件。
    const {
      gender: omitted,
      grammar,
      selectedLevel,
      ...legacyPayload
    } = backup.payload
    expect(grammar.attempts).toEqual([])
    expect(selectedLevel).toBe('A1')
    expect(omitted.events).toEqual([])
    const legacy = {
      ...backup,
      formatVersion: 1,
      storageVersion: 3,
      payload: legacyPayload,
    }
    const parsed = parseBackup(
      JSON.stringify(legacy),
      'demo',
      demoLearningFixtures,
    )
    expect(parsed.warnings.join()).toContain('词性训练记录恢复为空')
    await move(repo, { type: 'start', mode: 'normal' })
    await move(repo, { type: 'answer', index: 0, selected: 'die' })
    const current = await repo.readSnapshot()
    await repo.restoreBackup(
      parsed.backup,
      demoLearningFixtures,
      current.state.revision,
      current.gender!.revision,
    )
    const after = await repo.readSnapshot()
    expect(after.gender!.events).toEqual([])
    expect(after.gender!.session).toBeNull()
    expect(after.state).toEqual({
      ...backup.payload.state,
      revision: current.state.revision + 1,
    })
    repo.close()
  })
  it('预览后仅词性数据变化也拒绝覆盖；事务写入失败回滚学习与词性全部内容', async () => {
    const repo = new IndexedLearningRepository('demo', new IDBFactory()),
      before = await repo.readSnapshot(),
      backup = await repo.exportBackup(demoLearningFixtures)
    await move(repo, { type: 'start', mode: 'normal' })
    await expect(
      repo.restoreBackup(
        backup,
        demoLearningFixtures,
        before.state.revision,
        before.gender!.revision,
      ),
    ).rejects.toThrow('预览后')
    const saved = await repo.readSnapshot(),
      put = IDBObjectStore.prototype.put
    const spy = vi
      .spyOn(IDBObjectStore.prototype, 'put')
      .mockImplementation(function (
        this: IDBObjectStore,
        ...args: Parameters<typeof put>
      ) {
        if (this.name === 'gender') throw Error('模拟词性存储写入失败')
        return put.apply(this, args)
      })
    await expect(
      repo.restoreBackup(
        backup,
        demoLearningFixtures,
        saved.state.revision,
        saved.gender!.revision,
      ),
    ).rejects.toThrow('模拟词性存储写入失败')
    spy.mockRestore()
    expect(await repo.readSnapshot()).toEqual(saved)
    repo.close()
  })
  it('正式/演示分库，重置演示不触碰正式词性或学习记录', async () => {
    const factory = new IDBFactory(),
      real = new IndexedLearningRepository('real', factory),
      demo = new IndexedLearningRepository('demo', factory)
    await move(demo, { type: 'start', mode: 'normal' })
    await move(demo, { type: 'answer', index: 0, selected: 'die' })
    const formal = await real.readSnapshot()
    expect(formal.gender!.events).toEqual([])
    expect(formal.state.progress).toEqual({})
    const d = await demo.load()
    await demo.execute(
      {
        type: 'reset-demo',
        scope: 'demo',
        id: 'reset-test',
        at,
        day: '2026-11-02',
        expectedRevision: d.revision,
      },
      demoLearningFixtures,
    )
    expect((await demo.readSnapshot()).gender!.events).toEqual([])
    expect(await real.readSnapshot()).toEqual(formal)
    real.close()
    demo.close()
  })
})
