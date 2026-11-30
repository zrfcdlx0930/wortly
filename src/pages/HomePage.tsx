import {
  ArrowUpRight,
  Fire,
  ArrowClockwise,
  Check,
} from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { InitialStateNotice, PageHeading, Progress } from '../components/ui'
import { learningStats, dailyPlan } from '../domain/learning/engine'
import { localDay } from '../domain/learning/model'
import { useLearning } from '../features/learning/context'
import {
  LearningSaveStatus,
  LearningStorageStatus,
  StudyLevelSelector,
} from '../features/learning/LearningStatus'
import { defaultStudyLevel } from '../domain/lexicon/study-levels'
import {
  activeFlow,
  recommendedFlow,
  reviewSummary,
} from '../domain/review/queries'
import { formatReviewTime } from '../features/review/format'

export function HomePage() {
  const {
    data,
    pool,
    newWordPool = pool,
    snapshot,
    day,
    now,
    ready,
    error,
    message,
  } = useLearning()
  if (!ready || error) return <LearningStorageStatus />
  const stats = learningStats(data, day, now)
  const active = activeFlow(data)
  const reviews = reviewSummary(data, pool, now, day)
  const next = recommendedFlow(data, pool, now, newWordPool)
  const nextPath =
    next === 'review'
      ? '/review'
      : next === 'reinforce'
        ? '/reinforce'
        : '/learn'
  const plan = dailyPlan(data, newWordPool, day)
  const level = snapshot?.selectedLevel ?? defaultStudyLevel
  const hasNewWords = plan.wordIds.some(
    (id) => !data.progress[id]?.firstCompletedAt,
  )
  const showNewWordIntro = hasNewWords || !pool.length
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
      {!Object.keys(data.progress).length && !active && showNewWordIntro && (
        <InitialStateNotice>
          先从每日新词开始，熟悉后再尝试词性训练。
        </InitialStateNotice>
      )}
      <div className="home-grid">
        <section className="daily-card" aria-labelledby="daily-title">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 id="daily-title">今天的几个新朋友</h2>
            <StudyLevelSelector />
          </div>
          {showNewWordIntro && (
            <p className="daily-description">认识单词 → 基础检测 → 完成学习</p>
          )}
          <div className="daily-count">
            <strong>{stats.newWords}</strong>
            <span>/ {data.goal} 词 · 今日首次学习</span>
          </div>
          <Progress
            value={stats.newWords}
            max={data.goal}
            label="今日首次学习进度"
          />
          {(active || stats.newWords > 0 || showNewWordIntro) && (
            <p className="daily-empty-status">
              {active
                ? '未完成会话已保存，随时继续。'
                : stats.newWords
                  ? `今日已完成${stats.newWords}词首次学习`
                  : '今日尚未开始，先认识几个新词。'}
            </p>
          )}
          <Link
            className="button button-primary"
            to={next ? nextPath : '/library'}
          >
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
                      : next === 'learn'
                        ? '开始学习'
                        : '查看词库'}
            <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
          <span className="demo-caption">
            {stats.newWords >= data.goal
              ? '今日新词目标已完成。'
              : hasNewWords
                ? `当前计划${plan.wordIds.length}词 · 完成不代表长期掌握`
                : !pool.length
                  ? '暂无已发布词条，正式入口显示空状态。'
                  : newWordPool.length
                    ? '当前等级的新词已学完。'
                    : `${level} 暂无已发布词条。`}
          </span>
          {message && <LearningSaveStatus />}
          <div className="home-learning-links">
            {reviews.due > 0 && hasNewWords && (
              <Link to="/learn">跳过积压，继续新词</Link>
            )}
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
      <section
        className="home-gender-entry"
        aria-labelledby="home-gender-title"
      >
        <div>
          <h2 id="home-gender-title">
            <span lang="de">Der / Die / Das</span> 词性训练
          </h2>
          <p>看名词、选冠词，单独练习词性判断。</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link className="button button-secondary" to="/grammar">
            语法中心
          </Link>
          <Link className="button button-primary" to="/gender">
            开始词性训练
            <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  )
}
