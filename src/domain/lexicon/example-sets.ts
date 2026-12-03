import { z } from 'zod'
import { grammarId } from '../grammar/catalog.ts'
import { studyLevels } from './study-levels.ts'
import {
  bilingualExampleSchema,
  lexiconEntryIdSchema,
  lexiconLemmaKey,
  validateLexicon,
} from './schema.ts'
import type { LexiconEntry } from './schema.ts'

const example = bilingualExampleSchema.extend({
  id: z.string().regex(/^wl-\d{4}-(basic|advanced)$/),
  difficultyLevel: z.enum(studyLevels),
  grammarPointIds: z.array(grammarId),
})

export const exampleSetSchema = z
  .object({
    wordId: lexiconEntryIdSchema,
    exampleSetVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
    review: z.object({ status: z.literal('draft') }).strict(),
    basic: example,
    advanced: example,
  })
  .strict()
  .superRefine(({ wordId, basic, advanced }, ctx) => {
    for (const [kind, sentence] of Object.entries({ basic, advanced })) {
      if (sentence.id !== `${wordId}-${kind}`)
        ctx.addIssue({
          code: 'custom',
          path: [kind, 'id'],
          message: '例句 ID 与词条或用途不符',
        })
      if (
        sentence.grammarPointIds.length !==
        new Set(sentence.grammarPointIds).size
      )
        ctx.addIssue({
          code: 'custom',
          path: [kind, 'grammarPointIds'],
          message: '知识点引用重复',
        })
    }
    if (lexiconLemmaKey(basic.de) === lexiconLemmaKey(advanced.de))
      ctx.addIssue({
        code: 'custom',
        path: ['advanced', 'de'],
        message: '两条例句必须不同',
      })
    if (
      studyLevels.indexOf(advanced.difficultyLevel) <
      studyLevels.indexOf(basic.difficultyLevel)
    )
      ctx.addIssue({
        code: 'custom',
        path: ['advanced', 'difficultyLevel'],
        message: '进阶例句等级低于基础例句',
      })
  })

export type ExampleSet = z.infer<typeof exampleSetSchema>
type VocabularySample = { entry: LexiconEntry; exampleSet: ExampleSet }
const pilotSchema = z
  .object({
    schemaVersion: z.literal(1),
    samples: z
      .array(
        z
          .object({
            entry: z.record(z.string(), z.unknown()).optional(),
            collocations: z.array(bilingualExampleSchema).min(1),
            exampleSet: exampleSetSchema,
          })
          .strict(),
      )
      .min(1),
  })
  .strict()

export function validateVocabularyPilot(
  input: unknown,
  existingEntries: readonly LexiconEntry[],
  grammarPointIds: ReadonlySet<string>,
): { ok: true; samples: VocabularySample[] } | { ok: false; errors: string[] } {
  const pilot = pilotSchema.safeParse(input)
  if (!pilot.success)
    return {
      ok: false,
      errors: pilot.error.issues.map(
        ({ path, message }) => `${path.join('.')}：${message}`,
      ),
    }
  const newEntries = validateLexicon({
    schemaVersion: 1,
    contentVersion: '1.0.0',
    entries: pilot.data.samples.flatMap(
      ({ entry, exampleSet, collocations }) =>
        entry
          ? [
              {
                ...entry,
                id: exampleSet.wordId,
                examples: [
                  { de: exampleSet.basic.de, zh: exampleSet.basic.zh },
                ],
                collocations,
              },
            ]
          : [],
    ),
  })
  if (!newEntries.ok) return newEntries

  const existingById = new Map(
    existingEntries.map((entry) => [entry.id, entry]),
  )
  const newById = new Map(newEntries.entries.map((entry) => [entry.id, entry]))
  const existingLemmas = new Set(
    existingEntries.map((entry) => lexiconLemmaKey(entry.lemma)),
  )
  const sampleIds = new Set<string>()
  const errors: string[] = []
  const samples: VocabularySample[] = []

  for (const { entry: draft, collocations, exampleSet } of pilot.data.samples) {
    const { wordId, basic, advanced } = exampleSet
    const entry = (draft ? newById : existingById).get(wordId)
    if (sampleIds.has(wordId)) errors.push(`${wordId}：样本重复`)
    sampleIds.add(wordId)
    for (const pointId of new Set([
      ...basic.grammarPointIds,
      ...advanced.grammarPointIds,
    ]))
      if (!grammarPointIds.has(pointId))
        errors.push(`${wordId}：知识点 ${pointId} 不存在`)
    if (!entry) {
      errors.push(`${wordId}：无对应词条`)
      continue
    }
    if (
      draft &&
      (entry.review.status !== 'draft' ||
        existingById.has(wordId) ||
        existingLemmas.has(lexiconLemmaKey(entry.lemma)))
    )
      errors.push(`${wordId}：新增样本必须为草稿，且不得占用既有 ID 或原形`)
    samples.push({ entry: { ...entry, collocations }, exampleSet })
  }
  return errors.length ? { ok: false, errors } : { ok: true, samples }
}
