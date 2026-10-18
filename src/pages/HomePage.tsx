import { ArrowUpRight, Fire, ArrowClockwise } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { InitialStateNotice, LearnLink, PageHeading } from '../components/ui'
import { themes } from '../domain/demo-content'
import { initialLearningState as stats } from '../domain/initial-learning-state'
import { ThemeIcon } from '../components/ThemeIcon'

export function HomePage() {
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
      <InitialStateNotice />
      <div className="home-grid">
        <section className="daily-card" aria-labelledby="daily-title">
          <div className="flex items-center justify-between gap-4">
            <h2 id="daily-title">今天的几个新朋友</h2>
            <span className="small-tag">每日新词</span>
          </div>
          <p className="daily-description">
            从一个词开始，按自己的节奏认识德语。
          </p>
          <div className="daily-count">
            <strong>{stats.newWords}</strong>
            <span>个词 · 今日新词</span>
          </div>
          <p className="daily-empty-status">今日尚未开始 · 每日计划待开放</p>
          <LearnLink />
          <span className="demo-caption">
            3 个示例词 · 不保存、不计入学习记录
          </span>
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
          <section className="streak-card" aria-label="连续学习未开始">
            <div className="streak-title">
              <Fire size={24} weight="duotone" aria-hidden="true" />
              <h2>
                一点一滴，连续 <strong>{stats.streak}</strong> 天
              </h2>
            </div>
            <div className="week-row">
              {['一', '二', '三', '四', '五', '六', '日'].map((day) => (
                <div key={day}>
                  <span>{day}</span>
                  <span
                    className="day-dot"
                    role="img"
                    aria-label={`周${day}暂无学习记录`}
                  >
                    <span className="day-empty" />
                  </span>
                </div>
              ))}
            </div>
            <p>还没有连续学习记录，从未来的第一天开始。</p>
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
    </div>
  )
}
