import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { assertSessionCatalog } from '../../domain/learning/engine'
import { emptyLearningState, localDay } from '../../domain/learning/model'
import type {
  LearningCommand,
  LearningIntent,
  LearningScope,
  LearningState,
} from '../../domain/learning/model'
import type { LexiconEntry } from '../../domain/lexicon/schema'
import { learningRepository } from '../../storage/learning-repository'
import type { LearningRepository } from '../../storage/learning-repository'
import { learningPool } from './catalog'
import { LearningContext } from './context'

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
  const [data, setData] = useState(() => emptyLearningState(scope))
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const busyRef = useRef(false)
  const mounted = useRef(false)
  const channel = useRef<BroadcastChannel | null>(null)
  const accept = useCallback((next: LearningState) => {
    setData((previous) =>
      next.revision >= previous.revision ? next : previous,
    )
  }, [])
  const reload = useCallback(
    () =>
      repository
        .load()
        .then((loaded) => {
          assertSessionCatalog(loaded, pool)
          if (mounted.current) {
            accept(loaded)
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
    [repository, pool, accept],
  )
  useEffect(() => {
    mounted.current = true
    void reload()
    const onFocus = () => {
      void reload()
    }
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
      window.removeEventListener('focus', onFocus)
      channel.current?.close()
      channel.current = null
    }
  }, [reload, scope])
  const send = useCallback(
    async (intent: LearningIntent) => {
      // 同一事件循环内即刻锁定；数据库的唯一事件/版本校验仍是最终防线。
      if (busyRef.current || !ready || error) return
      busyRef.current = true
      setBusy(true)
      setMessage(null)
      try {
        const time = clock()
        const session = data.session
        const stepBound = ['flip', 'quiz', 'answer', 'next'].includes(
          intent.type,
        )
        const id =
          stepBound && session
            ? `${scope}:${session.id}:${session.sequence}:${intent.type}`
            : `${scope}:${crypto.randomUUID()}`
        const command = {
          ...intent,
          id,
          scope,
          expectedRevision: data.revision,
          at: time.toISOString(),
          day: localDay(time),
          ...(intent.type === 'start'
            ? { sessionId: `${scope}-session-${crypto.randomUUID()}` }
            : {}),
        } as LearningCommand
        const result = await repository.execute(command, pool)
        if (mounted.current) {
          accept(result.state)
          if (result.status === 'conflict')
            setMessage('其他页面已更新此步骤，已载入最新进度，请继续当前步骤。')
          if (result.status === 'applied') {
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
    [ready, error, data, scope, clock, repository, pool, accept],
  )
  const value = useMemo(
    () => ({
      scope,
      data,
      pool,
      day: localDay(clock()),
      ready,
      busy,
      error,
      message,
      send,
      reload,
    }),
    [scope, data, pool, clock, ready, busy, error, message, send, reload],
  )
  return (
    <LearningContext.Provider value={value}>
      {children}
    </LearningContext.Provider>
  )
}
