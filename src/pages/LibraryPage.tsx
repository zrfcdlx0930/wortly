import { ArrowRight } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { PageHeading } from '../components/ui'
import { themes } from '../domain/themes'
import {
  catalog,
  countsForTheme,
  previewEntries,
  publishedLexicon,
} from '../domain/lexicon/catalog'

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
  const pending = previewEntries.filter(
    (entry) => entry.review.status !== 'published',
  ).length
  return (
    <div className="library-page">
      <PageHeading
        title="主题词库"
        description={`${themes.length} 个主题 · ${publishedLexicon.length} 个已发布词条${pending ? ` · ${pending} 个待审核` : ''}`}
      >
        <Link className="button button-quiet" to="/library/all">
          查看全部词汇
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </PageHeading>
      <ol className="theme-directory" aria-label="主题目录">
        {themes.map((theme, index) => {
          const counts = countsForTheme(theme.id)
          return (
            <li key={theme.id}>
              <Link
                className="theme-directory-link"
                to={`/library/${theme.id}`}
              >
                <span className="theme-number" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="theme-directory-names">
                  <span className="theme-name-zh">{theme.name}</span>
                  <span className="theme-name-de" lang="de">
                    {theme.german}
                  </span>
                </span>
                <span className="theme-directory-count">
                  <span
                    className="theme-word-count"
                    aria-label={`${counts.published} 个已发布词条`}
                  >
                    {counts.published} 词
                  </span>
                  {counts.candidates > 0 && (
                    <span className="theme-pending-count">
                      {counts.candidates} 个待审核
                    </span>
                  )}
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
          )
        })}
      </ol>
      <p className="library-footnote">
        浏览词条不改变学习记录
        {pending ? '；未审核内容仅供预览，不进入正式学习' : ''}。
      </p>
    </div>
  )
}
