import { ArrowRight, BookOpen } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { PageHeading } from '../components/ui'
import { ThemeIcon } from '../components/ThemeIcon'
import { themes } from '../domain/themes'
import {
  catalog,
  formalStudyEntries,
  previewEntries,
} from '../domain/lexicon/catalog'
import { isFormalStudyWord } from '../domain/lexicon/schema'
import { defaultStudyLevel, wordsAtLevel } from '../domain/lexicon/study-levels'
import { useLearning } from '../features/learning/context'
import {
  LearningSaveStatus,
  LearningStorageStatus,
  StudyLevelSelector,
} from '../features/learning/LearningStatus'
import { ContentPreviewNotice } from '../features/lexicon/PreviewPage'

export function LibraryPage() {
  const { snapshot, ready, error, message } = useLearning()
  if (!ready || error) return <LearningStorageStatus />
  const level = snapshot?.selectedLevel ?? defaultStudyLevel
  const words = wordsAtLevel(previewEntries, level)
  const published = words.filter(isFormalStudyWord).length
  const local = words.some((entry) => entry.localCandidate)
  const availableLabel = local ? '个可学习' : '个已发布'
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
        description={
          local
            ? `${level} ${published} 词 · A1–B2 共 ${formalStudyEntries.length} 词`
            : `8 个日常主题 · ${words.length - published} 个候选 / ${published} 个已发布`
        }
      >
        <StudyLevelSelector />
        <Link className="button button-primary" to="/library/all">
          查看全部词汇
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </PageHeading>
      {message && <LearningSaveStatus />}
      {words.length > 0 && (
        <ContentPreviewNotice
          published={published === words.length}
          local={local}
        />
      )}
      {words.length === 0 && <p role="status">{level} 暂无已发布词条。</p>}
      <div className="library-grid">
        {themes.map((theme, i) => {
          const themeWords = words.filter((entry) => entry.themeId === theme.id)
          const published = themeWords.filter(isFormalStudyWord).length
          const candidates = themeWords.length - published
          return (
            <article className="theme-card" key={theme.id}>
              <Link className="theme-content-link" to={`/library/${theme.id}`}>
                <div className="theme-card-top">
                  <span className={`theme-icon theme-tone-${i % 3}`}>
                    <ThemeIcon name={theme.icon} />
                  </span>
                  <span className="muted text-sm">
                    {published > 0
                      ? '可以开始学习'
                      : candidates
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
                  {!local && (
                    <span>
                      <strong>{candidates}</strong> 个候选
                    </span>
                  )}
                  <span className="published-count">
                    <strong>{published}</strong> {availableLabel}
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
          <p>
            浏览 {level} 的全部 {words.length} 个词条，不改变学习记录。
          </p>
        </div>
      </section>
    </div>
  )
}
