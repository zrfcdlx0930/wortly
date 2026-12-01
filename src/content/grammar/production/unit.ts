import type {
  GrammarPoint,
  GrammarQuestion,
} from '../../../domain/grammar/catalog'
import { curriculumPoints } from '../curriculum'
import { example, heading, paragraph, table, tip } from '../lesson-blocks'

type Lesson = {
  start: string
  rule: string
  chart: [string, string[], string[][]]
  method: string
  examples: [string, string, string, ...string[]][]
  pitfalls: string
  recap: string
}

// 题目键在初稿时分配，之后调换顺序不改变键。练习按辨认、产出、迁移编排。
type Entry =
  | [`c${string}`, string, string, string, string, string]
  | [`f${string}`, string, string | string[], string]
  | [`o${string}`, string, string[], string]

const topicById = new Map(curriculumPoints.map((item) => [item.id, item]))
const reviewRef = 'v3-09b-pending-language-review'
const legacyPilotPoints = new Set([
  'main-clause-v2',
  'two-way-prepositions',
  'relative-nom-acc',
  'passive-modal',
])

export function unit(
  id: string,
  online: string[],
  lesson: Lesson | null,
  entries: Entry[],
) {
  const topic = topicById.get(id)!
  const point: GrammarPoint | null = lesson && {
    id,
    title: topic.title,
    moduleId: topic.moduleId,
    level: topic.level,
    contentVersion: legacyPilotPoints.has(id) ? '2.0.0' : '1.0.0',
    prerequisites: [],
    sourceRefs: [
      ...topic.chapters.map(
        (chapter) => 'dreyer-schmitt-cn-2001-sec-' + chapter,
      ),
      ...online,
    ],
    reviewRef,
    blocks: [
      heading('先看什么时候用'),
      paragraph(lesson.start),
      heading('核心规则'),
      paragraph(lesson.rule),
      table(...lesson.chart),
      heading('一步一步判断'),
      paragraph(lesson.method),
      ...lesson.examples.map(([de, zh, ...steps]) => example(de, zh, ...steps)),
      heading('容易混淆的地方'),
      paragraph(lesson.pitfalls),
      heading('小结与练习'),
      tip(lesson.recap),
    ],
  }

  const questions: GrammarQuestion[] = entries.map((entry, index) => {
    const [key, prompt, answer] = entry
    const base = {
      id: 'course-' + id + '-' + key,
      primaryPointId: id,
      level: topic.level,
      version: '1.0.0',
      reviewRef,
      relatedPointIds: [],
      prompt,
    }
    if (entry.length === 6) {
      const [, , correct, wrongA, wrongB, explanation] = entry
      const labels = [correct, wrongA, wrongB]
      const offset = index % labels.length
      const options = [...labels.slice(offset), ...labels.slice(0, offset)].map(
        (text, position) => ({ id: 'option-' + (position + 1), text }),
      )
      return {
        ...base,
        kind: 'choice',
        explanation,
        options,
        correctOptionId: options.find(({ text }) => text === correct)!.id,
      }
    }
    const explanation = entry[3]
    if (key.startsWith('o')) {
      const tokens = (answer as string[]).map((text, position) => ({
        id: 'token-' + (position + 1),
        text,
      }))
      return {
        ...base,
        kind: 'order',
        explanation,
        tokens: [tokens[1]!, ...tokens.slice(2), tokens[0]!],
        acceptedOrders: [tokens.map(({ id }) => id)],
        equivalentTokens: [],
      }
    }
    return {
      ...base,
      kind: 'fill',
      explanation,
      blanks: [
        {
          id: 'form',
          label: '填写空格中的德语形式',
          accepted: typeof answer === 'string' ? [answer] : answer,
        },
      ],
    }
  })
  return { point, questions }
}
