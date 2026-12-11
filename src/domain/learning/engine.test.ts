import { describe, expect, it } from 'vitest'
import { previewEntries } from '../lexicon/catalog'
import {
  applyLearningCommand,
  dailyPlan,
  dimensionTotals,
  eligiblePool,
  learningStats,
} from './engine'
import { emptyLearningState, learningStateSchema } from './model'
import type { LearningCommand, LearningState } from './model'
import { mandatoryDimensions } from './questions'
import {
  demoLearningFixtures,
  learningPool,
} from '../../features/learning/catalog'
import type { LexiconEntry } from '../lexicon/schema'

// 仅内存中的发布态结构夹具；没有真实审核、没有写回词库或人工记录。
export const publishedTestPool: LexiconEntry[] = previewEntries
  .slice(0, 10)
  .map((entry, index) => ({
    ...structuredClone(entry),
    id: `wl-${9001 + index}`,
    review: { status: 'published', pendingChecks: [] },
  }))
let eventSerial = 0
function command(
  state: LearningState,
  payload: Record<string, unknown>,
  day = '2026-10-20',
): LearningCommand {
  return {
    id: `test-event-${++eventSerial}`,
    scope: state.scope,
    expectedRevision: state.revision,
    at: `${day}T09:00:00Z`,
    day,
    ...payload,
  } as LearningCommand
}
function move(
  state: LearningState,
  payload: Record<string, unknown>,
  pool = publishedTestPool,
  day?: string,
) {
  return applyLearningCommand(state, command(state, payload, day), pool)
}
export function finishTestGroup(
  initial: LearningState,
  pool: readonly LexiconEntry[] = publishedTestPool,
  wrong?: (state: LearningState) => boolean,
) {
  let state = initial
  for (
    let guard = 0;
    guard < 150 && state.session?.phase !== 'complete';
    guard++
  ) {
    const phase = state.session!.phase
    if (phase === 'introduce') {
      state = move(state, { type: 'flip' }, [...pool])
      state = move(state, { type: 'quiz' }, [...pool])
    } else if (phase === 'question') {
      const question = state.session!.question!
      const choice = wrong?.(state)
        ? question.choices.find((item) => item.key !== question.correctKey)!.key
        : question.correctKey
      state = move(state, { type: 'answer', choiceKey: choice }, [...pool])
    } else state = move(state, { type: 'next' }, [...pool])
  }
  expect(state.session?.phase).toBe('complete')
  return state
}
describe('阶段03学习计划和纯领域状态机', () => {
  it('直接检测只绕过翻卡，不提前完成、不初始化FSRS；正常测验仍要求翻卡', () => {
    const start = move(emptyLearningState('real'), {
      type: 'start',
      sessionId: 'direct-a',
    })
    expect(() => move(start, { type: 'quiz' })).toThrow('先回想并翻卡')
    expect(() => move(start, { type: 'quiz', direct: false })).toThrow(
      '先回想并翻卡',
    )
    const direct = move(start, { type: 'quiz', direct: true })
    const normal = move(move(start, { type: 'flip' }), { type: 'quiz' })
    expect(direct.session!.phase).toBe('question')
    expect(direct.session!.question!.dimension).toBe(
      normal.session!.question!.dimension,
    )
    expect(
      direct.session!.question!.choices.map((c) => c.label).sort(),
    ).toEqual(normal.session!.question!.choices.map((c) => c.label).sort())
    expect(direct.session!.hasRevealed).toBe(false)
    expect(direct.session!.back).toBe(false)
    expect(direct.progress).toEqual(start.progress)
    expect(direct.memoryCards).toEqual({})
    expect(direct.reviewLogs).toEqual([])
    expect(() => move(direct, { type: 'quiz', direct: true })).toThrow(
      '先回想并翻卡',
    )
    learningStateSchema.parse(direct)
  })

  it('快速检测完成全部必测题才记首次完成，只建立一份New卡且不提交FSRS评分', () => {
    let state = move(emptyLearningState('real'), {
      type: 'start',
      sessionId: 'direct-b',
    })
    const id = state.session!.task.wordId
    state = move(state, { type: 'quiz', direct: true })
    state = move(state, {
      type: 'answer',
      choiceKey: state.session!.question!.correctKey,
    })
    expect(learningStats(state, '2026-10-20').learned).toBe(0)
    state = move(state, { type: 'next' })
    expect(state.session!.question!.dimension).toBe('gender')
    state = move(state, {
      type: 'answer',
      choiceKey: state.session!.question!.correctKey,
    })
    expect(state.memoryCards[id]).toBeUndefined()
    state = move(state, { type: 'next' })
    expect(learningStats(state, '2026-10-20').learned).toBe(1)
    expect(dimensionTotals(state).meaning).toMatchObject({
      attempts: 1,
      correct: 1,
    })
    expect(dimensionTotals(state).gender).toMatchObject({
      attempts: 1,
      correct: 1,
    })
    expect(Object.keys(state.memoryCards)).toEqual([id])
    expect(state.memoryCards[id]!.card).toMatchObject({
      reps: 0,
      state: 0,
      lapses: 0,
    })
    expect(state.reviewLogs).toEqual([])
    const completed = finishTestGroup(state)
    expect(Object.keys(completed.memoryCards)).toHaveLength(5)
    expect(completed.reviewLogs).toEqual([])
    expect(completed.progress[id]!.firstCompletedAt).toBe(
      state.progress[id]!.firstCompletedAt,
    )
  })

  it('正式入口加载200已发布词，仍拒绝草稿副本和演示夹具', () => {
    const draftPool = previewEntries.map((entry) => ({
      ...entry,
      review: { status: 'draft' as const, pendingChecks: ['负向测试夹具'] },
    }))
    expect(learningPool('real')).toHaveLength(200)
    expect(eligiblePool(previewEntries, 'real')).toHaveLength(200)
    expect(eligiblePool(draftPool, 'real')).toEqual([])
    expect(eligiblePool(demoLearningFixtures, 'real')).toEqual([])
    expect(
      move(
        emptyLearningState('real'),
        { type: 'start', sessionId: 'empty' },
        draftPool,
      ).session,
    ).toBeNull()
    expect(
      demoLearningFixtures.every(
        (entry) =>
          entry.id.startsWith('fixture-') && entry.review.status === 'draft',
      ),
    ).toBe(true)
  })
  it('默认10词，每组5词，先翻面核对才可进入测验', () => {
    const state = emptyLearningState('real')
    expect(
      dailyPlan(state, publishedTestPool, '2026-10-20').wordIds,
    ).toHaveLength(10)
    const session = move(state, { type: 'start', sessionId: 'group-a' })
    expect(session.session?.wordIds).toHaveLength(5)
    expect(() => move(session, { type: 'quiz' })).toThrow('先回想并翻卡')
    const quiz = move(move(session, { type: 'flip' }), { type: 'quiz' })
    expect(quiz.session?.question?.dimension).toBe('meaning')
    expect(state.session).toBeNull()
  })
  it('名词词义正确但性别错误分别记录，首次完成不等于长期掌握', () => {
    let state = move(emptyLearningState('real'), {
      type: 'start',
      sessionId: 'group-b',
    })
    state = move(move(state, { type: 'flip' }), { type: 'quiz' })
    state = move(state, {
      type: 'answer',
      choiceKey: state.session!.question!.correctKey,
    })
    expect(learningStats(state, '2026-10-20').learned).toBe(0)
    state = move(state, { type: 'next' })
    expect(state.session!.question!.dimension).toBe('gender')
    const wrong = state.session!.question!.choices.find(
      (item) => item.key !== state.session!.question!.correctKey,
    )!
    state = move(state, { type: 'answer', choiceKey: wrong.key })
    expect(state.session!.feedback!.correct).toBe(false)
    expect(state.session!.feedback!.correctLabel).toBe('der（阳性）')
    state = move(state, { type: 'next' })
    expect(dimensionTotals(state).meaning).toMatchObject({
      correct: 1,
      wrong: 0,
    })
    expect(dimensionTotals(state).gender).toMatchObject({
      correct: 0,
      wrong: 1,
    })
    expect(learningStats(state, '2026-10-20')).toMatchObject({
      learned: 1,
      newWords: 1,
      reviews: 0,
    })
    expect(Object.values(state.progress)[0]).not.toHaveProperty('mastered')
  })
  it('错题在至少两张不同的其他词卡后重练，每组额外卡不超过2张', () => {
    const initial = move(emptyLearningState('real'), {
      type: 'start',
      sessionId: 'retry',
    })
    let retriedAfter = false
    const state = finishTestGroup(initial, publishedTestPool, (current) => {
      const session = current.session!
      if (session.task.kind === 'retry') {
        const first = session.history.indexOf(session.task.wordId)
        const between = new Set(
          session.history
            .slice(first + 1, -1)
            .filter((id) => id !== session.task.wordId),
        )
        expect(between.size).toBeGreaterThanOrEqual(2)
        retriedAfter = true
      }
      return (
        session.task.kind === 'initial' &&
        session.task.wordId === 'wl-9001' &&
        session.question?.dimension === 'gender'
      )
    })
    expect(retriedAfter).toBe(true)
    expect(state.session!.extraUsed).toBeLessThanOrEqual(2)
    expect(dimensionTotals(state).gender.retryAttempts).toBe(1)
    expect(learningStats(state, '2026-10-20').learned).toBe(5)
  })
  it('末尾错误不强行立即重复，错误和未重练提示仍保留', () => {
    const state = finishTestGroup(
      move(emptyLearningState('real'), { type: 'start', sessionId: 'late' }),
      publishedTestPool,
      (current) => current.session!.task.wordId === 'wl-9005',
    )
    expect(state.session!.deferredMistakes).toBeGreaterThan(0)
    expect(dimensionTotals(state).meaning.wrong).toBeGreaterThan(0)
    expect(state.session!.extraUsed).toBeLessThanOrEqual(2)
  })
  it('同一名词两个维度错误优先重练，不被可选复数抽查抢占额度', () => {
    const state = finishTestGroup(
      move(emptyLearningState('real'), {
        type: 'start',
        sessionId: 'two-errors',
      }),
      publishedTestPool,
      (current) =>
        current.session!.task.kind === 'initial' &&
        current.session!.task.wordId === 'wl-9001',
    )
    expect(state.progress['wl-9001']!.dimensions.meaning!.retryAttempts).toBe(1)
    expect(state.progress['wl-9001']!.dimensions.gender!.retryAttempts).toBe(1)
    expect(state.session!.extraUsed).toBe(2)
  })
  it('靠后错误保留重练额度，利用后续词卡间隔后再重练', () => {
    const state = finishTestGroup(
      move(emptyLearningState('real'), {
        type: 'start',
        sessionId: 'late-retry',
      }),
      publishedTestPool,
      (current) =>
        current.session!.task.kind === 'initial' &&
        current.session!.task.wordId === 'wl-9004' &&
        current.session!.question?.dimension === 'meaning',
    )
    expect(state.progress['wl-9004']!.dimensions.meaning!.retryAttempts).toBe(1)
    expect(state.session!.extraUsed).toBeLessThanOrEqual(2)
    expect(state.session!.deferredMistakes).toBe(0)
  })
  it('复数后续抽查不测试Wasser待核形式，其他词性按实际字段测验', () => {
    expect(mandatoryDimensions(publishedTestPool[4]!)).toEqual([
      'meaning',
      'present',
    ])
    expect(mandatoryDimensions(publishedTestPool[6]!)).toEqual(['meaning'])
    expect(mandatoryDimensions(publishedTestPool[8]!)).toEqual([
      'meaning',
      'case',
    ])
    const initial = move(
      emptyLearningState('demo'),
      { type: 'start', sessionId: 'demo-plural' },
      demoLearningFixtures,
    )
    let pluralChecks = 0
    finishTestGroup(initial, demoLearningFixtures, (state) => {
      if (state.session?.question?.dimension === 'plural') {
        expect(state.session.task.wordId).not.toBe('fixture-wl-0004')
        pluralChecks++
      }
      return false
    })
    expect(pluralChecks).toBeGreaterThan(0)
  })
  it('目标切换保留已经开始的小组，不足目标时不补造词条', () => {
    let state = move(emptyLearningState('real'), {
      type: 'start',
      sessionId: 'goal',
    })
    const assigned = state.session!.wordIds
    state = move(state, { type: 'set-goal', goal: 5 })
    expect(state.goal).toBe(5)
    expect(state.session!.wordIds).toEqual(assigned)
    expect(state.plans['2026-10-20']!.wordIds).toHaveLength(5)
    state = finishTestGroup(state)
    expect(move(state, { type: 'start', sessionId: 'no-more' })).toBe(state)
    state = move(state, { type: 'set-goal', goal: 20 })
    expect(state.plans['2026-10-20']!.wordIds).toHaveLength(10)
  })
  it('每天可安排 100 个不同的新词，单组仍最多 5 词', () => {
    const day = '2026-10-20'
    const pool = previewEntries.slice(0, 120)
    let state = move(
      emptyLearningState('real'),
      { type: 'start', sessionId: 'first' },
      pool,
    )
    const first = state.session!.wordIds
    state = move(state, { type: 'set-goal', goal: 100 }, pool)
    expect(state.session!.wordIds).toEqual(first)
    expect(new Set(state.plans[day]!.wordIds).size).toBe(100)
    expect(learningStateSchema.parse(state).plans[day]!.goal).toBe(100)
    state = finishTestGroup(state, pool)
    state = move(state, { type: 'start', sessionId: 'second' }, pool)
    expect(state.session!.wordIds).toHaveLength(5)
    expect(state.session!.wordIds.some((id) => first.includes(id))).toBe(false)
  })
  it('旧步骤和跨模式命令拒绝计分，词库版本变更不清空会话', () => {
    const state = move(emptyLearningState('real'), {
      type: 'start',
      sessionId: 'safe',
    })
    expect(() =>
      applyLearningCommand(
        state,
        { ...command(state, { type: 'flip' }), expectedRevision: 0 },
        publishedTestPool,
      ),
    ).toThrow('其他页面')
    expect(() =>
      applyLearningCommand(
        state,
        { ...command(state, { type: 'flip' }), scope: 'demo' },
        publishedTestPool,
      ),
    ).toThrow('命名空间')
    const changed = structuredClone(publishedTestPool)
    changed[0]!.contentVersion = '9.0.0'
    expect(() => move(state, { type: 'flip' }, changed)).toThrow('原会话仍保留')
    expect(state.session!.id).toBe('safe')
    expect(learningStateSchema.safeParse(state).success).toBe(true)
  })
  it('跨日继续旧会话，首次完成计入实际完成当天', () => {
    let state = move(emptyLearningState('real'), {
      type: 'start',
      sessionId: 'midnight',
    })
    state = move(move(state, { type: 'flip' }), { type: 'quiz' })
    state = move(state, {
      type: 'answer',
      choiceKey: state.session!.question!.correctKey,
    })
    state = move(state, { type: 'next' })
    state = move(
      state,
      { type: 'answer', choiceKey: state.session!.question!.correctKey },
      publishedTestPool,
      '2026-10-21',
    )
    state = move(state, { type: 'next' }, publishedTestPool, '2026-10-21')
    expect(learningStats(state, '2026-10-20').newWords).toBe(0)
    expect(learningStats(state, '2026-10-21').newWords).toBe(1)
  })
})
