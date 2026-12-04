import { b2CoreCompletion } from './b2-core-completion.ts'
import { b2NuancedLanguage } from './b2-nuanced-language.ts'
import { b2EducationEnvironment } from './b2-education-environment.ts'
import { b2MediaMobility } from './b2-media-mobility.ts'
import { b2UseCases } from './b2-use-cases.ts'
import { b2Operations } from './b2-operations.ts'
import { b1Reference } from './b1-reference.ts'
import { b1Discussion } from './b1-discussion.ts'
import { curriculumPoints } from '../../grammar/curriculum.ts'
import { validateVocabularyPilot } from '../../../domain/lexicon/example-sets.ts'
import type { LexiconEntry } from '../../../domain/lexicon/schema.ts'
import { compileVocabularyBatch } from './batch.ts'
import { a1 } from './a1.ts'
import { a1Extension } from './a1-extension.ts'
import { a2 } from './a2.ts'
import { a2Study } from './a2-study.ts'
import { a2Services } from './a2-services.ts'
import { a2Daily } from './a2-daily.ts'
import { a2Extension } from './a2-extension.ts'
import { b1 } from './b1.ts'
import { b1Social } from './b1-social.ts'
import { b1Situations } from './b1-situations.ts'
import { b1Extension } from './b1-extension.ts'
import { b2 } from './b2.ts'
import { b2Topics } from './b2-topics.ts'
import { b2Discourse } from './b2-discourse.ts'
import { b2Extension } from './b2-extension.ts'

export const vocabularyBatches = [
  a1,
  a1Extension,
  a2,
  a2Extension,
  a2Daily,
  a2Services,
  a2Study,
  b1,
  b1Extension,
  b1Situations,
  b1Social,
  b1Discussion,
  b1Reference,
  b2,
  b2Extension,
  b2Topics,
  b2Discourse,
  b2Operations,
  b2UseCases,
  b2MediaMobility,
  b2EducationEnvironment,
  b2NuancedLanguage,
  b2CoreCompletion,
]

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
