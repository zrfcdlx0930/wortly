import type { LexiconEntry } from '../../../domain/lexicon/schema.ts'
import type { StudyLevel } from '../../../domain/lexicon/study-levels.ts'

export interface VocabularyBatch {
  level: StudyLevel
  recordedAt: string
  references: readonly { title: string; url: string; note: string }[]
  words: string
  existing?: string
}

const provided = (value: unknown) => ({ state: 'provided', value })
const gender = { der: 'masculine', die: 'feminine', das: 'neuter' }
const cases = { a: 'accusative', d: 'dative', g: 'genitive', n: 'nominative' }
const functionWords = {
  adj: 'adjective',
  adv: 'adverb',
  pro: 'pronoun',
  det: 'determiner',
  num: 'numeral',
  int: 'interjection',
  part: 'particle',
}

function part(lemma: string, forms: string, note: string) {
  const [kind, ...values] = forms.split(':')
  if (kind === 'n') {
    const [article, plural] = values
    return {
      partOfSpeech: 'noun',
      grammar: {
        article: provided(article),
        gender: provided(gender[article as keyof typeof gender]),
        plural:
          plural === '-'
            ? { state: 'no-form', reason: '本义通常按单数使用。' }
            : provided(
                plural?.startsWith('die ') ? plural : 'die ' + (plural ?? ''),
              ),
        ...(note ? { formNote: provided(note) } : {}),
      },
    }
  }
  if (kind === 'v') {
    const [ich, du, erSieEs, wir, ihr, preterite, perfect] = values
    return {
      partOfSpeech: 'verb',
      grammar: {
        infinitive: lemma,
        present: provided({ ich, du, erSieEs, wir, ihr, sieSie: wir }),
        past: { preterite, perfect },
        usage: provided(note),
      },
    }
  }
  if (kind === 'prep')
    return {
      partOfSpeech: 'preposition',
      grammar: {
        governs: provided(
          values.map((value) => cases[value as keyof typeof cases]),
        ),
        usage: provided(note),
      },
    }
  if (kind === 'con')
    return {
      partOfSpeech: 'conjunction',
      grammar: { kind: values[0], usage: provided(note) },
    }
  return {
    partOfSpeech: functionWords[kind as keyof typeof functionWords],
    grammar: { usage: provided(note) },
  }
}

const lines = (value = '') =>
  value
    .trim()
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))

function bilingual(value: string) {
  const [de, zh, extra] = value.split('~')
  if (extra !== undefined || !de || !zh)
    throw new Error(`德中字段格式不正确：${value}`)
  return { de, zh }
}

export function compileVocabularyBatch(
  batch: VocabularyBatch,
  baseline: readonly LexiconEntry[],
) {
  const { level, references, recordedAt } = batch
  const oldWords = new Map(baseline.map((entry) => [entry.lemma, entry]))
  const review = { status: 'draft', pendingChecks: ['逐项语言复核及发布授权'] }
  const sources = [
    {
      type: 'ai-draft',
      title: 'Wortly V3.0 词汇编写',
      use: 'original-draft',
      license: { status: 'pending', note: '候选内容待发布授权。' },
    },
    ...references.map(({ title, url, note }) => ({
      type: 'level-reference',
      title,
      url,
      recordedAt,
      use: 'reference-only',
      license: { status: 'not-assessed', note },
    })),
  ]
  const makeSet = (
    wordId: string,
    basic: { de: string; zh: string },
    advanced: { de: string; zh: string },
    pointList: string,
  ) => ({
    wordId,
    exampleSetVersion: '1.0.0',
    review: { status: 'draft' },
    basic: {
      ...basic,
      id: wordId + '-basic',
      difficultyLevel: level,
      grammarPointIds: [],
    },
    advanced: {
      ...advanced,
      id: wordId + '-advanced',
      difficultyLevel: level,
      grammarPointIds: pointList.split(','),
    },
  })
  const newWords = lines(batch.words).map((line) => {
    const [
      id,
      lemma,
      themeId,
      forms,
      meaning,
      note,
      collocation,
      basic,
      advanced,
      pointList,
    ] = line.split('|').map((field) => field.trim())
    if (
      !id ||
      !lemma ||
      !forms ||
      !collocation ||
      !basic ||
      !advanced ||
      !pointList ||
      line.split('|').length !== 10
    )
      throw new Error(`词条列数或必填字段错误：${line}`)
    const wordId = 'wl-' + id
    return {
      entry: {
        lemma,
        themeId,
        cefr: level,
        meaningsZh: [meaning],
        contentVersion: '1.0.0',
        origin: { kind: 'ai-generated', tool: 'Codex', createdAt: recordedAt },
        review,
        sources,
        ...part(lemma, forms, note ?? ''),
      },
      collocations: [bilingual(collocation)],
      exampleSet: makeSet(
        wordId,
        bilingual(basic),
        bilingual(advanced),
        pointList,
      ),
    }
  })
  const existing = lines(batch.existing).map((line) => {
    const [lemma, collocation, advanced, pointList] = line
      .split('|')
      .map((field) => field.trim())
    const entry = lemma && oldWords.get(lemma)
    if (
      !entry ||
      entry.cefr !== level ||
      !collocation ||
      !advanced ||
      !pointList ||
      line.split('|').length !== 4
    )
      throw new Error(`旧词扩展示例错误：${line}`)
    return {
      collocations: [bilingual(collocation)],
      exampleSet: makeSet(
        entry.id,
        entry.examples[0]!,
        bilingual(advanced),
        pointList,
      ),
    }
  })
  return [...existing, ...newWords]
}
