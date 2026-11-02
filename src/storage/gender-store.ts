import {
  applyGenderCommand,
  emptyGenderState,
  genderCommandSchema,
  genderStateSchema,
} from '../domain/gender/model'
import type { GenderCommand, GenderState } from '../domain/gender/model'
import type { LearningScope } from '../domain/learning/model'
import type { LexiconEntry } from '../domain/lexicon/schema'

export function parseGender(value: unknown, scope: LearningScope): GenderState {
  if (value === undefined) return emptyGenderState(scope)
  const parsed = genderStateSchema.safeParse(value)
  if (!parsed.success || parsed.data.scope !== scope)
    throw Error('词性训练记录格式不兼容，原数据已保留')
  return parsed.data
}
export async function executeGenderTransaction(
  db: IDBDatabase,
  scope: LearningScope,
  input: GenderCommand,
  catalog: readonly LexiconEntry[],
) {
  const command = genderCommandSchema.parse(input)
  if (command.scope !== scope) throw Error('拒绝跨模式写入词性训练')
  return new Promise<ReturnType<typeof applyGenderCommand>>(
    (resolve, reject) => {
      const tx = db.transaction('gender', 'readwrite'),
        store = tx.objectStore('gender'),
        request = store.get('root')
      let result: ReturnType<typeof applyGenderCommand>, failure: unknown
      request.onsuccess = () => {
        try {
          result = applyGenderCommand(
            parseGender(request.result, scope),
            command,
            catalog,
          )
          if (result.status === 'applied') store.put(result.state, 'root')
        } catch (error) {
          failure = error
          tx.abort()
        }
      }
      tx.oncomplete = () => resolve(result)
      tx.onabort = () =>
        reject(failure ?? new Error('词性训练保存中断，原记录未改动'))
    },
  )
}
