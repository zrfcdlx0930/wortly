import { describe, expect, it } from 'vitest'
import { curriculumPoints } from '../../content/grammar/curriculum'
import {
  completedGrammarLevels,
  productionUnits,
} from '../../content/grammar/production'
import { grammarCatalogs } from './library'
import { gradeGrammar } from './grading'

const normalized = (value: string) =>
  value
    .normalize('NFKC')
    .toLocaleLowerCase('de')
    .replace(/[\p{White_Space}\p{Punctuation}]+/gu, '')

describe('Beta 1 正式语法课程', () => {
  it.each(completedGrammarLevels)(
    '%s 目录、课堂讲解、出处和练习全部可用',
    (level) => {
      const expected = curriculumPoints.filter((point) => point.level === level)
      const catalog = grammarCatalogs.real
      expect(
        catalog.points
          .filter((point) => point.level === level)
          .map(({ id }) => id)
          .sort(),
      ).toEqual(expected.map(({ id }) => id).sort())
      for (const info of expected) {
        const point = catalog.points.find(({ id }) => id === info.id)!
        expect(point, info.id).toMatchObject({
          title: info.title,
          moduleId: info.moduleId,
        })
        expect(
          point.sourceRefs.some((source) =>
            source.startsWith('dreyer-schmitt-cn-2001-sec-'),
          ),
          info.id,
        ).toBe(true)
        expect(
          point.sourceRefs.some((source) => source.startsWith('https://')),
          info.id,
        ).toBe(true)
        expect(
          point.blocks.filter((block) => block.kind === 'heading').length,
          info.id,
        ).toBeGreaterThanOrEqual(5)
        expect(
          point.blocks.filter(
            (block) => block.kind === 'example' && block.steps?.length,
          ).length,
          info.id,
        ).toBeGreaterThanOrEqual(3)
        expect(
          point.blocks.some((block) => block.kind === 'table'),
          info.id,
        ).toBe(true)
        const questions = catalog.questions.filter(
          ({ primaryPointId }) => primaryPointId === info.id,
        )
        expect(questions.length, info.id).toBeGreaterThanOrEqual(8)
        expect(new Set(questions.map(({ kind }) => kind)), info.id).toEqual(
          new Set(['choice', 'fill', 'order']),
        )
      }
    },
  )

  it('题干去重，选项不重复，所有登记答案通过同一判分器', () => {
    const prompts = new Map<string, string>()
    for (const q of grammarCatalogs.demo.questions) {
      const key = normalized(q.prompt)
      expect(prompts.get(key), q.id + ' ' + q.prompt).toBeUndefined()
      prompts.set(key, q.id)
    }
    for (const { questions } of productionUnits) {
      for (const q of questions) {
        if (q.kind === 'choice') {
          expect(
            new Set(q.options.map(({ text }) => text.normalize('NFC').trim()))
              .size,
            q.id,
          ).toBe(q.options.length)
          for (const { id } of q.options) {
            expect(
              gradeGrammar(q, { kind: 'choice', optionId: id }).outcome,
              q.id,
            ).toBe(id === q.correctOptionId ? 'correct' : 'incorrect')
          }
        } else if (q.kind === 'fill') {
          const firstPass = Object.fromEntries(
            q.blanks.map((blank) => [blank.id, blank.accepted[0]!]),
          )
          for (const blank of q.blanks) {
            for (const answer of blank.accepted) {
              expect(
                gradeGrammar(q, {
                  kind: 'fill',
                  values: { ...firstPass, [blank.id]: answer },
                }).outcome,
                q.id,
              ).toBe('correct')
            }
          }
        } else {
          for (const ids of q.acceptedOrders) {
            expect(gradeGrammar(q, { kind: 'order', ids }).outcome, q.id).toBe(
              'correct',
            )
          }
        }
      }
    }
  })

  it('正式课程包含八大模块、70 个知识点和 996 道练习', () => {
    expect(grammarCatalogs.real.modules).toHaveLength(8)
    expect(grammarCatalogs.real.points).toHaveLength(70)
    expect(grammarCatalogs.real.questions).toHaveLength(996)
    expect(grammarCatalogs.demo).toEqual(grammarCatalogs.real)
  })
})
