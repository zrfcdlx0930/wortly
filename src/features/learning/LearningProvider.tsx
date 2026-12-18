import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { assertSessionCatalog } from '../../domain/learning/engine'
import { emptyLearningState, localDay } from '../../domain/learning/model'
import type {
  LearningCommand,
  LearningIntent,
  LearningScope,
} from '../../domain/learning/model'
import type { LexiconEntry } from '../../domain/lexicon/schema'
import { learningRepository } from '../../storage/learning-repository'
import type { LearningRepository } from '../../storage/learning-repository'
import { learningLevelMemberships, learningPool } from './catalog'
import {
  defaultStudyLevel,
  wordsAtLevel,
} from '../../domain/lexicon/study-levels'
import { LearningContext } from './context'
import { defaultPreferences } from '../../domain/backup/model'
import type { LearningSnapshot } from '../../domain/backup/model'

const wallClock = () => new Date()
export function LearningProvider({
  scope,
  children,
  repository: injectedRepository,
  pool: injectedPool,
  clock = wallClock,
}: {
  scope: LearningScope
  children: ReactNode
  repository?: LearningRepository
  pool?: readonly LexiconEntry[]
  clock?: () => Date
}) {
  const repository = useMemo(
    () => injectedRepository ?? learningRepository(scope),
    [injectedRepository, scope],
  )
  const pool = useMemo(
    () => injectedPool ?? learningPool(scope),
    [injectedPool, scope],
  )
  const [snapshot, setSnapshot] = useState<LearningSnapshot>(() => ({
    state: emptyLearningState(scope),
    events: [],
    preferences: defaultPreferences(),
  }))
  const data = snapshot.state
  const selectedLevel = snapshot.selectedLevel ?? defaultStudyLevel
  const memberships = useMemo(() => learningLevelMemberships(scope), [scope])
  const newWordPool = useMemo(
    () => wordsAtLevel(pool, selectedLevel, memberships),
    [pool, selectedLevel, memberships],
  )
  const [wallNow, setWallNow] = useState(() => clock())
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const busyRef = useRef(false)
  const mounted = useRef(false)
  const channel = useRef<BroadcastChannel | null>(null)
  const accept = useCallback((next: LearningSnapshot) => {
    setSnapshot((previous) =>
      next.state.revision >= previous.state.revision &&
      (next.gender?.revision ?? 0) >= (previous.gender?.revision ?? 0) &&
      (next.grammar?.revision ?? 0) >= (previous.grammar?.revision ?? 0)
        ? next
        : previous,
    )
  }, [])
  const reload = useCallback(
    () =>
      repository
        .load(pool, memberships)
        .then(async (state) =>
          repository.readSnapshot
            ? repository.readSnapshot()
            : { state, events: [], preferences: defaultPreferences() },
        )
        .then((loaded) => {
          assertSessionCatalog(loaded.state, pool)
          if (mounted.current) {
            accept(loaded)
            setWallNow(clock())
            setError(null)
          }
        })
        .catch((cause: unknown) => {
          if (mounted.current)
            setError(
              cause instanceof Error ? cause.message : '读取本地进度失败。',
            )
        })
        .finally(() => {
          if (mounted.current) setReady(true)
        }),
    [repository, pool, memberships, accept, clock],
  )
  useEffect(() => {
    mounted.current = true
    void reload()
    const onFocus = () => {
      void reload()
    }
    const timer = window.setInterval(() => setWallNow(clock()), 15000)
    window.addEventListener('focus', onFocus)
    // 通道只通知重新读取本机数据库，不发送学习内容；不支持时仍可刷新或聚焦恢复。
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        channel.current = new BroadcastChannel(`wortly-learning:${scope}`)
        channel.current.onmessage = onFocus
      }
    } catch {
      channel.current = null
    }
    return () => {
      mounted.current = false
      window.clearInterval(timer)
      window.removeEventListener('focus', onFocus)
      channel.current?.close()
      channel.current = null
    }
  }, [reload, scope, clock])
  const send = useCallback(
    async (intent: LearningIntent, onApplied?: (revision: number) => void) => {
      // 同一事件循环内即刻锁定；数据库的唯一事件/版本校验仍是最终防线。
      if (busyRef.current || !ready || error) return
      busyRef.current = true
      setBusy(true)
      setMessage(null)
      try {
        const observed = clock()
        const time = new Date(observed.getTime() + data.demoOffsetMs)
        const reviewAction = intent.type.startsWith('review-')
        const reinforceAction = intent.type.startsWith('reinforcement-')
        const session = reviewAction
          ? data.reviewSession
          : reinforceAction
            ? data.reinforcementSession
            : data.session
        const stepBound =
          reviewAction ||
          reinforceAction ||
          ['flip', 'quiz', 'answer', 'next'].includes(intent.type)
        const id =
          stepBound && session
            ? `${scope}:${session.id}:${session.sequence}:${intent.type}`
            : `${scope}:${crypto.randomUUID()}`
        const command = {
          ...(intent.type === 'set-level'
            ? { type: intent.type, level: intent.level }
            : intent),
          id,
          scope,
          expectedRevision: data.revision,
          at: time.toISOString(),
          observedAt: observed.toISOString(),
          offsetMinutes: time.getTimezoneOffset(),
          day: localDay(time),
          ...(['start', 'start-review', 'start-reinforcement'].includes(
            intent.type,
          )
            ? { sessionId: `${scope}-session-${crypto.randomUUID()}` }
            : {}),
          ...(intent.type === 'set-level' && intent.startGroup
            ? { newSessionId: scope + '-session-' + crypto.randomUUID() }
            : {}),
          ...((reviewAction || reinforceAction) && session
            ? { sessionId: session.id, sequence: session.sequence }
            : {}),
          ...(intent.type === 'review-rate' && data.reviewSession
            ? { wordId: data.reviewSession.wordIds[data.reviewSession.index] }
            : {}),
        } as LearningCommand
        const result = await repository.execute(command, pool, memberships)
        await reload()
        if (mounted.current) {
          setWallNow(clock())
          if (result.status === 'conflict')
            setMessage('其他页面已更新此步骤，已载入最新进度，请继续当前步骤。')
          if (result.status === 'applied') {
            // 仅向本页交付本次成功写入的版本，重读或重复命令不触发到站动效。
            onApplied?.(result.state.revision)
            // 通知失败不影响已经完成的本机事务，其他页面仍可聚焦后重新读取。
            try {
              channel.current?.postMessage({ revision: result.state.revision })
            } catch {
              /* 保留已提交结果。 */
            }
          }
        }
      } catch (cause) {
        if (mounted.current)
          setMessage(
            cause instanceof Error
              ? cause.message
              : '保存失败，本次变更未提交，请重试。',
          )
      } finally {
        busyRef.current = false
        if (mounted.current) setBusy(false)
      }
    },
    [ready, error, data, scope, clock, repository, pool, memberships, reload],
  )
  const runStorage = useCallback(
    async <T,>(
      operation: (repo: LearningRepository) => Promise<T>,
    ): Promise<T> => {
      if (busyRef.current || !ready || error)
        throw new Error('正在保存或存储未就绪，请稍后重试。')
      busyRef.current = true
      setBusy(true)
      try {
        const result = await operation(repository)
        await reload()
        try {
          channel.current?.postMessage({ storageChanged: true })
        } catch {
          /* 聚焦后仍可重读。 */
        }
        return result
      } finally {
        busyRef.current = false
        if (mounted.current) setBusy(false)
      }
    },
    [repository, reload, ready, error],
  )
  const now = useMemo(
    () => new Date(wallNow.getTime() + data.demoOffsetMs),
    [wallNow, data.demoOffsetMs],
  )
  const clockWarning =
    data.clockCheckpoint && now.getTime() < Date.parse(data.clockCheckpoint)
      ? '本机时间早于已保存记录。请校准系统时间后继续，原进度未改动。'
      : null
  const value = useMemo(
    () => ({
      scope,
      data,
      pool,
      newWordPool,
      day: localDay(now),
      now,
      clockWarning,
      ready,
      busy,
      error,
      message,
      send,
      reload,
      snapshot,
      preferences: snapshot.preferences,
      runStorage,
    }),
    [
      scope,
      data,
      pool,
      newWordPool,
      now,
      clockWarning,
      ready,
      busy,
      error,
      message,
      send,
      reload,
      snapshot,
      runStorage,
    ],
  )
  return (
    <LearningContext.Provider value={value}>
      {children}
    </LearningContext.Provider>
  )
}
