import { describe, it, expect } from 'vitest'
import {
  learningPool,
  demoLearningFixtures,
} from '../../features/learning/catalog'
import {
  applyGenderCommand,
  emptyGenderState,
  genderPool,
  genderStats,
  genderStateSchema,
  trainingQueue,
  weakIds,
} from './model'
import type { Article, GenderState, GenderCommand } from './model'

const at = '2026-11-02T12:00:00.000Z'
const pool = learningPool('real')
function move(s: GenderState, input: Record<string, unknown>) {
  return applyGenderCommand(
    s,
    {
      scope: s.scope,
      expectedRevision: s.revision,
      at,
      sessionId: s.session?.id ?? 'round-1',
      ...input,
    } as GenderCommand,
    pool,
  ).state
}
function round(s: GenderState, id: string, wrong = false) {
  s = move(s, { type: 'start', sessionId: id, mode: 'normal' })
  while (s.session!.phase !== 'complete') {
    const word = pool.find(
      (w) => w.id === s.session!.wordIds[s.session!.index],
    )!
    if (
      word.partOfSpeech !== 'noun' ||
      word.grammar.article.state !== 'provided'
    )
      throw Error('测试词条不满足条件')
    s = move(s, {
      type: 'answer',
      index: s.session!.index,
      selected: wrong
        ? word.grammar.article.value === 'der'
          ? 'das'
          : 'der'
        : word.grammar.article.value,
    })
    s = move(s, { type: 'next', index: s.session!.index })
  }
  return s
}
describe('独立词性专项领域', () => {
  it('正式池102名词，der34/die38/das30；草稿、无冠词、性别冲突和跨模式不进入', () => {
    const nouns = genderPool(pool, 'real')
    expect(nouns).toHaveLength(102)
    for (const [a, n] of [
      ['der', 34],
      ['die', 38],
      ['das', 30],
    ] as const)
      expect(
        nouns.filter(
          (w) =>
            w.grammar.article.state === 'provided' &&
            w.grammar.article.value === a,
        ),
      ).toHaveLength(n)
    const word = nouns[0]!
    const draft = {
      ...structuredClone(word),
      review: { status: 'draft' as const, pendingChecks: ['测试'] },
    }
    const missing = structuredClone(word)
    missing.grammar.article = { state: 'pending-verification', reason: '测试' }
    const conflict = structuredClone(word)
    conflict.grammar.gender = {
      state: 'provided',
      value:
        word.grammar.gender.state === 'provided' &&
        word.grammar.gender.value === 'neuter'
          ? 'feminine'
          : 'neuter',
    }
    expect(
      genderPool([draft, missing, conflict, ...demoLearningFixtures], 'real'),
    ).toEqual([])
    expect(genderPool(pool, 'demo')).toEqual([])
    expect(genderPool(demoLearningFixtures, 'demo')).toHaveLength(4)
  })
  it.each(['der', 'die', 'das'] as const)(
    '%s仅根据可靠字段判定答案，分别累计正确和错误',
    (article) => {
      const word = genderPool(pool, 'real').find(
        (w) =>
          w.grammar.article.state === 'provided' &&
          w.grammar.article.value === article,
      )!
      let s = applyGenderCommand(
        emptyGenderState('real'),
        {
          type: 'start',
          scope: 'real',
          expectedRevision: 0,
          at,
          sessionId: 'single',
          mode: 'normal',
        },
        [word],
      ).state
      s = applyGenderCommand(
        s,
        {
          type: 'answer',
          scope: 'real',
          expectedRevision: s.revision,
          at,
          sessionId: 'single',
          index: 0,
          selected: article,
        },
        [word],
      ).state
      expect(s.events[0]).toMatchObject({
        article,
        selected: article,
        wordId: word.id,
      })
      expect(genderStats(s.events)[word.id]).toMatchObject({
        correct: 1,
        wrong: 0,
        streak: 1,
      })
      s = applyGenderCommand(
        s,
        {
          type: 'next',
          scope: 'real',
          expectedRevision: s.revision,
          at,
          sessionId: 'single',
          index: 0,
        },
        [word],
      ).state
      s = applyGenderCommand(
        s,
        {
          type: 'start',
          scope: 'real',
          expectedRevision: s.revision,
          at,
          sessionId: 'second',
          mode: 'normal',
        },
        [word],
      ).state
      const wrong: Article = article === 'der' ? 'das' : 'der'
      s = applyGenderCommand(
        s,
        {
          type: 'answer',
          scope: 'real',
          expectedRevision: s.revision,
          at,
          sessionId: 'second',
          index: 0,
          selected: wrong,
        },
        [word],
      ).state
      expect(genderStats(s.events)[word.id]).toMatchObject({
        correct: 1,
        wrong: 1,
        streak: 0,
        confusions: { [wrong]: 1 },
      })
    },
  )
  it('同题重复和多页旧版本不增加事件；未回答不能下一题', () => {
    let s = move(emptyGenderState('real'), { type: 'start', mode: 'normal' })
    expect(() => move(s, { type: 'next', index: 0 })).toThrow('请先回答')
    const input = {
      type: 'answer' as const,
      scope: 'real' as const,
      expectedRevision: s.revision,
      at,
      sessionId: s.session!.id,
      index: 0,
      selected: 'das' as const,
    }
    s = applyGenderCommand(s, input, pool).state
    expect(
      applyGenderCommand(s, { ...input, selected: 'der' }, pool),
    ).toMatchObject({ status: 'duplicate', state: s })
    expect(
      applyGenderCommand(
        s,
        {
          type: 'next',
          scope: 'real',
          expectedRevision: 0,
          at,
          sessionId: s.session!.id,
          index: 0,
        },
        pool,
      ).status,
    ).toBe('conflict')
    expect(s.events).toHaveLength(1)
  })
  it('弱项最多70%优先，填充普通词且每轮不重复；两次后续正确降低优先级', () => {
    let s = round(emptyGenderState('real'), 'wrong', true)
    const nouns = genderPool(pool, 'real')
    const weak = trainingQueue(s, nouns, 'weak')
    expect(weak).toHaveLength(10)
    expect(new Set(weak.map((w) => w.id)).size).toBe(10)
    expect(weak.filter((w) => weakIds(s).includes(w.id))).toHaveLength(7)
    expect(weak.some((w) => !weakIds(s).includes(w.id))).toBe(true)
    // 单词每轮只出现一次；这里连续两个真实独立会话成功。
    const first = nouns[0]!,
      id = first.id
    for (const sessionId of ['success-a', 'success-b']) {
      s = applyGenderCommand(
        s,
        {
          type: 'start',
          scope: 'real',
          expectedRevision: s.revision,
          at,
          sessionId,
          mode: 'weak',
        },
        [first],
      ).state
      if (first.grammar.article.state !== 'provided') throw Error('夹具无冠词')
      s = applyGenderCommand(
        s,
        {
          type: 'answer',
          scope: 'real',
          expectedRevision: s.revision,
          at,
          sessionId,
          index: 0,
          selected: first.grammar.article.value,
        },
        [first],
      ).state
      if (sessionId === 'success-a') expect(weakIds(s)).toContain(id)
      s = applyGenderCommand(
        s,
        {
          type: 'next',
          scope: 'real',
          expectedRevision: s.revision,
          at,
          sessionId,
          index: 0,
        },
        [first],
      ).state
    }
    expect(weakIds(s)).not.toContain(id)
    expect(genderStats(s.events)[id]!.wrong).toBe(1)
  })
  it('空弱项、损坏队列、重复事件明确拒绝', () => {
    const empty = emptyGenderState('real')
    expect(trainingQueue(empty, genderPool(pool, 'real'), 'weak')).toEqual([])
    expect(() => move(empty, { type: 'start', mode: 'weak' })).toThrow('暂无')
    let s = move(empty, { type: 'start', mode: 'normal' })
    s = move(s, { type: 'answer', index: 0, selected: 'das' })
    const duplicate = structuredClone(s)
    duplicate.events.push(duplicate.events[0]!)
    expect(genderStateSchema.safeParse(duplicate).success).toBe(false)
    s.session!.wordIds.push(s.session!.wordIds[0]!)
    expect(genderStateSchema.safeParse(s).success).toBe(false)
  })
})
