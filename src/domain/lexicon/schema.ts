import { z } from 'zod'
import { themeIds } from '../themes.ts'
import { approvalRecordSchema, approvalProblems } from './approval-policy.ts'

const text = z.string().trim().min(1, '不能为空')
const version = z
  .string()
  .regex(/^\d+\.\d+\.\d+$/, '需使用 major.minor.patch 内容版本')
export const lexiconEntryIdSchema = z
  .string()
  .regex(/^wl-\d{4}$/, 'ID 需为稳定的 wl-0001 格式')
const provided = <S extends z.ZodType>(value: S) =>
  z.object({ state: z.literal('provided'), value }).strict()
const pending = <S extends z.ZodType>(value: S) =>
  z
    .object({
      state: z.literal('pending-verification'),
      reason: text,
      candidate: value.optional(),
    })
    .strict()
export const fieldSchema = <S extends z.ZodType>(value: S) =>
  z.discriminatedUnion('state', [
    provided(value),
    pending(value),
    z.object({ state: z.literal('missing'), reason: text }).strict(),
    z.object({ state: z.literal('not-applicable'), reason: text }).strict(),
    z.object({ state: z.literal('no-form'), reason: text }).strict(),
  ])
export type ContentField<T> =
  | { state: 'provided'; value: T }
  | { state: 'pending-verification'; reason: string; candidate?: T }
  | { state: 'missing' | 'not-applicable' | 'no-form'; reason: string }

const source = z
  .object({
    type: z.enum(['ai-draft', 'dictionary-reference', 'level-reference']),
    title: text,
    url: z.httpUrl().optional(),
    recordedAt: z.iso.datetime().optional(),
    use: z.enum(['original-draft', 'reference-only']),
    license: z
      .object({
        status: z.enum(['pending', 'not-assessed', 'permission-recorded']),
        note: text,
        evidenceRef: text.optional(),
      })
      .strict(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.type !== 'ai-draft' && (!value.url || !value.recordedAt))
      ctx.addIssue({
        code: 'custom',
        message: '参考来源需记录实际URL与来源记录创建时间',
        path: ['url'],
      })
    if (
      value.license.status === 'permission-recorded' &&
      !value.license.evidenceRef
    )
      ctx.addIssue({
        code: 'custom',
        message: '已取得许可需真实许可记录',
        path: ['license'],
      })
  })
const review = z
  .object({
    status: z.enum(['draft', 'reviewed', 'published']),
    pendingChecks: z.array(text),
    humanReviewId: text.optional(),
    publicationApprovalId: text.optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (
      value.status === 'draft' &&
      (!value.pendingChecks.length ||
        value.humanReviewId ||
        value.publicationApprovalId)
    )
      ctx.addIssue({
        code: 'custom',
        message: '草稿需列出待核实项，不可声明已审核/发布',
      })
    if (value.status !== 'draft' && !value.humanReviewId)
      ctx.addIssue({
        code: 'custom',
        message: '非草稿需引用真实人工语言审核记录',
      })
    if (
      value.status === 'published' &&
      (!value.publicationApprovalId || value.pendingChecks.length)
    )
      ctx.addIssue({
        code: 'custom',
        message: '发布需独立授权且无未处理核实项',
      })
  })
export const bilingualExampleSchema = z.object({ de: text, zh: text }).strict()

const base = {
  id: lexiconEntryIdSchema,
  lemma: text,
  meaningsZh: z.array(text).min(1),
  cefr: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
  themeId: z.enum(themeIds),
  contentVersion: version,
  origin: z
    .object({
      kind: z.literal('ai-generated'),
      tool: z.literal('Codex'),
      createdAt: z.iso.datetime(),
    })
    .strict(),
  review,
  sources: z.array(source).min(1),
  examples: z.array(bilingualExampleSchema).min(1),
  collocations: z.array(bilingualExampleSchema).min(1).optional(),
}
const article = z.enum(['der', 'die', 'das'])
const gender = z.enum(['masculine', 'feminine', 'neuter'])
const noun = z
  .object({
    ...base,
    partOfSpeech: z.literal('noun'),
    grammar: z
      .object({
        article: z.discriminatedUnion('state', [
          provided(article),
          pending(article),
        ]),
        gender: z.discriminatedUnion('state', [
          provided(gender),
          pending(gender),
        ]),
        plural: fieldSchema(text),
        // 学习者提示不替代复数原始记录，也不改变待核实状态。
        pluralDisplayNote: text.optional(),
        formNote: fieldSchema(text).optional(),
      })
      .strict(),
  })
  .strict()
export const presentSchema = z
  .object({
    ich: text,
    du: text,
    erSieEs: text,
    wir: text,
    ihr: text,
    sieSie: text,
  })
  .strict()
const verb = z
  .object({
    ...base,
    partOfSpeech: z.literal('verb'),
    grammar: z
      .object({
        infinitive: text,
        present: fieldSchema(presentSchema),
        past: z.object({ preterite: text, perfect: text }).strict().optional(),
        usage: fieldSchema(text),
      })
      .strict(),
  })
  .strict()
const adjective = z
  .object({
    ...base,
    partOfSpeech: z.literal('adjective'),
    grammar: z
      .object({
        usage: fieldSchema(text),
        // 词类与本例句法功能分开，不能因作状语就改称副词。
        syntacticUse: z.literal('adverbial').optional(),
      })
      .strict(),
  })
  .strict()
const adverb = z
  .object({
    ...base,
    partOfSpeech: z.literal('adverb'),
    grammar: z.object({ usage: fieldSchema(text) }).strict(),
  })
  .strict()
const preposition = z
  .object({
    ...base,
    partOfSpeech: z.literal('preposition'),
    grammar: z
      .object({
        governs: fieldSchema(
          z
            .array(z.enum(['accusative', 'dative', 'genitive', 'nominative']))
            .min(1),
        ),
        usage: fieldSchema(text),
      })
      .strict(),
  })
  .strict()

const conjunction = z
  .object({
    ...base,
    partOfSpeech: z.literal('conjunction'),
    grammar: z
      .object({
        kind: z.enum(['coordinating', 'subordinating']),
        usage: fieldSchema(text),
      })
      .strict(),
  })
  .strict()

const functionWord = z
  .object({
    ...base,
    partOfSpeech: z.enum([
      'pronoun',
      'determiner',
      'numeral',
      'interjection',
      'particle',
    ]),
    grammar: z.object({ usage: fieldSchema(text) }).strict(),
  })
  .strict()

export const entrySchema = z
  .discriminatedUnion('partOfSpeech', [
    noun,
    verb,
    adjective,
    adverb,
    preposition,
    conjunction,
    functionWord,
  ])
  .superRefine((entry, ctx) => {
    if (
      entry.partOfSpeech === 'noun' &&
      entry.grammar.article.state === 'provided' &&
      entry.grammar.gender.state === 'provided'
    ) {
      const expected = {
        der: 'masculine',
        die: 'feminine',
        das: 'neuter',
      } as const
      if (expected[entry.grammar.article.value] !== entry.grammar.gender.value)
        ctx.addIssue({
          code: 'custom',
          path: ['grammar', 'gender'],
          message: '冠词与性别不一致',
        })
    }
    if (
      entry.partOfSpeech === 'verb' &&
      entry.grammar.infinitive !== entry.lemma
    )
      ctx.addIssue({
        code: 'custom',
        path: ['grammar', 'infinitive'],
        message: '动词原形与lemma应一致，不自动猜测或改写',
      })
  })
export type LexiconEntry = z.infer<typeof entrySchema> & {
  localCandidate?: true
}

export const isFormalStudyWord = (word: LexiconEntry) =>
  word.review.status === 'published' || word.localCandidate === true
export const lexiconLemmaKey = (lemma: string) =>
  lemma.trim().normalize('NFC').toLocaleLowerCase('de-DE')

export const lexiconSchema = z
  .object({
    schemaVersion: z.literal(1),
    contentVersion: version,
    entries: z.array(entrySchema),
  })
  .strict()
export const approvalRegistrySchema = z
  .object({
    schemaVersion: z.literal(1),
    records: z.array(approvalRecordSchema),
  })
  .strict()
export type ApprovalRegistry = z.infer<typeof approvalRegistrySchema>
export type LexiconResult =
  | { ok: true; entries: LexiconEntry[]; warnings: string[] }
  | { ok: false; errors: string[] }

export function validateLexicon(
  input: unknown,
  registryInput: unknown = { schemaVersion: 1, records: [] },
): LexiconResult {
  const parsed = lexiconSchema.safeParse(input)
  const registry = approvalRegistrySchema.safeParse(registryInput)
  const errors = [
    ...(!parsed.success
      ? parsed.error.issues.map(
          (issue) => `${issue.path.join('.') || '词库'}：${issue.message}`,
        )
      : []),
    ...(!registry.success
      ? registry.error.issues.map(
          (issue) => `人工审核记录.${issue.path.join('.')}：${issue.message}`,
        )
      : []),
  ]
  if (!parsed.success || !registry.success) return { ok: false, errors }
  const ids = new Set<string>()
  const lemmas = new Set<string>()
  const approvals = new Map(
    registry.data.records.map((record) => [record.id, record]),
  )
  if (approvals.size !== registry.data.records.length)
    errors.push('人工审核记录ID重复')
  for (const entry of parsed.data.entries) {
    if (ids.has(entry.id)) errors.push(`${entry.id}：ID重复，拒绝静默覆盖`)
    ids.add(entry.id)
    const normalized = lexiconLemmaKey(entry.lemma)
    if (lemmas.has(normalized))
      errors.push(`${entry.id}：德语原形重复（忽略大小写与Unicode组合形式）`)
    lemmas.add(normalized)
    if (!entry.sources.some((source) => source.type === 'ai-draft'))
      errors.push(`${entry.id}：AI生成内容必须保留草稿来源记录`)
    if (entry.review.status === 'published') {
      const unresolved = (value: unknown): boolean => {
        if (!value || typeof value !== 'object') return false
        if (
          'state' in value &&
          (value.state === 'missing' || value.state === 'pending-verification')
        )
          return true
        return Object.values(value).some(unresolved)
      }
      if (unresolved(entry.grammar))
        errors.push(`${entry.id}：存在缺失/待核实语法，不能进入正式发布集合`)
      if (
        entry.sources.some(
          (source) =>
            source.use === 'original-draft' &&
            source.license.status !== 'permission-recorded',
        )
      )
        errors.push(`${entry.id}：原创草稿的发布授权尚未确认`)
    }
    for (const [id, kind] of [
      [entry.review.humanReviewId, 'language-review'],
      [entry.review.publicationApprovalId, 'publication-approval'],
    ] as const) {
      if (!id) continue
      const record = approvals.get(id)
      if (
        !record ||
        record.entryId !== entry.id ||
        record.contentVersion !== entry.contentVersion ||
        record.kind !== kind
      )
        errors.push(
          `${entry.id}：审核/发布记录 ${id} 不存在、版本不符或用途不符`,
        )
      else
        errors.push(
          ...approvalProblems(entry, record, kind).map(
            (problem) => `${entry.id}：${problem}`,
          ),
        )
    }
  }
  if (errors.length) return { ok: false, errors }
  return {
    ok: true,
    entries: parsed.data.entries,
    warnings: parsed.data.entries
      .filter((entry) => entry.review.status === 'draft')
      .map(
        (entry) =>
          `${entry.id} ${entry.lemma}：draft，仅限内容预览；自动校验不等于语言审核`,
      ),
  }
}

export function publishedEntries(
  input: unknown,
  registryInput: unknown,
): LexiconEntry[] {
  const result = validateLexicon(input, registryInput)
  return result.ok
    ? result.entries.filter((entry) => entry.review.status === 'published')
    : []
}
