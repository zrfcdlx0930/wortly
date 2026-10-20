import type { LexiconEntry } from '../lexicon/schema'
import type { Dimension, LearningState } from '../learning/model'
import { eligiblePool } from '../learning/catalog-policy'
import { initialMemoryCard, libraryVersion, schedulerProfile } from './fsrs'

export function ensureMemoryCards(
  previous: LearningState,
  pool: readonly LexiconEntry[],
): LearningState {
  const missing = eligiblePool(pool, previous.scope).filter(
    (word) =>
      previous.progress[word.id]?.firstCompletedAt &&
      previous.progress[word.id]?.contentVersion === word.contentVersion &&
      !previous.memoryCards[word.id],
  )
  if (!missing.length) return previous
  const state = structuredClone(previous)
  for (const word of missing) {
    const progress = state.progress[word.id]!
    // 内容版本不符时保留旧记录，不能把新内容伪装成原来学过的词。
    if (progress.contentVersion !== word.contentVersion) continue
    state.memoryCards[word.id] = {
      wordId: word.id,
      contentVersion: word.contentVersion,
      firstCompletionAt: progress.firstCompletedAt!,
      libraryVersion,
      profile: schedulerProfile,
      revision: 0,
      card: initialMemoryCard(progress.firstCompletedAt!),
    }
  }
  return state
}
export function noteDimensionResult(
  state: LearningState,
  wordId: string,
  dimension: Dimension,
  correct: boolean,
  sessionId: string,
  at: string,
) {
  const byWord = (state.weakness[wordId] ??= {})
  if (!correct) {
    byWord[dimension] = {
      active: true,
      successSessionIds: [],
      excludedSessionIds: [sessionId],
      lastFailureAt: at,
      origin: 'recorded',
    }
    return
  }
  const weak = byWord[dimension]
  if (
    !weak?.active ||
    weak.excludedSessionIds.includes(sessionId) ||
    weak.successSessionIds.includes(sessionId)
  )
    return
  if (weak.lastFailureAt && Date.parse(at) < Date.parse(weak.lastFailureAt))
    throw Error('强化时间早于错误记录，未清除弱项。')
  weak.successSessionIds.push(sessionId)
  if (weak.successSessionIds.length >= 2) weak.active = false
}
export function canTestDimension(
  word: LexiconEntry,
  dimension: Dimension,
): boolean {
  if (dimension === 'meaning') return true
  if (dimension === 'gender')
    return (
      word.partOfSpeech === 'noun' &&
      word.grammar.article.state === 'provided' &&
      word.grammar.gender.state === 'provided'
    )
  if (dimension === 'plural')
    return (
      word.partOfSpeech === 'noun' && word.grammar.plural.state === 'provided'
    )
  if (dimension === 'present')
    return (
      word.partOfSpeech === 'verb' && word.grammar.present.state === 'provided'
    )
  return (
    word.partOfSpeech === 'preposition' &&
    word.grammar.governs.state === 'provided'
  )
}
export function weaknessTargets(
  state: LearningState,
  pool: readonly LexiconEntry[],
) {
  const targets: Array<{
    wordId: string
    dimension: Dimension
    retry: boolean
  }> = []
  for (const word of eligiblePool(pool, state.scope)) {
    if (
      !state.progress[word.id]?.firstCompletedAt ||
      state.progress[word.id]?.contentVersion !== word.contentVersion
    )
      continue
    for (const [dimension, weak] of Object.entries(
      state.weakness[word.id] ?? {},
    ))
      if (weak?.active && canTestDimension(word, dimension as Dimension))
        targets.push({
          wordId: word.id,
          dimension: dimension as Dimension,
          retry: false,
        })
  }
  return targets.sort(
    (a, b) =>
      (state.progress[b.wordId]?.dimensions[b.dimension]?.wrong ?? 0) -
        (state.progress[a.wordId]?.dimensions[a.dimension]?.wrong ?? 0) ||
      a.wordId.localeCompare(b.wordId) ||
      a.dimension.localeCompare(b.dimension),
  )
}
