import { describe, expect, it } from 'vitest'
import { curriculumPoints } from '../../content/grammar/curriculum'
import pilot from '../../content/lexicon/v3-pilot.json'
import { previewEntries, publishedLexicon } from './catalog'
import { validateVocabularyPilot } from './example-sets'
import { studyLevels } from './study-levels'

const points = new Set<string>(curriculumPoints.map(({ id }) => id))
const validate = (data: unknown) =>
  validateVocabularyPilot(data, previewEntries, points)

describe('V3 双例句词汇样本', () => {
  it('覆盖四级各五词，并以相同 ID 复用四条已发布单例句', () => {
    const result = validate(pilot)
    expect(result.ok).toBe(true)
    if (!result.ok) throw new Error(result.errors.join('\n'))
    expect(
      studyLevels.map(
        (level) =>
          result.samples.filter(({ entry }) => entry.cefr === level).length,
      ),
    ).toEqual([5, 5, 5, 5])
    expect(
      new Set(result.samples.map(({ entry }) => entry.partOfSpeech)).size,
    ).toBe(6)
    const formal = new Map(publishedLexicon.map((entry) => [entry.id, entry]))
    expect(formal.size).toBe(200)
    expect(
      result.samples.filter(({ entry }) => formal.has(entry.id)),
    ).toHaveLength(4)
    for (const { entry, exampleSet } of result.samples) {
      const published = formal.get(entry.id)
      expect(exampleSet.review.status).toBe('draft')
      expect(exampleSet.advanced.difficultyLevel).toBe(entry.cefr)
      if (published) {
        expect(entry.contentVersion).toBe(published.contentVersion)
        expect(entry.examples).toStrictEqual(published.examples)
        expect({ de: exampleSet.basic.de, zh: exampleSet.basic.zh }).toEqual(
          published.examples[0],
        )
      } else {
        expect(entry.review.status).toBe('draft')
      }
    }
  })

  it('拒绝缺译文、重复例句和不存在的语法点', () => {
    const blank = structuredClone(pilot)
    blank.samples[0]!.exampleSet.advanced.zh = ''
    expect(validate(blank).ok).toBe(false)
    const repeated = structuredClone(pilot)
    const exampleSet = repeated.samples[0]!.exampleSet
    exampleSet.advanced.de = exampleSet.basic.de.toUpperCase()
    expect(validate(repeated).ok).toBe(false)
    const dangling = structuredClone(pilot)
    dangling.samples[0]!.exampleSet.advanced.grammarPointIds = [
      'not-a-real-point',
    ]
    expect(validate(dangling)).toEqual({
      ok: false,
      errors: ['wl-0001：知识点 not-a-real-point 不存在'],
    })
  })

  it('拒绝新增样本覆盖已存在的原形或稳定 ID', () => {
    const sample = structuredClone(pilot.samples.find(({ entry }) => entry))
    if (!sample?.entry) throw new Error('缺少新增样本')
    const { basic, advanced } = sample.exampleSet
    expect(
      validate({
        ...pilot,
        samples: [{ ...sample, entry: { ...sample.entry, lemma: 'Apfel' } }],
      }).ok,
    ).toBe(false)
    expect(
      validate({
        ...pilot,
        samples: [
          {
            ...sample,
            exampleSet: {
              ...sample.exampleSet,
              wordId: 'wl-0001',
              basic: { ...basic, id: 'wl-0001-basic' },
              advanced: { ...advanced, id: 'wl-0001-advanced' },
            },
          },
        ],
      }).ok,
    ).toBe(false)
  })
})
