import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Button, PageHeading } from '../../components/ui'
import {
  catalog,
  entriesForTheme,
  findEntry,
  previewEntries,
} from '../../domain/lexicon/catalog'
import { themes } from '../../domain/themes'
import { isFormalStudyWord } from '../../domain/lexicon/schema'
import { WordCard } from './WordCard'

export function ContentPreviewNotice({
  published = false,
  local = false,
}: {
  published?: boolean
  local?: boolean
}) {
  return (
    <p className="content-preview-notice">
      <span className="demo-label">
        {published ? '词库浏览' : '内容预览模式'}
      </span>
      {local && published
        ? '本地候选词条可进入学习和复习；浏览词卡不会增加学习记录。'
        : published
          ? '已发布词条可进入正式学习；仅浏览不会增加学习记录。'
          : '未发布词条仅供核对，不能进入正式学习；浏览不会增加学习进度。'}
    </p>
  )
}

export function PreviewPage() {
  const { wordId } = useParams()
  const [query] = useSearchParams()
  const entry = wordId ? findEntry(wordId) : undefined
  if (!catalog.ok || !entry)
    return (
      <section className="empty-page">
        <PageHeading
          title={catalog.ok ? '没有找到这个词条' : '词库暂时无法加载'}
          description={
            catalog.ok
              ? '请从主题词库选择一个已有候选词条。'
              : '内容未通过完整性检查，请稍后重试。'
          }
        />
        <Link className="button button-secondary" to="/library">
          返回主题词库
        </Link>
      </section>
    )
  const activeTheme = themes.find(
    (theme) => theme.id === query.get('theme') && theme.id === entry.themeId,
  )
  const words = activeTheme ? entriesForTheme(activeTheme.id) : previewEntries
  const index = words.findIndex((word) => word.id === entry.id)
  const previous = words[index - 1]
  const next = words[index + 1]
  const href = (id: string) =>
    `/words/${id}${activeTheme ? `?theme=${activeTheme.id}` : ''}`
  return (
    <div className="content-preview-page">
      <Link className="back-link" to={`/library/${activeTheme?.id ?? 'all'}`}>
        <ArrowLeft size={20} aria-hidden="true" />
        返回{activeTheme?.name ?? '词汇列表'}
      </Link>
      <PageHeading
        title={isFormalStudyWord(entry) ? '德语词卡' : '候选词卡'}
        description={`${activeTheme?.name ?? '全部词汇'} · 浏览位置 ${index + 1} / ${words.length}`}
      />
      <ContentPreviewNotice
        published={isFormalStudyWord(entry)}
        local={entry.localCandidate}
      />
      <div className="preview-layout">
        <WordCard key={entry.id} entry={entry} />
        <nav className="preview-controls" aria-label="候选词浏览">
          {previous ? (
            <Link className="button button-secondary" to={href(previous.id)}>
              <ArrowLeft size={18} aria-hidden="true" />
              上一个词
            </Link>
          ) : (
            <Button variant="secondary" disabled>
              上一个词
            </Button>
          )}
          {next ? (
            <Link className="button button-primary" to={href(next.id)}>
              下一个词
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <Button variant="secondary" disabled>
              下一个词
            </Button>
          )}
        </nav>
      </div>
    </div>
  )
}
