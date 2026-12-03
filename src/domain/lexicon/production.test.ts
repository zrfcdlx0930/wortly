import { describe, expect, it } from 'vitest'
import pilot from '../../content/lexicon/v3-pilot.json'
import { validateVocabularyProduction } from '../../content/lexicon/production'
import { publishedLexicon } from './catalog'

describe('V3-09A 词汇生产检验', () => {
  it('按 ID 给全部 200 个正式词补例句，并为每个生产词提供双语搭配和语法点', () => {
    const result = validateVocabularyProduction(publishedLexicon, pilot)
    if (!result.ok) throw new Error(result.errors.join('\n'))
    const entries = new Map(publishedLexicon.map((entry) => [entry.id, entry]))
    expect(entries.size).toBe(200)
    const covered = new Set<string>()
    for (const { entry, exampleSet } of result.samples) {
      expect(entry.collocations?.length).toBeGreaterThan(0)
      expect(exampleSet.advanced.grammarPointIds.length).toBeGreaterThan(0)
      expect(exampleSet.review.status).toBe('draft')
      const baseline = entries.get(entry.id)
      if (baseline) {
        covered.add(entry.id)
        expect(entry.contentVersion).toBe(baseline.contentVersion)
        expect(entry.examples).toEqual(baseline.examples)
        expect(exampleSet.basic).toMatchObject(baseline.examples[0]!)
      } else {
        expect(entry.review.status).toBe('draft')
      }
    }
    expect(covered).toEqual(new Set(entries.keys()))
  })
})
