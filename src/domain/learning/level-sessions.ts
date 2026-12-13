import type { LexiconEntry } from '../lexicon/schema'
import { studyLevels, wordsAtLevel } from '../lexicon/study-levels'
import type { StudyLevel, WordLevelMembership } from '../lexicon/study-levels'
import type { LearningSession, LearningState } from './model'

export function newWordSessions(state: LearningState): LearningSession[] {
  return [
    state.session,
    ...Object.values(state.pausedNewSessions ?? {}),
  ].filter(
    (session): session is LearningSession =>
      session !== null && session !== undefined,
  )
}

export function alignLegacyNewSession(
  state: LearningState,
  selectedLevel: StudyLevel,
  pool: readonly LexiconEntry[],
  memberships: readonly WordLevelMembership[] = [],
): LearningState {
  const session = state.session
  if (!session || state.pausedNewSessions) return state

  // Beta 3 切级后仍保留旧组，按整组词条的归属恢复到原有等级。
  const level = [
    selectedLevel,
    ...studyLevels.filter((item) => item !== selectedLevel),
  ].find((candidate) => {
    const ids = new Set(
      wordsAtLevel(pool, candidate, memberships).map(({ id }) => id),
    )
    return session.wordIds.every((id) => ids.has(id))
  })
  return level && level !== selectedLevel
    ? { ...state, session: null, pausedNewSessions: { [level]: session } }
    : state
}
