import { z } from 'zod'
import type { LexiconEntry } from './schema'

export const studyLevels = ['A1', 'A2', 'B1', 'B2'] as const
export const studyLevelSchema = z.enum(studyLevels)
export type StudyLevel = z.infer<typeof studyLevelSchema>
export const defaultStudyLevel: StudyLevel = 'A1'
export const studyLevelKey = 'selectedLevel'

export interface WordLevelMembership {
  wordId: string
  level: StudyLevel
}

export function wordsAtLevel(
  entries: readonly LexiconEntry[],
  level: StudyLevel,
  memberships: readonly WordLevelMembership[] = [],
) {
  // 词条的 CEFR 是主要归属，补充归属只引用已有 ID。
  const additional = new Set(
    memberships
      .filter((membership) => membership.level === level)
      .map((membership) => membership.wordId),
  )
  return entries.filter(
    (word) => word.cefr === level || additional.has(word.id),
  )
}
