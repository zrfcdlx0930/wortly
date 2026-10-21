import { activeEvents } from '../backup/model'
import type { LearningSnapshot } from '../backup/model'
import { emptyScore, dimensions } from './model'
import type { Dimension } from './model'

export function recordSummary(snapshot: LearningSnapshot) {
  // 唯一事件是作答/评分次数来源；持久化首次完成投影保留旧版本历史，不补造旧事件。
  const events = [
    ...new Map(
      activeEvents(snapshot.events).map((event) => [event.id, event]),
    ).values(),
  ]
  const scores = Object.fromEntries(
    dimensions.map((dimension) => [dimension, emptyScore()]),
  ) as Record<Dimension, ReturnType<typeof emptyScore>>
  let initial = 0,
    short = 0,
    reinforcement = 0
  const sessions = new Set<string>(),
    completions = new Set<string>()
  for (const event of events) {
    if (
      ['answer', 'reinforcement-answer', 'review-rate'].includes(
        event.type ?? '',
      ) &&
      event.sessionId
    )
      sessions.add(event.sessionId)
    if (event.completedGroup && event.sessionId)
      completions.add(`${event.completedGroup}:${event.sessionId}`)
    if (
      ['answer', 'reinforcement-answer'].includes(event.type ?? '') &&
      event.feedback
    ) {
      const feedback = event.feedback,
        score = scores[feedback.dimension]
      score.attempts++
      if (feedback.correct) score.correct++
      else score.wrong++
      if (event.type === 'reinforcement-answer') reinforcement++
      else if (
        event.taskKind === 'retry' ||
        event.taskKind === 'plural-check'
      ) {
        short++
        score.retryAttempts++
      } else initial++
    }
  }
  const logs = new Map(snapshot.state.reviewLogs.map((log) => [log.id, log]))
  const reviews = events.filter(
    (event) => event.type === 'review-rate' && logs.has(event.id),
  ).length
  const attempts = Object.values(scores).reduce(
      (sum, score) => sum + score.attempts,
      0,
    ),
    correct = Object.values(scores).reduce(
      (sum, score) => sum + score.correct,
      0,
    )
  return {
    scores,
    attempts,
    correct,
    accuracy: attempts ? Math.round((correct * 100) / attempts) : null,
    initial,
    short,
    reinforcement,
    reviews,
    sessions: sessions.size,
    completedGroups: completions.size,
    historical:
      dimensions.some(
        (dimension) =>
          Object.values(snapshot.state.progress).reduce(
            (sum, p) => sum + (p.dimensions[dimension]?.attempts ?? 0),
            0,
          ) !== scores[dimension].attempts,
      ) ||
      events.some(
        (event) =>
          !event.command ||
          (['answer', 'review-rate', 'reinforcement-answer'].includes(
            event.type ?? '',
          ) &&
            !event.sessionId),
      ),
    learned: Object.values(snapshot.state.progress).filter(
      (progress) => progress.firstCompletedAt,
    ).length,
  }
}
