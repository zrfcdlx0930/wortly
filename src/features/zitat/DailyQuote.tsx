import { useEffect, useState } from 'react'
import { localDay } from '../../domain/learning/model'
import { AtlasSheet } from '../../components/AtlasSheet'
import source from '../../content/zitat/zitat-lines.txt?url&no-inline'
import { dailyIndex, readLine, type Quote } from './edition'
import { Reading } from './Reading'
import type { reading } from './notes'
import './line.css'

// 只保留一天的请求和结果，入口脚本就绪后与词库初始化并行。学习界面从不等待它。
function loadQuote(index: number) {
  const request = new AbortController()
  let quote: Quote | undefined
  const done = readLine<Quote>(source, index, request.signal, 'low')
    .then((value) => {
      if (
        typeof value?.de === 'string' &&
        value.de &&
        typeof value.by === 'string'
      )
        quote = value
    })
    .catch(() => {
      // 离线包未就绪或用户已离开，保留学习入口。
    })
  return {
    index,
    request,
    done,
    get value() {
      return quote
    },
  }
}
let last =
  import.meta.env.PROD && !import.meta.env.SSR && /^#?\/?$/.test(location.hash)
    ? loadQuote(dailyIndex(localDay()))
    : undefined

export function DailyQuote({ day }: { day: string }) {
  const index = dailyIndex(day)
  const [quote, setQuote] = useState(() =>
    last?.index === index ? last.value : undefined,
  )
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState<
    Awaited<ReturnType<typeof reading>> | 'failed' | null
  >(null)
  useEffect(() => {
    if (quote) return
    if (!last || last.index !== index || last.request.signal.aborted)
      last = loadQuote(index)
    const item = last
    item.done.then(() => {
      if (!item.request.signal.aborted) setQuote(item.value)
    })
    return () => {
      if (!item.value) item.request.abort()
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
