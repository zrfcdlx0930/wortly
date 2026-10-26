import { z } from 'zod'
import type { LexiconEntry } from './schema.ts'

const text = z.string().trim().min(1)
const reference = z
  .object({
    url: z.httpUrl(),
    checkedAt: z.iso.datetime(),
    checkedFields: z.array(text).min(1),
  })
  .strict()
export const verificationSchema = z.discriminatedUnion('kind', [
  z
    .object({
      kind: z.literal('owner-language'),
      contentSnapshot: text,
      humanConfirmed: z.boolean(),
      passed: z.boolean(),
      reviewerRole: z.literal('project-owner'),
      independentlyVerifiedByOwner: z.boolean(),
      thirdPartyExpertReview: z.literal(false),
      // 负责人只声明已完成核验，不补造完成日期或逐页外部查阅日志。
      verificationCompletedAt: z.null(),
      externalVisitLogProvided: z.literal(false),
      checkedFields: z.array(
        z.enum(['meaning', 'grammar', 'examples', 'a1-scope']),
      ),
      productionNote: text,
    })
    .strict(),
  z
    .object({
      kind: z.literal('language'),
      contentSnapshot: text,
      humanConfirmed: z.boolean(),
      passed: z.boolean(),
      references: z.array(reference).min(2),
      independentSourcesConfirmed: z.boolean(),
      independenceNote: text,
      checkedFields: z.array(
        z.enum(['meaning', 'grammar', 'examples', 'a1-scope']),
      ),
      productionNote: text,
    })
    .strict(),
  z
    .object({
      kind: z.literal('publication'),
      contentSnapshot: text,
      humanConfirmed: z.boolean(),
      rightsPassed: z.boolean(),
      rightsBasis: text,
      resolvedChecks: z.array(text),
    })
    .strict(),
])
export const approvalRecordSchema = z
  .object({
    id: text,
    entryId: z.string().regex(/^wl-\d{4}$/),
    contentVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
    kind: z.enum(['language-review', 'publication-approval']),
    reviewerId: text,
    performedAt: z.iso.datetime(),
    evidenceRef: text,
    // 兼容旧登记文件的读取；缺少完整声明的记录不能通过状态升级门槛。
    verification: verificationSchema.optional(),
  })
  .strict()
export type ApprovalRecord = z.infer<typeof approvalRecordSchema>

// 对全部语言内容和来源身份形成稳定快照；状态/授权字段变化不改变被审核正文。
export function entrySnapshot(entry: LexiconEntry): string {
  const { review: omitted, sources, ...content } = entry
  void omitted
  const value = {
    ...content,
    sources: sources.map(({ license, ...source }) => {
      void license
      return source
    }),
  }
  const stable = (item: unknown): unknown =>
    Array.isArray(item)
      ? item.map(stable)
      : item && typeof item === 'object'
        ? Object.fromEntries(
            Object.entries(item)
              .sort(([a], [b]) => a.localeCompare(b, 'en'))
              .map(([key, child]) => [key, stable(child)]),
          )
        : item
  return JSON.stringify(stable(value))
}

export function unresolvedGrammar(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false
  if (
    'state' in value &&
    ['missing', 'pending-verification'].includes(String(value.state))
  )
    return true
  return Object.values(value).some(unresolvedGrammar)
}

export function approvalProblems(
  entry: LexiconEntry,
  record: ApprovalRecord,
  kind: ApprovalRecord['kind'],
): string[] {
  const problems: string[] = []
  if (
    record.entryId !== entry.id ||
    record.contentVersion !== entry.contentVersion ||
    record.kind !== kind
  )
    problems.push('审核记录ID、内容版本或用途不匹配')
  const proof = record.verification
  if (!proof) return [...problems, '缺少结构化人工核验/授权声明']
  if (!proof.humanConfirmed) problems.push('尚未明确真实人工确认')
  if (proof.contentSnapshot !== entrySnapshot(entry))
    problems.push('语言正文/来源快照不匹配，必须重新审核')
  if (kind === 'language-review') {
    if (proof.kind === 'owner-language') {
      if (!proof.passed || !proof.independentlyVerifiedByOwner)
        problems.push('负责人尚未明确完成独立语言核验或通过')
      for (const field of [
        'meaning',
        'grammar',
        'examples',
        'a1-scope',
      ] as const)
        if (!proof.checkedFields.includes(field))
          problems.push(`未核验${field}`)
      if (unresolvedGrammar(entry.grammar))
        problems.push('仍有缺失或待核实语法字段，不能声明完整语言审核通过')
      return problems
    }
    if (proof.kind !== 'language') return [...problems, '需要语言核验声明']
    if (!proof.passed) problems.push('语言核验未通过')
    if (!proof.independentSourcesConfirmed)
      problems.push('第二独立来源尚未人工确认')
    if (new Set(proof.references.map((ref) => ref.url)).size < 2)
      problems.push('至少需要两个不同的实际来源页面')
    for (const field of ['meaning', 'grammar', 'examples', 'a1-scope'] as const)
      if (!proof.checkedFields.includes(field)) problems.push(`未核验${field}`)
    for (const ref of proof.references)
      if (Date.parse(ref.checkedAt) > Date.parse(record.performedAt))
        problems.push('来源查阅时间晚于实际审核时间')
    if (unresolvedGrammar(entry.grammar))
      problems.push('仍有缺失或待核实语法字段，不能声明完整语言审核通过')
  } else {
    if (proof.kind !== 'publication') return [...problems, '需要发布授权声明']
    if (!proof.rightsPassed) problems.push('来源使用权检查未通过')
    for (const check of entry.review.pendingChecks)
      if (!proof.resolvedChecks.includes(check))
        problems.push(`尚未明确解决：${check}`)
  }
  return problems
}
