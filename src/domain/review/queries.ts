import type { LearningState } from '../learning/model'
import { localDay } from '../learning/model'
import type { LexiconEntry } from '../lexicon/schema'
import { eligiblePool } from '../learning/catalog-policy'
import { weaknessTargets } from './state'

export function dueCards(
  state: LearningState,
  pool: readonly LexiconEntry[],
  now: Date,
) {
  const available = new Map(
    eligiblePool(pool, state.scope).map((word) => [word.id, word]),
  )
  return Object.values(state.memoryCards)
    .filter(
      (memory) =>
        available.get(memory.wordId)?.contentVersion ===
          memory.contentVersion &&
        state.progress[memory.wordId]?.firstCompletedAt &&
        Date.parse(memory.card.due) <= now.getTime(),
    )
    .sort(
      (a, b) =>
        Date.parse(a.card.due) - Date.parse(b.card.due) ||
        a.wordId.localeCompare(b.wordId),
    )
}
export function activeFlow(
  state: LearningState,
): 'learn' | 'review' | 'reinforce' | null {
  if (state.session && state.session.phase !== 'complete') return 'learn'
  if (
    state.reviewSession &&
    state.reviewSession.phase !== 'complete' &&
    !state.reviewSession.paused
  )
    return 'review'
  if (
    state.reinforcementSession &&
    state.reinforcementSession.phase !== 'complete' &&
    !state.reinforcementSession.paused
  )
    return 'reinforce'
  return null
}
export function reviewSummary(
  state: LearningState,
  pool: readonly LexiconEntry[],
  now: Date,
  day: string,
) {
  const allowed = new Map(
    eligiblePool(pool, state.scope).map((word) => [
      word.id,
      word.contentVersion,
    ]),
  )
  const memories = Object.values(state.memoryCards).filter(
    (card) => allowed.get(card.wordId) === card.contentVersion,
  )
  const due = dueCards(state, pool, now)
  const today = new Set(
    state.reviewLogs.filter((log) => log.day === day).map((log) => log.wordId),
  ).size
  return {
    due: due.length,
    nextDue: memories.length
      ? memories.reduce((a, b) =>
          Date.parse(a.card.due) < Date.parse(b.card.due) ? a : b,
        ).card.due
      : null,
    reviewedToday: today,
    suggested: 10,
    suggestedRemaining: Math.max(0, 10 - today),
    weakTargets: weaknessTargets(state, pool).length,
    unavailable: Object.keys(state.memoryCards).length - memories.length,
  }
}
export function recommendedFlow(
  state: LearningState,
  pool: readonly LexiconEntry[],
  now: Date,
  newWordPool: readonly LexiconEntry[] = pool,
) {
  const unfinished = activeFlow(state)
  if (unfinished) return unfinished
  if (dueCards(state, pool, now).length) return 'review'
  const completedToday = Object.values(state.progress).filter(
    (word) => word.firstCompletedDay === localDay(now),
  ).length
  if (
    completedToday < state.goal &&
    eligiblePool(newWordPool, state.scope).some(
      (word) => !state.progress[word.id]?.firstCompletedAt,
    )
  )
    return 'learn'
  return weaknessTargets(state, pool).length ? 'reinforce' : null
}
export function dayAtOffset(at: string, offsetMinutes: number) {
  return new Date(Date.parse(at) - offsetMinutes * 60000)
    .toISOString()
    .slice(0, 10)
}
