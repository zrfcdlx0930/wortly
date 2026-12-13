import type { LexiconEntry } from '../lexicon/schema'
import { defaultStudyLevel, wordsAtLevel } from '../lexicon/study-levels'
import type { StudyLevel, WordLevelMembership } from '../lexicon/study-levels'
import { eligiblePool } from './catalog-policy'
export { eligiblePool } from './catalog-policy'
import { applyReviewCommand, assertReviewCatalog } from '../review/engine'
import { ensureMemoryCards, noteDimensionResult } from '../review/state'
import { activeFlow, dayAtOffset } from '../review/queries'
import { newWordSessions } from './level-sessions'
import {
  buildQuestion,
  localExplanation,
  mandatoryDimensions,
} from './questions'
import { emptyLearningState, emptyScore, dimensions } from './model'
import type {
  Dimension,
  DimensionScore,
  LearningCommand,
  LearningSession,
  LearningState,
} from './model'

export function completedToday(state: LearningState, day: string): string[] {
  return Object.values(state.progress)
    .filter((word) => word.firstCompletedDay === day)
    .map((word) => word.wordId)
}
export function dailyPlan(
  state: LearningState,
  pool: readonly LexiconEntry[],
  day: string,
) {
  const words = eligiblePool(pool, state.scope)
  const completed = completedToday(state, day)
  const active =
    state.session && state.session.phase !== 'complete'
      ? state.session.wordIds.filter(
          (id) => !state.progress[id]?.firstCompletedAt,
        )
      : []
  const kept = [...new Set([...completed, ...active])]
  const reserved = new Set(
    Object.values(state.pausedNewSessions ?? {}).flatMap((session) =>
      session && session.phase !== 'complete' ? session.wordIds : [],
    ),
  )
  const candidates = [
    ...(state.plans[day]?.wordIds ?? []),
    ...words.map((word) => word.id),
  ]
  const available = new Set(words.map((word) => word.id))
  for (const id of candidates) {
    if (kept.length >= Math.max(state.goal, completed.length + active.length))
      break
    if (
      available.has(id) &&
      !kept.includes(id) &&
      !reserved.has(id) &&
      !state.progress[id]?.firstCompletedAt
    )
      kept.push(id)
  }
  return { day, goal: state.goal, wordIds: kept }
}
export function assertSessionCatalog(
  state: LearningState,
  pool: readonly LexiconEntry[],
) {
  assertReviewCatalog(state, pool)
  const available = new Map(
    eligiblePool(pool, state.scope).map((word) => [word.id, word]),
  )
  for (const session of newWordSessions(state)) {
    if (session.phase === 'complete') continue
    for (const id of session.wordIds) {
      const word = available.get(id)
      if (!word || word.contentVersion !== session.versions[id])
        throw new Error(
          '词库版本或发布状态已变化，原会话仍保留。请先使用原版本恢复，或等待兼容迁移；不会自动清除进度。',
        )
    }
  }
}
function enqueue(
  session: LearningSession,
  dimension: Dimension,
  kind: 'retry' | 'plural-check',
) {
  if (
    !session.pending.some(
      (task) =>
        task.wordId === session.task.wordId &&
        task.dimension === dimension &&
        task.kind === kind,
    )
  )
    session.pending.push({
      wordId: session.task.wordId,
      dimension,
      kind,
      afterHistoryIndex: session.history.length,
    })
}
function scheduleNext(
  state: LearningState,
  pool: readonly LexiconEntry[],
  at: string,
) {
  const session = state.session!
  const previousId = session.task.wordId
  const eligible = session.pending.filter(
    (task) =>
      task.wordId !== previousId &&
      new Set(
        session.history
          .slice(task.afterHistoryIndex)
          .filter((id) => id !== task.wordId),
      ).size >= 2,
  )
  const extra =
    session.extraUsed < 2
      ? (eligible.find((task) => task.kind === 'retry') ??
        (session.nextIndex >= session.wordIds.length
          ? eligible.find((task) => task.kind === 'plural-check')
          : undefined))
      : undefined
  session.feedback = null
  session.question = null
  session.back = false
  session.hasRevealed = false
  if (extra) {
    session.pending.splice(session.pending.indexOf(extra), 1)
    session.extraUsed++
    session.task = {
      wordId: extra.wordId,
      kind: extra.kind,
      dimension: extra.dimension,
      questionIndex: 0,
    }
    session.history.push(extra.wordId)
    session.phase = 'question'
    session.question = buildQuestion(
      pool.find((word) => word.id === extra.wordId)!,
      extra.dimension,
      pool,
      session.sequence,
    )
  } else if (session.nextIndex < session.wordIds.length) {
    const id = session.wordIds[session.nextIndex++]!
    session.task = {
      wordId: id,
      kind: 'initial',
      dimension: null,
      questionIndex: 0,
    }
    session.history.push(id)
    session.phase = 'introduce'
  } else {
    session.phase = 'complete'
    session.finishedAt = at
    session.deferredMistakes = session.pending.filter(
      (task) => task.kind === 'retry',
    ).length
    state.groups.push({
      id: session.id,
      wordIds: [...session.wordIds],
      finishedAt: at,
      extraCards: session.extraUsed,
      deferredMistakes: session.deferredMistakes,
    })
  }
}
function startNewGroup(
  state: LearningState,
  plan: ReturnType<typeof dailyPlan>,
  pool: readonly LexiconEntry[],
  sessionId: string,
) {
  const ids = plan.wordIds
    .filter((id) => !state.progress[id]?.firstCompletedAt)
    .slice(0, 5)
  if (!ids.length) return false
  state.plans[plan.day] = plan
  state.session = {
    id: sessionId,
    day: plan.day,
    wordIds: ids,
    versions: Object.fromEntries(
      ids.map((id) => [
        id,
        pool.find((word) => word.id === id)!.contentVersion,
      ]),
    ),
    phase: 'introduce',
    task: {
      wordId: ids[0]!,
      kind: 'initial',
      dimension: null,
      questionIndex: 0,
    },
    question: null,
    feedback: null,
    back: false,
    hasRevealed: false,
    nextIndex: 1,
    history: [ids[0]!],
    pending: [],
    extraUsed: 0,
    sequence: 0,
    finishedAt: null,
    deferredMistakes: 0,
  }
  return true
}

export function applyLearningCommand(
  previous: LearningState,
  command: LearningCommand,
  inputPool: readonly LexiconEntry[],
  level: StudyLevel = defaultStudyLevel,
  memberships: readonly WordLevelMembership[] = [],
): LearningState {
  if (command.scope !== previous.scope)
    throw new Error('学习命名空间不匹配，拒绝跨模式写入。')
  if (command.expectedRevision !== previous.revision)
    throw new Error('该步骤已在其他页面处理，请读取最新进度后继续。')
  const pool = eligiblePool(inputPool, previous.scope)
  assertSessionCatalog(previous, pool)
  if (
    command.offsetMinutes !== undefined &&
    dayAtOffset(command.at, command.offsetMinutes) !== command.day
  )
    throw Error('本地日期与精确时间不一致，未保存操作。')
  if (!Number.isFinite(Date.parse(command.at))) throw Error('学习时间无效。')
  if (
    command.type !== 'reset-demo' &&
    command.type !== 'demo-advance-time' &&
    previous.clockCheckpoint &&
    Date.parse(command.at) < Date.parse(previous.clockCheckpoint)
  )
    throw Error('系统时间早于已保存记录，请校准时间后继续；原数据未改动。')
  if (command.type === 'set-level') {
    if (command.level === level) return previous
    const pausedNewSessions = { ...previous.pausedNewSessions }
    const resumed = pausedNewSessions[command.level]
    delete pausedNewSessions[command.level]
    if (previous.session) pausedNewSessions[level] = previous.session
    const switched = {
      ...previous,
      revision: previous.revision + 1,
      session: resumed ?? null,
      pausedNewSessions,
      plans: { ...previous.plans },
    }
    const plan = dailyPlan(
      switched,
      wordsAtLevel(pool, command.level, memberships),
      command.day,
    )
    switched.plans[command.day] = plan
    if (
      command.newSessionId &&
      !resumed &&
      !activeFlow(switched) &&
      startNewGroup(switched, plan, pool, command.newSessionId)
    )
      switched.clockCheckpoint = command.at
    return switched
  }
  const state = structuredClone(ensureMemoryCards(previous, pool))
  if (command.type === 'reset-demo') {
    if (state.scope !== 'demo')
      throw new Error('正式学习记录不能通过演示重置。')
    const reset = emptyLearningState('demo')
    reset.revision = state.revision + 1
    return reset
  }
  if (
    [
      'start-review',
      'review-flip',
      'review-rate',
      'review-next',
      'review-pause',
      'start-reinforcement',
      'reinforcement-answer',
      'reinforcement-next',
      'reinforcement-pause',
      'demo-advance-time',
    ].includes(command.type)
  ) {
    if (!applyReviewCommand(state, command, pool)) return previous
    state.revision++
    if (
      !state.clockCheckpoint ||
      Date.parse(command.at) > Date.parse(state.clockCheckpoint)
    )
      state.clockCheckpoint = command.at
    return state
  }
  if (command.type === 'set-goal') {
    state.goal = command.goal
    state.plans[command.day] = dailyPlan(
      state,
      wordsAtLevel(pool, level, memberships),
      command.day,
    )
  } else if (command.type === 'start') {
    if (
      (state.reviewSession &&
        state.reviewSession.phase !== 'complete' &&
        !state.reviewSession.paused) ||
      (state.reinforcementSession &&
        state.reinforcementSession.phase !== 'complete' &&
        !state.reinforcementSession.paused)
    )
      throw Error('请先继续未完成的复习或强化会话。')
    if (state.session && state.session.phase !== 'complete') return previous
    const plan = dailyPlan(
      state,
      wordsAtLevel(pool, level, memberships),
      command.day,
    )
    if (!startNewGroup(state, plan, pool, command.sessionId)) return previous
  } else {
    const session = state.session
    if (!session || session.phase === 'complete')
      throw new Error('当前没有可处理的学习步骤。')
    const word = pool.find((item) => item.id === session.task.wordId)!
    if (command.type === 'flip') {
      if (session.phase !== 'introduce') throw new Error('当前步骤不能翻卡。')
      session.back = !session.back
      session.hasRevealed = true
    } else if (command.type === 'quiz') {
      if (
        session.phase !== 'introduce' ||
        (!session.hasRevealed && !command.direct)
      )
        throw new Error('请先回想并翻卡核对，再开始测验。')
      // 直接检测不伪造翻卡记录，后续作答和首次完成沿用同一状态机。
      session.phase = 'question'
      session.question = buildQuestion(
        word,
        mandatoryDimensions(word)[0]!,
        pool,
        session.sequence,
      )
    } else if (command.type === 'answer') {
      if (session.phase !== 'question' || !session.question)
        throw new Error('该题已经作答，不能再次计分。')
      const question = session.question
      const selected = question.choices.find(
        (choice) => choice.key === command.choiceKey,
      )
      if (!selected) throw new Error('选项不属于当前题目。')
      const correct = selected.key === question.correctKey
      const correctLabel = question.choices.find(
        (choice) => choice.key === question.correctKey,
      )!.label
      const progress = (state.progress[word.id] ??= {
        wordId: word.id,
        contentVersion: word.contentVersion,
        firstCompletedAt: null,
        firstCompletedDay: null,
        dimensions: {},
      })
      const score = (progress.dimensions[question.dimension] ??= emptyScore())
      score.attempts++
      if (correct) score.correct++
      else {
        score.wrong++
        enqueue(session, question.dimension, 'retry')
      }
      if (session.task.kind === 'retry') score.retryAttempts++
      noteDimensionResult(
        state,
        word.id,
        question.dimension,
        correct,
        session.id,
        command.at,
      )
      session.feedback = {
        wordId: word.id,
        dimension: question.dimension,
        correct,
        selectedLabel: selected.label,
        correctLabel,
        explanation: localExplanation(
          {
            wordId: word.id,
            dimension: question.dimension,
            selectedLabel: selected.label,
            correctLabel,
          },
          word,
        ),
      }
      session.phase = 'feedback'
      if (!state.activityDays.includes(command.day))
        state.activityDays.push(command.day)
    } else if (command.type === 'next') {
      if (session.phase !== 'feedback') throw new Error('请先完成当前题目。')
      const required = mandatoryDimensions(word)
      if (
        session.task.kind === 'initial' &&
        session.task.questionIndex + 1 < required.length
      ) {
        session.task.questionIndex++
        session.question = buildQuestion(
          word,
          required[session.task.questionIndex]!,
          pool,
          session.sequence + 1,
        )
        session.feedback = null
        session.phase = 'question'
      } else {
        if (session.task.kind === 'initial') {
          const progress = state.progress[word.id]!
          if (!progress.firstCompletedAt) {
            progress.firstCompletedAt = command.at
            progress.firstCompletedDay = command.day
          }
          if (
            word.partOfSpeech === 'noun' &&
            word.grammar.plural.state === 'provided'
          )
            enqueue(session, 'plural', 'plural-check')
        }
        scheduleNext(state, pool, command.at)
      }
    }
    session.sequence++
  }
  state.revision++
  state.clockCheckpoint = command.at
  return ensureMemoryCards(state, pool)
}
export function dimensionTotals(
  state: LearningState,
): Record<Dimension, DimensionScore> {
  const totals = Object.fromEntries(
    dimensions.map((dimension) => [dimension, emptyScore()]),
  ) as Record<Dimension, DimensionScore>
  for (const word of Object.values(state.progress))
    for (const dimension of dimensions) {
      const score = word.dimensions[dimension]
      if (score)
        for (const key of [
          'attempts',
          'correct',
          'wrong',
          'retryAttempts',
        ] as const)
          totals[dimension][key] += score[key]
    }
  return totals
}
export function learningStats(
  state: LearningState,
  day: string,
  now = new Date(),
) {
  const days = new Set(state.activityDays)
  const cursor = new Date(`${day}T12:00:00`)
  if (!days.has(day)) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (
    days.has(
      `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`,
    )
  ) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return {
    learned: Object.values(state.progress).filter(
      (word) => word.firstCompletedAt,
    ).length,
    newWords: completedToday(state, day).length,
    streak,
    reviews: state.reviewLogs.length,
    due: Object.values(state.memoryCards).filter(
      (memory) => Date.parse(memory.card.due) <= now.getTime(),
    ).length,
  }
}
