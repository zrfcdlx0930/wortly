import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { entrySchema, validateLexicon } from '../src/domain/lexicon/schema'
import { auditEntry, auditQuestions } from '../src/domain/lexicon/release-audit'
const catalog = JSON.parse(
  readFileSync('src/content/lexicon/candidates.json', 'utf8'),
)
const valid = validateLexicon(
  catalog,
  JSON.parse(readFileSync('src/content/lexicon/human-reviews.json', 'utf8')),
)
if (!valid.ok) throw Error('测试前词库Schema应有效')
// 审计负向测试使用明确的草稿副本，与现已发布的正式集合分开。
const entries = valid.entries.map((entry) => ({
  ...entry,
  review: { status: 'draft' as const, pendingChecks: ['合成审计夹具，未批准'] },
}))
describe('发布准备只读检查', () => {
  it('可记录Langenscheidt具体词条的事实但不批准，形容词/副词口径仍留人工', () => {
    const word = entries.find((entry) => entry.lemma === 'Lampe')!
    const records = [
      'https://de.wiktionary.org/wiki/Lampe',
      'https://de.langenscheidt.com/deutsch-englisch/lampe',
    ].map((requestedUrl) => ({
      entryId: word.id,
      lemma: word.lemma,
      source: '合成夹具',
      requestedUrl,
      observedAt: null,
      status: 'read-facts',
      facts: { article: 'die', gender: 'feminine', plural: 'die Lampen' },
      locations: ['article', 'gender', 'plural'].map((field) => ({
        field,
        line: 100,
      })),
      toolCitation: '合成测试不是实际访问',
    }))
    expect(auditEntry(word, records)).toMatchObject({
      category: 'ready-for-human',
      publicationBlocked: true,
      reviewStatus: 'draft',
    })
    const early = entries.find((entry) => entry.lemma === 'früh')!
    if (early.partOfSpeech !== 'adjective') throw Error('früh应为形容词')
    expect(
      auditEntry(
        {
          ...early,
          partOfSpeech: 'adverb',
          grammar: { usage: early.grammar.usage },
        },
        [
          {
            entryId: early.id,
            lemma: early.lemma,
            source: '合成夹具',
            requestedUrl: 'https://www.duden.de/rechtschreibung/frueh_juengst',
            observedAt: null,
            status: 'read-facts',
            facts: { partOfSpeechLabel: 'Adjektiv' },
            locations: [{ field: 'partOfSpeechLabel', line: 100 }],
            toolCitation: '合成测试',
          },
        ],
      ),
    ).toMatchObject({ category: 'needs-changes', reviewStatus: 'draft' })
  })
  it('200词Schema/主题分布/测验答案可检查，但不代替人工语义核验', () => {
    expect(entries).toHaveLength(200)
    const result = auditQuestions(entries)
    expect(result.errors).toEqual([])
    expect(result.questionCount).toBeGreaterThan(320)
    expect(entries.every((entry) => entry.review.status === 'draft')).toBe(true)
  })
  it('四个待核复数保持处理组，不能靠没有证据当作可发布', () => {
    const pending = entries
      .filter(
        (entry) =>
          entry.partOfSpeech === 'noun' &&
          ['Wasser', 'Milch', 'Musik', 'Sport'].includes(entry.lemma),
      )
      .map((entry) =>
        entrySchema.parse({
          ...entry,
          grammar: {
            ...entry.grammar,
            plural: { state: 'pending-verification', reason: '合成待核场景' },
          },
        }),
      )
    expect(pending.map((entry) => entry.lemma)).toEqual([
      'Wasser',
      'Milch',
      'Musik',
      'Sport',
    ])
    for (const entry of pending)
      expect(auditEntry(entry, [])).toMatchObject({
        category: 'needs-changes',
        publicationBlocked: true,
        reviewStatus: 'draft',
      })
  })
  it('没有来源、仅请求历史或缺定位不能把事实标为已比对', () => {
    const word = entries[0]!
    expect(auditEntry(word, []).category).toBe('missing-evidence')
    expect(
      auditEntry(word, [
        {
          entryId: word.id,
          lemma: word.lemma,
          source: 'wiktionary',
          requestedUrl: 'https://de.wiktionary.org/wiki/Apfel',
          observedAt: null,
          status: 'request-history-only',
          facts: { article: 'der' },
          locations: [],
          toolCitation: 'fixture',
        },
      ]).fields.every((field) => field.status === 'unverified'),
    ).toBe(true)
  })
  it('两来源外部字段匹配只允许准备终审，仍保留所有人工/发布阻断', () => {
    const word = entries[0]!,
      before = JSON.stringify(word)
    const records = [
      'https://de.wiktionary.org/wiki/Apfel',
      'https://www.duden.de/rechtschreibung/Apfel',
    ].map((requestedUrl) => ({
      entryId: word.id,
      lemma: word.lemma,
      source: 'fixture',
      requestedUrl,
      observedAt: null,
      status: 'read-facts',
      facts: { article: 'der', gender: 'masculine', plural: 'die Äpfel' },
      locations: ['article', 'gender', 'plural'].map((field) => ({
        field,
        line: 100,
      })),
      toolCitation: '合成结构夹具，不是实际访问',
    }))
    const report = auditEntry(word, records)
    expect(report.category).toBe('ready-for-human')
    expect(report.publicationBlocked).toBe(true)
    expect(report.manualPending).toContain('第二来源真正独立性')
    expect(JSON.stringify(word)).toBe(before)
  })
  it('同ID但原形不同的旧访问记录不能沿用', () => {
    const word = entries[0]!
    const result = auditEntry(word, [
      {
        entryId: word.id,
        lemma: 'Andere',
        source: 'fixture',
        requestedUrl: 'https://de.wiktionary.org/wiki/Andere',
        observedAt: null,
        status: 'read-facts',
        facts: { article: 'der' },
        locations: [{ field: 'article', line: 100 }],
        toolCitation: '合成夹具',
      },
    ])
    expect(result.fields.every((field) => field.status === 'unverified')).toBe(
      true,
    )
  })
  it('一份匹配证据不能掩盖另一份字段冲突，保留人工处理', () => {
    const word = entries[0]!
    const records = ['masculine', 'feminine'].map((gender, index) => ({
      entryId: word.id,
      lemma: word.lemma,
      source: 'fixture',
      requestedUrl: index
        ? 'https://www.duden.de/rechtschreibung/Apfel'
        : 'https://de.wiktionary.org/wiki/Apfel',
      observedAt: null,
      status: 'read-facts',
      facts: { gender },
      locations: [{ field: 'gender', line: 100 }],
      toolCitation: '合成冲突夹具',
    }))
    expect(auditEntry(word, records)).toMatchObject({
      category: 'needs-changes',
      conflicts: ['gender'],
      publicationBlocked: true,
    })
  })
})
