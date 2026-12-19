import { StudyCalendar } from '../components/StudyCalendar'
import { DailyQuote } from '../features/zitat/DailyQuote'
import { useState } from 'react'
import {
  ArrowUpRight,
  MapPin,
  ArrowsLeftRight,
  Books,
  Fire,
  ArrowClockwise,
  Check,
} from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Berlin } from '../components/Berlin'
import { Progress } from '../components/ui'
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

const cities = [
  ['Berlin', '柏林'],
  ['Hamburg', '汉堡'],
  ['Köln', '科隆'],
  ['München', '慕尼黑'],
] as const

export function HomePage() {
  const [city, setCity] = useState(0)
  const [name, zh] = cities[city]!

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
      <div className="panorama" data-city={city}>
        <div className="salutation">
          <time dateTime={day} lang="de">
            {new Date(day + 'T12:00:00').toLocaleDateString('de-DE', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </time>
          <h1 aria-label="Hallo，今天也见面了。">
            <span lang="de">
              Hallo<i>.</i>
            </span>
          </h1>
          <button
            type="button"
            className="station"
            title="切换城市插画"
            onClick={() => setCity((city + 1) % cities.length)}
          >
            <MapPin size={17} weight="fill" aria-hidden="true" />
            <b lang="de">{name}</b>
            <span>{zh}</span>
            <span className="sr-only">
              切换城市插画，下一站{cities[(city + 1) % cities.length]![1]}
            </span>
            <ArrowsLeftRight size={15} aria-hidden="true" />
          </button>
        </div>
        <Berlin key={name} level={level} city={city} cityName={zh} />
      </div>
      <DailyQuote key={day} day={day} />
      <div className="home-grid">
        <section className="daily-card" aria-labelledby="daily-title">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 id="daily-title">今日新词</h2>
            <svg
              key={level}
              className="ticket-stamp"
              aria-hidden="true"
              viewBox="0 0 132 82"
            >
              <g fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="86" cy="41" r="38" strokeWidth="3" />
                <circle cx="86" cy="41" r="33" strokeDasharray="2 3" />
                <path
                  d="M58 34h56L86 25zm3 4h50m-50 17h50M58 59h56M66 39v14m8-14v14m8-14v14m8-14v14m8-14v14m8-14v14"
                  strokeWidth="3"
                />
                <path d="M86 24v-8m-6 2 6 3 6-3m-17 47h22" />
                {[0, 8, 16].map((y) => (
                  <path
                    key={y}
                    transform={`translate(0 ${y})`}
                    d="M2 32q11-8 22 0t22 0t16-3"
                    strokeWidth="2.5"
                  />
                ))}
              </g>
            </svg>
            <StudyLevelSelector />
          </div>
          {showNewWordIntro && (
            <p className="daily-description">认识单词 → 基础检测 → 完成学习</p>
          )}
          <div className="daily-count">
            <strong>{stats.newWords}</strong>
            <span>/ {data.goal} 词</span>
          </div>

          {(active || stats.newWords > 0 || showNewWordIntro) && (
            <p className="daily-empty-status initial-state-notice">
              {active
                ? '未完成会话已保存，随时继续。'
                : stats.newWords
                  ? `今日已完成${stats.newWords}词首次学习`
                  : '今日尚未开始'}
            </p>
          )}
          <Progress
            value={stats.newWords}
            max={data.goal}
            label="今日首次学习进度"
          />
          <Link
            className="button button-primary"
            to={next ? nextPath : '/library'}
            onPointerMove={(event) => {
              if (event.pointerType !== 'mouse' || event.buttons) return
              const link = event.currentTarget
              const box = link.getBoundingClientRect()
              link.style.setProperty(
                '--arrow-x',
                ((event.clientX - box.left) / box.width - 0.5) * 14 + 'px',
              )
              link.style.setProperty(
                '--arrow-y',
                ((event.clientY - box.top) / box.height - 0.5) * 9 + 'px',
              )
            }}
            onPointerLeave={(event) => {
              event.currentTarget.style.removeProperty('--arrow-x')
              event.currentTarget.style.removeProperty('--arrow-y')
            }}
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
          <Link to="/study" className="demo-caption ticket-plan">
            {stats.newWords >= data.goal
              ? '今日新词目标已完成。'
              : hasNewWords
                ? `今日计划 ${plan.wordIds.length} 词`
                : !pool.length
                  ? '暂无已发布词条，正式入口显示空状态。'
                  : newWordPool.length
                    ? '当前等级的新词已学完。'
                    : `${level} 暂无已发布词条。`}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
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
                  : '查看复习计划'}
              </span>
            </div>
            <ArrowUpRight className="side-arrow" size={22} aria-hidden="true" />
          </Link>
          <Link className="home-library-entry" to="/library">
            <span className="section-icon">
              <Books size={24} aria-hidden="true" />
            </span>
            <div>
              <h2>主题词库</h2>
              <p>浏览词汇、词卡与例句</p>
            </div>
            <ArrowUpRight
              className="home-library-arrow"
              size={20}
              aria-hidden="true"
            />
          </Link>
          <section
            className="streak-card"
            aria-label={stats.streak ? '连续学习天数' : '连续学习未开始'}
          >
            <div className="streak-title">
              <Fire size={24} weight="duotone" aria-hidden="true" />
              <h2>
                连续 <strong>{stats.streak}</strong> 天
              </h2>
              <StudyCalendar />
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
          </section>
        </div>
      </div>
    </div>
  )
}
