import { grammarCatalogs } from '../domain/grammar/library'
import {
  applyGrammar,
  emptyGrammar,
  grammarCommandSchema,
  grammarProgressSchema,
} from '../domain/grammar/progress'
import type {
  GrammarCommand,
  GrammarProgress,
} from '../domain/grammar/progress'

export const grammarStores = ['grammar-sessions', 'grammar-attempts'] as const
type Scope = GrammarProgress['scope']

export function readGrammar(tx: IDBTransaction) {
  return {
    position: tx.objectStore(grammarStores[0]).get('root'),
    attempts: tx.objectStore(grammarStores[1]).getAll(),
  }
}

export function parseGrammar(
  requests: ReturnType<typeof readGrammar>,
  scope: Scope,
) {
  const progress = grammarProgressSchema.parse({
    ...(requests.position.result ?? emptyGrammar(scope)),
    attempts: requests.attempts.result,
  })
  if (progress.scope !== scope) throw new Error('本地语法记录的模式不匹配。')
  return progress
}

export function writeGrammarPosition(
  tx: IDBTransaction,
  { scope, revision, sessionNumber, session }: GrammarProgress,
) {
  tx.objectStore(grammarStores[0]).put(
    { scope, revision, sessionNumber, session },
    'root',
  )
}

export function replaceGrammar(tx: IDBTransaction, progress: GrammarProgress) {
  writeGrammarPosition(tx, progress)
  const attempts = tx.objectStore(grammarStores[1])
  attempts.clear()
  for (const attempt of progress.attempts) attempts.add(attempt)
}

export function executeGrammarTransaction(
  db: IDBDatabase,
  scope: Scope,
  input: GrammarCommand,
) {
  const command = grammarCommandSchema.parse(input)
  return new Promise<ReturnType<typeof applyGrammar>>((resolve, reject) => {
    const tx = db.transaction([...grammarStores], 'readwrite')
    const requests = readGrammar(tx)
    let result: ReturnType<typeof applyGrammar>
    let failure: unknown
    requests.attempts.onsuccess = () => {
      try {
        const previous = parseGrammar(requests, scope)
        result = applyGrammar(previous, command, grammarCatalogs[scope])
        if (result.status === 'applied') {
          writeGrammarPosition(tx, result.progress)
          if (result.attempt)
            tx.objectStore(grammarStores[1]).add(result.attempt)
        }
      } catch (error) {
        failure = error
        tx.abort()
      }
    }
    tx.oncomplete = () => resolve(result)
    tx.onabort = () =>
      reject(failure ?? new Error('语法进度保存失败，原记录已保留。'))
  })
}
