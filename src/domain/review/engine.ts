import type {
  LearningCommand,
  LearningState,
  LearningFeedback,
} from '../learning/model'
import type { LexiconEntry } from '../lexicon/schema'
import { eligiblePool } from '../learning/catalog-policy'
import { buildQuestion, localExplanation } from '../learning/questions'
import { activeFlow, dueCards } from './queries'
import { libraryVersion, schedulerProfile, scheduleReview } from './fsrs'
import { noteDimensionResult, weaknessTargets } from './state'

export function assertReviewCatalog(
  state: LearningState,
  input: readonly LexiconEntry[],
) {
  const pool = eligiblePool(input, state.scope)
  const session =
    state.reviewSession && state.reviewSession.phase !== 'complete'
      ? state.reviewSession
      : null
  const reinforcement =
    state.reinforcementSession &&
    state.reinforcementSession.phase !== 'complete'
      ? state.reinforcementSession
      : null
  for (const [id, version] of Object.entries({
    ...session?.versions,
    ...reinforcement?.versions,
  }))
    if (pool.find((word) => word.id === id)?.contentVersion !== version)
      throw Error(
        '复习词库版本或发布状态已变化，原会话仍保留；请恢复对应内容后继续。',
      )
}
function assertStep(
  session: { id: string; sequence: number } | null,
  command: { sessionId: string; sequence: number },
) {
  if (
    !session ||
    session.id !== command.sessionId ||
    session.sequence !== command.sequence
  )
    throw Error('复习步骤已变化，请读取最新进度；没有重复评分。')
}
function assertAvailable(
  state: LearningState,
  expected: 'review' | 'reinforce',
) {
  const active = activeFlow(state)
  if (active && active !== expected)
    throw Error('请先继续未完成的学习或练习会话，原进度已保留。')
}
export function applyReviewCommand(
  state: LearningState,
  command: LearningCommand,
  input: readonly LexiconEntry[],
): boolean {
  const pool = eligiblePool(input, state.scope)
  if (command.type === 'demo-advance-time') {
    if (state.scope !== 'demo')
      throw Error('仅隔离演示可推进模拟时间，不能修改正式记录或系统时钟。')
    state.demoOffsetMs += 86400000
    return true
  }
  if (command.type === 'start-review') {
    assertAvailable(state, 'review')
    if (state.reviewSession && state.reviewSession.phase !== 'complete') {
      if (!state.reviewSession.paused) return false
      state.reviewSession.paused = false
      state.reviewSession.sequence++
      return true
    }
    const cards = dueCards(state, pool, new Date(command.at)).slice(0, 10)
    if (!cards.length) return false
    state.reviewSession = {
      paused: false,
      id: command.sessionId,
      wordIds: cards.map((card) => card.wordId),
      versions: Object.fromEntries(
        cards.map((card) => [card.wordId, card.contentVersion]),
      ),
      cardRevisions: Object.fromEntries(
        cards.map((card) => [card.wordId, card.revision]),
      ),
      index: 0,
      sequence: 0,
      phase: 'recall',
      startedAt: command.at,
      finishedAt: null,
      ratings: [],
    }
    return true
  }
  if (
    command.type === 'review-flip' ||
    command.type === 'review-rate' ||
    command.type === 'review-next' ||
    command.type === 'review-pause'
  ) {
    const session = state.reviewSession
    assertStep(session, command)
    if (!session || session.phase === 'complete')
      throw Error('本组复习已完成，不能再次评分。')
    if (session.paused) throw Error('复习已暂停，请先恢复原会话。')
    if (command.type === 'review-pause') {
      session.paused = true
      session.sequence++
      return true
    }
    const id = session.wordIds[session.index]!
    const memory = state.memoryCards[id]!
    if (command.type === 'review-flip') {
      if (!['recall', 'revealed'].includes(session.phase))
        throw Error('此卡已评分，请进入下一词。')
      session.phase = session.phase === 'recall' ? 'revealed' : 'recall'
    } else if (command.type === 'review-rate') {
      if (session.phase !== 'revealed')
        throw Error('请先主动回忆并翻面核对，再评分；已评分不能重交。')
      if (
        command.wordId !== id ||
        memory.revision !== session.cardRevisions[id]
      )
        throw Error('卡片已更新，拒绝重复或陈旧评分。')
      if (Date.parse(memory.card.due) > Date.parse(command.at))
        throw Error('当前系统时间尚未到该卡到期时间，请校准时间或稍后再复习。')
      const result = scheduleReview(
        memory.card,
        new Date(command.at),
        command.rating,
      )
      memory.card = result.card
      memory.revision++
      state.reviewLogs.push({
        id: command.id,
        sessionId: session.id,
        wordId: id,
        day: command.day,
        rating: command.rating,
        libraryVersion,
        profile: schedulerProfile,
        log: result.log as (typeof state.reviewLogs)[number]['log'],
      })
      session.ratings.push({
        wordId: id,
        rating: command.rating,
        at: command.at,
        due: result.card.due,
      })
      session.phase = 'rated'
      if (!state.activityDays.includes(command.day))
        state.activityDays.push(command.day)
    } else {
      if (session.phase !== 'rated') throw Error('请完成一次评分后继续。')
      session.index++
      session.phase =
        session.index >= session.wordIds.length ? 'complete' : 'recall'
      if (session.phase === 'complete') session.finishedAt = command.at
    }
    session.sequence++
    return true
  }
  if (command.type === 'start-reinforcement') {
    assertAvailable(state, 'reinforce')
    if (
      state.reinforcementSession &&
      state.reinforcementSession.phase !== 'complete'
    ) {
      if (!state.reinforcementSession.paused) return false
      state.reinforcementSession.paused = false
      state.reinforcementSession.sequence++
      return true
    }
    const tasks = weaknessTargets(state, pool).slice(0, 5)
    if (!tasks.length) return false
    state.reinforcementSession = {
      paused: false,
      id: command.sessionId,
      tasks,
      versions: Object.fromEntries(
        tasks.map((task) => [
          task.wordId,
          pool.find((word) => word.id === task.wordId)!.contentVersion,
        ]),
      ),
      index: 0,
      sequence: 0,
      phase: 'question',
      question: buildQuestion(
        pool.find((word) => word.id === tasks[0]!.wordId)!,
        tasks[0]!.dimension,
        pool,
        0,
      ),
      feedback: null,
      extraUsed: 0,
      pending: [],
      deferred: 0,
      startedAt: command.at,
      finishedAt: null,
    }
    return true
  }
  if (
    command.type === 'reinforcement-answer' ||
    command.type === 'reinforcement-next' ||
    command.type === 'reinforcement-pause'
  ) {
    const session = state.reinforcementSession
    assertStep(session, command)
    if (!session || session.phase === 'complete')
      throw Error('本组强化已结束。')
    if (session.paused) throw Error('强化已暂停，请先恢复原会话。')
    if (command.type === 'reinforcement-pause') {
      session.paused = true
      session.sequence++
      return true
    }
    const task = session.tasks[session.index]!
    const word = pool.find((word) => word.id === task.wordId)!
    if (command.type === 'reinforcement-answer') {
      if (session.phase !== 'question' || !session.question)
        throw Error('该强化题已作答。')
      const question = session.question
      const selected = question.choices.find(
        (choice) => choice.key === command.choiceKey,
      )
      if (!selected) throw Error('强化选项不属于当前题。')
      const correct = selected.key === question.correctKey
      const correctLabel = question.choices.find(
        (choice) => choice.key === question.correctKey,
      )!.label
      const score = (state.progress[word.id]!.dimensions[task.dimension] ??= {
        attempts: 0,
        correct: 0,
        wrong: 0,
        retryAttempts: 0,
      })
      score.attempts++
      if (correct) score.correct++
      else {
        score.wrong++
        if (
          !session.pending.some(
            (p) => p.wordId === word.id && p.dimension === task.dimension,
          )
        )
          session.pending.push({
            wordId: word.id,
            dimension: task.dimension,
            afterIndex: session.index,
          })
      }
      if (task.retry) score.retryAttempts++
      noteDimensionResult(
        state,
        word.id,
        task.dimension,
        correct,
        session.id,
        command.at,
      )
      const feedback: LearningFeedback = {
        wordId: word.id,
        dimension: task.dimension,
        correct,
        selectedLabel: selected.label,
        correctLabel,
        explanation: localExplanation(
          {
            wordId: word.id,
            dimension: task.dimension,
            selectedLabel: selected.label,
            correctLabel,
          },
          word,
        ),
      }
      session.feedback = feedback
      session.phase = 'feedback'
      if (!state.activityDays.includes(command.day))
        state.activityDays.push(command.day)
    } else {
      if (session.phase !== 'feedback') throw Error('请先完成当前强化题。')
      if (session.extraUsed < 2) {
        const eligible = session.pending.find(
          (p) =>
            p.wordId !== task.wordId &&
            new Set(
              session.tasks
                .slice(p.afterIndex + 1, session.index + 1)
                .map((t) => t.wordId)
                .filter((id) => id !== p.wordId),
            ).size >= 2,
        )
        if (eligible) {
          session.tasks.splice(session.index + 1, 0, {
            wordId: eligible.wordId,
            dimension: eligible.dimension,
            retry: true,
          })
          session.pending.splice(session.pending.indexOf(eligible), 1)
          session.extraUsed++
          // 插入卡片后修正等待索引，不能把更早的卡片算作错误后的间隔。
          for (const pending of session.pending)
            if (pending.afterIndex > session.index) pending.afterIndex++
        }
      }
      session.index++
      session.feedback = null
      if (session.index >= session.tasks.length) {
        session.phase = 'complete'
        session.question = null
        session.finishedAt = command.at
        session.deferred = session.pending.length
      } else {
        const next = session.tasks[session.index]!
        session.question = buildQuestion(
          pool.find((word) => word.id === next.wordId)!,
          next.dimension,
          pool,
          session.sequence + 1,
        )
        session.phase = 'question'
      }
    }
    session.sequence++
    return true
  }
  return false
}
