import { z } from 'zod'
import type { Card, ReviewLog } from 'ts-fsrs'
import { commandMeta, dimensions } from '../learning/shared'

const count = z.number().int().nonnegative()
const finite = z.number().finite().nonnegative()
export const instantSchema = z.iso
  .datetime()
  .refine((value) => Number.isFinite(Date.parse(value)), '无效精确时间')
export const ratings = ['Again', 'Hard', 'Good'] as const
export type ReviewRating = (typeof ratings)[number]
export type StoredFSRSCard = Omit<Card, 'due' | 'last_review'> & {
  due: string
  last_review?: string
}
export type StoredFSRSLog = Omit<ReviewLog, 'due' | 'review'> & {
  due: string
  review: string
}
export const fsrsCardSchema = z
  .object({
    due: instantSchema,
    stability: finite,
    difficulty: finite.max(10),
    elapsed_days: finite,
    scheduled_days: finite,
    learning_steps: count,
    reps: count,
    lapses: count,
    state: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
    last_review: instantSchema.optional(),
  })
  .strict() satisfies z.ZodType<StoredFSRSCard>
export const fsrsLogSchema = z
  .object({
    rating: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    state: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
    due: instantSchema,
    stability: finite,
    difficulty: finite.max(10),
    elapsed_days: finite,
    last_elapsed_days: finite,
    scheduled_days: finite,
    learning_steps: count,
    review: instantSchema,
  })
  .strict()
const memorySchema = z
  .object({
    wordId: z.string(),
    contentVersion: z.string(),
    firstCompletionAt: instantSchema,
    libraryVersion: z.literal('5.4.2'),
    profile: z.literal('defaults-fuzz-off-v1'),
    revision: count,
    card: fsrsCardSchema,
  })
  .strict()
export type MemoryCard = z.infer<typeof memorySchema>
const weakSchema = z
  .object({
    active: z.boolean(),
    successSessionIds: z.array(z.string()).max(2),
    excludedSessionIds: z.array(z.string()),
    lastFailureAt: instantSchema.nullable(),
    origin: z.enum(['legacy-aggregate', 'recorded']),
  })
  .strict()
export type WeaknessRecord = z.infer<typeof weakSchema>
const reviewSessionSchema = z
  .object({
    paused: z.boolean(),
    id: z.string(),
    wordIds: z.array(z.string()).max(10),
    versions: z.record(z.string(), z.string()),
    cardRevisions: z.record(z.string(), count),
    index: count,
    sequence: count,
    phase: z.enum(['recall', 'revealed', 'rated', 'complete']),
    startedAt: instantSchema,
    finishedAt: instantSchema.nullable(),
    ratings: z.array(
      z
        .object({
          wordId: z.string(),
          rating: z.enum(ratings),
          at: instantSchema,
          due: instantSchema,
        })
        .strict(),
    ),
  })
  .strict()
export type ReviewSession = z.infer<typeof reviewSessionSchema>
const reinforcementSessionSchema = z
  .object({
    paused: z.boolean(),
    id: z.string(),
    tasks: z
      .array(
        z
          .object({
            wordId: z.string(),
            dimension: z.enum(dimensions),
            retry: z.boolean(),
          })
          .strict(),
      )
      .max(7),
    versions: z.record(z.string(), z.string()),
    index: count,
    sequence: count,
    phase: z.enum(['question', 'feedback', 'complete']),
    question: z
      .object({
        dimension: z.enum(dimensions),
        prompt: z.string(),
        choices: z.array(
          z.object({ key: z.string(), label: z.string() }).strict(),
        ),
        correctKey: z.string(),
      })
      .strict()
      .nullable(),
    feedback: z
      .object({
        wordId: z.string(),
        dimension: z.enum(dimensions),
        correct: z.boolean(),
        selectedLabel: z.string(),
        correctLabel: z.string(),
        explanation: z.string(),
      })
      .strict()
      .nullable(),
    extraUsed: count.max(2),
    pending: z.array(
      z
        .object({
          wordId: z.string(),
          dimension: z.enum(dimensions),
          afterIndex: count,
        })
        .strict(),
    ),
    deferred: count,
    startedAt: instantSchema,
    finishedAt: instantSchema.nullable(),
  })
  .strict()
export type ReinforcementSession = z.infer<typeof reinforcementSessionSchema>
export const reviewExtensionSchema = z
  .object({
    memoryCards: z.record(z.string(), memorySchema),
    weakness: z.record(
      z.string(),
      z.partialRecord(z.enum(dimensions), weakSchema),
    ),
    reviewSession: reviewSessionSchema.nullable(),
    reinforcementSession: reinforcementSessionSchema.nullable(),
    reviewLogs: z.array(
      z
        .object({
          id: z.string(),
          sessionId: z.string(),
          wordId: z.string(),
          day: z.string(),
          rating: z.enum(ratings),
          libraryVersion: z.literal('5.4.2'),
          profile: z.literal('defaults-fuzz-off-v1'),
          log: fsrsLogSchema,
        })
        .strict(),
    ),
    clockCheckpoint: instantSchema.nullable(),
    demoOffsetMs: count,
  })
  .strict()
export function emptyReviewExtension(): z.infer<typeof reviewExtensionSchema> {
  return {
    memoryCards: {},
    weakness: {},
    reviewSession: null,
    reinforcementSession: null,
    reviewLogs: [],
    clockCheckpoint: null,
    demoOffsetMs: 0,
  }
}
const sessionMeta = {
  ...commandMeta,
  sessionId: z.string().min(1),
  sequence: count,
}
export const reviewCommands = [
  z
    .object({
      ...commandMeta,
      type: z.literal('start-review'),
      sessionId: z.string().min(1),
    })
    .strict(),
  z.object({ ...sessionMeta, type: z.literal('review-flip') }).strict(),
  z
    .object({
      ...sessionMeta,
      type: z.literal('review-rate'),
      wordId: z.string(),
      rating: z.enum(ratings),
    })
    .strict(),
  z.object({ ...sessionMeta, type: z.literal('review-next') }).strict(),
  z.object({ ...sessionMeta, type: z.literal('review-pause') }).strict(),
  z
    .object({
      ...commandMeta,
      type: z.literal('start-reinforcement'),
      sessionId: z.string().min(1),
    })
    .strict(),
  z
    .object({
      ...sessionMeta,
      type: z.literal('reinforcement-answer'),
      choiceKey: z.string(),
    })
    .strict(),
  z.object({ ...sessionMeta, type: z.literal('reinforcement-next') }).strict(),
  z.object({ ...sessionMeta, type: z.literal('reinforcement-pause') }).strict(),
  z.object({ ...commandMeta, type: z.literal('demo-advance-time') }).strict(),
] as const
export type ReviewIntent =
  | { type: 'start-review' }
  | { type: 'review-flip' }
  | { type: 'review-rate'; rating: ReviewRating }
  | { type: 'review-next' }
  | { type: 'review-pause' }
  | { type: 'start-reinforcement' }
  | { type: 'reinforcement-answer'; choiceKey: string }
  | { type: 'reinforcement-next' }
  | { type: 'reinforcement-pause' }
  | { type: 'demo-advance-time' }
