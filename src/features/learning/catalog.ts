/// <reference types="vite/client" />

import { formalStudyEntries } from '../../domain/lexicon/catalog'
import demoContent from '../../content/lexicon/demo-fixtures.json'
import { validateLexicon } from '../../domain/lexicon/schema'
import type { LexiconEntry } from '../../domain/lexicon/schema'
import type { LearningScope } from '../../domain/learning/model'
import type { WordLevelMembership } from '../../domain/lexicon/study-levels'
import { levelPreviewFixtures } from './level-preview-fixtures'

// 只在隔离入口使用的候选副本：前缀不能通过正式词条ID规则，不修改源JSON或审核状态。
const demoCatalog = validateLexicon(demoContent)
export const demoLearningFixtures: LexiconEntry[] = (
  demoCatalog.ok ? demoCatalog.entries : []
).map((entry) => ({
  ...structuredClone(entry),
  id: `fixture-${entry.id}`,
  review: {
    status: 'draft',
    pendingChecks: ['隔离开发夹具，未经正式审核，不计入正式学习。'],
  },
}))
// 生产构建和普通演示沿用原夹具。只有本机验收入口加载额外样本。
export const previewStudyLevels =
  import.meta.env.DEV && import.meta.env.VITE_WORTLY_LEVELS_PREVIEW === '1'
const previewPool = previewStudyLevels
  ? [...demoLearningFixtures, ...levelPreviewFixtures()]
  : demoLearningFixtures
const previewMemberships: readonly WordLevelMembership[] = [
  { wordId: 'fixture-wl-0001', level: 'A2' },
]
export function learningLevelMemberships(scope: LearningScope) {
  return scope === 'demo' && previewStudyLevels ? previewMemberships : []
}

export function learningPool(scope: LearningScope): readonly LexiconEntry[] {
  return scope === 'real' ? formalStudyEntries : previewPool
}
