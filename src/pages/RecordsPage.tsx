import { StudyCalendar } from '../components/StudyCalendar'
import { CheckCircle, Plant } from '@phosphor-icons/react'
import { InitialStateNotice, PageHeading } from '../components/ui'
import { Link } from 'react-router-dom'
import { learningStats, dimensionTotals } from '../domain/learning/engine'
import type { Dimension } from '../domain/learning/model'
import { useLearning } from '../features/learning/context'
import { LearningStorageStatus } from '../features/learning/LearningStatus'
import { DimensionStats } from '../features/learning/DimensionStats'
import { weaknessTargets } from '../domain/review/state'
import { recordSummary } from '../domain/learning/records'
import { defaultPreferences } from '../domain/backup/model'
import { reviewSummary } from '../domain/review/queries'

export function RecordsPage() {
  const { data, pool, day, now, ready, error, scope, snapshot } = useLearning()
  if (!ready || error) return <LearningStorageStatus />
  const stats = learningStats(data, day, now)
  const records = recordSummary(
    snapshot ?? { state: data, events: [], preferences: defaultPreferences() },
  )
  const due = reviewSummary(data, pool, now, day).due
  const suffix = scope === 'demo' ? '/demo' : ''
  const targets = weaknessTargets(data, pool)
  const weakCounts = Object.fromEntries(
    (['gender', 'plural', 'meaning', 'present', 'case'] as Dimension[]).map(
      (dimension) => [
        dimension,
        targets.filter((t) => t.dimension === dimension).length,
      ],
    ),
  )
  const historicScores = dimensionTotals(data)
  const scores = snapshot ? records.scores : historicScores
  const visible: Dimension[] = ['gender', 'plural', 'meaning']
  if (scores.present.attempts || historicScores.present.attempts)
    visible.push('present')
  if (scores.case.attempts || historicScores.case.attempts) visible.push('case')
  return (
    <div className="records-page">
      <PageHeading
        german="Lernbilanz"
        title="每一步，都留下印记。"
        description="从第一词开始积累，按照自己的节奏慢慢来。"
      >
        <StudyCalendar />
      </PageHeading>
      {scope === 'demo' && (
        <p className="demo-notice">
          <span className="demo-label">隔离演示记录</span>
          这些事件只来自演示库，不计入正式学习。
        </p>
      )}
      {scope !== 'demo' &&
        !Object.keys(data.progress).length &&
        !data.session && <InitialStateNotice />}
      <div className="records-layout">
        <div className="record-overview">
          <div className="record-stats">
            <section aria-labelledby="learned-title">
              <Plant size={28} aria-hidden="true" />
              <h2 id="learned-title">累计学习词汇</h2>
              <p>
                <strong>{stats.learned}</strong>
                <span>词</span>
              </p>
            </section>
            <section aria-labelledby="reviews-title">
              <CheckCircle size={28} aria-hidden="true" />
              <h2 id="reviews-title">完成复习数量</h2>
              <p>
                <strong>{snapshot ? records.reviews : stats.reviews}</strong>
                <span>次</span>
              </p>
            </section>
          </div>
          <section className="record-empty">
            <h2>
              {Object.keys(data.progress).length
                ? '每次核对，都有记录。'
                : '第一步，还没开始。'}
            </h2>
            <p>
              当前到期{due}词 · 有效作答会话{records.sessions}次 · 客观正确率
              {records.accuracy === null ? '暂无数据' : `${records.accuracy}%`}
              。
            </p>
            <details className="record-details">
              <summary>查看学习次数与作答明细</summary>
              <dl className="record-metrics">
                <div>
                  <dt>已完成会话组</dt>
                  <dd>{records.completedGroups}</dd>
                </div>
                <div>
                  <dt>新词客观作答</dt>
                  <dd>{records.initial}</dd>
                </div>
                <div>
                  <dt>组内短期重练</dt>
                  <dd>{records.short}</dd>
                </div>
                <div>
                  <dt>独立薄弱点强化</dt>
                  <dd>{records.reinforcement}</dd>
                </div>
                <div>
                  <dt>有效FSRS评分</dt>
                  <dd>{records.reviews}</dd>
                </div>
                <div>
                  <dt>客观题答对 / 作答</dt>
                  <dd>
                    {records.correct} / {records.attempts}
                  </dd>
                </div>
              </dl>
              {records.historical && (
                <>
                  <p>
                    旧日志缺少会话/题型字段，无法区分的旧客观题计入新词测验；不补造独立会话或重练次数。首次完成投影保留历史记录。
                  </p>
                  <h3>历史累计投影（不与事件次数相加）</h3>
                  <DimensionStats
                    scores={historicScores}
                    dimensions={visible}
                  />
                </>
              )}
            </details>
            <p>
              {scope === 'demo'
                ? '这些是隔离演示记录，不计入正式学习。'
                : '累计词数表示首次学习完成，不代表长期掌握。复习次数仅统计有效FSRS评分；隔离演示和候选预览不写入这里。'}
            </p>
            <Link className="button button-primary" to={`/learn${suffix}`}>
              {scope === 'demo' ? '进入演示学习' : '进入正式学习'}
            </Link>
            <Link className="text-link" to={`/review${suffix}`}>
              查看到期复习
            </Link>
            <Link className="text-link" to={`/reinforce${suffix}`}>
              薄弱点强化
            </Link>
          </section>
        </div>
        <section className="weakness-panel" aria-labelledby="dimensions-title">
          <h2 id="dimensions-title">薄弱维度概览</h2>
          <p className="muted">有练习记录后，再显示各维度的正确率。</p>
          <p className="muted">
            当前{targets.length}项可强化弱项，标记与历史错误次数分别保存。
          </p>
          <DimensionStats
            scores={scores}
            dimensions={visible}
            weaknessCounts={weakCounts}
          />
          <p className="panel-footnote">
            统计客观题累计表现；整体FSRS评分独立保存。弱项需两个不同后续会话成功才解除，同一会话最多计一次。没有记录时不计算正确率。
          </p>
        </section>
      </div>
    </div>
  )
}
