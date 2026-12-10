import pilot from '../v3-pilot.json' with { type: 'json' }
import type { LexiconEntry } from '../../../domain/lexicon/schema.ts'
import { wordsAtLevel } from '../../../domain/lexicon/study-levels.ts'
import { validateVocabularyProduction } from './index.ts'

export function buildBetaVocabulary(baseline: readonly LexiconEntry[]) {
  const result = validateVocabularyProduction(baseline, pilot)
  if (!result.ok) throw Error(result.errors.join('\n'))

  const samples = new Map(
    result.samples.map(({ entry, exampleSet }) => [
      entry.id,
      { entry, exampleSet },
    ]),
  )
  if (
    baseline.length !== 200 ||
    samples.size !== 4000 ||
    baseline.some(({ id }) => !samples.has(id))
  ) {
    throw Error('Beta 1 词库必须覆盖原 200 个稳定 ID 和完整 4,000 词')
  }

  // 旧词保持正式版顺序与判分字段。增补写入 Beta 1 的展示副本，沿用既有审核记录。
  const oldIds = new Set(baseline.map(({ id }) => id))
  const orderedIds = [
    ...oldIds,
    ...result.samples
      .map(({ entry }) => entry.id)
      .filter((id) => !oldIds.has(id)),
  ]
  const entries: LexiconEntry[] = orderedIds.map((id) => {
    const { entry, exampleSet } = samples.get(id)!
    return {
      ...entry,
      ...(!oldIds.has(id) && { betaApproved: true }),
      examples: [exampleSet.basic, exampleSet.advanced].map(({ de, zh }) => ({
        de,
        zh,
      })),
    }
  })
  const byLevel = {
    A1: wordsAtLevel(entries, 'A1').length,
    A2: wordsAtLevel(entries, 'A2').length,
    B1: wordsAtLevel(entries, 'B1').length,
    B2: wordsAtLevel(entries, 'B2').length,
  }
  if (
    byLevel.A1 !== 650 ||
    byLevel.A2 !== 650 ||
    byLevel.B1 !== 1100 ||
    byLevel.B2 !== 1600
  )
    throw Error('Beta 1 的等级词量与负责人审核的范围不一致')
  return { entries, byLevel }
}
