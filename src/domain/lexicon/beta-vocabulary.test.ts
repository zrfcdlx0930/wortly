import { describe, expect, it } from 'vitest'
import { buildBetaVocabulary } from '../../content/lexicon/production/beta-vocabulary'
import { publishedLexicon } from './catalog'
import { eligiblePool } from '../learning/catalog-policy'
import { applyLearningCommand, dailyPlan } from '../learning/engine'
import { createBackup, defaultPreferences, parseBackup } from '../backup/model'
import { emptyLearningState } from '../learning/model'
import { wordsAtLevel } from './study-levels'
import { demoLearningFixtures } from '../../features/learning/catalog'

const { entries, byLevel } = buildBetaVocabulary(publishedLexicon)

describe('Beta 1 四级词库', () => {
  it('四级完整可学习，新增词条不会进入演示池', () => {
    expect(byLevel).toEqual({ A1: 650, A2: 650, B1: 1100, B2: 1600 })
    expect(new Set(entries.map(({ id }) => id)).size).toBe(4000)
    expect(eligiblePool(entries, 'real')).toHaveLength(4000)
    expect(eligiblePool(entries, 'demo')).toEqual([])
    expect(eligiblePool([...entries, ...demoLearningFixtures], 'demo')).toEqual(
      demoLearningFixtures,
    )
    const b2 = wordsAtLevel(entries, 'B2')
    const plan = dailyPlan(emptyLearningState('real'), b2, '2026-12-07')
    expect(plan.wordIds.length).toBeGreaterThan(0)
    expect(plan.wordIds).toEqual(b2.slice(0, plan.goal).map(({ id }) => id))
    expect(plan.wordIds.every((id) => id.startsWith('wl-'))).toBe(true)
  })

  it('保留旧词身份、顺序、题目字段及原发布状态，并展示两条例句', () => {
    const old = entries.slice(0, 200)
    expect(old.map(({ id }) => id)).toEqual(
      publishedLexicon.map(({ id }) => id),
    )
    old.forEach((entry, index) => {
      const original = publishedLexicon[index]!
      expect(entry).toMatchObject({
        contentVersion: original.contentVersion,
        grammar: original.grammar,
        meaningsZh: original.meaningsZh,
        review: original.review,
      })
      expect(entry.examples[0]).toEqual(original.examples[0])
    })
    expect(entries.every(({ examples }) => examples.length === 2)).toBe(true)
    expect(
      entries
        .slice(200)
        .every(
          (entry) => entry.betaApproved && entry.review.status === 'draft',
        ),
    ).toBe(true)
  })
  it('恢复含 B2 新词的在途会话，并保留词条版本', () => {
    const at = '2026-12-07T01:00:00Z'
    const state = applyLearningCommand(
      emptyLearningState('real'),
      {
        type: 'start',
        id: 'start-local-candidate-test',
        sessionId: 'b2-local-candidate-test',
        scope: 'real',
        expectedRevision: 0,
        at,
        day: '2026-12-07',
      },
      entries,
      'B2',
    )
    const backup = createBackup(
      {
        state,
        events: [],
        preferences: defaultPreferences(),
        selectedLevel: 'B2',
      },
      entries,
      new Date(at),
    )
    const restored = parseBackup(JSON.stringify(backup), 'real', entries)
    expect(restored.warnings).toEqual([])
    expect(restored.backup.payload.state.session).toEqual(state.session)
    expect(() =>
      parseBackup(JSON.stringify(backup), 'real', publishedLexicon),
    ).toThrow('未知或跨模式词条')
  })
})
