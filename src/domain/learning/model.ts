import { z } from 'zod'

export const dimensions = [
  'meaning',
  'gender',
  'plural',
  'present',
  'case',
] as const
export type Dimension = (typeof dimensions)[number]
export type LearningScope = 'real' | 'demo'
export const goals = [5, 10, 15, 20] as const
export type DailyGoal = (typeof goals)[number]
export const dimensionNames: Record<Dimension, string> = {
  meaning: '中文释义',
  gender: '名词词性',
  plural: '名词复数',
  present: '现在时变位',
  case: '介词支配格',
}
const goalSchema = z.union([
  z.literal(5),
  z.literal(10),
  z.literal(15),
  z.literal(20),
])
const daySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const count = z.number().int().nonnegative()
const dimensionSchema = z.enum(dimensions)
export const scoreSchema = z
  .object({
    attempts: count,
    correct: count,
    wrong: count,
    retryAttempts: count,
  })
  .strict()
export type DimensionScore = z.infer<typeof scoreSchema>
const questionSchema = z
  .object({
    dimension: dimensionSchema,
    prompt: z.string().min(1),
    choices: z
      .array(z.object({ key: z.string(), label: z.string().min(1) }).strict())
      .min(2)
      .max(4),
    correctKey: z.string().min(1),
  })
  .strict()
export type LearningQuestion = z.infer<typeof questionSchema>
const feedbackSchema = z
  .object({
    wordId: z.string(),
    dimension: dimensionSchema,
    correct: z.boolean(),
    selectedLabel: z.string(),
    correctLabel: z.string(),
    explanation: z.string(),
  })
  .strict()
export type LearningFeedback = z.infer<typeof feedbackSchema>
// 后续AI解释可消费此上下文；当前仅使用本地说明，没有在线调用。
export type MistakeExplanationContext = Pick<
  LearningFeedback,
  'wordId' | 'dimension' | 'selectedLabel' | 'correctLabel'
>
const extraSchema = z
  .object({
    wordId: z.string(),
    dimension: dimensionSchema,
    kind: z.enum(['retry', 'plural-check']),
    afterHistoryIndex: count,
  })
  .strict()
const sessionSchema = z
  .object({
    id: z.string().min(1),
    day: daySchema,
    wordIds: z.array(z.string()).min(1).max(5),
    versions: z.record(z.string(), z.string()),
    phase: z.enum(['introduce', 'question', 'feedback', 'complete']),
    task: z
      .object({
        wordId: z.string(),
        kind: z.enum(['initial', 'retry', 'plural-check']),
        dimension: dimensionSchema.nullable(),
        questionIndex: count,
      })
      .strict(),
    question: questionSchema.nullable(),
    feedback: feedbackSchema.nullable(),
    back: z.boolean(),
    hasRevealed: z.boolean(),
    nextIndex: count,
    history: z.array(z.string()),
    pending: z.array(extraSchema),
    extraUsed: count.max(2),
    sequence: count,
    finishedAt: z.iso.datetime().nullable(),
    deferredMistakes: count,
  })
  .strict()
export type LearningSession = z.infer<typeof sessionSchema>
export const learningStateSchema = z
  .object({
    schemaVersion: z.literal(1),
    scope: z.enum(['real', 'demo']),
    revision: count,
    goal: goalSchema,
    plans: z.record(
      z.string(),
      z
        .object({
          day: daySchema,
          goal: goalSchema,
          wordIds: z.array(z.string()),
        })
        .strict(),
    ),
    progress: z.record(
      z.string(),
      z
        .object({
          wordId: z.string(),
          contentVersion: z.string(),
          firstCompletedAt: z.iso.datetime().nullable(),
          firstCompletedDay: daySchema.nullable(),
          dimensions: z.partialRecord(dimensionSchema, scoreSchema),
        })
        .strict(),
    ),
    activityDays: z.array(daySchema),
    session: sessionSchema.nullable(),
    groups: z.array(
      z
        .object({
          id: z.string(),
          wordIds: z.array(z.string()),
          finishedAt: z.iso.datetime(),
          extraCards: count.max(2),
          deferredMistakes: count,
        })
        .strict(),
    ),
  })
  .strict()
export type LearningState = z.infer<typeof learningStateSchema>
export function emptyLearningState(scope: LearningScope): LearningState {
  return {
    schemaVersion: 1,
    scope,
    revision: 0,
    goal: 10,
    plans: {},
    progress: {},
    activityDays: [],
    session: null,
    groups: [],
  }
}
const meta = {
  id: z.string().min(1).max(250),
  scope: z.enum(['real', 'demo']),
  expectedRevision: count,
  day: daySchema,
  at: z.iso.datetime(),
}
export const learningCommandSchema = z.discriminatedUnion('type', [
  z
    .object({ ...meta, type: z.literal('start'), sessionId: z.string().min(1) })
    .strict(),
  z.object({ ...meta, type: z.literal('flip') }).strict(),
  z.object({ ...meta, type: z.literal('quiz') }).strict(),
  z
    .object({
      ...meta,
      type: z.literal('answer'),
      choiceKey: z.string().min(1),
    })
    .strict(),
  z.object({ ...meta, type: z.literal('next') }).strict(),
  z.object({ ...meta, type: z.literal('set-goal'), goal: goalSchema }).strict(),
  z.object({ ...meta, type: z.literal('reset-demo') }).strict(),
])
export type LearningCommand = z.infer<typeof learningCommandSchema>
export type LearningIntent =
  | { type: 'start' }
  | { type: 'flip' }
  | { type: 'quiz' }
  | { type: 'answer'; choiceKey: string }
  | { type: 'next' }
  | { type: 'set-goal'; goal: DailyGoal }
  | { type: 'reset-demo' }
export function localDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export function emptyScore(): DimensionScore {
  return { attempts: 0, correct: 0, wrong: 0, retryAttempts: 0 }
}
