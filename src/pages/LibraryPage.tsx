import { ArrowRight, BookOpen } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { PageHeading } from '../components/ui'
import { ThemeIcon } from '../components/ThemeIcon'
import { themes } from '../domain/themes'
import {
  catalog,
  countsForTheme,
  previewEntries,
  publishedLexicon,
} from '../domain/lexicon/catalog'
import { ContentPreviewNotice } from '../features/lexicon/PreviewPage'

export function LibraryPage() {
  if (!catalog.ok)
    return (
      <section className="empty-page">
        <PageHeading
          title="词库暂时无法加载"
          description="内容未通过完整性检查，请稍后重试。"
        />
        <Link to="/" className="button button-secondary">
          返回学习首页
        </Link>
      </section>
    )
  return (
    <div className="library-page">
      <PageHeading
        title="把德语，放进生活。"
        description={`8 个日常主题 · ${previewEntries.filter((entry) => entry.review.status !== 'published').length} 个候选 / ${publishedLexicon.length} 个已发布`}
      >
        <Link className="button button-primary" to="/library/all">
          查看全部词汇
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </PageHeading>
      <ContentPreviewNotice
        published={
          publishedLexicon.length === previewEntries.length &&
          previewEntries.length > 0
        }
      />
      <div className="library-grid">
        {themes.map((theme, i) => {
          const counts = countsForTheme(theme.id)
          return (
            <article className="theme-card" key={theme.id}>
              <Link className="theme-content-link" to={`/library/${theme.id}`}>
                <div className="theme-card-top">
                  <span className={`theme-icon theme-tone-${i % 3}`}>
                    <ThemeIcon name={theme.icon} />
                  </span>
                  <span className="muted text-sm">
                    {counts.published === 10
                      ? '可以开始学习'
                      : counts.candidates
                        ? '待正式确认'
                        : '暂无词条'}
                  </span>
                </div>
                <h2>{theme.name}</h2>
                <p className="theme-german" lang="de">
                  {theme.german}
                </p>
                <p className="theme-description">{theme.description}</p>
                <div className="theme-counts">
                  <span>
                    <strong>{counts.candidates}</strong> 个候选
                  </span>
                  <span className="published-count">
                    <strong>{counts.published}</strong> 个已发布
                  </span>
                </div>
                <span className="theme-browse">
                  浏览主题
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </Link>
            </article>
          )
        })}
      </div>
      <section className="inline-callout">
        <BookOpen size={26} aria-hidden="true" />
        <div>
          <h2>把词汇放进日常</h2>
          <p>浏览全部 {previewEntries.length} 个词条，不改变学习记录。</p>
        </div>
      </section>
    </div>
  )
}
