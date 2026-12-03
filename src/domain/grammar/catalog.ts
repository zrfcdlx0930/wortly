import { z } from 'zod'
import { studyLevelSchema } from '../lexicon/study-levels.ts'

const text = z.string().trim().min(1)
export const grammarId = z.string().regex(/^[a-z][a-z0-9-]{0,79}$/)
export const grammarVersion = z.string().regex(/^\d+\.\d+\.\d+$/)
const labels = z.object({ id: grammarId, text }).strict()
const explanationBlock = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('text'), text }).strict(),
  z.object({ kind: z.literal('heading'), text }).strict(),
  z.object({ kind: z.literal('tip'), text }).strict(),
  z
    .object({
      kind: z.literal('example'),
      de: text,
      zh: text,
      steps: z.array(text).min(1).optional(),
    })
    .strict(),
  z
    .object({
      kind: z.literal('table'),
      title: text.optional(),
      columns: z.array(text).min(1),
      rows: z.array(z.array(text).min(1)).min(1),
    })
    .strict(),
])
const pointSchema = z
  .object({
    id: grammarId,
    moduleId: grammarId,
    title: text,
    level: studyLevelSchema,
    prerequisites: z.array(grammarId),
    contentVersion: grammarVersion,
    blocks: z.array(explanationBlock).min(1),
    sourceRefs: z.array(text),
    reviewRef: text,
  })
  .strict()
const questionBase = {
  id: grammarId,
  version: grammarVersion,
  primaryPointId: grammarId,
  relatedPointIds: z.array(grammarId),
  level: studyLevelSchema,
  prompt: text,
  explanation: text,
  reviewRef: text,
}
const questionSchema = z.discriminatedUnion('kind', [
  z
    .object({
      ...questionBase,
      kind: z.literal('choice'),
      options: z.array(labels).min(2),
      correctOptionId: grammarId,
    })
    .strict(),
  z
    .object({
      ...questionBase,
      kind: z.literal('fill'),
      blanks: z
        .array(
          z
            .object({
              id: grammarId,
              label: text,
              accepted: z.array(text).min(1),
            })
            .strict(),
        )
        .min(1),
    })
    .strict(),
  z
    .object({
      ...questionBase,
      kind: z.literal('order'),
      tokens: z.array(labels).min(2),
      acceptedOrders: z.array(z.array(grammarId).min(2)).min(1),
      equivalentTokens: z.array(z.array(grammarId).min(2)),
    })
    .strict(),
])
const catalogSchema = z
  .object({
    modules: z.array(
      z
        .object({
          id: grammarId,
          title: text,
          order: z.number().int().positive(),
        })
        .strict(),
    ),
    points: z.array(pointSchema),
    questions: z.array(questionSchema),
  })
  .strict()
export type GrammarQuestion = z.infer<typeof questionSchema>
export type GrammarPoint = z.infer<typeof pointSchema>
export type GrammarCatalog = z.infer<typeof catalogSchema>

const unique = (items: readonly string[]) =>
  new Set(items).size === items.length
export const normalizeFill = (value: string) =>
  value.normalize('NFC').trim().replace(/\s+/gu, ' ')

export function isPermutation(
  ids: readonly string[],
  expected: readonly string[],
) {
  const known = new Set(expected)
  return (
    ids.length === expected.length &&
    unique(ids) &&
    ids.every((id) => known.has(id))
  )
}

export function parseGrammarCatalog(input: unknown): GrammarCatalog {
  const catalog = catalogSchema.parse(input)
  const { modules, points, questions } = catalog
  for (const list of [modules, points, questions])
    if (!unique(list.map(({ id }) => id)))
      throw new Error('语法目录存在重复 ID')
  const moduleIds = new Set(modules.map(({ id }) => id))
  const pointIndex = new Map(points.map((point) => [point.id, point]))
  const checked = new Set<string>()
  function checkPrerequisites(id: string, path = new Set<string>()) {
    if (path.has(id)) throw new Error('语法先修关系存在循环')
    if (checked.has(id)) return
    const point = pointIndex.get(id)
    if (!point) throw new Error('语法先修知识点不存在')
    const next = new Set(path).add(id)
    point.prerequisites.forEach((prerequisite) =>
      checkPrerequisites(prerequisite, next),
    )
    checked.add(id)
  }
  for (const point of points) {
    if (!moduleIds.has(point.moduleId) || !unique(point.prerequisites))
      throw new Error('语法知识点模块或先修关系无效')
    checkPrerequisites(point.id)
    for (const block of point.blocks) {
      if (
        block.kind === 'table' &&
        block.rows.some((row) => row.length !== block.columns.length)
      )
        throw new Error('语法变化表的行与列不匹配')
    }
  }
  for (const question of questions) {
    if (
      pointIndex.get(question.primaryPointId)?.level !== question.level ||
      !unique([question.primaryPointId, ...question.relatedPointIds]) ||
      question.relatedPointIds.some((id) => !pointIndex.has(id))
    )
      throw new Error('语法题的知识点引用或等级无效')
    switch (question.kind) {
      case 'choice': {
        const ids = question.options.map(({ id }) => id)
        if (!unique(ids) || !ids.includes(question.correctOptionId))
          throw new Error('选择题的选项或答案 ID 无效')
        break
      }
      case 'fill':
        if (
          !unique(question.blanks.map(({ id }) => id)) ||
          question.blanks.some(
            ({ accepted }) => !unique(accepted.map(normalizeFill)),
          )
        )
          throw new Error('填空题的空格或认可答案重复')
        break
      case 'order': {
        const tokens = new Map(
          question.tokens.map(({ id, text }) => [id, text]),
        )
        if (
          tokens.size !== question.tokens.length ||
          question.acceptedOrders.some(
            (order) => !isPermutation(order, [...tokens.keys()]),
          ) ||
          !unique(question.equivalentTokens.flat()) ||
          question.equivalentTokens.some(
            (group) =>
              !tokens.has(group[0]!) ||
              group.some((id) => tokens.get(id) !== tokens.get(group[0]!)),
          )
        )
          throw new Error('语序题的词块、合法排列或等价声明无效')
        break
      }
    }
  }
  return catalog
}
