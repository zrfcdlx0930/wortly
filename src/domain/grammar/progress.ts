import { z } from 'zod'
import { grammarId, grammarVersion } from './catalog'
import type { GrammarCatalog } from './catalog'
import { gradeGrammar, grammarAnswerSchema } from './grading'
import type { GrammarFeedback } from './grading'

const scopeSchema = z.enum(['real', 'demo'])
const counter = z.number().int().nonnegative()
const mode = z.enum(['practice', 'reinforce'])
const roundSizes = [5, 10, 20] as const

export const practiceRoundSizes = (total: number) =>
  roundSizes.filter((size) => size < total)
const itemRef = z.object({ id: grammarId, version: grammarVersion }).strict()
const activeKeys = { sessionId: z.uuid(), step: counter }
const sessionSchema = z
  .object({
    id: z.uuid(),
    number: counter.positive(),
    pointId: grammarId,
    mode,
    items: z.array(itemRef).min(1),
    step: counter,
    phase: z.enum(['question', 'feedback', 'complete']),
    startedAt: z.iso.datetime(),
  })
  .strict()
export const grammarAttemptSchema = z
  .object({
    id: z.string().min(1),
    scope: scopeSchema,
    ...activeKeys,
    sessionNumber: counter.positive(),
    primaryPointId: grammarId,
    question: itemRef,
    outcome: z.enum(['correct', 'incorrect']),
    answer: grammarAnswerSchema,
    at: z.iso.datetime(),
  })
  .strict()
const positionSchema = z
  .object({
    scope: scopeSchema,
    revision: counter,
    sessionNumber: counter,
    session: sessionSchema.nullable(),
  })
  .strict()
export const grammarProgressSchema = positionSchema.extend({
  attempts: z.array(grammarAttemptSchema),
})
const meta = {
  expectedRevision: counter,
  scope: scopeSchema,
  at: z.iso.datetime(),
}
export const grammarCommandSchema = z.discriminatedUnion('type', [
  z
    .object({
      ...meta,
      type: z.literal('start'),
      sessionId: z.uuid(),
      pointId: grammarId,
      mode,
      questionCount: z.literal(roundSizes).optional(),
    })
    .strict(),
  z
    .object({
      ...meta,
      ...activeKeys,
      type: z.literal('answer'),
      answer: grammarAnswerSchema,
    })
    .strict(),
  z.object({ ...meta, ...activeKeys, type: z.literal('next') }).strict(),
  z.object({ ...meta, ...activeKeys, type: z.literal('finish') }).strict(),
])
export type GrammarProgress = z.infer<typeof grammarProgressSchema>
export type GrammarAttempt = z.infer<typeof grammarAttemptSchema>
export type GrammarCommand = z.infer<typeof grammarCommandSchema>
type Item = z.infer<typeof itemRef>
type Scope = GrammarProgress['scope']
type PointProgress = {
  correct: number
  wrong: number
  lastError: GrammarAttempt | null
  weak: boolean
  successfulSessions: Set<number>
}

export const emptyGrammar = (scope: Scope): GrammarProgress => ({
  scope,
  revision: 0,
  sessionNumber: 0,
  session: null,
  attempts: [],
})

export const grammarQuestion = (catalog: GrammarCatalog, ref: Item) =>
  catalog.questions.find(
    (item) => item.id === ref.id && item.version === ref.version,
  )

export const grammarAttemptId = (
  scope: Scope,
  sessionId: string,
  step: number,
) => [scope, sessionId, step].join(':')

export function pointProgress(attempts: readonly GrammarAttempt[]) {
  const points = new Map<string, PointProgress>()
  for (const attempt of [...attempts].sort(
    (a, b) => a.sessionNumber - b.sessionNumber || a.step - b.step,
  )) {
    const point = points.get(attempt.primaryPointId) ?? {
      correct: 0,
      wrong: 0,
      lastError: null,
      weak: false,
      successfulSessions: new Set<number>(),
    }
    points.set(attempt.primaryPointId, point)
    if (attempt.outcome === 'incorrect') {
      point.wrong++
      point.lastError = attempt
      point.weak = true
      point.successfulSessions.clear()
    } else {
      point.correct++
      if (
        point.weak &&
        attempt.sessionNumber > point.lastError!.sessionNumber
      ) {
        point.successfulSessions.add(attempt.sessionNumber)
        if (point.successfulSessions.size >= 2) point.weak = false
      }
    }
  }
  return points
}

export function assertGrammarProgress(
  progress: GrammarProgress,
  scope: Scope,
  catalog: GrammarCatalog,
) {
  const { session, attempts, sessionNumber } = progress
  const invalid = () => {
    throw new Error('语法记录模式、会话或题目版本不兼容，原记录已保留。')
  }
  if (progress.scope !== scope)
    throw new Error('语法记录模式不匹配，拒绝跨模式恢复。')
  if (session && session.number !== sessionNumber) invalid()
  const seen = new Set<string>()
  const byNumber = new Map<number, string>()
  const bySession = new Map<string, GrammarAttempt[]>()
  for (const attempt of attempts) {
    const expected = grammarAttemptId(scope, attempt.sessionId, attempt.step)
    const question = grammarQuestion(catalog, attempt.question)
    if (
      attempt.scope !== scope ||
      attempt.id !== expected ||
      seen.has(expected) ||
      attempt.sessionNumber > sessionNumber ||
      question?.primaryPointId !== attempt.primaryPointId ||
      !question ||
      gradeGrammar(question, attempt.answer).outcome !== attempt.outcome
    )
      invalid()
    seen.add(expected)
    const id = byNumber.get(attempt.sessionNumber)
    if (id && id !== attempt.sessionId) invalid()
    byNumber.set(attempt.sessionNumber, attempt.sessionId)
    const group = bySession.get(attempt.sessionId) ?? []
    group.push(attempt)
    bySession.set(attempt.sessionId, group)
  }
  for (const group of bySession.values()) {
    const first = group[0]!
    group.sort((a, b) => a.step - b.step)
    if (
      group.some(
        (item, step) =>
          item.step !== step ||
          item.primaryPointId !== first.primaryPointId ||
          item.sessionNumber !== first.sessionNumber,
      )
    )
      invalid()
  }
  if (session) {
    if (
      session.step >= session.items.length ||
      new Set(session.items.map(({ id }) => id)).size !==
        session.items.length ||
      session.items.some(
        (ref) =>
          grammarQuestion(catalog, ref)?.primaryPointId !== session.pointId,
      ) ||
      (byNumber.has(session.number) &&
        byNumber.get(session.number) !== session.id)
    )
      invalid()
    const group = bySession.get(session.id) ?? []
    const length = group.length
    if (
      group.some(
        ({ question, sessionNumber }, step) =>
          sessionNumber !== session.number ||
          question.id !== session.items[step]?.id ||
          question.version !== session.items[step]?.version,
      ) ||
      (session.phase === 'question' && length !== session.step) ||
      (session.phase === 'feedback' && length !== session.step + 1) ||
      (session.phase === 'complete' &&
        (length < session.step || length > session.step + 1))
    )
      invalid()
  }
}

type Applied = {
  status: 'applied' | 'conflict' | 'duplicate' | 'invalid'
  progress: GrammarProgress
  attempt?: GrammarAttempt
  feedback?: GrammarFeedback
}
export function applyGrammar(
  previous: GrammarProgress,
  command: GrammarCommand,
  catalog: GrammarCatalog,
): Applied {
  if (command.scope !== previous.scope) throw new Error('语法练习模式不匹配。')
  if (command.type === 'answer') {
    const id = grammarAttemptId(previous.scope, command.sessionId, command.step)
    const stored = previous.attempts.find((attempt) => attempt.id === id)
    if (stored)
      return { status: 'duplicate', progress: previous, attempt: stored }
  }
  if (previous.revision !== command.expectedRevision)
    return { status: 'conflict', progress: previous }
  const next = { ...previous, revision: previous.revision + 1 }
  if (command.type === 'start') {
    if (previous.session && previous.session.phase !== 'complete')
      throw new Error('请先继续或结束当前练习。')
    const questions = catalog.questions.filter(
      (q) => q.primaryPointId === command.pointId,
    )
    if (!questions.length) throw new Error('该知识点暂无可用练习。')
    if (
      command.questionCount &&
      (command.mode !== 'practice' ||
        !practiceRoundSizes(questions.length).includes(command.questionCount))
    )
      throw new Error('这组题量已不可用，请重新选择。')
    if (
      previous.session?.id === command.sessionId ||
      previous.attempts.some(
        (attempt) => attempt.sessionId === command.sessionId,
      )
    )
      throw new Error('语法会话 ID 已存在。')
    const offset = previous.sessionNumber % questions.length
    const items =
      command.mode === 'reinforce'
        ? [...questions.slice(offset), ...questions.slice(0, offset)].slice(
            0,
            2,
          )
        : questions.slice(0, command.questionCount ?? questions.length)
    if (
      command.mode === 'reinforce' &&
      !pointProgress(previous.attempts).get(command.pointId)?.weak
    )
      throw new Error('该知识点暂无需要强化的错题。')
    const number = previous.sessionNumber + 1
    next.sessionNumber = number
    next.session = {
      id: command.sessionId,
      number,
      mode: command.mode,
      pointId: command.pointId,
      step: 0,
      phase: 'question',
      startedAt: command.at,
      items: items.map(({ id, version }) => ({ id, version })),
    }
    return { status: 'applied', progress: next }
  }
  const session = previous.session
  if (
    !session ||
    session.id !== command.sessionId ||
    session.step !== command.step ||
    session.phase === 'complete'
  )
    return { status: 'conflict', progress: previous }
  if (command.type === 'finish' || command.type === 'next') {
    if (command.type === 'next' && session.phase !== 'feedback')
      return { status: 'conflict', progress: previous }
    next.session =
      command.type === 'finish' || session.step + 1 === session.items.length
        ? { ...session, phase: 'complete' }
        : { ...session, step: session.step + 1, phase: 'question' }
    return { status: 'applied', progress: next }
  }
  if (session.phase !== 'question')
    return { status: 'conflict', progress: previous }
  const ref = session.items[session.step]!
  const question = grammarQuestion(catalog, ref)
  if (!question) throw new Error('练习题目版本已变化，当前会话已保留。')
  const feedback = gradeGrammar(question, command.answer)
  if (feedback.outcome === 'invalid')
    return { status: 'invalid', progress: previous, feedback }
  const attempt: GrammarAttempt = {
    id: grammarAttemptId(previous.scope, session.id, session.step),
    scope: previous.scope,
    sessionId: session.id,
    sessionNumber: session.number,
    step: session.step,
    primaryPointId: session.pointId,
    question: ref,
    outcome: feedback.outcome,
    answer: command.answer,
    at: command.at,
  }
  next.session = { ...session, phase: 'feedback' }
  next.attempts = [...previous.attempts, attempt]
  return { status: 'applied', progress: next, attempt, feedback }
}
