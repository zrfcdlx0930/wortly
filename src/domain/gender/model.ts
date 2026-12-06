import { z } from 'zod'
import type { LearningScope } from '../learning/model'
import { isFormalStudyWord } from '../lexicon/schema'
import type { LexiconEntry } from '../lexicon/schema'
import { instantSchema } from '../review/model'

export const articles = ['der', 'die', 'das'] as const
export const articleSchema = z.enum(articles)
export type Article = z.infer<typeof articleSchema>
const version = z.string().regex(/^\d+\.\d+\.\d+$/)
export const genderEventSchema = z
  .object({
    id: z.string().min(1),
    sessionId: z.string().min(1),
    index: z.number().int().min(0),
    wordId: z.string().min(1),
    contentVersion: version,
    selected: articleSchema,
    article: articleSchema,
    at: instantSchema,
  })
  .strict()
export const genderStateSchema = z
  .object({
    version: z.literal(1),
    scope: z.enum(['real', 'demo']),
    revision: z.number().int().min(0),
    events: z.array(genderEventSchema),
    session: z
      .object({
        id: z.string().min(1),
        mode: z.enum(['normal', 'weak']),
        wordIds: z.array(z.string().min(1)).min(1).max(10),
        versions: z.record(z.string(), version),
        index: z.number().int().min(0),
        phase: z.enum(['question', 'feedback', 'complete']),
        startedAt: instantSchema,
        finishedAt: instantSchema.nullable(),
      })
      .strict()
      .nullable(),
  })
  .strict()
  .superRefine((state, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: 'custom', message })
    const ids = new Set<string>(),
      perSession = new Map<string, Set<string>>()
    for (const event of state.events) {
      const words = perSession.get(event.sessionId) ?? new Set<string>()
      if (
        ids.has(event.id) ||
        words.has(event.wordId) ||
        event.id !== `${event.sessionId}:${event.index}`
      )
        fail('词性答题事件重复或标识不一致')
      if (
        !(state.scope === 'real' ? /^wl-\d{4}$/ : /^fixture-wl-\d{4}$/).test(
          event.wordId,
        )
      )
        fail('词性事件跨模式')
      if (event.index !== words.size) fail('词性答题序列不连续')
      ids.add(event.id)
      words.add(event.wordId)
      perSession.set(event.sessionId, words)
    }
    if (state.revision < state.events.length) fail('词性记录版本小于答题数')
    const s = state.session
    if (!s) return
    const answers = state.events.filter((e) => e.sessionId === s.id)
    if (
      new Set(s.wordIds).size !== s.wordIds.length ||
      Object.keys(s.versions).length !== s.wordIds.length ||
      s.wordIds.some(
        (id) =>
          !s.versions[id] ||
          !(state.scope === 'real' ? /^wl-\d{4}$/ : /^fixture-wl-\d{4}$/).test(
            id,
          ),
      )
    )
      fail('词性队列重复、跨模式或缺少版本')
    if (
      s.index >= s.wordIds.length ||
      (s.phase === 'complete') !== !!s.finishedAt ||
      (s.phase === 'complete' && s.index !== s.wordIds.length - 1)
    )
      fail('词性会话位置或完成状态不一致')
    if (
      answers.length !==
        (s.phase === 'question'
          ? s.index
          : s.phase === 'complete'
            ? s.wordIds.length
            : s.index + 1) ||
      answers.some(
        (e) =>
          s.wordIds[e.index] !== e.wordId ||
          s.versions[e.wordId] !== e.contentVersion,
      )
    )
      fail('词性会话与答题事件不一致')
  })
export type GenderState = z.infer<typeof genderStateSchema>
export type GenderEvent = z.infer<typeof genderEventSchema>
export const emptyGenderState = (scope: LearningScope): GenderState => ({
  version: 1,
  scope,
  revision: 0,
  events: [],
  session: null,
})
const meta = {
  scope: z.enum(['real', 'demo']),
  expectedRevision: z.number().int().min(0),
  at: instantSchema,
  sessionId: z.string().min(1),
}
export const genderCommandSchema = z.discriminatedUnion('type', [
  z
    .object({
      ...meta,
      type: z.literal('start'),
      mode: z.enum(['normal', 'weak']),
    })
    .strict(),
  z
    .object({
      ...meta,
      type: z.literal('answer'),
      index: z.number().int().min(0),
      selected: articleSchema,
    })
    .strict(),
  z
    .object({
      ...meta,
      type: z.literal('next'),
      index: z.number().int().min(0),
    })
    .strict(),
])
export type GenderCommand = z.infer<typeof genderCommandSchema>
export type GenderWord = LexiconEntry & { partOfSpeech: 'noun' }
export function genderPool(
  catalog: readonly LexiconEntry[],
  scope: LearningScope,
): GenderWord[] {
  const genders = { der: 'masculine', die: 'feminine', das: 'neuter' } as const
  return catalog.filter(
    (w): w is GenderWord =>
      w.partOfSpeech === 'noun' &&
      w.grammar.article.state === 'provided' &&
      w.grammar.gender.state === 'provided' &&
      genders[w.grammar.article.value] === w.grammar.gender.value &&
      w.meaningsZh.length > 0 &&
      (scope === 'real'
        ? isFormalStudyWord(w) && /^wl-\d{4}$/.test(w.id)
        : /^fixture-wl-\d{4}$/.test(w.id)),
  )
}
export function genderStats(events: readonly GenderEvent[]) {
  const result: Record<
    string,
    {
      correct: number
      wrong: number
      streak: number
      confusions: Partial<Record<Article, number>>
    }
  > = {}
  for (const e of events) {
    const s = (result[e.wordId] ??= {
      correct: 0,
      wrong: 0,
      streak: 0,
      confusions: {},
    })
    if (e.selected === e.article) {
      s.correct++
      s.streak++
    } else {
      s.wrong++
      s.streak = 0
      s.confusions[e.selected] = (s.confusions[e.selected] ?? 0) + 1
    }
  }
  return result
}
export function weakIds(state: GenderState) {
  return Object.entries(genderStats(state.events))
    .filter(([, s]) => s.wrong > 0 && s.streak < 2)
    .map(([id]) => id)
}
export function trainingQueue(
  state: GenderState,
  pool: readonly GenderWord[],
  mode: 'normal' | 'weak',
): GenderWord[] {
  const stats = genderStats(state.events),
    weak = new Set(weakIds(state))
  const ordinary = [...pool].sort((a, b) => {
    const x = stats[a.id],
      y = stats[b.id]
    return (
      (x ? x.correct + x.wrong : 0) - (y ? y.correct + y.wrong : 0) ||
      a.id.localeCompare(b.id)
    )
  })
  if (mode === 'normal') return ordinary.slice(0, 10)
  const hard = ordinary
    .filter((w) => weak.has(w.id))
    .sort(
      (a, b) =>
        stats[a.id]!.streak - stats[b.id]!.streak ||
        stats[b.id]!.wrong - stats[a.id]!.wrong ||
        a.id.localeCompare(b.id),
    )
  if (!hard.length) return []
  const count = Math.min(10, pool.length),
    selected = hard.slice(0, Math.ceil(count * 0.7))
  const fill = [
    ...ordinary.filter((w) => !weak.has(w.id)),
    ...hard.filter((w) => !selected.includes(w)),
  ]
  return [...selected, ...fill.slice(0, count - selected.length)]
}
export function applyGenderCommand(
  previous: GenderState,
  command: GenderCommand,
  catalog: readonly LexiconEntry[],
): { state: GenderState; status: 'applied' | 'duplicate' | 'conflict' } {
  if (command.scope !== previous.scope) throw Error('词性训练模式不匹配')
  if (
    command.type === 'answer' &&
    previous.events.some(
      (e) => e.id === `${command.sessionId}:${command.index}`,
    )
  )
    return { state: previous, status: 'duplicate' }
  if (command.expectedRevision !== previous.revision)
    return { state: previous, status: 'conflict' }
  const state = structuredClone(previous),
    pool = genderPool(catalog, state.scope)
  if (command.type === 'start') {
    if (
      state.session?.phase !== undefined &&
      state.session.phase !== 'complete'
    )
      throw Error('请先继续当前词性训练')
    if (state.events.some((e) => e.sessionId === command.sessionId))
      throw Error('训练会话标识已使用')
    const queue = trainingQueue(state, pool, command.mode)
    if (!queue.length)
      throw Error(
        command.mode === 'weak'
          ? '暂无可强化的词性弱项'
          : '暂无具备可靠冠词的名词',
      )
    state.session = {
      id: command.sessionId,
      mode: command.mode,
      wordIds: queue.map((w) => w.id),
      versions: Object.fromEntries(queue.map((w) => [w.id, w.contentVersion])),
      index: 0,
      phase: 'question',
      startedAt: command.at,
      finishedAt: null,
    }
  } else {
    const s = state.session
    if (!s || s.id !== command.sessionId || s.index !== command.index)
      throw Error('词性训练步骤已变化，请重新读取')
    const word = pool.find((w) => w.id === s.wordIds[s.index])
    if (!word || word.contentVersion !== s.versions[word.id])
      throw Error('训练词条或内容版本不兼容，原记录已保留')
    if (command.type === 'answer') {
      if (s.phase !== 'question') throw Error('当前题已作答')
      if (word.grammar.article.state !== 'provided')
        throw Error('当前词条无可靠冠词')
      state.events.push({
        id: `${s.id}:${s.index}`,
        sessionId: s.id,
        index: s.index,
        wordId: word.id,
        contentVersion: word.contentVersion,
        selected: command.selected,
        article: word.grammar.article.value,
        at: command.at,
      })
      s.phase = 'feedback'
    } else {
      if (s.phase !== 'feedback') throw Error('请先回答当前题')
      if (s.index + 1 === s.wordIds.length) {
        s.phase = 'complete'
        s.finishedAt = command.at
      } else {
        s.index++
        s.phase = 'question'
      }
    }
  }
  state.revision++
  return { state: genderStateSchema.parse(state), status: 'applied' }
}
