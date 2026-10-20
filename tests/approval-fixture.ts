import { entrySnapshot } from '../src/domain/lexicon/approval-policy'
import type { ApprovalRecord } from '../src/domain/lexicon/approval-policy'
import type { LexiconEntry } from '../src/domain/lexicon/schema'

// 全部是假定审核通过的结构夹具，仅在临时文件/内存使用，绝不登记为人工事实。
export function fixtureApproval(
  entry: LexiconEntry,
  kind: ApprovalRecord['kind'],
): ApprovalRecord {
  return {
    id: `test-only-${entry.id}-${kind}`,
    entryId: entry.id,
    contentVersion: entry.contentVersion,
    kind,
    reviewerId: 'test-fixture-not-real-person',
    performedAt: '2026-10-20T00:00:00.000Z',
    evidenceRef: 'tests/approval-fixture.ts',
    verification:
      kind === 'language-review'
        ? {
            kind: 'language',
            contentSnapshot: entrySnapshot(entry),
            humanConfirmed: true,
            passed: true,
            references: [
              {
                url: 'https://source-a.example.test/fixture',
                checkedAt: '2026-10-19T00:00:00.000Z',
                checkedFields: ['fixture-only'],
              },
              {
                url: 'https://source-b.example.test/fixture',
                checkedAt: '2026-10-19T00:00:00.000Z',
                checkedFields: ['fixture-only'],
              },
            ],
            independentSourcesConfirmed: true,
            independenceNote: '纯自动测试声明，不是来源核验',
            checkedFields: ['meaning', 'grammar', 'examples', 'a1-scope'],
            productionNote: '纯测试夹具，未经过人工审核',
          }
        : {
            kind: 'publication',
            contentSnapshot: entrySnapshot(entry),
            humanConfirmed: true,
            rightsPassed: true,
            rightsBasis: '纯测试权限声明，不是实际授权',
            resolvedChecks: [...entry.review.pendingChecks],
          },
  }
}
