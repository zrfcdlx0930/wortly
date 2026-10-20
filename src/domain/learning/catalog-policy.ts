import type { LexiconEntry } from '../lexicon/schema'
import type { LearningScope } from './model'

export function eligiblePool(
  pool: readonly LexiconEntry[],
  scope: LearningScope,
): LexiconEntry[] {
  return pool.filter((word) =>
    scope === 'real'
      ? word.review.status === 'published' && /^wl-\d{4}$/.test(word.id)
      : word.id.startsWith('fixture-') && word.review.status === 'draft',
  )
}
