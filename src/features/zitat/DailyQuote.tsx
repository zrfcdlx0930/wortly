import { useEffect, useState } from 'react'
import { AtlasSheet } from '../../components/AtlasSheet'
import source from '../../content/zitat/zitat-lines.txt?url&no-inline'
import { dailyIndex, readLine, type Quote } from './edition'
import { Reading } from './Reading'
import type { reading } from './notes'
import './line.css'

let last: { index: number; quote: Quote } | undefined

export function DailyQuote({ day }: { day: string }) {
  const index = dailyIndex(day)
  const [quote, setQuote] = useState(() =>
    last?.index === index ? last.quote : null,
  )
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState<
    Awaited<ReturnType<typeof reading>> | 'failed' | null
  >(null)
  useEffect(() => {
    if (quote) return
    const request = new AbortController()
    // 核心界面先绘制。文本不可用时，保留学习入口的原位置。
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        readLine<Quote>(source, index, request.signal)
          .then((value) => {
            if (
              request.signal.aborted ||
              !value?.de ||
              typeof value.de !== 'string' ||
              typeof value.by !== 'string'
            )
              return
            last = { index, quote: value }
            setQuote(value)
          })
          .catch(() => {
            // 离线包尚未可用时跳过当天的展示，不干预主流程。
          })
      })
    })
    return () => {
      cancelAnimationFrame(frame)
      request.abort()
    }
  }, [index, quote])
  useEffect(() => {
    if (!open || !quote || page) return
    const request = new AbortController()
    import('./notes')
      .then(({ reading }) => reading(quote, index, request.signal))
      .then((content) => {
        if (!request.signal.aborted) setPage(content)
      })
      .catch(() => {
        if (!request.signal.aborted) setPage('failed')
      })
    return () => request.abort()
  }, [open, quote, page, index])
  return (
    <div className="zitat-line">
      {quote && (
        <button
          type="button"
          aria-haspopup="dialog"
          className="zitat-open"
          onClick={() => setOpen(true)}
        >
          <span className="zitat-mark" aria-hidden="true">
            ”
          </span>
          <span className="zitat-label" lang="de">
            Zitat des Tages
          </span>
          <span lang="de" className="zitat-words">
            {quote.de}
          </span>
          <span className="zitat-by" lang="de">
            {quote.by}
          </span>
          <span className="sr-only">每日一语，查看译文与出处</span>
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
          >
            <path d="m6 4 5 5-5 5" stroke="currentColor" strokeWidth="1.7" />
          </svg>
        </button>
      )}
      {open && (
        <AtlasSheet
          title="每日一语"
          dismiss={() => {
            setOpen(false)
            setPage(null)
          }}
        >
          {page === 'failed' ? (
            <p role="status">暂时无法打开译注，请稍后重试。</p>
          ) : page && quote ? (
            <Reading quote={quote} details={page} />
          ) : (
            <p role="status">正在翻开译注…</p>
          )}
        </AtlasSheet>
      )}
    </div>
  )
}
