import {
  ArrowUpRight,
  Fire,
  ArrowClockwise,
  Check,
  Sparkle,
} from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { DemoNotice, LearnLink, PageHeading, Progress } from '../components/ui'
import { demoStats as stats, themes } from '../domain/demo-content'
import { ThemeIcon } from '../components/ThemeIcon'

export function HomePage() {
  return (
    <>
      <PageHeading
        title="Hallo，今天也见面了。"
        description="每天一点德语，让新的世界近一点。"
      >
        <span className="welcome-stamp" lang="de">
          Schön, dass du da bist.
        </span>
      </PageHeading>
      <DemoNotice />
      <div className="home-grid">
        <section className="daily-card" aria-labelledby="daily-title">
          <div className="flex items-center justify-between gap-4">
            <h2 id="daily-title">今天的几个新朋友</h2>
            <span className="small-tag">每日新词</span>
          </div>
          <p className="daily-description">
            不必一口气学很多。
            <br />
            记住一个，也是向前一步。
          </p>
          <div className="daily-count">
            <strong>{stats.newWords}</strong>
            <span>/ {stats.dailyGoal} 个词</span>
          </div>
          <Progress
            value={stats.newWords}
            max={stats.dailyGoal}
            label="今日新词演示进度"
          />
          <p className="progress-caption">再认识 2 个词，就完成今天的目标</p>
          <LearnLink />
          <span className="demo-caption">进入词卡交互演示，不记录学习结果</span>
        </section>
        <div className="home-side">
          <section className="review-card">
            <div className="section-icon">
              <ArrowClockwise size={24} aria-hidden="true" />
            </div>
            <div>
              <h2>温故，才能知新</h2>
              <p>
                待复习 <strong>{stats.due}</strong> 个词
              </p>
              <span className="muted text-sm">复习计划将在后续版本开放</span>
            </div>
          </section>
          <section className="streak-card" aria-label="连续学习演示">
            <div className="streak-title">
              <Fire size={24} weight="duotone" aria-hidden="true" />
              <h2>
                一点一滴，连续 <strong>{stats.streak}</strong> 天
              </h2>
            </div>
            <div className="week-row">
              {['一', '二', '三', '四', '五', '六', '日'].map((day, i) => (
                <div key={day}>
                  <span>{day}</span>
                  <span
                    className={`day-dot ${i < 4 ? 'done' : ''}`}
                    role="img"
                    aria-label={`周${day}${i < 4 ? '已完成（演示）' : '未完成（演示）'}`}
                  >
                    {i < 4 ? (
                      <Check size={16} weight="bold" aria-hidden="true" />
                    ) : (
                      <span className="day-empty" />
                    )}
                  </span>
                </div>
              ))}
            </div>
            <p>每一次小小的坚持，都算数。</p>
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
            <Link to="/library" className="theme-preview" key={theme.id}>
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
      <p className="home-note">
        <Sparkle size={18} aria-hidden="true" />
        一个词，一小步。<span lang="de">Wort für Wort.</span>
      </p>
    </>
  )
}
