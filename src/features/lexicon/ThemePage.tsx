import { useState } from 'react'
import { ArrowRight } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router-dom'
import { BackLink, PageHeading } from '../../components/ui'
import {
  catalog,
  formalStudyEntries,
  previewEntries,
  publishedLexicon,
} from '../../domain/lexicon/catalog'
import { isFormalStudyWord } from '../../domain/lexicon/schema'
import {
  defaultStudyLevel,
  wordsAtLevel,
} from '../../domain/lexicon/study-levels'
import { useLearning } from '../learning/context'
import { LearningStorageStatus } from '../learning/LearningStatus'
import { themes } from '../../domain/themes'
import { ContentPreviewNotice } from './PreviewPage'
import { partOfSpeechLabel } from './labels'

export function ThemePage() {
  const [query, setQuery] = useState('')
  const { themeId } = useParams()
  const { snapshot, ready, error } = useLearning()
  if (!ready || error) return <LearningStorageStatus />
  const theme = themes.find((item) => item.id === themeId)
  if (!catalog.ok || (themeId !== 'all' && !theme))
    return (
      <section className="empty-page">
        <PageHeading
          title={catalog.ok ? '没有这个主题' : '词库暂时无法加载'}
          description="请返回主题词库选择已有主题。"
        />
        <BackLink to="/library">返回主题词库</BackLink>
      </section>
    )
  const level = snapshot?.selectedLevel ?? defaultStudyLevel
  const words = wordsAtLevel(previewEntries, level).filter(
    (entry) => !theme || entry.themeId === theme.id,
  )
  const term = query.trim().toLocaleLowerCase('de')
  const matches = term
    ? words.filter(
        (entry) =>
          entry.lemma.toLocaleLowerCase('de').includes(term) ||
          entry.meaningsZh.some((meaning) => meaning.includes(term)),
      )
    : words
  const published = words.filter(isFormalStudyWord).length
  const candidates = words.length - published
  const beta = formalStudyEntries.length > publishedLexicon.length
  return (
    <>
      <BackLink to="/library">返回主题词库</BackLink>
      <PageHeading
        title={theme?.name ?? '全部词汇'}
        description={`${level} · ${theme?.description ?? '词库'} · ${beta ? `${published} 个可学习` : `${candidates}个候选 / ${published}个已发布`}`}
      />
      {words.length > 0 && (
        <ContentPreviewNotice published={candidates === 0} />
      )}
      {words.length ? (
        <>
          <div className="word-search">
            <input
              type="search"
              aria-label="搜索当前词表"
              placeholder="输入德语单词或中文释义"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <span role="status">
              {matches.length ? matches.length + ' 词' : '没有匹配的词'}
            </span>
          </div>
          <ul className="entry-list">
            {matches.map((entry) => (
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
                  <ArrowRight size={20} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <section className="empty-theme">
          <h2>{level} · 暂无词条</h2>
          <BackLink to="/library">返回主题词库</BackLink>
        </section>
      )}
    </>
  )
}
