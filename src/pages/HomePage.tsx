import {
  ArrowUpRight,
  Fire,
  ArrowClockwise,
  Check,
} from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { InitialStateNotice, PageHeading, Progress } from '../components/ui'
import { themes } from '../domain/themes'
import { learningStats, dailyPlan } from '../domain/learning/engine'
import { localDay } from '../domain/learning/model'
import { useLearning } from '../features/learning/context'
import { LearningStorageStatus } from '../features/learning/LearningStatus'
import { ThemeIcon } from '../components/ThemeIcon'
import {
  activeFlow,
  recommendedFlow,
  reviewSummary,
} from '../domain/review/queries'
import { formatReviewTime } from '../features/review/format'

export function HomePage() {
  const { data, pool, day, now, ready, error } = useLearning()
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
  const monday = new Date(`${day}T12:00:00`)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday)
    date.setDate(date.getDate() + index)
    return localDay(date)
  })
  return (
    <div className="home-page">
      <PageHeading
        title="Hallo，今天也见面了。"
        description="每天一点德语，让新的世界近一点。"
      >
        <span className="welcome-stamp" lang="de">
          Schön, dass du da bist.
        </span>
      </PageHeading>
      {!Object.keys(data.progress).length && !active && (
        <InitialStateNotice>
          先从每日新词开始，熟悉后再尝试词性训练。
        </InitialStateNotice>
      )}
      <div className="home-grid">
        <section className="daily-card" aria-labelledby="daily-title">
          <div className="flex items-center justify-between gap-4">
            <h2 id="daily-title">今天的几个新朋友</h2>
            <span className="small-tag">每日新词</span>
          </div>
          <p className="daily-description">认识单词 → 基础检测 → 完成学习</p>
          <div className="daily-count">
            <strong>{stats.newWords}</strong>
            <span>/ {data.goal} 词 · 今日首次学习</span>
          </div>
          <Progress
            value={stats.newWords}
            max={data.goal}
            label="今日首次学习进度"
          />
          <p className="daily-empty-status">
            {active
              ? '未完成会话已保存，随时继续。'
              : stats.newWords
                ? `今日已完成${stats.newWords}词首次学习`
                : '今日尚未开始，先认识几个新词。'}
          </p>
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
            <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
          <span className="demo-caption">
            {pool.length
              ? `当前计划${plan.wordIds.length}词 · 完成不代表长期掌握`
              : '暂无已发布词条，正式入口显示空状态。'}
          </span>
          <div className="home-learning-links">
            {reviews.due > 0 && <Link to="/learn">跳过积压，继续新词</Link>}
            <Link to="/gender">Der / Die / Das 词性训练</Link>
          </div>
        </section>
        <div className="home-side">
          <Link className="review-card" to="/review">
            <div className="section-icon">
              <ArrowClockwise size={24} aria-hidden="true" />
            </div>
            <div>
              <h2>温故，才能知新</h2>
              <p>
                待复习 <strong>{reviews.due}</strong> 个词
              </p>
              <span className="muted text-sm">
                {reviews.nextDue
                  ? `下一次：${formatReviewTime(reviews.nextDue)}`
                  : '暂无到期词 · 点击查看复习计划'}
              </span>
            </div>
          </Link>
          <section
            className="streak-card"
            aria-label={stats.streak ? '连续学习天数' : '连续学习未开始'}
          >
            <div className="streak-title">
              <Fire size={24} weight="duotone" aria-hidden="true" />
              <h2>
                一点一滴，连续 <strong>{stats.streak}</strong> 天
              </h2>
            </div>
            <div className="week-row">
              {['一', '二', '三', '四', '五', '六', '日'].map(
                (label, index) => (
                  <div key={label} data-today={week[index] === day}>
                    <span>{label}</span>
                    <span
                      className={`day-dot ${data.activityDays.includes(week[index]!) ? 'done' : ''}`}
                      role="img"
                      aria-label={`周${label}${data.activityDays.includes(week[index]!) ? '已有答题记录' : '暂无学习记录'}`}
                    >
                      {data.activityDays.includes(week[index]!) ? (
                        <Check size={13} aria-hidden="true" />
                      ) : (
                        <span className="day-empty" />
                      )}
                    </span>
                  </div>
                ),
              )}
            </div>
            <p>
              {stats.streak
                ? '按实际答题日期累计，继续按自己的节奏。'
                : '还没有连续学习记录，从第一天开始。'}
            </p>
          </section>
        </div>
      </div>
      <section className="home-explore">
        <div className="section-heading">
          <h2>从生活里，认识德语</h2>
          <Link to="/library">
            全部主题
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="theme-preview-grid">
          {themes.slice(0, 3).map((theme) => (
            <Link
              to={`/library/${theme.id}`}
              className="theme-preview"
              key={theme.id}
            >
              <span className="theme-icon">
                <ThemeIcon name={theme.icon} />
              </span>
              <div>
                <h3>{theme.name}</h3>
                <p lang="de">{theme.german}</p>
              </div>
              <ArrowUpRight
                className="preview-arrow"
                size={19}
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
