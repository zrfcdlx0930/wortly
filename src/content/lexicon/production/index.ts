import { curriculumPoints } from '../../grammar/curriculum.ts'
import { validateVocabularyPilot } from '../../../domain/lexicon/example-sets.ts'
import type { LexiconEntry } from '../../../domain/lexicon/schema.ts'
import { compileVocabularyBatch } from './batch.ts'
import { a1 } from './a1.ts'

export const vocabularyBatches = [a1]

export function validateVocabularyProduction(
  baseline: readonly LexiconEntry[],
  pilot: { samples: readonly unknown[] },
) {
  const samples = [
    ...pilot.samples,
    ...vocabularyBatches.flatMap((batch) =>
      compileVocabularyBatch(batch, baseline),
    ),
  ]
  return validateVocabularyPilot(
    { schemaVersion: 1, samples },
    baseline,
    new Set(curriculumPoints.map(({ id }) => id)),
  )
}
