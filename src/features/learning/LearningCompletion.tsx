import type { RefObject } from 'react'
import { ArrowRight, CheckCircle } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Button, PageHeading, Progress } from '../../components/ui'
import { dimensionTotals } from '../../domain/learning/engine'
import type { LearningState } from '../../domain/learning/model'
import { useLearning } from './context'
import { DimensionStats } from './DimensionStats'
import { LearningOptions, LearningSaveStatus } from './LearningStatus'
import { reviewSummary } from '../../domain/review/queries'

export function LearningCompletion({
  session,
  completed,
  today,
  remaining,
  headingRef,
}: {
  session: NonNullable<LearningState['session']>
  completed: number
  today: number
  remaining: number
  headingRef: RefObject<HTMLHeadingElement | null>
}) {
  const { data, pool, day, now, scope, busy, send } = useLearning()
  const due = reviewSummary(data, pool, now, day).due
  const demo = scope === 'demo'
  const scores = dimensionTotals(data)
  const attempts = Object.values(scores).reduce(
    (sum, score) => sum + score.attempts,
    0,
  )
  return (
    <div className="learning-page learning-complete-page">
      <Link className="back-link" to="/">
        返回首页，保留进度
      </Link>
      <PageHeading
        title="本组首次学习完成"
        description={`今日首次学习 ${today} / ${data.goal} 词`}
      />
      {demo && (
        <p className="demo-notice">
          <span className="demo-label">隔离演示</span>
          只写入独立演示库，不计入正式学习记录。
        </p>
      )}
      <section className="learning-completion-panel">
        <div className="completion-heading">
          <span className="completion-symbol">
            <CheckCircle size={44} weight="duotone" aria-hidden="true" />
          </span>
          <div>
            <h2 ref={headingRef} tabIndex={-1}>
              这组{session.wordIds.length}个新词，走完第一遍了。
            </h2>
            <p>首次完成不代表长期掌握，接下来通过FSRS间隔复习继续巩固。</p>
          </div>
        </div>
        <div className="learning-progress">
          <span>
            本组 {completed} / {session.wordIds.length} 词
          </span>
          <Progress
            value={completed}
            max={session.wordIds.length}
            label="本组首次学习进度"
          />
        </div>
        <div className="completion-overview">
          <dl className="completion-facts">
            <div>
              <dt>本组首次完成</dt>
              <dd>
                {completed}
                <span>词</span>
              </dd>
            </div>
            <div>
              <dt>今日首次完成</dt>
              <dd>
                {today}
                <span>词</span>
              </dd>
            </div>
            <div>
              <dt>额外练习</dt>
              <dd>
                {session.extraUsed}
                <span>张</span>
              </dd>
            </div>
          </dl>
          <div className="completion-next">
            {due > 0 && (
              <Link
                className="button button-primary"
                to={`/review${demo ? '/demo' : ''}`}
              >
                先复习到期词（{due}）
              </Link>
            )}
            <h3>
              {remaining
                ? '按自己的节奏，再来一组。'
                : today >= data.goal
                  ? '今日目标已完成。'
                  : '当前可用新词已完成。'}
            </h3>
            {remaining ? (
              <Button
                variant={due ? 'secondary' : 'primary'}
                disabled={busy}
                onClick={() => {
                  void send({ type: 'start' })
                }}
              >
                学习下一组
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
            ) : (
              <Link
                className={`button button-${due ? 'secondary' : 'primary'}`}
                to="/"
              >
                返回学习首页
              </Link>
            )}
            <Link className="completion-secondary" to="/records">
              {demo ? '查看正式记录（不含演示）' : '查看学习记录'}
            </Link>
            <LearningSaveStatus />
          </div>
        </div>
        {session.deferredMistakes > 0 && (
          <p className="completion-pending">
            还有{session.deferredMistakes}
            个错误维度未在本组重练，已保留记录。本组不再增加重复。
          </p>
        )}
        {!remaining && today < data.goal && (
          <p>可用词条不足每日目标，不会用未发布内容补数。</p>
        )}
        <details className="completion-details">
          <summary>
            查看详细答题统计
            <span>
              {demo ? '演示' : '本机'}累计 {attempts} 次答题
            </span>
          </summary>
          <div className="completion-details-body">
            <h3>{demo ? '演示答题记录' : '本机答题记录'}</h3>
            <DimensionStats scores={scores} />
          </div>
        </details>
      </section>
      <LearningOptions />
    </div>
  )
}
