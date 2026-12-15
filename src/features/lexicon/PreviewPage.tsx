import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BackLink, Button, PageHeading } from '../../components/ui'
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
}: {
  published?: boolean
}) {
  return (
    <p className="content-preview-notice">
      <span className="demo-label">
        {published ? '词库浏览' : '内容预览模式'}
      </span>
      {published
        ? '浏览词卡不会增加学习记录。'
        : '未发布词条仅供核对，不能进入正式学习。'}
    </p>
  )
}

export function PreviewPage() {
  const navigate = useNavigate()
  const start = useRef<{ x: number; y: number } | null>(null)
  const layout = useRef<HTMLDivElement>(null)
  const controls = useRef<HTMLElement>(null)
  const { wordId } = useParams()
  function release() {
    start.current = null
    layout.current!.removeAttribute('data-swiping')
    layout.current!.style.removeProperty('--offset')
  }
  useEffect(() => {
    const list = layout.current
    if (!list) return
    // 只拦截横向单指拖动，保留选词、纵向滚动和双指缩放。
    function drag(event: TouchEvent) {
      if (!start.current || event.touches.length !== 1 || !event.cancelable)
        return
      const finger = event.touches[0]!
      const dx = finger.clientX - start.current.x
      if (
        Math.abs(dx) < 8 ||
        Math.abs(dx) < 2 * Math.abs(finger.clientY - start.current.y)
      )
        return
      event.preventDefault()
      const el = layout.current!
      el.dataset.swiping = ''
      el.style.setProperty(
        '--offset',
        Math.max(-44, Math.min(44, dx * 0.32)) + 'px',
      )
    }
    list.addEventListener('touchmove', drag, { passive: false })
    return () => list.removeEventListener('touchmove', drag)
  }, [wordId])
  useEffect(() => {
    function step(event: KeyboardEvent) {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.isComposing ||
        event.defaultPrevented ||
        document.querySelector('dialog[open]')
      )
        return
      if (event.key === 'ArrowLeft')
        controls.current
          ?.querySelector<HTMLAnchorElement>('a:first-child')
          ?.click()
      if (event.key === 'ArrowRight')
        controls.current
          ?.querySelector<HTMLAnchorElement>('a:last-child')
          ?.click()
    }
    document.addEventListener('keydown', step)
    return () => document.removeEventListener('keydown', step)
  }, [])
  const [query] = useSearchParams()
  const entry = wordId ? findEntry(wordId) : undefined
  if (!catalog.ok || !entry)
    return (
      <section className="empty-page">
        <PageHeading
          title={catalog.ok ? '没有找到这个词条' : '词库暂时无法加载'}
          description={
            catalog.ok
              ? '请从主题词库选择一个已有词条。'
              : '内容未通过完整性检查，请稍后重试。'
          }
        />
        <BackLink to="/library">返回主题词库</BackLink>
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
      <BackLink to={`/library/${activeTheme?.id ?? 'all'}`}>
        返回{activeTheme?.name ?? '词汇列表'}
      </BackLink>
      <PageHeading
        title={isFormalStudyWord(entry) ? '德语词卡' : '候选词卡'}
        description={`${activeTheme?.name ?? '全部词汇'} · 浏览位置 ${index + 1} / ${words.length}`}
      />
      <ContentPreviewNotice published={isFormalStudyWord(entry)} />
      <div
        ref={layout}
        className="preview-layout"
        onTouchStart={(event) => {
          const target = event.target as Element
          const touch = event.touches[0]!
          start.current =
            event.touches.length === 1 &&
            target.closest('.flip3d-face') &&
            !target.closest('button,a,details')
              ? { x: touch.clientX, y: touch.clientY }
              : null
        }}
        onTouchCancel={release}
        onTouchEnd={(event) => {
          const origin = start.current
          release()
          if (!origin || window.getSelection()?.isCollapsed === false) return
          const touch = event.changedTouches[0]!
          const dx = touch.clientX - origin.x
          if (
            Math.abs(dx) < 65 ||
            Math.abs(dx) < Math.abs(touch.clientY - origin.y) * 2
          )
            return
          const dest = dx < 0 ? next : previous
          if (dest) void navigate(href(dest.id))
        }}
      >
        <WordCard key={entry.id} entry={entry} />
        <nav ref={controls} className="preview-controls" aria-label="词汇浏览">
          {previous ? (
            <Link
              aria-keyshortcuts="ArrowLeft"
              className="button button-secondary"
              to={href(previous.id)}
            >
              <ArrowLeft size={18} aria-hidden="true" />
              上一个词
            </Link>
          ) : (
            <Button variant="secondary" disabled>
              上一个词
            </Button>
          )}
          {next ? (
            <Link
              aria-keyshortcuts="ArrowRight"
              className="button button-primary"
              to={href(next.id)}
            >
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
