import type { LexiconEntry } from '../domain/lexicon/schema'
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
  load(): Promise<LearningState>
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
        const request = this.factory!.open(learningDatabaseNames[this.scope], 1)
        let rejected = false
        request.onupgradeneeded = () => {
          const db = request.result
          if (!db.objectStoreNames.contains('state'))
            db.createObjectStore('state')
          if (!db.objectStoreNames.contains('events'))
            db.createObjectStore('events', { keyPath: 'id' })
        }
        request.onerror = () => {
          rejected = true
          reject(
            new Error(
              '无法打开本地学习存储，请检查浏览器是否允许本站保存数据，然后重试。',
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

  async load(): Promise<LearningState> {
    const db = await this.open()
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('state', 'readonly')
      const request = transaction.objectStore('state').get('root')
      transaction.oncomplete = () => {
        try {
          resolve(this.parseStored(request.result))
        } catch (error) {
          reject(error)
        }
      }
      transaction.onabort = () =>
        reject(new Error('读取本地学习进度失败，原数据未改动。'))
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
              wordId: previous.session?.task.wordId ?? null,
              feedback:
                command.type === 'answer' ? next.session?.feedback : null,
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
