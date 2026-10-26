import { describe, it, expect } from 'vitest'
import {
  approvalProblems,
  approvalRecordSchema,
  entrySnapshot,
} from '../src/domain/lexicon/approval-policy'
import { entrySchema } from '../src/domain/lexicon/schema'
import candidates from '../src/content/lexicon/candidates.json'

const entry = entrySchema.parse(candidates.entries[0])
const owner = () =>
  approvalRecordSchema.parse({
    id: 'test-owner-declaration',
    entryId: entry.id,
    contentVersion: entry.contentVersion,
    kind: 'language-review',
    reviewerId: 'test-only-owner',
    performedAt: '2026-10-26T00:00:00Z',
    evidenceRef: 'tests/owner-approval.test.ts',
    verification: {
      kind: 'owner-language',
      contentSnapshot: entrySnapshot(entry),
      humanConfirmed: true,
      passed: true,
      reviewerRole: 'project-owner',
      independentlyVerifiedByOwner: true,
      thirdPartyExpertReview: false,
      verificationCompletedAt: null,
      externalVisitLogProvided: false,
      checkedFields: ['meaning', 'grammar', 'examples', 'a1-scope'],
      productionNote: '纯结构测试，不是真实审核声明',
    },
  })
describe('负责人声明与第三方专家/逐页核验严格区分', () => {
  it('真实声明类型仍须核对当前版本、正文及明确完成核验', () => {
    expect(approvalProblems(entry, owner(), 'language-review')).toEqual([])
    const record = owner()
    record.contentVersion = '99.0.0'
    expect(approvalProblems(entry, record, 'language-review')).not.toEqual([])
    const bad = owner()
    if (bad.verification?.kind !== 'owner-language') throw Error('测试类型错误')
    bad.verification.independentlyVerifiedByOwner = false
    expect(approvalProblems(entry, bad, 'language-review').join('')).toContain(
      '独立语言核验',
    )
    bad.verification.contentSnapshot = 'changed'
    expect(approvalProblems(entry, bad, 'language-review').join('')).toContain(
      '快照不匹配',
    )
  })
  it('不能用负责人类型虚构第三方报告、完成时间或逐页日志', () => {
    const record = owner()
    expect(
      approvalRecordSchema.safeParse({
        ...record,
        verification: { ...record.verification, thirdPartyExpertReview: true },
      }).success,
    ).toBe(false)
    expect(
      approvalRecordSchema.safeParse({
        ...record,
        verification: {
          ...record.verification,
          verificationCompletedAt: '2026-10-01T00:00:00Z',
        },
      }).success,
    ).toBe(false)
  })
  it('仍有待核语法时拒绝，未取得负责人确认时拒绝', () => {
    if (entry.partOfSpeech !== 'noun') throw Error('测试基词应为名词')
    const pending = entrySchema.parse({
      ...entry,
      grammar: {
        ...entry.grammar,
        plural: { state: 'pending-verification', reason: '合成测试' },
      },
    })
    const record = owner()
    record.verification!.contentSnapshot = entrySnapshot(pending)
    expect(
      approvalProblems(pending, record, 'language-review').join(''),
    ).toContain('待核实')
    record.verification!.humanConfirmed = false
    expect(
      approvalProblems(entry, record, 'language-review').join(''),
    ).toContain('真实人工确认')
  })
})
