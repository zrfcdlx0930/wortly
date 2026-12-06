import { isFormalStudyWord } from '../lexicon/schema'
import type { LexiconEntry } from '../lexicon/schema'
import type { LearningScope } from './model'

export function eligiblePool(
  pool: readonly LexiconEntry[],
  scope: LearningScope,
): LexiconEntry[] {
  return pool.filter((word) =>
    scope === 'real'
      ? isFormalStudyWord(word) && /^wl-\d{4}$/.test(word.id)
      : word.id.startsWith('fixture-') && word.review.status === 'draft',
  )
}
