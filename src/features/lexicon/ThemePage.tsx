import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router-dom'
import { PageHeading } from '../../components/ui'
import {
  catalog,
  entriesForTheme,
  previewEntries,
} from '../../domain/lexicon/catalog'
import { themes } from '../../domain/themes'
import { ContentPreviewNotice } from './PreviewPage'
import { partOfSpeechLabel } from './labels'

export function ThemePage() {
  const { themeId } = useParams()
  const theme = themes.find((item) => item.id === themeId)
  if (!catalog.ok || (themeId !== 'all' && !theme))
    return (
      <section className="empty-page">
        <PageHeading
          title={catalog.ok ? '没有这个主题' : '词库暂时无法加载'}
          description="请返回主题词库选择已有主题。"
        />
        <Link className="button button-secondary" to="/library">
          返回主题词库
        </Link>
      </section>
    )
  const words = theme ? entriesForTheme(theme.id) : previewEntries
  const candidates = words.filter(
    (entry) => entry.review.status !== 'published',
  ).length
  const published = words.filter(
    (entry) => entry.review.status === 'published',
  ).length
  return (
    <>
      <Link to="/library" className="back-link">
        <ArrowLeft size={20} aria-hidden="true" />
        返回主题词库
      </Link>
      <PageHeading
        title={theme?.name ?? '全部词汇'}
        description={`${theme?.description ?? '本阶段内容预览'} · ${candidates}个候选 / ${published}个已发布`}
      />
      <ContentPreviewNotice published={candidates === 0 && words.length > 0} />
      {words.length ? (
        <ul className="entry-list">
          {words.map((entry) => (
            <li key={entry.id}>
              <Link
                className="entry-link"
                to={`/words/${entry.id}${theme ? `?theme=${theme.id}` : ''}`}
              >
                <div>
                  <h2 lang="de">
                    {entry.partOfSpeech === 'noun' &&
                    entry.grammar.article.state === 'provided'
                      ? `${entry.grammar.article.value} `
                      : ''}
                    {entry.lemma}
                  </h2>
                  <p>
                    {partOfSpeechLabel(entry)} · {entry.meaningsZh.join('；')}
                  </p>
                </div>
                <div className="entry-row-meta">
                  <span className="draft-badge">
                    {entry.review.status === 'draft'
                      ? 'draft · 待正式确认'
                      : entry.review.status === 'reviewed'
                        ? 'reviewed · 未发布'
                        : 'published'}
                  </span>
                  <ArrowRight size={20} aria-hidden="true" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <section className="empty-theme">
          <h2>这个主题还没有候选词。</h2>
          <p>
            当前共准备{previewEntries.length}
            个候选，其余主题暂时为空；不会以占位词条凑数。
          </p>
          <Link className="button button-secondary" to="/library/all">
            浏览现有候选词
          </Link>
        </section>
      )}
    </>
  )
}
