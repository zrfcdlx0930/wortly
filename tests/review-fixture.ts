import { previewEntries } from '../src/domain/lexicon/catalog'
import { demoLearningFixtures } from '../src/features/learning/catalog'
import { emptyLearningState, localDay } from '../src/domain/learning/model'
import type {
  LearningCommand,
  LearningScope,
  LearningState,
  LegacyLearningState,
} from '../src/domain/learning/model'
import { ensureMemoryCards } from '../src/domain/review/state'

// 仅供自动测试的独立内存数据；发布态副本没有写入正式词库或审批登记。
export const publishedReviewFixtures = previewEntries
  .slice(0, 10)
  .map((entry, index) => ({
    ...structuredClone(entry),
    id: `wl-${9101 + index}`,
    review: { status: 'published' as const, pendingChecks: [] },
  }))
export const testNow = new Date('2026-10-20T10:00:00Z')
let serial = 0
export function reviewFixture(scope: LearningScope = 'demo', count = 3) {
  const pool = scope === 'demo' ? demoLearningFixtures : publishedReviewFixtures
  let state = emptyLearningState(scope)
  for (const word of pool.slice(0, count))
    state.progress[word.id] = {
      wordId: word.id,
      contentVersion: word.contentVersion,
      firstCompletedAt: '2026-10-20T09:00:00.000Z',
      firstCompletedDay: '2026-10-20',
      dimensions: {
        meaning: { attempts: 1, correct: 1, wrong: 0, retryAttempts: 0 },
      },
    }
  state = ensureMemoryCards(state, pool)
  state.clockCheckpoint = '2026-10-20T09:00:00.000Z'
  return { state, pool }
}
export function reviewCommand(
  state: LearningState,
  payload: Record<string, unknown>,
  now = testNow,
  id = `review-test-event-${++serial}`,
): LearningCommand {
  const type = String(payload.type)
  const session = type.startsWith('review-')
    ? state.reviewSession
    : type.startsWith('reinforcement-')
      ? state.reinforcementSession
      : null
  return {
    id,
    scope: state.scope,
    expectedRevision: state.revision,
    day: localDay(now),
    at: now.toISOString(),
    offsetMinutes: now.getTimezoneOffset(),
    ...(['start-review', 'start-reinforcement', 'start'].includes(type)
      ? { sessionId: `review-test-session-${++serial}` }
      : {}),
    ...(session ? { sessionId: session.id, sequence: session.sequence } : {}),
    ...(type === 'review-rate'
      ? { wordId: state.reviewSession!.wordIds[state.reviewSession!.index] }
      : {}),
    ...payload,
  } as LearningCommand
}
export function legacyFixture(state: LearningState): LegacyLearningState {
  return {
    schemaVersion: 1,
    scope: state.scope,
    revision: state.revision,
    goal: state.goal,
    plans: structuredClone(state.plans),
    progress: structuredClone(state.progress),
    activityDays: [...state.activityDays],
    session: structuredClone(state.session),
    groups: structuredClone(state.groups),
  }
}
