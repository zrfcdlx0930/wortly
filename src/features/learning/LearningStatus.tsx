import { useId } from 'react'
import { Link } from 'react-router-dom'
import { Button, PageHeading } from '../../components/ui'
import { goals } from '../../domain/learning/model'
import type { DailyGoal } from '../../domain/learning/model'
import { useLearning } from './context'
import { previewStudyLevels } from './catalog'
import {
  defaultStudyLevel,
  studyLevels,
} from '../../domain/lexicon/study-levels'
import type { StudyLevel } from '../../domain/lexicon/study-levels'

export function LearningStorageStatus() {
  const { ready, error, reload } = useLearning()
  return (
    <section className="storage-status" aria-busy={!ready}>
      <PageHeading
        title={error ? '本地进度暂时无法读取' : '正在读取本地进度'}
        description={error ?? '请稍候，正在恢复这台浏览器保存的学习记录。'}
      />
      {error ? (
        <>
          <p role="alert">
            原记录不会被自动清空，也不会把保存失败当作学习完成。
          </p>
          <Button
            onClick={() => {
              void reload()
            }}
          >
            重试读取
          </Button>
          <Link className="back-link" to="/">
            返回学习首页
          </Link>
        </>
      ) : (
        <p role="status">读取中…</p>
      )}
    </section>
  )
}
export function LearningSaveStatus() {
  const { busy, message, clockWarning } = useLearning()
  return (
    <div className="learning-save-status" aria-live="polite">
      {message || clockWarning ? (
        <p role="alert">{message ?? clockWarning}</p>
      ) : busy ? (
        <p>正在保存到本机…</p>
      ) : null}
    </div>
  )
}
export function GoalSelector({ id = 'daily-goal' }: { id?: string }) {
  const { data, busy, send, scope } = useLearning()
  return (
    <div className="goal-control">
      <label className="field-label" htmlFor={id}>
        {scope === 'demo' ? '演示每日新词目标' : '每日新词'}
      </label>
      <select
        id={id}
        value={data.goal}
        disabled={busy}
        aria-describedby={`${id}-help`}
        onChange={(event) => {
          void send({
            type: 'set-goal',
            goal: Number(event.target.value) as DailyGoal,
          })
        }}
      >
        {goals.map((goal) => (
          <option key={goal} value={goal}>
            {goal} 个词 / 天
          </option>
        ))}
      </select>
      <p id={`${id}-help`}>未开始的小组随目标调整；已开始的小组会保留。</p>
    </div>
  )
}

export function StudyLevelSelector() {
  const { scope, snapshot, busy, send } = useLearning()
  const id = useId()
  if (scope === 'demo' && !previewStudyLevels) return null
  return (
    <div className="study-level-control">
      <label className="field-label" htmlFor={id}>
        学习等级
      </label>
      <select
        id={id}
        value={snapshot?.selectedLevel ?? defaultStudyLevel}
        disabled={busy}
        onChange={(event) => {
          void send({
            type: 'set-level',
            level: event.currentTarget.value as StudyLevel,
          })
        }}
      >
        {studyLevels.map((level) => (
          <option key={level} value={level}>
            {level}
          </option>
        ))}
      </select>
    </div>
  )
}

export function LearningOptions() {
  const { scope, busy, send, now } = useLearning()
  return (
    <details className="learning-options">
      <summary>学习设置与存储说明</summary>
      <div className="learning-options-body">
        <GoalSelector id={`${scope}-learning-goal`} />
        <p>
          每次操作提交后自动保存，可关闭或刷新后继续。
          {scope === 'demo'
            ? '这里的目标和进度仅属于独立演示库。'
            : '只保存在当前浏览器，无云同步。'}
        </p>
        {scope === 'demo' && (
          <>
            <p>
              演示时间：{now.toLocaleString('zh-CN', { hour12: false })}
              。推进仅影响演示调度，不修改系统时间或正式记录。
            </p>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => {
                void send({ type: 'demo-advance-time' })
              }}
            >
              演示时间推进24小时
            </Button>
            <Button
              variant="quiet"
              disabled={busy}
              onClick={() => {
                void send({ type: 'reset-demo' })
              }}
            >
              重置演示进度
            </Button>
          </>
        )}
      </div>
    </details>
  )
}
