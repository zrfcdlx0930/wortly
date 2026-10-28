import { ArrowRight } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Progress } from '../components/ui'
import { themes } from '../domain/themes'
import { learningStats, dailyPlan } from '../domain/learning/engine'
import { useLearning } from '../features/learning/context'
import { LearningStorageStatus } from '../features/learning/LearningStatus'
import {
  activeFlow,
  recommendedFlow,
  reviewSummary,
} from '../domain/review/queries'
import { formatReviewTime } from '../features/review/format'

export function HomePage() {
  const { data, pool, day, now, ready, error, scope } = useLearning()
  if (!ready || error) return <LearningStorageStatus />
  const stats = learningStats(data, day, now)
  const active = activeFlow(data)
  const reviews = reviewSummary(data, pool, now, day)
  const next = recommendedFlow(data, pool, now)
  const nextPath =
    next === 'review'
      ? '/review'
      : next === 'reinforce'
        ? '/reinforce'
        : '/learn'
  const plan = dailyPlan(data, pool, day)
  return (
    <div className="home-page">
      <section className="home-today" aria-labelledby="daily-title">
        <div className="home-title-row">
          <h1 id="daily-title">今日学习</h1>
          <span className="home-mode">
            {scope === 'demo' ? '演示模式' : '正式学习'}
          </span>
        </div>
        <div className="home-status">
          <p>
            {active
              ? '未完成会话已保存，随时继续。'
              : stats.newWords
                ? '今日已开始'
                : '今日尚未开始'}
          </p>
          <span
            className="home-streak"
            aria-label={stats.streak ? '连续学习天数' : '连续学习未开始'}
          >
            连续 <strong>{stats.streak}</strong> 天
          </span>
        </div>
        <p className="home-progress-copy">
          今日首次学习 <strong>{stats.newWords}</strong> / {data.goal} 词
        </p>
        <Progress
          value={stats.newWords}
          max={data.goal}
          label="今日首次学习进度"
        />
        <div className="home-actions">
          <Link className="button button-primary" to={nextPath}>
            {active === 'review'
              ? '继续复习'
              : active === 'reinforce'
                ? '继续强化'
                : active
                  ? '继续学习'
                  : next === 'review'
                    ? '先复习到期词'
                    : next === 'reinforce'
                      ? '强化薄弱维度'
                      : '开始学习'}
            <ArrowRight size={20} aria-hidden="true" />
          </Link>
          {reviews.due > 0 && (
            <Link className="home-skip" to="/learn">
              跳过积压，继续新词
            </Link>
          )}
        </div>
        <p className="home-plan">
          {pool.length
            ? `当前新词计划 ${plan.wordIds.length} 词`
            : '暂无已发布词条，正式学习暂不可用。'}
        </p>
      </section>
      <section className="home-review" aria-labelledby="home-review-title">
        <div>
          <h2 id="home-review-title">到期复习</h2>
          <p>
            待复习 <strong>{reviews.due}</strong> 个词
          </p>
          <p className="home-next-review">
            {reviews.nextDue
              ? `下一次：${formatReviewTime(reviews.nextDue)}`
              : '暂无到期词'}
          </p>
        </div>
        <Link className="home-review-link" to="/review">
          查看复习 <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
      <section className="home-explore" aria-labelledby="home-topics-title">
        <div className="home-topics-heading">
          <h2 id="home-topics-title">按主题浏览</h2>
          <Link to="/library">全部主题</Link>
        </div>
        <ul className="home-theme-list">
          {themes.slice(0, 3).map((theme) => (
            <li key={theme.id}>
              <Link to={`/library/${theme.id}`}>
                <span lang="de">{theme.german}</span>
                <span className="home-topic-zh">{theme.name}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
