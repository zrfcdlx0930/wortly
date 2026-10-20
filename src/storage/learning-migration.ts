import {
  legacyLearningStateSchema,
  learningStateSchema,
} from '../domain/learning/model'
import type { LearningScope, LearningState } from '../domain/learning/model'
import { emptyReviewExtension } from '../domain/review/model'

type OldEvent = {
  scope?: unknown
  at?: unknown
  wordId?: unknown
  feedback?: { correct?: unknown; dimension?: unknown }
}
function validEvents(
  input: unknown[],
  scope: LearningScope,
): Array<OldEvent & { at: string }> {
  return input.filter(
    (item): item is OldEvent & { at: string } =>
      !!item &&
      typeof item === 'object' &&
      (item as OldEvent).scope === scope &&
      typeof (item as OldEvent).at === 'string' &&
      Number.isFinite(Date.parse((item as OldEvent).at as string)),
  )
}
export function migrateLearningState(
  input: unknown,
  scope: LearningScope,
  eventInputs: unknown[] = [],
): LearningState {
  if (
    input &&
    typeof input === 'object' &&
    'schemaVersion' in input &&
    input.schemaVersion === 2
  ) {
    const current = learningStateSchema.parse(input)
    if (current.scope !== scope) throw Error('迁移模式与数据库不符。')
    return current
  }
  const old = legacyLearningStateSchema.parse(input)
  if (old.scope !== scope) throw Error('旧记录模式与数据库不符。')
  const events = validEvents(eventInputs, scope)
  const next: LearningState = {
    ...structuredClone(old),
    schemaVersion: 2,
    revision: old.revision + 1,
    ...emptyReviewExtension(),
  }
  const exclude =
    old.session && old.session.phase !== 'complete' ? [old.session.id] : []
  for (const [id, progress] of Object.entries(old.progress)) {
    for (const [dimension, score] of Object.entries(progress.dimensions)) {
      if (!score?.wrong) continue
      const last = events
        .filter(
          (event) =>
            event.wordId === id &&
            event.feedback?.dimension === dimension &&
            event.feedback.correct === false,
        )
        .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0]
      const byWord = (next.weakness[id] ??= {})
      byWord[dimension as keyof typeof progress.dimensions] = {
        active: true,
        successSessionIds: [],
        excludedSessionIds: [...exclude],
        lastFailureAt: last?.at ?? null,
        origin: 'legacy-aggregate',
      }
    }
  }
  const known = [
    ...events.map((event) => event.at),
    ...Object.values(old.progress).flatMap((p) =>
      p.firstCompletedAt ? [p.firstCompletedAt] : [],
    ),
    ...old.groups.map((group) => group.finishedAt),
  ]
  next.clockCheckpoint = known.length
    ? known.sort((a, b) => Date.parse(b) - Date.parse(a))[0]!
    : null
  // 不猜测未知历史成功；卡片初始化需要真实内容池，由后续幂等同步完成。
  return learningStateSchema.parse(next)
}
