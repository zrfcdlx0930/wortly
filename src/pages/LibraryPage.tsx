import { BookOpen } from '@phosphor-icons/react'
import { InitialStateNotice, LearnLink, PageHeading } from '../components/ui'
import { ThemeIcon } from '../components/ThemeIcon'
import { themes } from '../domain/demo-content'
import { initialLearningState } from '../domain/initial-learning-state'

export function LibraryPage() {
  return (
    <>
      <PageHeading
        title="把德语，放进生活。"
        description="8 个日常主题，从你熟悉的世界开始。"
      />
      <InitialStateNotice />
      <div className="library-grid">
        {themes.map((theme, i) => (
          <article className="theme-card" key={theme.id}>
            <div className="theme-card-top">
              <span className={`theme-icon theme-tone-${i % 3}`}>
                <ThemeIcon name={theme.icon} />
              </span>
              <span className="muted text-sm">待开放</span>
            </div>
            <h2>{theme.name}</h2>
            <p className="theme-german" lang="de">
              {theme.german}
            </p>
            <p className="theme-description">{theme.description}</p>
            <div className="theme-placeholder">
              <span>学习进度</span>
              <span>{initialLearningState.themeProgress} · 词库待开放</span>
            </div>
          </article>
        ))}
      </div>
      <section className="inline-callout">
        <BookOpen size={26} aria-hidden="true" />
        <div>
          <h2>先体验一张词卡</h2>
          <p>用 3 个示例词，看看未来怎样学习。</p>
        </div>
        <LearnLink>体验词卡</LearnLink>
      </section>
    </>
  )
}
