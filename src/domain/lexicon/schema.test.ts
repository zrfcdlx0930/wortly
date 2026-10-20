import { describe, expect, it } from 'vitest'
import { entrySchema, publishedEntries, validateLexicon } from './schema'
import { fixtureApproval } from '../../../tests/approval-fixture'

// 固定日期和审核标识仅供结构测试，不是生产词库的真实审核记录。
const base = {
  id: 'wl-9001',
  lemma: 'Apfel',
  partOfSpeech: 'noun',
  meaningsZh: ['苹果'],
  cefr: 'A1',
  themeId: 'food',
  contentVersion: '0.1.0',
  origin: {
    kind: 'ai-generated',
    tool: 'Codex',
    createdAt: '2026-10-18T00:00:00Z',
  },
  review: { status: 'draft', pendingChecks: ['测试夹具，不是语言审核'] },
  sources: [
    {
      type: 'ai-draft',
      title: '结构测试夹具',
      use: 'original-draft',
      license: { status: 'pending', note: '测试数据，不表示授权' },
    },
  ],
  examples: [{ de: 'Ich habe einen Apfel.', zh: '我有一个苹果。' }],
  grammar: {
    article: { state: 'provided', value: 'der' },
    gender: { state: 'provided', value: 'masculine' },
    plural: { state: 'provided', value: 'die Äpfel' },
  },
}
const pack = (entries: unknown[]) => ({
  schemaVersion: 1,
  contentVersion: '0.1.0',
  entries,
})
const fresh = () => structuredClone(base)

describe('词条Schema和内容完整性', () => {
  it('合法结构通过，且不自动改变审核状态', () => {
    const result = validateLexicon(pack([fresh()]))
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.entries[0]?.review.status).toBe('draft')
  })
  it('名词缺少必要冠词被拒绝', () => {
    const entry = fresh() as Record<string, unknown>
    const grammar = entry.grammar as Record<string, unknown>
    delete grammar.article
    expect(entrySchema.safeParse(entry).success).toBe(false)
  })
  it('名词复数展示提示可选且非空，不替代原始复数记录', () => {
    const entry = fresh()
    const grammar = {
      ...entry.grammar,
      pluralDisplayNote: '测试展示说明',
    }
    expect(entrySchema.safeParse({ ...entry, grammar }).success).toBe(true)
    expect(
      entrySchema.safeParse({
        ...entry,
        grammar: { ...grammar, pluralDisplayNote: ' ' },
      }).success,
    ).toBe(false)
    const { plural: omitted, ...withoutPlural } = grammar
    expect(omitted.state).toBe('provided')
    expect(
      entrySchema.safeParse({ ...entry, grammar: withoutPlural }).success,
    ).toBe(false)
  })
  it('重复ID被拒绝，不静默覆盖', () => {
    const result = validateLexicon(pack([fresh(), fresh()]))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.join(' ')).toContain('ID重复')
  })
  it('不同ID但德语原形重复也被拒绝', () => {
    const result = validateLexicon(
      pack([fresh(), { ...fresh(), id: 'wl-9002', lemma: 'apfel' }]),
    )
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.errors.join(' ')).toContain('原形重复')
  })
  it('无效主题ID被拒绝', () =>
    expect(
      entrySchema.safeParse({ ...fresh(), themeId: 'unknown' }).success,
    ).toBe(false))
  it('不适用字段省略可通过，强塞名词字段给形容词则被拒绝', () => {
    const adjective = {
      ...fresh(),
      partOfSpeech: 'adjective',
      lemma: 'klein',
      grammar: { usage: { state: 'provided', value: '描述大小。' } },
    }
    expect(entrySchema.safeParse(adjective).success).toBe(true)
    expect(
      entrySchema.safeParse({
        ...adjective,
        grammar: {
          ...adjective.grammar,
          article: { state: 'not-applicable', reason: '不适用' },
        },
      }).success,
    ).toBe(false)
    expect(
      entrySchema.safeParse({ ...adjective, partOfSpeech: 'adverb' }).success,
    ).toBe(true)
  })
  it.each(['missing', 'pending-verification', 'not-applicable', 'no-form'])(
    '显式状态 %s 与省略字段不同',
    (state) => {
      const entry = fresh()
      expect(
        entrySchema.safeParse({
          ...entry,
          grammar: {
            ...entry.grammar,
            plural: { state, reason: '结构测试的状态说明，不是语言事实断言' },
          },
        }).success,
      ).toBe(true)
      const withoutPlural = {
        article: entry.grammar.article,
        gender: entry.grammar.gender,
      }
      expect(
        entrySchema.safeParse({ ...entry, grammar: withoutPlural }).success,
      ).toBe(false)
    },
  )
  it('冠词与性别冲突被拒绝', () => {
    const entry = fresh()
    expect(
      entrySchema.safeParse({
        ...entry,
        grammar: {
          ...entry.grammar,
          gender: { state: 'provided', value: 'neuter' },
        },
      }).success,
    ).toBe(false)
  })
  it.each([
    { contentVersion: 'v1' },
    { examples: [{ de: 'Hallo', zh: '' }] },
    { sources: [] },
    { review: { status: 'approved', pendingChecks: [] } },
  ])('版本、例句翻译、来源与审核状态必须完整：%j', (change) =>
    expect(entrySchema.safeParse({ ...fresh(), ...change }).success).toBe(
      false,
    ),
  )
  it('来源许可记录不可省略', () =>
    expect(
      entrySchema.safeParse({
        ...fresh(),
        sources: [{ type: 'ai-draft', title: 'test', use: 'original-draft' }],
      }).success,
    ).toBe(false))
  it('动词必须明确六个人称变位或显式未核实状态', () => {
    const verb = {
      ...fresh(),
      lemma: 'lernen',
      partOfSpeech: 'verb',
      grammar: {
        infinitive: 'lernen',
        present: {
          state: 'provided',
          value: {
            ich: 'lerne',
            du: 'lernst',
            erSieEs: 'lernt',
            wir: 'lernen',
            ihr: 'lernt',
            sieSie: 'lernen',
          },
        },
        usage: { state: 'provided', value: '学习。' },
      },
    }
    expect(entrySchema.safeParse(verb).success).toBe(true)
    expect(
      entrySchema.safeParse({
        ...verb,
        grammar: {
          ...verb.grammar,
          present: { state: 'provided', value: { ich: 'lerne' } },
        },
      }).success,
    ).toBe(false)
  })
})

describe('人工审核与发布隔离', () => {
  it('draft 无法进入正式发布集合', () =>
    expect(
      publishedEntries(pack([fresh()]), { schemaVersion: 1, records: [] }),
    ).toEqual([]))
  it('仅修改状态为reviewed/published不能绕过真实审核记录', () => {
    for (const status of ['reviewed', 'published']) {
      const entry = {
        ...fresh(),
        review: {
          status,
          pendingChecks: [],
          humanReviewId: 'absent',
          publicationApprovalId: 'absent-pub',
        },
      }
      expect(validateLexicon(pack([entry])).ok).toBe(false)
      expect(
        publishedEntries(pack([entry]), { schemaVersion: 1, records: [] }),
      ).toEqual([])
    }
  })
  it('有匹配记录也不能发布尚缺许可或待核实语法的内容（仅结构夹具）', () => {
    const entry = {
      ...fresh(),
      review: {
        status: 'published',
        pendingChecks: [],
        humanReviewId: 'fixture-review',
        publicationApprovalId: 'fixture-publish',
      },
    }
    const registry = {
      schemaVersion: 1,
      records: (['language-review', 'publication-approval'] as const).map(
        (kind, index) => ({
          id: index === 0 ? 'fixture-review' : 'fixture-publish',
          kind,
          entryId: entry.id,
          contentVersion: entry.contentVersion,
          reviewerId: 'test-fixture-not-a-human',
          performedAt: '2026-10-20T00:00:00Z',
          evidenceRef: 'tests/fixture-only-not-a-real-review.md',
          verification: fixtureApproval(entrySchema.parse(fresh()), kind)
            .verification,
        }),
      ),
    }
    expect(validateLexicon(pack([entry]), registry).ok).toBe(false)
    const licensed = {
      ...entry,
      sources: [
        {
          ...entry.sources[0],
          license: {
            status: 'permission-recorded',
            note: '仅测试夹具，不代表真实授权',
            evidenceRef: 'tests/fixture-only-not-a-real-license.md',
          },
        },
      ],
    }
    expect(validateLexicon(pack([licensed]), registry).ok).toBe(true)
    expect(
      validateLexicon(
        pack([
          {
            ...licensed,
            grammar: {
              ...licensed.grammar,
              plural: { state: 'pending-verification', reason: '夹具未核实' },
            },
          },
        ]),
        registry,
      ).ok,
    ).toBe(false)
  })
})
