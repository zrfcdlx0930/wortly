import { describe, expect, it } from 'vitest'
import {
  curriculumLevels,
  curriculumPoints,
  grammarCurriculum,
  levelPlan,
} from '../../content/grammar/curriculum'
import { grammarCurriculumPilot } from '../../content/grammar/curriculum-pilot'
import { grammarPilot } from '../../content/grammar/pilot'
import { parseGrammarCatalog } from './catalog'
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

  it('每级一个新样本，三种题型，正式目录保持独立，旧样题逐项不变', () => {
    const demo = grammarCatalogs.demo
    expect(grammarCatalogs.real.questions).toEqual([])
    expect(grammarCatalogs.real.points).toEqual([])
    expect(demo.points).toHaveLength(6)
    expect(demo.questions).toHaveLength(20)
    expect(grammarCurriculumPilot.points.map(({ level }) => level)).toEqual(
      curriculumLevels,
    )
    for (const sample of grammarCurriculumPilot.points) {
      expect(demo.points.find(({ id }) => id === sample.id)).toMatchObject(
        sample,
      )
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
          .map(({ kind }) => kind),
      ).toEqual(['choice', 'fill', 'order'])
    }
    const old = parseGrammarCatalog({ modules: demo.modules, ...grammarPilot })
    expect(demo.points.slice(0, old.points.length)).toEqual(old.points)
    expect(demo.questions.slice(0, old.questions.length)).toEqual(old.questions)
  })
  it('四组样本的标准答案均可得分，A1 和 B2 的语序变体均被认可', () => {
    for (const item of grammarCurriculumPilot.questions) {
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
