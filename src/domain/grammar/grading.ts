import { z } from 'zod'
import { grammarId, isPermutation, normalizeFill } from './catalog'
import type { GrammarQuestion } from './catalog'

export const grammarAnswerSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('choice'), optionId: grammarId }).strict(),
  z
    .object({
      kind: z.literal('fill'),
      values: z.record(grammarId, z.string().max(300)),
    })
    .strict(),
  z.object({ kind: z.literal('order'), ids: z.array(grammarId) }).strict(),
])
export type GrammarAnswer = z.infer<typeof grammarAnswerSchema>
export type GrammarFeedback =
  | { outcome: 'invalid'; message: string }
  | {
      outcome: 'correct' | 'incorrect'
      solutions: string[]
      explanation: string
      blanks?: {
        id: string
        label: string
        correct: boolean
        accepted: string[]
      }[]
    }

export const sentenceToken = (text: string, index: number) =>
  index === 0 ? text.charAt(0).toLocaleUpperCase('de') + text.slice(1) : text

export function gradeGrammar(
  question: GrammarQuestion,
  answer: GrammarAnswer,
): GrammarFeedback {
  const invalid = (message: string): GrammarFeedback => ({
    outcome: 'invalid',
    message,
  })
  const result = (
    correct: boolean,
    solutions: string[],
  ): Exclude<GrammarFeedback, { outcome: 'invalid' }> => ({
    outcome: correct ? 'correct' : 'incorrect',
    solutions,
    explanation: question.explanation,
  })
  if (question.kind === 'choice' && answer.kind === 'choice') {
    if (!question.options.some(({ id }) => id === answer.optionId))
      return invalid('请选择本题的一个选项。')
    return result(answer.optionId === question.correctOptionId, [
      question.options.find(({ id }) => id === question.correctOptionId)!.text,
    ])
  }
  if (question.kind === 'fill' && answer.kind === 'fill') {
    if (
      Object.keys(answer.values).length !== question.blanks.length ||
      question.blanks.some(({ id }) => !normalizeFill(answer.values[id] ?? ''))
    )
      return invalid('请填写所有空格。')
    const blanks = question.blanks.map(({ id, label, accepted }) => ({
      id,
      label,
      accepted,
      correct: accepted.some(
        (value) => normalizeFill(value) === normalizeFill(answer.values[id]!),
      ),
    }))
    return {
      ...result(
        blanks.every(({ correct }) => correct),
        [],
      ),
      blanks,
    }
  }
  if (question.kind === 'order' && answer.kind === 'order') {
    if (
      !isPermutation(
        answer.ids,
        question.tokens.map(({ id }) => id),
      )
    )
      return invalid('请把每个词块放入句子一次。')
    const equivalent = new Map(
      question.equivalentTokens.flatMap((group) =>
        group.map((id) => [id, group[0]!] as const),
      ),
    )
    const canonical = (id: string) => equivalent.get(id) ?? id
    const tokens = new Map(question.tokens.map(({ id, text }) => [id, text]))
    return result(
      question.acceptedOrders.some((order) =>
        order.every(
          (id, index) => canonical(id) === canonical(answer.ids[index]!),
        ),
      ),
      [
        ...new Set(
          question.acceptedOrders.map((order) =>
            order
              .map((id, index) => sentenceToken(tokens.get(id)!, index))
              .join(' ')
              .replace(/\s+([.,!?;:])/gu, '$1'),
          ),
        ),
      ],
    )
  }
  return invalid('提交的答案与当前题型不匹配。')
}
