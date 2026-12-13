import { z } from 'zod'
import { studyLevelSchema } from '../lexicon/study-levels'
import type { StudyLevel } from '../lexicon/study-levels'
import { commandMeta, dimensions } from './shared'
import {
  emptyReviewExtension,
  reviewExtensionSchema,
  reviewCommands,
} from '../review/model'
import type { ReviewIntent } from '../review/model'
export { dimensions, dimensionNames } from './shared'
export type { Dimension } from './shared'

export type LearningScope = 'real' | 'demo'
export const goals = [5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100] as const
export type DailyGoal = (typeof goals)[number]
const goalSchema = z.literal(goals)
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
export const legacyLearningStateSchema = z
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
export type LegacyLearningState = z.infer<typeof legacyLearningStateSchema>
export const learningStateSchema = legacyLearningStateSchema
  .extend({
    schemaVersion: z.literal(2),
    ...reviewExtensionSchema.shape,
    pausedNewSessions: z
      .partialRecord(studyLevelSchema, sessionSchema)
      .optional(),
  })
  .strict()
  .superRefine((state, ctx) => {
    for (const [id, progress] of Object.entries(state.progress)) {
      const allowed =
        state.scope === 'real'
          ? /^wl-\d{4}$/.test(id)
          : id.startsWith('fixture-')
      if (!allowed || progress.wordId !== id)
        ctx.addIssue({
          code: 'custom',
          path: ['progress', id],
          message: '学习记录的ID或正式/演示命名空间不一致',
        })
    }
    for (const [id, memory] of Object.entries(state.memoryCards)) {
      if (
        memory.wordId !== id ||
        !state.progress[id]?.firstCompletedAt ||
        state.progress[id]?.contentVersion !== memory.contentVersion
      )
        ctx.addIssue({
          code: 'custom',
          path: ['memoryCards', id],
          message: '长期卡与首次完成记录的ID/版本不一致',
        })
    }
    if (
      new Set(state.reviewLogs.map((log) => log.id)).size !==
      state.reviewLogs.length
    )
      ctx.addIssue({
        code: 'custom',
        path: ['reviewLogs'],
        message: '复习事件ID重复',
      })
    for (const [id, byDimension] of Object.entries(state.weakness))
      for (const [dimension, weak] of Object.entries(byDimension)) {
        if (!state.progress[id])
          ctx.addIssue({
            code: 'custom',
            path: ['weakness', id],
            message: '弱项没有对应学习记录',
          })
        if (
          weak &&
          new Set(weak.successSessionIds).size !== weak.successSessionIds.length
        )
          ctx.addIssue({
            code: 'custom',
            path: ['weakness', id, dimension],
            message: '独立成功会话重复',
          })
      }
    if (state.reviewSession) {
      const session = state.reviewSession
      if (
        !session.wordIds.length ||
        new Set(session.wordIds).size !== session.wordIds.length ||
        session.index > session.wordIds.length ||
        (session.phase !== 'complete' &&
          session.index >= session.wordIds.length)
      )
        ctx.addIssue({
          code: 'custom',
          path: ['reviewSession'],
          message: '复习队列或位置无效',
        })
    }
  })
export type LearningState = z.infer<typeof learningStateSchema>
export function emptyLearningState(scope: LearningScope): LearningState {
  return {
    schemaVersion: 2,
    scope,
    revision: 0,
    goal: 10,
    plans: {},
    progress: {},
    activityDays: [],
    session: null,
    groups: [],
    ...emptyReviewExtension(),
  }
}
const meta = commandMeta
export const learningCommandSchema = z.discriminatedUnion('type', [
  z
    .object({ ...meta, type: z.literal('start'), sessionId: z.string().min(1) })
    .strict(),
  z.object({ ...meta, type: z.literal('flip') }).strict(),
  z
    .object({
      ...meta,
      type: z.literal('quiz'),
      direct: z.boolean().optional(),
    })
    .strict(),
  z
    .object({
      ...meta,
      type: z.literal('answer'),
      choiceKey: z.string().min(1),
    })
    .strict(),
  z.object({ ...meta, type: z.literal('next') }).strict(),
  z.object({ ...meta, type: z.literal('set-goal'), goal: goalSchema }).strict(),
  z
    .object({
      ...meta,
      type: z.literal('set-level'),
      level: studyLevelSchema,
      newSessionId: z.string().min(1).optional(),
    })
    .strict(),
  z.object({ ...meta, type: z.literal('reset-demo') }).strict(),
  ...reviewCommands,
])
export type LearningCommand = z.infer<typeof learningCommandSchema>
export type LearningIntent =
  | { type: 'start' }
  | { type: 'flip' }
  | { type: 'quiz'; direct?: boolean }
  | { type: 'answer'; choiceKey: string }
  | { type: 'next' }
  | { type: 'set-goal'; goal: DailyGoal }
  | { type: 'set-level'; level: StudyLevel; startGroup?: boolean }
  | { type: 'reset-demo' }
  | ReviewIntent
export function localDay(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export function emptyScore(): DimensionScore {
  return { attempts: 0, correct: 0, wrong: 0, retryAttempts: 0 }
}
