import type { LexiconEntry } from './schema.ts'
import { unresolvedGrammar } from './approval-policy.ts'
import { riskNotes } from './quality.ts'
import { buildQuestion, mandatoryDimensions } from '../learning/questions.ts'
import type { Dimension } from '../learning/model.ts'

export type ReferenceObservation = {
  entryId: string
  lemma: string
  source: string
  requestedUrl: string
  observedAt: string | null
  status: string
  facts: Record<string, string | string[]>
  locations: { field: string; line: number }[]
  toolCitation?: string | null
}
const cases: Record<string, string> = {
  dative: '第三格（Dativ）',
  accusative: '第四格（Akkusativ）',
  genitive: '第二格（Genitiv）',
  nominative: '第一格（Nominativ）',
}
function expectedAnswer(entry: LexiconEntry, dimension: Dimension): string {
  if (
    dimension === 'gender' &&
    entry.partOfSpeech === 'noun' &&
    entry.grammar.article.state === 'provided'
  )
    return { der: 'der（阳性）', die: 'die（阴性）', das: 'das（中性）' }[
      entry.grammar.article.value
    ]
  if (
    dimension === 'plural' &&
    entry.partOfSpeech === 'noun' &&
    entry.grammar.plural.state === 'provided'
  )
    return entry.grammar.plural.value
  if (
    dimension === 'present' &&
    entry.partOfSpeech === 'verb' &&
    entry.grammar.present.state === 'provided'
  )
    return entry.grammar.present.value.du
  if (
    dimension === 'case' &&
    entry.partOfSpeech === 'preposition' &&
    entry.grammar.governs.state === 'provided'
  )
    return [...entry.grammar.governs.value]
      .sort()
      .map((value) => cases[value])
      .join(' / ')
  return entry.meaningsZh.join('；')
}
export function auditQuestions(entries: readonly LexiconEntry[]) {
  const errors: string[] = [],
    pairs: { entryId: string; dimension: Dimension; seeds: number }[] = []
  for (const entry of entries) {
    const dimensions = mandatoryDimensions(entry)
    if (
      entry.partOfSpeech === 'noun' &&
      entry.grammar.plural.state === 'provided'
    )
      dimensions.push('plural')
    for (const dimension of dimensions) {
      for (const seed of [-7, 0, 1, 11]) {
        const question = buildQuestion(entry, dimension, entries, seed),
          expected = expectedAnswer(entry, dimension)
        if (
          question.choices.filter((choice) => choice.label === expected)
            .length !== 1 ||
          question.choices.find((choice) => choice.key === question.correctKey)
            ?.label !== expected ||
          new Set(question.choices.map((choice) => choice.key)).size !==
            question.choices.length
        )
          errors.push(
            `${entry.id}/${dimension}/${seed}：测验答案与词条字段不一致或不唯一`,
          )
      }
      pairs.push({ entryId: entry.id, dimension, seeds: 4 })
    }
  }
  return { errors, pairs, questionCount: pairs.length * 4 }
}
function requiredFacts(entry: LexiconEntry): Record<string, string | string[]> {
  if (entry.partOfSpeech === 'noun')
    return {
      ...(entry.grammar.article.state === 'provided'
        ? { article: entry.grammar.article.value }
        : {}),
      ...(entry.grammar.gender.state === 'provided'
        ? { gender: entry.grammar.gender.value }
        : {}),
      ...(entry.grammar.plural.state === 'provided'
        ? { plural: entry.grammar.plural.value }
        : {}),
    }
  if (
    entry.partOfSpeech === 'verb' &&
    entry.grammar.present.state === 'provided'
  )
    return Object.fromEntries(
      Object.entries(entry.grammar.present.value).map(([key, value]) => [
        'present.' + key,
        value,
      ]),
    )
  if (
    entry.partOfSpeech === 'preposition' &&
    entry.grammar.governs.state === 'provided'
  )
    return { governs: entry.grammar.governs.value }
  return {
    partOfSpeechLabel: {
      noun: 'Substantiv',
      verb: 'Verb',
      adjective: 'Adjektiv',
      adverb: 'Adverb',
      preposition: 'Präposition',
      conjunction: 'Konjunktion',
      pronoun: 'Pronomen',
      determiner: 'Artikelwort',
      numeral: 'Numerale',
      interjection: 'Interjektion',
      particle: 'Partikel',
    }[entry.partOfSpeech],
  }
}
function observedMatches(
  field: string,
  observed: string | string[],
  expected: string | string[],
) {
  if (field === 'governs')
    return (
      Array.isArray(observed) &&
      Array.isArray(expected) &&
      [...observed].sort().join('|') === [...expected].sort().join('|')
    )
  const values = Array.isArray(observed)
    ? observed
    : String(observed).split(/\s+\/\s+/)
  return values.some(
    (value) => value.normalize('NFC') === String(expected).normalize('NFC'),
  )
}
export function auditEntry(
  entry: LexiconEntry,
  observations: readonly ReferenceObservation[],
) {
  const refs = observations.filter(
    (record) =>
      record.entryId === entry.id &&
      record.lemma === entry.lemma &&
      record.status === 'read-facts' &&
      record.toolCitation &&
      /^https:\/\/(?:(?:de\.wiktionary\.org|www\.duden\.de)\/|de\.langenscheidt\.com\/deutsch-englisch\/)/.test(
        record.requestedUrl,
      ),
  )
  const fields = Object.entries(requiredFacts(entry)).map(
    ([field, expected]) => {
      const matches = refs.filter(
        (record) =>
          record.facts[field] !== undefined &&
          record.locations.some(
            (location) => location.field === field && location.line > 0,
          ) &&
          observedMatches(field, record.facts[field]!, expected),
      )
      return {
        field,
        expected,
        status: matches.length ? 'matched-excerpt' : 'unverified',
        urls: [...new Set(matches.map((record) => record.requestedUrl))],
        conflictingUrls:
          field === 'partOfSpeechLabel'
            ? []
            : refs
                .filter(
                  (record) =>
                    record.facts[field] !== undefined &&
                    record.locations.some(
                      (location) =>
                        location.field === field && location.line > 0,
                    ) &&
                    !observedMatches(field, record.facts[field]!, expected),
                )
                .map((record) => record.requestedUrl),
      }
    },
  )
  const sourceGroups = [
    ...new Set(refs.map((record) => new URL(record.requestedUrl).hostname)),
  ]
  const missing = fields
    .filter((field) => field.status === 'unverified')
    .map((field) => field.field)
  if (sourceGroups.length < 2) missing.push('第二来源可用事实证据')
  const grammarPending = unresolvedGrammar(entry.grammar)
  const usageLabelPending =
    entry.partOfSpeech === 'adverb' &&
    refs.some((record) => record.facts.partOfSpeechLabel === 'Adjektiv')
  const conflicts = fields
    .filter((field) => field.conflictingUrls.length)
    .map((field) => field.field)
  // 这只是人工终审准备分组，绝不写入reviewed/published或充当批准。
  const category =
    grammarPending || usageLabelPending || conflicts.length
      ? 'needs-changes'
      : missing.length
        ? 'missing-evidence'
        : 'ready-for-human'
  const tokens = (value: string): string[] =>
    value.toLocaleLowerCase('de-DE').match(/[\p{L}ß]+/gu) ?? []
  const forms = [entry.lemma]
  if (
    entry.partOfSpeech === 'verb' &&
    entry.grammar.present.state === 'provided'
  )
    forms.push(...Object.values(entry.grammar.present.value))
  if (
    entry.partOfSpeech === 'noun' &&
    entry.grammar.plural.state === 'provided'
  )
    forms.push(entry.grammar.plural.value.replace(/^die\s+/, ''))
  const targetMissing = entry.examples.some(
    (example) =>
      !forms.some((form) =>
        tokens(example.de).includes(form.toLocaleLowerCase('de-DE')),
      ),
  )
  const notes = [...riskNotes(entry)]
  if (conflicts.length)
    notes.push(
      '外部原子字段出现不一致，须核对义项和提取结果，不因一个来源匹配而忽略另一个',
    )
  if (grammarPending)
    notes.push(
      '待核语法需人工明确义项/词形表示并按内容版本修订；不代表当前候选已确定错误',
    )
  if (targetMissing)
    notes.push('例句未出现已知目标词形，需人工确认屈折或词义对应')
  if (
    entry.partOfSpeech === 'adverb' &&
    refs.some((record) => record.facts.partOfSpeechLabel === 'Adjektiv')
  )
    notes.push('词典词性与本例副词用法需终审统一说明，不自动判为词性错误')
  return {
    id: entry.id,
    lemma: entry.lemma,
    contentVersion: entry.contentVersion,
    category,
    fields,
    missing,
    conflicts,
    sourceGroups,
    notes,
    examplePairs: entry.examples.length,
    exampleTargetFormPresent: !targetMissing,
    manualPending: [
      '中文释义与例句译文语义',
      '语法说明适用范围/干扰项语义',
      'A1目标范围',
      '第二来源真正独立性',
      '制作方式/相似性/引用边界',
      '实际人工语言审核与使用权/发布批准',
    ],
    publicationBlocked: entry.review.status !== 'published',
    reviewStatus: entry.review.status,
  }
}
