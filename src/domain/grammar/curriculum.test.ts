import { describe, expect, it } from 'vitest'
import {
  curriculumLevels,
  curriculumPoints,
  grammarCurriculum,
  levelPlan,
} from '../../content/grammar/curriculum'
import { grammarCurriculumPilot } from '../../content/grammar/curriculum-pilot'
import { nounGenderPractice } from '../../content/grammar/noun-gender'
import { grammarPilot } from '../../content/grammar/pilot'
import { parseGrammarCatalog } from './catalog'
import { deepPractice } from '../../content/grammar/deep-practice'
import {
  applyGrammar,
  assertGrammarProgress,
  emptyGrammar,
  practiceRoundSizes,
} from './progress'
import { gradeGrammar } from './grading'
import { grammarCatalogs } from './library'

describe('V3-04 课程目录和隔离样本', () => {
  it('八个模块与四级映射稳定，具备可定位的教材章节', () => {
    expect(grammarCurriculum).toHaveLength(8)
    expect(curriculumPoints).toHaveLength(70)
    expect(new Set(curriculumPoints.map(({ id }) => id)).size).toBe(70)
    expect(
      curriculumLevels.map(
        (level) =>
          curriculumPoints.filter((item) => item.level === level).length,
      ),
    ).toEqual([20, 18, 21, 11])
    for (const point of curriculumPoints) {
      expect(point.chapters.length).toBeGreaterThan(0)
      expect(
        point.chapters.every((n) => Number.isInteger(n) && n >= 1 && n <= 63),
      ).toBe(true)
    }
    const standalone = curriculumPoints.filter(({ id }) => id !== 'noun-gender')
    expect(
      standalone.reduce(
        (sum, { level }) => sum + levelPlan[level].questions[0],
        0,
      ),
    ).toBe(616)
    expect(
      standalone.reduce(
        (sum, { level }) => sum + levelPlan[level].questions[1],
        0,
      ),
    ).toBe(776)
  })

  it('正式目录保持独立，旧题目与已验收讲解继续可用', () => {
    const demo = grammarCatalogs.demo
    expect(grammarCatalogs.real.questions).toEqual([])
    expect(grammarCatalogs.real.points).toEqual([])
    expect(demo.points.length).toBeGreaterThanOrEqual(7)
    expect(demo.questions.slice(0, 62)).toEqual([
      ...grammarPilot.questions,
      ...grammarCurriculumPilot.questions,
      ...deepPractice,
      ...nounGenderPractice,
    ])
    expect(
      demo.questions.filter(
        ({ primaryPointId }) => primaryPointId === 'noun-gender',
      ),
    ).toHaveLength(10)
    expect(demo.points.find(({ id }) => id === 'noun-gender')).toMatchObject({
      level: 'A1',
      moduleId: 'nouns',
      sourceRefs: expect.arrayContaining(['dreyer-schmitt-cn-2001-sec-3']),
    })
    expect(grammarCurriculumPilot.points.map(({ level }) => level)).toEqual(
      curriculumLevels,
    )
    for (const sample of grammarCurriculumPilot.points) {
      expect(demo.points.find(({ id }) => id === sample.id)).toMatchObject({
        title: sample.title,
        moduleId: sample.moduleId,
        level: sample.level,
      })
      expect(curriculumPoints.find(({ id }) => id === sample.id)).toMatchObject(
        {
          title: sample.title,
          level: sample.level,
          moduleId: sample.moduleId,
        },
      )
      expect(
        sample.blocks.filter(({ kind }) => kind === 'example'),
      ).toHaveLength(2)
      expect(sample.blocks.some(({ kind }) => kind === 'table')).toBe(true)
      expect(sample.sourceRefs).toHaveLength(1)
      expect(
        demo.questions
          .filter(({ primaryPointId }) => primaryPointId === sample.id)
          .slice(0, 3)
          .map(({ kind }) => kind),
      ).toEqual(['choice', 'fill', 'order'])
    }
    const old = parseGrammarCatalog({ modules: demo.modules, ...grammarPilot })
    expect(
      demo.points
        .slice(0, old.points.length)
        .map(({ id, contentVersion }) => [id, contentVersion]),
    ).toEqual([
      ['present-conjugation', '3.0.0'],
      ['adjective-endings', '3.0.0'],
    ])
    for (const sample of demo.points.slice(0, old.points.length)) {
      expect(
        sample.blocks.filter(({ kind }) => kind === 'heading').length,
      ).toBeGreaterThanOrEqual(5)
      expect(
        sample.blocks.filter(
          (block) => block.kind === 'example' && block.steps?.length,
        ).length,
      ).toBeGreaterThanOrEqual(3)
    }
    expect(
      old.points.map(
        ({ id }) =>
          demo.questions.filter(({ primaryPointId }) => primaryPointId === id)
            .length,
      ),
    ).toEqual([16, 24])
    expect(demo.questions.slice(0, old.questions.length)).toEqual(old.questions)
  })
  it('旧试点与深度样本的标准答案均可得分，A1 和 B2 的语序变体均被认可', () => {
    for (const item of [
      ...grammarCurriculumPilot.questions,
      ...deepPractice,
      ...nounGenderPractice,
    ]) {
      if (item.kind === 'choice') {
        expect(
          gradeGrammar(item, { kind: 'choice', optionId: item.correctOptionId })
            .outcome,
        ).toBe('correct')
        const wrong = item.options.find(
          (option) => option.id !== item.correctOptionId,
        )!
        expect(
          gradeGrammar(item, { kind: 'choice', optionId: wrong.id }).outcome,
        ).toBe('incorrect')
      } else if (item.kind === 'fill') {
        const values = Object.fromEntries(
          item.blanks.map(({ id, accepted }) => [id, accepted[0]!]),
        )
        expect(gradeGrammar(item, { kind: 'fill', values }).outcome).toBe(
          'correct',
        )
        expect(gradeGrammar(item, { kind: 'fill', values: {} }).outcome).toBe(
          'invalid',
        )
      } else {
        for (const ids of item.acceptedOrders)
          expect(gradeGrammar(item, { kind: 'order', ids }).outcome).toBe(
            'correct',
          )
        expect(gradeGrammar(item, { kind: 'order', ids: [] }).outcome).toBe(
          'invalid',
        )
      }
    }
    for (const id of ['v2-order', 'modal-passive-order']) {
      const order = grammarCurriculumPilot.questions.find(
        (item) => item.id === id,
      )!
      expect(order.kind === 'order' && order.acceptedOrders.length).toBe(2)
    }
  })
})

it('题量适配题库，旧会话题目列表在扩充后仍按原版本和数量恢复', () => {
  expect([3, 5, 10, 16, 20, 24].map(practiceRoundSizes)).toEqual([
    [],
    [],
    [5],
    [5, 10],
    [5, 10],
    [5, 10, 20],
  ])
  const start = {
    type: 'start',
    sessionId: 'b08163bd-3b05-42a4-84c6-7130f446312d',
    pointId: 'present-conjugation',
    mode: 'practice',
    scope: 'demo',
    expectedRevision: 0,
    at: '2026-11-30T00:00:00.000Z',
  } as const
  const demo = grammarCatalogs.demo
  const old = parseGrammarCatalog({ modules: demo.modules, ...grammarPilot })
  const initial = emptyGrammar('demo')
  const legacy = applyGrammar(initial, start, old).progress
  expect(legacy.session?.items).toHaveLength(4)
  expect(() => assertGrammarProgress(legacy, 'demo', demo)).not.toThrow()
  const chosen = applyGrammar(
    initial,
    { ...start, questionCount: 5 },
    demo,
  ).progress
  expect(chosen.session?.items).toHaveLength(5)
  expect(chosen.session?.items.slice(0, 4)).toEqual(legacy.session?.items)
  expect(() =>
    applyGrammar(initial, { ...start, questionCount: 20 }, demo),
  ).toThrow('题量')
})
