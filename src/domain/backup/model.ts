import { z } from 'zod'
import { grammarCatalogs } from '../grammar/library'
import {
  assertGrammarProgress,
  emptyGrammar,
  grammarProgressSchema,
} from '../grammar/progress'
import type { GrammarProgress } from '../grammar/progress'
import {
  emptyGenderState,
  genderPool,
  genderStateSchema,
} from '../gender/model'
import type { GenderState } from '../gender/model'
import { dayAtOffset } from '../review/queries'
import {
  learningStateSchema,
  learningCommandSchema,
  dimensions,
} from '../learning/model'
import type { LearningScope, LearningState } from '../learning/model'
import { newWordSessions } from '../learning/level-sessions'
import { isFormalStudyWord } from '../lexicon/schema'
import type { LexiconEntry } from '../lexicon/schema'
import { defaultStudyLevel, studyLevelSchema } from '../lexicon/study-levels'
import type { StudyLevel } from '../lexicon/study-levels'
import {
  instantSchema,
  fsrsLogSchema,
  reviewExtensionSchema,
} from '../review/model'

export const preferencesSchema = z
  .object({
    version: z.literal(1),
    ttsEnabled: z.boolean(),
    voiceURI: z.string().max(500).nullable(),
  })
  .strict()
export type Preferences = z.infer<typeof preferencesSchema>
export const defaultPreferences = (): Preferences => ({
  version: 1,
  ttsEnabled: false,
  voiceURI: null,
})
const feedback = z
  .object({
    wordId: z.string().optional(),
    dimension: z.enum(dimensions),
    correct: z.boolean(),
    selectedLabel: z.string().optional(),
    correctLabel: z.string().optional(),
    explanation: z.string().optional(),
  })
  .strict()
export const storedEventSchema = z
  .object({
    id: z.string().min(1).max(250),
    scope: z.enum(['real', 'demo']),
    at: instantSchema,
    day: z.string().optional(),
    type: z.string().optional(),
    command: learningCommandSchema.optional(),
    clockMode: z.enum(['system', 'demo-simulated']).optional(),
    observedAt: instantSchema.nullable().optional(),
    wordId: z.string().nullable().optional(),
    fsrs: reviewExtensionSchema.shape.reviewLogs.element.nullable().optional(),
    feedback: feedback.nullable().optional(),
    flow: z.enum(['new', 'reinforcement', 'review', 'settings']).optional(),
    taskKind: z
      .enum(['initial', 'retry', 'plural-check'])
      .nullable()
      .optional(),
    sessionId: z.string().nullable().optional(),
    completedGroup: z
      .enum(['new', 'review', 'reinforcement'])
      .nullable()
      .optional(),
  })
  .strict()
export type StoredEvent = z.infer<typeof storedEventSchema>
export interface LearningSnapshot {
  state: LearningState
  events: StoredEvent[]
  preferences: Preferences
  gender?: GenderState
  grammar?: GrammarProgress
  selectedLevel?: StudyLevel
}
const backupBase = z
  .object({
    application: z.literal('Wortly'),
    formatVersion: z.literal(1),
    storageVersion: z.literal(3),
    fsrsVersion: z.literal('5.4.2'),
    id: z.uuid(),
    exportedAt: instantSchema,
    scope: z.enum(['real', 'demo']),
    catalog: z.array(
      z
        .object({
          id: z.string(),
          contentVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
        })
        .strict(),
    ),
    payload: z
      .object({
        state: learningStateSchema,
        events: z.array(storedEventSchema),
        preferences: preferencesSchema,
      })
      .strict(),
  })
  .strict()
const versionTwoBackupSchema = backupBase.extend({
  formatVersion: z.literal(2),
  storageVersion: z.literal(4),
  payload: backupBase.shape.payload.extend({ gender: genderStateSchema }),
})
const versionThreeLegacySchema = versionTwoBackupSchema.extend({
  formatVersion: z.literal(3),
  payload: versionTwoBackupSchema.shape.payload.extend({
    selectedLevel: studyLevelSchema,
  }),
})
export const learningStorageVersion = 6 as const
const betaThreeBackupSchema = versionThreeLegacySchema.extend({
  storageVersion: z.literal(5),
  payload: versionThreeLegacySchema.shape.payload.extend({
    grammar: grammarProgressSchema,
  }),
})
const currentBackupSchema = betaThreeBackupSchema.extend({
  storageVersion: z.literal(learningStorageVersion),
})
// 旧格式在入口补齐语法、等级或词性字段，保留所有已有记录。
export const backupSchema = z.union([
  currentBackupSchema,
  betaThreeBackupSchema.transform((legacy) => ({
    ...legacy,
    storageVersion: learningStorageVersion,
  })),
  versionThreeLegacySchema.transform((legacy) => ({
    ...legacy,
    storageVersion: learningStorageVersion,
    payload: { ...legacy.payload, grammar: emptyGrammar(legacy.scope) },
  })),
  versionTwoBackupSchema.transform((legacy) => ({
    ...legacy,
    formatVersion: 3 as const,
    storageVersion: learningStorageVersion,
    payload: {
      ...legacy.payload,
      selectedLevel: defaultStudyLevel,
      grammar: emptyGrammar(legacy.scope),
    },
  })),
  backupBase.transform((legacy) => ({
    ...legacy,
    formatVersion: 3 as const,
    storageVersion: learningStorageVersion,
    payload: {
      ...legacy.payload,
      gender: emptyGenderState(legacy.scope),
      selectedLevel: defaultStudyLevel,
      grammar: emptyGrammar(legacy.scope),
    },
  })),
])
export type LearningBackup = z.infer<typeof backupSchema>
export const maxBackupBytes = 20 * 1024 * 1024
export function activeEvents(events: readonly StoredEvent[]): StoredEvent[] {
  const reset = events.reduce(
    (latest, event) =>
      event.type === 'reset-demo'
        ? Math.max(latest, event.command?.expectedRevision ?? -1)
        : latest,
    -1,
  )
  return events.filter(
    (event) => !event.command || event.command.expectedRevision >= reset,
  )
}
function references(snapshot: LearningSnapshot): Set<string> {
  const s = snapshot.state,
    ids = new Set<string>()
  const add = (values: readonly string[]) => values.forEach((id) => ids.add(id))
  add(Object.keys(s.progress))
  add(Object.keys(s.memoryCards))
  add(Object.keys(s.weakness))
  Object.values(s.plans).forEach((plan) => add(plan.wordIds))
  s.groups.forEach((group) => add(group.wordIds))
  for (const session of newWordSessions(s)) {
    add(session.wordIds)
    add(Object.keys(session.versions))
    add(session.history)
    add(session.pending.map((task) => task.wordId))
    add([session.task.wordId])
    if (session.feedback) add([session.feedback.wordId])
  }
  if (s.reviewSession) {
    add(s.reviewSession.wordIds)
    add(Object.keys(s.reviewSession.versions))
    add(Object.keys(s.reviewSession.cardRevisions))
    add(s.reviewSession.ratings.map((rating) => rating.wordId))
  }
  if (s.reinforcementSession) {
    add(Object.keys(s.reinforcementSession.versions))
    add(s.reinforcementSession.tasks.map((task) => task.wordId))
    add(s.reinforcementSession.pending.map((task) => task.wordId))
    if (s.reinforcementSession.feedback)
      add([s.reinforcementSession.feedback.wordId])
  }
  add(s.reviewLogs.map((log) => log.wordId))
  if (snapshot.gender) {
    add(snapshot.gender.events.map((event) => event.wordId))
    if (snapshot.gender.session) add(snapshot.gender.session.wordIds)
  }
  for (const event of snapshot.events) {
    if (event.wordId) add([event.wordId])
    if (event.feedback?.wordId) add([event.feedback.wordId])
    if (event.fsrs) add([event.fsrs.wordId])
    if (event.command && 'wordId' in event.command) add([event.command.wordId])
  }
  return ids
}
const validDay = (day: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(day) &&
  Number.isFinite(Date.parse(day)) &&
  new Date(`${day}T00:00:00Z`).toISOString().slice(0, 10) === day
export function validateBackup(
  input: unknown,
  scope: LearningScope,
  catalog: readonly LexiconEntry[],
  purpose: 'restore' | 'export' = 'restore',
): { backup: LearningBackup; warnings: string[] } {
  const parsed = backupSchema.safeParse(input)
  if (!parsed.success)
    throw new Error(
      '备份结构或版本不兼容：' +
        parsed.error.issues
          .slice(0, 5)
          .map((issue) => `${issue.path.join('.')} ${issue.message}`)
          .join('；'),
    )
  const b = parsed.data,
    s = b.payload.state,
    problems: string[] = [],
    warnings: string[] = []
  const manifest = new Map(
      b.catalog.map((word) => [word.id, word.contentVersion]),
    ),
    ids = references(b.payload)
  const catalogById = new Map(catalog.map((word) => [word.id, word]))
  const { formatVersion: inputVersion, storageVersion: inputStorage } =
    input as { formatVersion: number; storageVersion: number }
  assertGrammarProgress(b.payload.grammar, scope, grammarCatalogs[scope])
  if (inputStorage < 5) warnings.push('旧版备份的语法记录恢复为空。')
  if (inputVersion === 1)
    warnings.push('旧版备份已兼容转换，词性训练记录恢复为空。')
  if (inputVersion < 3) warnings.push('旧版备份的学习等级默认为 A1。')
  const gender = b.payload.gender
  if (gender.scope !== scope) problems.push('词性训练模式不匹配')
  if (
    scope === 'demo' &&
    b.payload.selectedLevel !== defaultStudyLevel &&
    !catalog.some(
      (word) =>
        word.id.startsWith('fixture-') && word.cefr === b.payload.selectedLevel,
    )
  )
    problems.push('当前演示未启用该等级的测试样本')
  const nouns = genderPool(catalog, scope)
  for (const event of gender.events) {
    const word = catalogById.get(event.wordId)
    if (manifest.get(event.wordId) !== event.contentVersion)
      problems.push('词性事件内容版本不匹配')
    if (
      purpose === 'restore' &&
      (!word ||
        word.partOfSpeech !== 'noun' ||
        word.grammar.article.state !== 'provided' ||
        word.grammar.article.value !== event.article)
    )
      problems.push('词性事件答案与词库不匹配')
  }
  if (gender.session) {
    for (const id of gender.session.wordIds) {
      if (manifest.get(id) !== gender.session.versions[id])
        problems.push('词性会话版本不匹配')
      if (
        purpose === 'restore' &&
        gender.session.phase !== 'complete' &&
        !nouns.some((word) => word.id === id)
      )
        problems.push('未完成词性训练没有可用的名词内容')
    }
  }
  if (b.scope !== scope || s.scope !== scope)
    problems.push('正式与演示模式不匹配，拒绝跨模式恢复')
  if (scope === 'real' && s.demoOffsetMs !== 0)
    problems.push('正式数据不能含演示时钟')
  if (manifest.size !== b.catalog.length || manifest.size !== ids.size)
    problems.push('词条清单重复或与引用不完整对应')
  const allowed = (id: string) =>
    scope === 'real' ? /^wl-\d{4}$/.test(id) : /^fixture-wl-\d{4}$/.test(id)
  for (const id of ids) {
    const word = catalogById.get(id)
    if (!allowed(id) || (!word && purpose === 'restore'))
      problems.push(`未知或跨模式词条：${id}`)
    else if (purpose === 'restore' && word?.contentVersion !== manifest.get(id))
      problems.push(`${id}词条版本不兼容，不会丢弃记录`)
    else if (scope === 'real' && (!word || !isFormalStudyWord(word)))
      warnings.push(`${id}当前未发布，保留历史但不能正式学习/复习`)
  }
  for (const id of manifest.keys())
    if (!ids.has(id)) problems.push(`多余词条引用：${id}`)
  const version = (id: string, value: string) => {
    if (manifest.get(id) !== value) problems.push(`${id}记录内容版本不匹配`)
  }
  for (const p of Object.values(s.progress)) {
    version(p.wordId, p.contentVersion)
    if (
      !!p.firstCompletedAt !== !!p.firstCompletedDay ||
      (p.firstCompletedDay && !validDay(p.firstCompletedDay))
    )
      problems.push('首次完成时间/日期不匹配')
    for (const score of Object.values(p.dimensions))
      if (
        score &&
        (score.correct + score.wrong !== score.attempts ||
          score.retryAttempts > score.attempts)
      )
        problems.push('维度次数关系错误')
  }
  for (const [key, plan] of Object.entries(s.plans))
    if (
      key !== plan.day ||
      !validDay(key) ||
      new Set(plan.wordIds).size !== plan.wordIds.length
    )
      problems.push('每日计划日期或词条重复')
  if (
    s.activityDays.some((day) => !validDay(day)) ||
    new Set(s.activityDays).size !== s.activityDays.length
  )
    problems.push('活跃日期无效或重复')
  if (new Set(s.groups.map((group) => group.id)).size !== s.groups.length)
    problems.push('已完成学习组重复')
  for (const group of s.groups)
    if (group.wordIds.some((id) => !s.progress[id]?.firstCompletedAt))
      problems.push('已完成组缺少对应首次完成记录')
  const newSessions = newWordSessions(s)
  const reservedWords = newSessions
    .filter(({ phase }) => phase !== 'complete')
    .flatMap(({ wordIds }) => wordIds)
  if (
    s.pausedNewSessions?.[b.payload.selectedLevel] ||
    new Set(newSessions.map(({ id }) => id)).size !== newSessions.length ||
    new Set(reservedWords).size !== reservedWords.length
  )
    problems.push('新词会话的等级、会话 ID 或未完成词条重复')
  const sessions = [...newSessions, s.reviewSession, s.reinforcementSession]
  for (const session of sessions)
    if (session) {
      if (
        purpose === 'restore' &&
        scope === 'real' &&
        session.phase !== 'complete' &&
        Object.keys(session.versions).some((id) => {
          const word = catalogById.get(id)
          return !word || !isFormalStudyWord(word)
        })
      )
        problems.push(
          '未完成正式会话含不可用于学习的词条，需匹配的词库才能恢复',
        )
      for (const [id, v] of Object.entries(session.versions)) version(id, v)
      if ((session.phase === 'complete') !== !!session.finishedAt)
        problems.push('会话阶段与完成时间不一致')
    }
  for (const session of newSessions) {
    if (
      new Set(session.wordIds).size !== session.wordIds.length ||
      session.nextIndex > session.wordIds.length ||
      !session.wordIds.includes(session.task.wordId) ||
      session.history.some((id) => !session.wordIds.includes(id)) ||
      session.pending.some((task) => !session.wordIds.includes(task.wordId))
    )
      problems.push('新词会话队列或位置无效')
    for (const id of session.wordIds)
      if (!session.versions[id]) problems.push('新词会话缺少版本')
    if (
      (session.phase === 'question' && !session.question) ||
      (session.phase === 'feedback' && !session.feedback)
    )
      problems.push('新词会话缺少题目/反馈')
  }
  const checkQuestion = (
    q: { choices: { key: string; label: string }[]; correctKey: string } | null,
  ) => {
    if (
      q &&
      (q.choices.length < 2 ||
        q.choices.length > 4 ||
        new Set(q.choices.map((choice) => choice.key)).size !==
          q.choices.length ||
        !q.choices.some((choice) => choice.key === q.correctKey))
    )
      problems.push('题目选项或答案关联无效')
  }
  for (const session of newSessions) checkQuestion(session.question)
  checkQuestion(s.reinforcementSession?.question ?? null)
  if (s.reinforcementSession) {
    const session = s.reinforcementSession
    if (
      !session.tasks.length ||
      session.index > session.tasks.length ||
      (session.phase !== 'complete' && session.index >= session.tasks.length)
    )
      problems.push('强化会话位置无效')
    for (const task of session.tasks)
      if (!s.progress[task.wordId] || !session.versions[task.wordId])
        problems.push('强化目标没有学习记录或版本')
  }
  const eventIds = new Set<string>(),
    events = activeEvents(b.payload.events)
  for (const event of b.payload.events) {
    if (eventIds.has(event.id)) problems.push('事件ID重复，拒绝重复计数')
    eventIds.add(event.id)
    if (
      event.scope !== scope ||
      (scope === 'real' && event.clockMode === 'demo-simulated')
    )
      problems.push('事件模式不匹配')
    if (event.day && !validDay(event.day)) problems.push('事件日期无效')
    if (
      event.command?.offsetMinutes !== undefined &&
      dayAtOffset(event.at, event.command.offsetMinutes) !== event.day
    )
      problems.push('事件本地日期与时区偏移不匹配')
    if (
      event.command &&
      (event.command.id !== event.id ||
        event.command.scope !== event.scope ||
        event.command.type !== event.type ||
        event.command.at !== event.at ||
        event.command.day !== event.day ||
        event.command.expectedRevision >= s.revision)
    )
      problems.push('事件与命令或状态版本不匹配')
    if (event.feedback?.wordId && event.wordId !== event.feedback.wordId)
      problems.push('答案反馈词条不匹配')
    if (
      event.fsrs &&
      (event.type !== 'review-rate' ||
        event.fsrs.id !== event.id ||
        event.fsrs.wordId !== event.wordId ||
        event.fsrs.log.review !== event.at)
    )
      problems.push('FSRS事件关联不匹配')
  }
  for (const log of s.reviewLogs) {
    fsrsLogSchema.parse(log.log)
    if (!validDay(log.day) || !s.memoryCards[log.wordId])
      problems.push('复习日志日期或记忆卡关联无效')
    const e = events.find((event) => event.id === log.id)
    if (!e || !e.fsrs || JSON.stringify(e.fsrs) !== JSON.stringify(log))
      problems.push('复习日志缺少对应唯一持久化事件')
    if (log.log.rating !== { Again: 1, Hard: 2, Good: 3 }[log.rating])
      problems.push('评分名称与FSRS等级不匹配')
  }
  for (const event of events)
    if (
      event.type === 'review-rate' &&
      !s.reviewLogs.some((log) => log.id === event.id)
    )
      problems.push('评分事件没有对应调度日志')
  for (const [id, memory] of Object.entries(s.memoryCards)) {
    version(id, memory.contentVersion)
    const card = memory.card,
      logs = s.reviewLogs.filter((log) => log.wordId === id)
    if (
      card.lapses > card.reps ||
      card.reps !== logs.length ||
      memory.revision !== logs.length ||
      memory.firstCompletionAt !== s.progress[id]?.firstCompletedAt
    )
      problems.push('FSRS计数或首次完成关联不一致')
    if (
      card.reps === 0
        ? card.state !== 0 || !!card.last_review
        : !card.last_review || card.stability <= 0 || card.state === 0
    )
      problems.push('FSRS状态与评分次数不一致')
    if (
      card.last_review &&
      (Date.parse(card.due) < Date.parse(card.last_review) ||
        logs.at(-1)?.log.review !== card.last_review)
    )
      problems.push('FSRS到期或最后复习时间不一致')
  }
  if (s.reviewSession) {
    const session = s.reviewSession
    for (const id of session.wordIds)
      if (
        !s.memoryCards[id] ||
        !session.versions[id] ||
        session.cardRevisions[id] === undefined
      )
        problems.push('复习队列没有对应长期卡/版本')
    if (
      session.ratings.length !==
      session.index + (session.phase === 'rated' ? 1 : 0)
    )
      problems.push('复习位置与评分数量不匹配')
    const ratedIds = session.wordIds.slice(
      0,
      session.index + (session.phase === 'rated' ? 1 : 0),
    )
    if (
      JSON.stringify(session.ratings.map((rating) => rating.wordId)) !==
      JSON.stringify(ratedIds)
    )
      problems.push('复习评分与队列顺序不匹配')
    for (const id of session.wordIds)
      if (
        s.memoryCards[id]?.revision !==
        (session.cardRevisions[id] ?? -1) + (ratedIds.includes(id) ? 1 : 0)
      )
        problems.push('复习会话卡片版本不匹配')
    for (const rating of session.ratings)
      if (
        !s.reviewLogs.some(
          (log) =>
            log.sessionId === session.id &&
            log.wordId === rating.wordId &&
            log.rating === rating.rating &&
            log.log.review === rating.at,
        ) ||
        rating.due !== s.memoryCards[rating.wordId]?.card.due
      )
        problems.push('复习会话评分缺少匹配日志或到期状态')
  }
  if (problems.length)
    throw new Error(
      '备份校验失败：' + [...new Set(problems)].slice(0, 8).join('；'),
    )
  return { backup: b, warnings: [...new Set(warnings)] }
}
export function createBackup(
  snapshot: LearningSnapshot,
  catalog: readonly LexiconEntry[],
  at = new Date(),
  id = crypto.randomUUID(),
): LearningBackup {
  const newSessions = newWordSessions(snapshot.state)
  const manifest = [...references(snapshot)].sort().map((id) => ({
    id,
    contentVersion:
      snapshot.state.progress[id]?.contentVersion ??
      snapshot.state.memoryCards[id]?.contentVersion ??
      newSessions.find(({ versions }) => versions[id])?.versions[id] ??
      snapshot.state.reviewSession?.versions[id] ??
      snapshot.state.reinforcementSession?.versions[id] ??
      snapshot.gender?.session?.versions[id] ??
      snapshot.gender?.events.find((event) => event.wordId === id)
        ?.contentVersion ??
      catalog.find((entry) => entry.id === id)?.contentVersion ??
      'unknown',
  }))
  const backup = {
    application: 'Wortly',
    formatVersion: 3,
    storageVersion: learningStorageVersion,
    fsrsVersion: '5.4.2',
    id,
    exportedAt: at.toISOString(),
    scope: snapshot.state.scope,
    catalog: manifest,
    payload: structuredClone({
      ...snapshot,
      gender: snapshot.gender ?? emptyGenderState(snapshot.state.scope),
      grammar: snapshot.grammar ?? emptyGrammar(snapshot.state.scope),
      selectedLevel: snapshot.selectedLevel ?? defaultStudyLevel,
    }),
  }
  const validated = validateBackup(
    backup,
    snapshot.state.scope,
    catalog,
    'export',
  ).backup
  if (
    new TextEncoder().encode(JSON.stringify(validated, null, 2)).byteLength >
    maxBackupBytes
  )
    throw new Error(
      '学习数据超过20MB备份上限，未生成无法恢复的文件；请保留浏览器数据并联系开发者。',
    )
  return validated
}
export function parseBackup(
  text: string,
  scope: LearningScope,
  catalog: readonly LexiconEntry[],
) {
  if (new TextEncoder().encode(text).byteLength > maxBackupBytes)
    throw new Error('备份超过20MB，未读取或修改数据')
  let input: unknown
  try {
    input = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('不是有效的UTF-8 JSON备份，未修改数据')
  }
  return validateBackup(input, scope, catalog)
}
