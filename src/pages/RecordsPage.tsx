import { CheckCircle, Plant } from '@phosphor-icons/react'
import { InitialStateNotice, PageHeading } from '../components/ui'
import { Link } from 'react-router-dom'
import { learningStats, dimensionTotals } from '../domain/learning/engine'
import type { Dimension } from '../domain/learning/model'
import { useLearning } from '../features/learning/context'
import { LearningStorageStatus } from '../features/learning/LearningStatus'
import { DimensionStats } from '../features/learning/DimensionStats'
import { weaknessTargets } from '../domain/review/state'

export function RecordsPage() {
  const { data, pool, day, now, ready, error } = useLearning()
  if (!ready || error) return <LearningStorageStatus />
  const stats = learningStats(data, day, now)
  const targets = weaknessTargets(data, pool)
  const weakCounts = Object.fromEntries(
    (['gender', 'plural', 'meaning', 'present', 'case'] as Dimension[]).map(
      (dimension) => [
        dimension,
        targets.filter((t) => t.dimension === dimension).length,
      ],
    ),
  )
  const scores = dimensionTotals(data)
  const visible: Dimension[] = ['gender', 'plural', 'meaning']
  if (scores.present.attempts) visible.push('present')
  if (scores.case.attempts) visible.push('case')
  return (
    <div className="records-page">
      <PageHeading
        title="每一步，都留下印记。"
        description="从第一词开始积累，按照自己的节奏慢慢来。"
      />
      {!Object.keys(data.progress).length && !data.session && (
        <InitialStateNotice />
      )}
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
                <strong>{stats.reviews}</strong>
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
              累计词数表示首次学习完成，不代表长期掌握。复习次数仅统计有效FSRS评分；隔离演示和候选预览不写入这里。
            </p>
            <Link className="button button-primary" to="/learn">
              进入正式学习
            </Link>
            <Link className="back-link" to="/review">
              查看到期复习
            </Link>
            <Link className="back-link" to="/reinforce">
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
