import { describe, it, expect } from 'vitest'
import { createEmptyCard, fsrs, Rating, State } from 'ts-fsrs'
import { applyLearningCommand } from '../learning/engine'
import { emptyLearningState, learningStateSchema } from '../learning/model'
import type { LearningState } from '../learning/model'
import type { LexiconEntry } from '../lexicon/schema'
import { previewEntries } from '../lexicon/catalog'
import {
  scheduleReview,
  initialMemoryCard,
  storeCard,
  restoreCard,
  ratingPreview,
} from './fsrs'
import {
  dueCards,
  reviewSummary,
  recommendedFlow,
  dayAtOffset,
} from './queries'
import {
  ensureMemoryCards,
  noteDimensionResult,
  weaknessTargets,
} from './state'
import {
  testNow,
  reviewFixture,
  reviewCommand,
} from '../../../tests/review-fixture'

const move = (
  state: LearningState,
  pool: readonly LexiconEntry[],
  payload: Record<string, unknown>,
  now = testNow,
) => applyLearningCommand(state, reviewCommand(state, payload, now), pool)
function finishWeak(
  state: LearningState,
  pool: readonly LexiconEntry[],
  wrong = false,
) {
  for (let guard = 0; guard < 50; guard++) {
    const session = state.reinforcementSession!
    if (session.phase === 'complete') return state
    state = move(
      state,
      pool,
      session.phase === 'question'
        ? {
            type: 'reinforcement-answer',
            choiceKey: wrong
              ? session.question!.choices.find(
                  (c) => c.key !== session.question!.correctKey,
                )!.key
              : session.question!.correctKey,
          }
        : { type: 'reinforcement-next' },
    )
  }
  throw Error('强化没有在有限步骤内结束')
}
describe('实际FSRS卡片与精确调度', () => {
  it('暂停复习可继续新词，之后恢复原步骤，不丢卡或重复评分', () => {
    const { state: initial, pool } = reviewFixture()
    let state = move(initial, pool, { type: 'start-review' })
    state = move(state, pool, { type: 'review-flip' })
    const saved = structuredClone(state.reviewSession!)
    state = move(state, pool, { type: 'review-pause' })
    expect(() =>
      move(state, pool, { type: 'review-rate', rating: 'Good' }),
    ).toThrow('暂停')
    state = move(state, pool, { type: 'start' })
    expect(state.reviewSession!.paused).toBe(true)
    expect(state.reviewLogs).toHaveLength(0)
    for (
      let guard = 0;
      guard < 150 && state.session!.phase !== 'complete';
      guard++
    ) {
      if (state.session!.phase === 'introduce') {
        state = move(state, pool, { type: 'flip' })
        state = move(state, pool, { type: 'quiz' })
      } else if (state.session!.phase === 'question')
        state = move(state, pool, {
          type: 'answer',
          choiceKey: state.session!.question!.correctKey,
        })
      else state = move(state, pool, { type: 'next' })
    }
    expect(state.session!.phase).toBe('complete')
    state = move(state, pool, { type: 'start-review' })
    expect(state.reviewSession).toMatchObject({
      id: saved.id,
      phase: saved.phase,
      wordIds: saved.wordIds,
      index: saved.index,
      paused: false,
    })
    state = move(state, pool, { type: 'review-rate', rating: 'Good' })
    expect(state.reviewLogs).toHaveLength(1)
  })
  it('新词日目标达到后不再推荐未分配新词，转向弱项', () => {
    const { state, pool } = reviewFixture('demo', 5)
    state.goal = 5
    for (const memory of Object.values(state.memoryCards))
      memory.card = scheduleReview(memory.card, testNow, 'Good').card
    noteDimensionResult(
      state,
      pool[0]!.id,
      'gender',
      false,
      'old',
      testNow.toISOString(),
    )
    expect(recommendedFlow(state, pool, testNow)).toBe('reinforce')
  })
  it('使用5.4.2完整字段，与官方库输出相同，Again/Hard/Good产生不同结果', () => {
    const initial = initialMemoryCard(testNow.toISOString())
    expect(initial).toEqual(storeCard(createEmptyCard(testNow)))
    const direct = fsrs({ enable_fuzz: false })
    const due = new Set<string>()
    for (const rating of ['Again', 'Hard', 'Good'] as const) {
      const result = scheduleReview(initial, testNow, rating)
      expect(result.card).toEqual(
        storeCard(
          direct.next(createEmptyCard(testNow), testNow, Rating[rating]).card,
        ),
      )
      expect(restoreCard(result.card).last_review).toEqual(testNow)
      expect(result.log).toHaveProperty('last_elapsed_days')
      due.add(result.card.due)
    }
    expect(due.size).toBe(3)
    expect(ratingPreview(initial, testNow).Again).toBe(
      scheduleReview(initial, testNow, 'Again').card.due,
    )
  })
  it('真实长期状态经过多轮Good进入Review，再Again记录lapse，不是固定间隔', () => {
    let card = initialMemoryCard(testNow.toISOString())
    for (let i = 0; i < 4; i++)
      card = scheduleReview(card, new Date(card.due), 'Good').card
    expect(card.state).toBe(State.Review)
    expect(card.reps).toBe(4)
    expect(card.stability).toBeGreaterThan(0)
    const failed = scheduleReview(card, new Date(card.due), 'Again').card
    expect(failed.lapses).toBe(card.lapses + 1)
    expect(failed.reps).toBe(5)
    expect(failed.state).toBe(State.Relearning)
  })
  it('首次完成仅初始化New卡且幂等，不补造历史评分', () => {
    const { state, pool } = reviewFixture()
    expect(ensureMemoryCards(state, pool)).toBe(state)
    expect(state.memoryCards[pool[0]!.id]!.card).toMatchObject({
      state: State.New,
      reps: 0,
      lapses: 0,
      stability: 0,
    })
    expect(state.reviewLogs).toEqual([])
    expect(Object.keys(state.memoryCards)).toHaveLength(3)
  })
  it('回忆/翻面不评分，翻面后才接受一次评级，旧步骤不能评分下一词', () => {
    const { state: initial, pool } = reviewFixture()
    let state = move(initial, pool, { type: 'start-review' })
    const first = state.reviewSession!.wordIds[0]!
    expect(() =>
      move(state, pool, { type: 'review-rate', rating: 'Good' }),
    ).toThrow('翻面')
    state = move(state, pool, { type: 'review-flip' })
    expect(state.reviewLogs).toHaveLength(0)
    const old = reviewCommand(state, { type: 'review-rate', rating: 'Good' })
    state = applyLearningCommand(state, old, pool)
    expect(state.memoryCards[first]!.card.reps).toBe(1)
    expect(state.reviewLogs).toHaveLength(1)
    expect(() =>
      applyLearningCommand(
        state,
        { ...old, expectedRevision: state.revision },
        pool,
      ),
    ).toThrow('步骤已变化')
    state = move(state, pool, { type: 'review-next' })
    expect(() =>
      applyLearningCommand(
        state,
        { ...old, expectedRevision: state.revision },
        pool,
      ),
    ).toThrow('步骤已变化')
    expect(state.reviewLogs).toHaveLength(1)
  })
  it('due按毫秒比较，不把整天当成到期；当地日期、跨时区单独处理', () => {
    const { state, pool } = reviewFixture()
    const due = Date.parse(state.memoryCards[pool[0]!.id]!.card.due)
    expect(dueCards(state, pool, new Date(due - 1))).toHaveLength(0)
    expect(dueCards(state, pool, new Date(due))).toHaveLength(3)
    expect(dayAtOffset('2026-10-20T23:30:00Z', -120)).toBe('2026-10-21')
    expect(dayAtOffset('2026-10-20T00:30:00Z', 480)).toBe('2026-10-19')
    expect(reviewSummary(state, pool, testNow, '2026-10-20')).toMatchObject({
      due: 3,
      suggested: 10,
    })
  })
  it('跨天恢复原会话，评级保存实际当地日期；系统时间倒退拒绝写入', () => {
    const { state: initial, pool } = reviewFixture()
    let state = move(initial, pool, { type: 'start-review' })
    state = move(state, pool, { type: 'review-flip' })
    const tomorrow = new Date('2026-10-21T10:00:00Z')
    state = move(state, pool, { type: 'review-rate', rating: 'Hard' }, tomorrow)
    expect(state.reviewLogs[0]!.day).toBe('2026-10-21')
    expect(state.reviewLogs[0]!.log.review).toBe(tomorrow.toISOString())
    expect(() => move(state, pool, { type: 'review-next' }, testNow)).toThrow(
      '系统时间早于',
    )
    expect(() =>
      applyLearningCommand(
        state,
        {
          ...reviewCommand(state, { type: 'review-next' }, tomorrow),
          day: '2000-01-01',
        },
        pool,
      ),
    ).toThrow('本地日期')
  })
  it('默认按到期、首次学习、弱项推荐，允许明确绕过积压开始新词', () => {
    const { state, pool } = reviewFixture()
    expect(recommendedFlow(state, pool, testNow)).toBe('review')
    const newWords = move(state, pool, { type: 'start' })
    expect(newWords.session!.wordIds).toHaveLength(5)
    expect(newWords.reviewLogs).toEqual([])
    expect(recommendedFlow(newWords, pool, testNow)).toBe('learn')
    const review = move(state, pool, { type: 'start-review' })
    expect(() => move(review, pool, { type: 'start' })).toThrow('未完成')
  })
  it('正式不使用draft和夹具，演示不能修改系统或正式时钟', () => {
    const real = emptyLearningState('real')
    expect(move(real, previewEntries, { type: 'start-review' })).toBe(real)
    expect(ensureMemoryCards(real, previewEntries)).toBe(real)
    expect(() =>
      move(real, previewEntries, { type: 'demo-advance-time' }),
    ).toThrow('仅隔离演示')
    const { state, pool } = reviewFixture()
    expect(move(state, pool, { type: 'demo-advance-time' }).demoOffsetMs).toBe(
      86400000,
    )
    expect(state.demoOffsetMs).toBe(0)
  })
  it('卡片版本变化保留原状态并拒绝继续，不重复初始化', () => {
    const { state, pool } = reviewFixture()
    const active = move(state, pool, { type: 'start-review' })
    const changed = structuredClone(pool)
    changed[0]!.contentVersion = '9.0.0'
    expect(() => move(active, changed, { type: 'review-flip' })).toThrow(
      '原会话仍保留',
    )
    expect(ensureMemoryCards(state, changed)).toBe(state)
  })
  it('异常长期卡字段、重复日志和不一致卡片身份不能通过Schema', () => {
    const { state, pool } = reviewFixture()
    const malformed = structuredClone(state)
    malformed.memoryCards[pool[0]!.id]!.card.due = 'not-a-date'
    expect(learningStateSchema.safeParse(malformed).success).toBe(false)
    const mismatched = structuredClone(state)
    mismatched.memoryCards[pool[0]!.id]!.wordId = 'fixture-wrong'
    expect(learningStateSchema.safeParse(mismatched).success).toBe(false)
  })
})
describe('独立维度的有限强化', () => {
  it('同会话成功最多计一次，至少两个后续独立会话才解除；新错误重新开始', () => {
    const { state, pool } = reviewFixture()
    const id = pool[0]!.id
    noteDimensionResult(
      state,
      id,
      'gender',
      false,
      'original',
      testNow.toISOString(),
    )
    noteDimensionResult(
      state,
      id,
      'gender',
      true,
      'original',
      testNow.toISOString(),
    )
    expect(state.weakness[id]!.gender!.successSessionIds).toHaveLength(0)
    for (let i = 0; i < 3; i++)
      noteDimensionResult(
        state,
        id,
        'gender',
        true,
        'later-1',
        testNow.toISOString(),
      )
    expect(state.weakness[id]!.gender).toMatchObject({
      active: true,
      successSessionIds: ['later-1'],
    })
    noteDimensionResult(
      state,
      id,
      'gender',
      true,
      'later-2',
      testNow.toISOString(),
    )
    expect(state.weakness[id]!.gender!.active).toBe(false)
    noteDimensionResult(
      state,
      id,
      'gender',
      false,
      'new-error',
      testNow.toISOString(),
    )
    expect(state.weakness[id]!.gender).toMatchObject({
      active: true,
      successSessionIds: [],
    })
  })
  it('只针对错误维度出题，两轮强化独立成功解除，FSRS与日志不受影响', () => {
    const { state: initial, pool } = reviewFixture()
    const id = pool[0]!.id
    noteDimensionResult(
      initial,
      id,
      'gender',
      false,
      'old-session',
      testNow.toISOString(),
    )
    const cards = structuredClone(initial.memoryCards)
    let state = move(initial, pool, { type: 'start-reinforcement' })
    expect(state.reinforcementSession!.question!.dimension).toBe('gender')
    state = finishWeak(state, pool)
    expect(state.weakness[id]!.gender!.active).toBe(true)
    state = finishWeak(move(state, pool, { type: 'start-reinforcement' }), pool)
    expect(state.weakness[id]!.gender!.active).toBe(false)
    expect(state.memoryCards).toEqual(cards)
    expect(state.reviewLogs).toEqual([])
  })
  it('Good或Again整体回忆评分不会清除或重复计分薄弱维度', () => {
    const { state: initial, pool } = reviewFixture()
    noteDimensionResult(
      initial,
      pool[0]!.id,
      'gender',
      false,
      'old',
      testNow.toISOString(),
    )
    let state = move(initial, pool, { type: 'start-review' })
    state = move(state, pool, { type: 'review-flip' })
    state = move(state, pool, { type: 'review-rate', rating: 'Good' })
    expect(state.weakness).toEqual(initial.weakness)
    expect(state.progress).toEqual(initial.progress)
  })
  it('错误强化有限重试，间隔不足不即时循环，待核复数不会出题', () => {
    const { state, pool } = reviewFixture('demo', 5)
    for (const word of pool.slice(0, 5))
      noteDimensionResult(
        state,
        word.id,
        'meaning',
        false,
        'old',
        testNow.toISOString(),
      )
    noteDimensionResult(
      state,
      pool[3]!.id,
      'plural',
      false,
      'old',
      testNow.toISOString(),
    )
    expect(
      weaknessTargets(state, pool).some(
        (t) => t.wordId === pool[3]!.id && t.dimension === 'plural',
      ),
    ).toBe(false)
    const finished = finishWeak(
      move(state, pool, { type: 'start-reinforcement' }),
      pool,
      true,
    )
    expect(finished.reinforcementSession!.tasks.length).toBeLessThanOrEqual(7)
    expect(finished.reinforcementSession!.extraUsed).toBeLessThanOrEqual(2)
    expect(finished.reinforcementSession!.deferred).toBeGreaterThan(0)
    expect(finished.reviewLogs).toHaveLength(0)
  })
})
