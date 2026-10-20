import type { LexiconEntry } from '../domain/lexicon/schema'
import { migrateLearningState } from './learning-migration'
import { ensureMemoryCards } from '../domain/review/state'
import { applyLearningCommand } from '../domain/learning/engine'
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
  load(pool?: readonly LexiconEntry[]): Promise<LearningState>
  execute(
    command: LearningCommand,
    pool: readonly LexiconEntry[],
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
        const request = this.factory!.open(learningDatabaseNames[this.scope], 2)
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
          if (event.oldVersion === 0) return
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

  async load(pool: readonly LexiconEntry[] = []): Promise<LearningState> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(
        'state',
        pool.length ? 'readwrite' : 'readonly',
      )
      const states = transaction.objectStore('state')
      const request = states.get('root')
      let result: LearningState | undefined
      let failure: unknown
      request.onsuccess = () => {
        try {
          const previous = this.parseStored(request.result)
          result = ensureMemoryCards(previous, pool)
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
  ): Promise<LearningWriteResult> {
    const parsed = learningCommandSchema.safeParse(input)
    if (!parsed.success) throw new Error('学习操作格式无效，未保存变更。')
    const command = parsed.data
    if (command.scope !== this.scope)
      throw new Error('学习命名空间不匹配，拒绝跨模式写入。')
    const db = await this.open()
    return new Promise((resolve, reject) => {
      // 先读唯一事件，再读状态并计算，所有写入在同一个事务中原子提交。
      const transaction = db.transaction(['state', 'events'], 'readwrite')
      const states = transaction.objectStore('state')
      const events = transaction.objectStore('events')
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
            const next = applyLearningCommand(previous, command, pool)
            if (next === previous) {
              result = { status: 'noop', state: previous }
              return
            }
            learningStateSchema.parse(next)
            states.put(next, 'root')
            events.add({
              id: command.id,
              scope: this.scope,
              at: command.at,
              day: command.day,
              type: command.type,
              command,
              clockMode: this.scope === 'demo' ? 'demo-simulated' : 'system',
              observedAt: command.observedAt ?? null,
              wordId:
                command.type === 'review-rate'
                  ? command.wordId
                  : command.type.startsWith('reinforcement-')
                    ? (previous.reinforcementSession?.tasks[
                        previous.reinforcementSession.index
                      ]?.wordId ?? null)
                    : (previous.session?.task.wordId ?? null),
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
