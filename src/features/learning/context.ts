import { createContext, useContext } from 'react'
import type { LexiconEntry } from '../../domain/lexicon/schema'
import type { LearningSnapshot, Preferences } from '../../domain/backup/model'
import type { LearningRepository } from '../../storage/learning-repository'
import type {
  LearningIntent,
  LearningScope,
  LearningState,
} from '../../domain/learning/model'

export interface LearningContextValue {
  scope: LearningScope
  data: LearningState
  // 完整词库用于既有会话和所有复习，当前候选只用于新词计划。
  pool: readonly LexiconEntry[]
  newWordPool?: readonly LexiconEntry[]
  day: string
  now: Date
  clockWarning: string | null
  ready: boolean
  busy: boolean
  error: string | null
  message: string | null
  send(
    intent: LearningIntent,
    onApplied?: (revision: number) => void,
  ): Promise<void>
  reload(): Promise<void>
  snapshot?: LearningSnapshot
  preferences?: Preferences
  runStorage?<T>(
    operation: (repository: LearningRepository) => Promise<T>,
  ): Promise<T>
}
export const LearningContext = createContext<LearningContextValue | null>(null)
export function useLearning(): LearningContextValue {
  const value = useContext(LearningContext)
  if (!value) throw new Error('学习页面需要LearningProvider提供本地进度。')
  return value
}
