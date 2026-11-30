import { grammarPilot } from '../../content/grammar/pilot'
import { describe, expect, it } from 'vitest'
import { parseGrammarCatalog } from './catalog'
import { gradeGrammar } from './grading'
import { grammarCatalogs } from './library'

const catalog = parseGrammarCatalog({
  modules: grammarCatalogs.demo.modules,
  ...grammarPilot,
})
const get = (id: string) =>
  catalog.questions.find((question) => question.id === id)!

describe('语法数据与统一判分', () => {
  it('注册八模块、两知识点和八道隔离样题，支持 B1 与 B2 扩展', () => {
    expect(catalog.modules).toHaveLength(8)
    expect(catalog.points).toHaveLength(2)
    expect(catalog.questions).toHaveLength(8)
    expect(grammarCatalogs.real.questions).toEqual([])
    const extended = structuredClone(catalog)
    extended.points[0]!.level = 'B1'
    extended.points[1]!.level = 'B2'
    for (const question of extended.questions)
      question.level =
        question.primaryPointId === extended.points[0]!.id ? 'B1' : 'B2'
    expect(parseGrammarCatalog(extended)).toEqual(extended)
  })
  it('拒绝先修循环、未知主知识点和错误词块排列', () => {
    const cycle = structuredClone(catalog)
    cycle.points[0]!.prerequisites = [cycle.points[1]!.id]
    cycle.points[1]!.prerequisites = [cycle.points[0]!.id]
    expect(() => parseGrammarCatalog(cycle)).toThrow('循环')
    const unknown = structuredClone(catalog)
    unknown.questions[0]!.primaryPointId = 'missing'
    expect(() => parseGrammarCatalog(unknown)).toThrow('引用')
    const order = structuredClone(catalog)
    const question = order.questions.find((item) => item.kind === 'order')!
    question.acceptedOrders[0]!.push(question.acceptedOrders[0]![0]!)
    expect(() => parseGrammarCatalog(order)).toThrow('排列')
  })
  it('选择按稳定 ID 判分，未知选项或题型属于无效输入', () => {
    const choice = get('verb-choice')
    if (choice.kind !== 'choice') throw Error('缺少选择题夹具')
    expect(
      gradeGrammar(
        { ...choice, options: [...choice.options].reverse() },
        { kind: 'choice', optionId: 'b' },
      ),
    ).toMatchObject({ outcome: 'correct', solutions: ['lernt'] })
    expect(
      gradeGrammar(choice, { kind: 'choice', optionId: 'a' }).outcome,
    ).toBe('incorrect')
    expect(
      gradeGrammar(choice, { kind: 'choice', optionId: 'missing' }).outcome,
    ).toBe('invalid')
    expect(gradeGrammar(choice, { kind: 'fill', values: {} }).outcome).toBe(
      'invalid',
    )
  })
  it('多空逐项反馈，认可显式变体、NFC 和空白，同时保留大小写、变音及 ß', () => {
    const fill = get('adjective-fill')
    if (fill.kind !== 'fill') throw Error('缺少填空题夹具')
    expect(
      gradeGrammar(fill, {
        kind: 'fill',
        values: { apples: ' rote ', bread: 'dunkles' },
      }).outcome,
    ).toBe('correct')
    expect(
      gradeGrammar(fill, {
        kind: 'fill',
        values: { apples: 'rote', bread: 'Dunkles' },
      }),
    ).toMatchObject({
      outcome: 'incorrect',
      blanks: [{ correct: true }, { correct: false }],
    })
    expect(
      gradeGrammar(fill, { kind: 'fill', values: { apples: 'rote' } }).outcome,
    ).toBe('invalid')
    const normalization = {
      ...fill,
      blanks: [{ id: 'one', label: '测试', accepted: ['größer als'] }],
    }
    expect(
      gradeGrammar(normalization, {
        kind: 'fill',
        values: { one: ' gro\u0308ßer   als ' },
      }).outcome,
    ).toBe('correct')
    for (const one of [
      'grosser als',
      'gröSSer als',
      'Größer als',
      'größer als.',
    ])
      expect(
        gradeGrammar(normalization, { kind: 'fill', values: { one } }).outcome,
      ).toBe('incorrect')
  })
  it('语序接受两种合法排列和等价同文词块，重复 ID 与缺失作答无效', () => {
    const order = get('verb-order')
    for (const ids of [
      ['today', 'verb', 'subject', 'deutsch'],
      ['subject', 'verb', 'today', 'deutsch'],
    ])
      expect(gradeGrammar(order, { kind: 'order', ids })).toMatchObject({
        outcome: 'correct',
        solutions: ['Heute lerne ich Deutsch.', 'Ich lerne heute Deutsch.'],
      })
    expect(
      gradeGrammar(order, {
        kind: 'order',
        ids: ['verb', 'today', 'subject', 'deutsch'],
      }).outcome,
    ).toBe('incorrect')
    const repeat = get('verb-repeat')
    if (repeat.kind !== 'order') throw Error('缺少重复词块夹具')
    const alternate = repeat.acceptedOrders[0]!.map((id) =>
      id === 'timea' ? 'timeb' : id === 'timeb' ? 'timea' : id,
    )
    expect(
      gradeGrammar(repeat, { kind: 'order', ids: alternate }).outcome,
    ).toBe('correct')
    expect(
      gradeGrammar(repeat, {
        kind: 'order',
        ids: alternate.map((id) => (id === 'timea' ? 'timeb' : id)),
      }).outcome,
    ).toBe('invalid')
    expect(
      gradeGrammar(repeat, { kind: 'order', ids: alternate.slice(1) }).outcome,
    ).toBe('invalid')
  })
})
