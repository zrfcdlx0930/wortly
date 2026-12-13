import type { LexiconEntry } from '../domain/lexicon/schema'
import {
  defaultStudyLevel,
  studyLevelKey,
  studyLevelSchema,
} from '../domain/lexicon/study-levels'
import type { WordLevelMembership } from '../domain/lexicon/study-levels'
import { executeGenderTransaction, parseGender } from './gender-store'
import {
  executeGrammarTransaction,
  grammarStores,
  parseGrammar,
  readGrammar,
  replaceGrammar,
} from './grammar-store'
import { emptyGrammar } from '../domain/grammar/progress'
import type { GrammarCommand } from '../domain/grammar/progress'
import type { GenderCommand } from '../domain/gender/model'
import { emptyGenderState } from '../domain/gender/model'
import {
  createBackup,
  validateBackup,
  defaultPreferences,
  learningStorageVersion,
  preferencesSchema,
  storedEventSchema,
} from '../domain/backup/model'
import type {
  LearningBackup,
  LearningSnapshot,
  Preferences,
} from '../domain/backup/model'
import { migrateLearningState } from './learning-migration'
import { ensureMemoryCards } from '../domain/review/state'
import { applyLearningCommand } from '../domain/learning/engine'
import { alignLegacyNewSession } from '../domain/learning/level-sessions'
import {
  emptyLearningState,
  learningCommandSchema,
  learningStateSchema,
} from '../domain/learning/model'
import type {
  LearningCommand,
  LearningScope,
  LearningState,
} from '../domain/learning/model'

export const learningDatabaseNames = {
  real: 'wortly-learning-v1',
  demo: 'wortly-learning-demo-v1',
} as const
export type LearningWriteResult = {
  status: 'applied' | 'duplicate' | 'conflict' | 'noop'
  state: LearningState
}
export interface LearningRepository {
  executeGrammar?(
    command: GrammarCommand,
  ): ReturnType<typeof executeGrammarTransaction>
  executeGender?(
    command: GenderCommand,
    catalog: readonly LexiconEntry[],
  ): ReturnType<typeof executeGenderTransaction>
  readSnapshot?(): Promise<LearningSnapshot>
  savePreferences?(
    preferences: Preferences,
    expectedRevision: number,
  ): Promise<void>
  exportBackup?(
    catalog: readonly LexiconEntry[],
    at?: Date,
  ): Promise<LearningBackup>
  restoreBackup?(
    backup: LearningBackup,
    catalog: readonly LexiconEntry[],
    expectedRevision: number,
    expectedGenderRevision?: number,
    expectedGrammarRevision?: number,
  ): Promise<void>
  load(
    pool?: readonly LexiconEntry[],
    memberships?: readonly WordLevelMembership[],
  ): Promise<LearningState>
  execute(
    command: LearningCommand,
    pool: readonly LexiconEntry[],
    memberships?: readonly WordLevelMembership[],
  ): Promise<LearningWriteResult>
}

export class IndexedLearningRepository implements LearningRepository {
  private database: Promise<IDBDatabase> | null = null
  constructor(
    readonly scope: LearningScope,
    private readonly factory: IDBFactory | undefined = globalThis.indexedDB,
  ) {}

  private async open(): Promise<IDBDatabase> {
    if (!this.factory)
      throw new Error(
        '浏览器未提供IndexedDB，无法保存学习进度。请在允许本地存储的浏览器中打开。',
      )
    if (!this.database) {
      this.database = new Promise((resolve, reject) => {
        const request = this.factory!.open(
          learningDatabaseNames[this.scope],
          learningStorageVersion,
        )
        let rejected = false
        let migrationFailure: unknown
        request.onupgradeneeded = (event) => {
          const db = request.result
          if (!db.objectStoreNames.contains('state'))
            db.createObjectStore('state')
          if (!db.objectStoreNames.contains('events'))
            db.createObjectStore('events', { keyPath: 'id' })
          if (!db.objectStoreNames.contains('migration-backups'))
            db.createObjectStore('migration-backups')
          if (!db.objectStoreNames.contains('preferences'))
            db.createObjectStore('preferences')
          if (!db.objectStoreNames.contains('gender'))
            db.createObjectStore('gender')
          if (!db.objectStoreNames.contains(grammarStores[0]))
            db.createObjectStore(grammarStores[0])
          if (!db.objectStoreNames.contains(grammarStores[1]))
            db.createObjectStore(grammarStores[1], { keyPath: 'id' })
          // v2 起保留原存储。v6 启动时拿到词库后才归属旧学习组；v1 沿用原转换。
          if (event.oldVersion === 0 || event.oldVersion >= 2) return
          const tx = request.transaction!
          const states = tx.objectStore('state')
          const root = states.get('root')
          const oldEvents = tx.objectStore('events').getAll()
          let rootReady = false,
            eventsReady = false
          const convert = () => {
            if (!rootReady || !eventsReady || root.result === undefined) return
            try {
              const migrated = migrateLearningState(
                root.result,
                this.scope,
                oldEvents.result,
              )
              tx.objectStore('migration-backups').put(
                {
                  fromDatabaseVersion: event.oldVersion,
                  savedAt: new Date().toISOString(),
                  rawState: root.result,
                },
                `before-v${event.oldVersion}-to-v2`,
              )
              states.put(migrated, 'root')
            } catch (error) {
              migrationFailure = error
              tx.abort()
            }
          }
          root.onsuccess = () => {
            rootReady = true
            convert()
          }
          oldEvents.onsuccess = () => {
            eventsReady = true
            convert()
          }
        }
        request.onerror = () => {
          rejected = true
          reject(
            new Error(
              migrationFailure
                ? '旧学习记录迁移失败，原数据已保留；未删除数据库。请保留当前浏览器数据后联系开发者。'
                : request.error?.name === 'VersionError'
                  ? '当前应用早于本地数据库版本，请更新应用后重试；原数据未改动。'
                  : '无法打开本地学习存储，请检查浏览器是否允许本站保存数据，然后重试。',
            ),
          )
        }
        request.onblocked = () => {
          rejected = true
          reject(
            new Error(
              '本地存储升级被其他标签页阻止，请关闭旧版Wortly页面后重试。',
            ),
          )
        }
        request.onsuccess = () => {
          const db = request.result
          if (rejected) {
            db.close()
            return
          }
          db.onversionchange = () => {
            db.close()
            this.database = null
          }
          resolve(db)
        }
      })
    }
    try {
      return await this.database
    } catch (error) {
      this.database = null
      throw error
    }
  }

  private parseStored(value: unknown): LearningState {
    if (value === undefined) return emptyLearningState(this.scope)
    const parsed = learningStateSchema.safeParse(value)
    if (!parsed.success || parsed.data.scope !== this.scope)
      throw new Error(
        '本地学习记录格式或模式不兼容，原数据已保留，未自动重置。',
      )
    return parsed.data
  }

  async load(
    pool: readonly LexiconEntry[] = [],
    memberships: readonly WordLevelMembership[] = [],
  ): Promise<LearningState> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        pool.length ? ['state', 'preferences'] : 'state',
        pool.length ? 'readwrite' : 'readonly',
      )
      const states = transaction.objectStore('state')
      const selection = pool.length
        ? transaction.objectStore('preferences').get(studyLevelKey)
        : null
      const request = states.get('root')
      let result: LearningState | undefined
      let failure: unknown
      request.onsuccess = () => {
        try {
          const previous = this.parseStored(request.result)
          const aligned = selection
            ? alignLegacyNewSession(
                previous,
                studyLevelSchema.parse(selection.result ?? defaultStudyLevel),
                pool,
                memberships,
              )
            : previous
          result = ensureMemoryCards(aligned, pool)
          if (result !== previous) {
            result.revision++
            states.put(result, 'root')
          }
        } catch (error) {
          failure = error
          transaction.abort()
        }
      }
      transaction.oncomplete = () =>
        result
          ? resolve(result)
          : reject(new Error('读取没有返回结果，原数据未改动。'))
      transaction.onabort = () =>
        reject(failure ?? new Error('读取本地学习进度失败，原数据未改动。'))
    })
  }

  async execute(
    input: LearningCommand,
    pool: readonly LexiconEntry[],
    memberships: readonly WordLevelMembership[] = [],
  ): Promise<LearningWriteResult> {
    const parsed = learningCommandSchema.safeParse(input)
    if (!parsed.success) throw new Error('学习操作格式无效，未保存变更。')
    const command = parsed.data
    if (command.scope !== this.scope)
      throw new Error('学习命名空间不匹配，拒绝跨模式写入。')
    const db = await this.open()
    return new Promise((resolve, reject) => {
      // 先读唯一事件，再读状态并计算，所有写入在同一个事务中原子提交。
      const transaction = db.transaction(
        command.type === 'reset-demo'
          ? ['state', 'events', 'preferences', 'gender', ...grammarStores]
          : ['state', 'events', 'preferences'],
        'readwrite',
      )
      const states = transaction.objectStore('state')
      const events = transaction.objectStore('events')
      const preferences = transaction.objectStore('preferences')
      const selection = preferences.get(studyLevelKey)
      const resetGender =
        command.type === 'reset-demo'
          ? transaction.objectStore('gender').get('root')
          : null
      const resetGrammar =
        command.type === 'reset-demo' ? readGrammar(transaction) : null
      let result: LearningWriteResult | undefined
      let failure: unknown
      const eventRequest = events.get(command.id)
      eventRequest.onsuccess = () => {
        const stateRequest = states.get('root')
        stateRequest.onsuccess = () => {
          try {
            const previous = this.parseStored(stateRequest.result)
            if (eventRequest.result !== undefined) {
              result = { status: 'duplicate', state: previous }
              return
            }
            if (previous.revision !== command.expectedRevision) {
              result = { status: 'conflict', state: previous }
              return
            }
            const level =
              selection.result === undefined
                ? defaultStudyLevel
                : studyLevelSchema.parse(selection.result)
            const aligned = alignLegacyNewSession(
              previous,
              level,
              pool,
              memberships,
            )
            const next = applyLearningCommand(
              aligned,
              command,
              pool,
              level,
              memberships,
            )
            if (next === aligned) {
              result = { status: 'noop', state: previous }
              return
            }
            learningStateSchema.parse(next)
            states.put(next, 'root')
            const openedNewGroup =
              command.type === 'start' ||
              (command.type === 'set-level' &&
                command.newSessionId !== undefined &&
                next.session?.id === command.newSessionId)
            if (command.type === 'set-level') {
              preferences.put(command.level, studyLevelKey)
              if (!openedNewGroup) {
                result = { status: 'applied', state: next }
                return
              }
            }
            if (command.type === 'reset-demo') {
              preferences.delete(studyLevelKey)
              events.clear()
              replaceGrammar(transaction, {
                ...emptyGrammar(this.scope),
                revision: parseGrammar(resetGrammar!, this.scope).revision + 1,
              })
              transaction.objectStore('gender').put(
                {
                  ...emptyGenderState(this.scope),
                  revision:
                    parseGender(resetGender!.result, this.scope).revision + 1,
                },
                'root',
              )
            }
            const flow =
              command.type.startsWith('review-') ||
              command.type === 'start-review'
                ? 'review'
                : command.type.startsWith('reinforcement-') ||
                    command.type === 'start-reinforcement'
                  ? 'reinforcement'
                  : ['set-goal', 'reset-demo', 'demo-advance-time'].includes(
                        command.type,
                      )
                    ? 'settings'
                    : 'new'
            const finished =
              flow === 'new'
                ? next.session?.phase === 'complete' &&
                  previous.session?.phase !== 'complete'
                : flow === 'review'
                  ? next.reviewSession?.phase === 'complete' &&
                    previous.reviewSession?.phase !== 'complete'
                  : flow === 'reinforcement'
                    ? next.reinforcementSession?.phase === 'complete' &&
                      previous.reinforcementSession?.phase !== 'complete'
                    : false
            events.add({
              id: command.id,
              scope: this.scope,
              at: command.at,
              day: command.day,
              type: command.type,
              command,
              flow,
              taskKind:
                flow === 'new' ? (previous.session?.task.kind ?? null) : null,
              sessionId:
                flow === 'new'
                  ? (next.session?.id ?? null)
                  : flow === 'review'
                    ? (next.reviewSession?.id ?? null)
                    : flow === 'reinforcement'
                      ? (next.reinforcementSession?.id ?? null)
                      : null,
              completedGroup: finished ? flow : null,
              clockMode: this.scope === 'demo' ? 'demo-simulated' : 'system',
              observedAt: command.observedAt ?? null,
              wordId:
                command.type === 'reset-demo'
                  ? null
                  : command.type === 'review-rate'
                    ? command.wordId
                    : flow === 'review'
                      ? (previous.reviewSession?.wordIds[
                          previous.reviewSession.index
                        ] ??
                        next.reviewSession?.wordIds[next.reviewSession.index] ??
                        null)
                      : flow === 'reinforcement'
                        ? (previous.reinforcementSession?.tasks[
                            previous.reinforcementSession.index
                          ]?.wordId ??
                          next.reinforcementSession?.tasks[
                            next.reinforcementSession.index
                          ]?.wordId ??
                          null)
                        : flow === 'new'
                          ? ((openedNewGroup
                              ? next.session?.task.wordId
                              : previous.session?.task.wordId) ?? null)
                          : null,
              fsrs:
                command.type === 'review-rate'
                  ? (next.reviewLogs.at(-1) ?? null)
                  : null,
              feedback:
                command.type === 'answer'
                  ? next.session?.feedback
                  : command.type === 'reinforcement-answer'
                    ? next.reinforcementSession?.feedback
                    : null,
            })
            result = { status: 'applied', state: next }
          } catch (error) {
            failure = error
            transaction.abort()
          }
        }
      }
      transaction.onerror = () => {
        failure ??= new Error('学习进度未保存，请检查本地存储空间后重试。')
      }
      transaction.onabort = () =>
        reject(failure ?? new Error('保存被中断，本次变更未提交。'))
      transaction.oncomplete = () =>
        result ? resolve(result) : reject(new Error('保存没有返回结果。'))
    })
  }

  async readSnapshot(): Promise<LearningSnapshot> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(
        ['state', 'events', 'preferences', 'gender', ...grammarStores],
        'readonly',
      )
      const state = tx.objectStore('state').get('root'),
        events = tx.objectStore('events').getAll(),
        preferences = tx.objectStore('preferences').get('root'),
        selection = tx.objectStore('preferences').get(studyLevelKey),
        gender = tx.objectStore('gender').get('root'),
        grammar = readGrammar(tx)
      tx.oncomplete = () => {
        try {
          resolve({
            gender: parseGender(gender.result, this.scope),
            grammar: parseGrammar(grammar, this.scope),
            selectedLevel:
              selection.result === undefined
                ? defaultStudyLevel
                : studyLevelSchema.parse(selection.result),
            state: this.parseStored(state.result),
            events: events.result.map((event: unknown) =>
              storedEventSchema.parse(event),
            ),
            preferences:
              preferences.result === undefined
                ? defaultPreferences()
                : preferencesSchema.parse(preferences.result),
          })
        } catch {
          reject(
            new Error(
              '本地状态、事件或设置格式不兼容，原数据保留；未导出或清空。',
            ),
          )
        }
      }
      tx.onabort = () =>
        reject(new Error('读取完整学习快照失败，原数据未改动。'))
    })
  }

  async savePreferences(
    input: Preferences,
    expectedRevision: number,
  ): Promise<void> {
    const preferences = preferencesSchema.parse(input),
      db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['state', 'preferences'], 'readwrite'),
        states = tx.objectStore('state'),
        request = states.get('root')
      let failure: unknown
      request.onsuccess = () => {
        try {
          const state = this.parseStored(request.result)
          if (state.revision !== expectedRevision)
            throw new Error('进度或设置已在其他页面变化，请重新读取后操作。')
          state.revision++
          states.put(state, 'root')
          tx.objectStore('preferences').put(preferences, 'root')
        } catch (error) {
          failure = error
          tx.abort()
        }
      }
      tx.oncomplete = () => resolve()
      tx.onabort = () =>
        reject(failure ?? new Error('设置保存失败，原设置未改动。'))
    })
  }

  async exportBackup(
    catalog: readonly LexiconEntry[],
    at = new Date(),
  ): Promise<LearningBackup> {
    return createBackup(await this.readSnapshot(), catalog, at)
  }

  async executeGender(
    command: GenderCommand,
    catalog: readonly LexiconEntry[],
  ) {
    return executeGenderTransaction(
      await this.open(),
      this.scope,
      command,
      catalog,
    )
  }

  async executeGrammar(command: GrammarCommand) {
    return executeGrammarTransaction(await this.open(), this.scope, command)
  }

  async restoreBackup(
    input: LearningBackup,
    catalog: readonly LexiconEntry[],
    expectedRevision: number,
    expectedGenderRevision = 0,
    expectedGrammarRevision = 0,
  ): Promise<void> {
    const { backup } = validateBackup(input, this.scope, catalog),
      db = await this.open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(
        [
          'state',
          'events',
          'preferences',
          'gender',
          'migration-backups',
          ...grammarStores,
        ],
        'readwrite',
      )
      const states = tx.objectStore('state'),
        events = tx.objectStore('events'),
        preferences = tx.objectStore('preferences')
      const oldState = states.get('root'),
        oldEvents = events.getAll(),
        oldPreferences = preferences.get('root'),
        oldSelection = preferences.get(studyLevelKey),
        oldGender = tx.objectStore('gender').get('root'),
        oldGrammar = readGrammar(tx)
      let ready = 0,
        failure: unknown
      const replace = () => {
        if (++ready !== 7) return
        try {
          const previous = this.parseStored(oldState.result)
          const previousGender = parseGender(oldGender.result, this.scope)
          const previousGrammar = parseGrammar(oldGrammar, this.scope)
          if (
            previous.revision !== expectedRevision ||
            previousGender.revision !== expectedGenderRevision ||
            previousGrammar.revision !== expectedGrammarRevision
          )
            throw new Error(
              '预览后进度或设置已变化，请重新选择文件预览；没有覆盖。',
            )
          tx.objectStore('migration-backups').put(
            {
              kind: 'before-restore',
              savedAt: new Date().toISOString(),
              sourceBackupId: backup.id,
              state: oldState.result ?? previous,
              events: oldEvents.result,
              preferences: oldPreferences.result ?? defaultPreferences(),
              selectedLevel: oldSelection.result ?? defaultStudyLevel,
              gender: previousGender,
              grammar: previousGrammar,
            },
            `before-restore:${crypto.randomUUID()}`,
          )
          const restored = structuredClone(
            alignLegacyNewSession(
              backup.payload.state,
              backup.payload.selectedLevel,
              catalog,
            ),
          )
          // revision是本机并发栅栏；学习、FSRS、会话与事件内容不重新计算。
          restored.revision = Math.max(previous.revision, restored.revision) + 1
          states.put(restored, 'root')
          events.clear()
          for (const event of backup.payload.events) events.add(event)
          preferences.put(backup.payload.preferences, 'root')
          preferences.put(backup.payload.selectedLevel, studyLevelKey)
          const restoredGender = structuredClone(backup.payload.gender)
          restoredGender.revision =
            Math.max(previousGender.revision, restoredGender.revision) + 1
          tx.objectStore('gender').put(restoredGender, 'root')
          const restoredGrammar = backup.payload.grammar
          replaceGrammar(tx, {
            ...restoredGrammar,
            revision:
              Math.max(previousGrammar.revision, restoredGrammar.revision) + 1,
          })
        } catch (error) {
          failure = error
          tx.abort()
        }
      }
      oldState.onsuccess = replace
      oldEvents.onsuccess = replace
      oldPreferences.onsuccess = replace
      oldSelection.onsuccess = replace
      oldGender.onsuccess = replace
      oldGrammar.position.onsuccess = replace
      oldGrammar.attempts.onsuccess = replace
      tx.oncomplete = () => resolve()
      tx.onabort = () =>
        reject(
          failure ??
            new Error('恢复未完成，事务已回滚，原状态、事件和设置均保留。'),
        )
    })
  }

  close() {
    void this.database?.then((db) => db.close()).catch(() => undefined)
    this.database = null
  }
}

// 浏览器内每种模式复用一个连接；React严格模式不因重复挂载创建多份存储。
const repositories = new Map<LearningScope, IndexedLearningRepository>()
export function learningRepository(
  scope: LearningScope,
): IndexedLearningRepository {
  let repository = repositories.get(scope)
  if (!repository) {
    repository = new IndexedLearningRepository(scope)
    repositories.set(scope, repository)
  }
  return repository
}
