import { previewEntries, publishedLexicon } from '../../domain/lexicon/catalog'
import type { LexiconEntry } from '../../domain/lexicon/schema'
import type { LearningScope } from '../../domain/learning/model'

// 只在隔离入口使用的候选副本：前缀不能通过正式词条ID规则，不修改源JSON或审核状态。
export const demoLearningFixtures: LexiconEntry[] = previewEntries
  .slice(0, 10)
  .map((entry) => ({
    ...structuredClone(entry),
    id: `fixture-${entry.id}`,
    review: {
      status: 'draft',
      pendingChecks: ['隔离开发夹具，未经正式审核，不计入正式学习。'],
    },
  }))
export function learningPool(scope: LearningScope): readonly LexiconEntry[] {
  return scope === 'real' ? publishedLexicon : demoLearningFixtures
}
