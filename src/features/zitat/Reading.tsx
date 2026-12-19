import books from '../../content/zitat/books.json'
import notes from '../../content/zitat/zitat-notes.txt?url&no-inline'
import { readLine, type Quote } from './edition'
import './reading.css'

interface Note {
  id: string
  zh: string
  book: keyof typeof books
  line: number
  where: string
  theme: string
  level: string
  term: string
  tip: string
}

export async function reading(
  quote: Quote,
  index: number,
  signal: AbortSignal,
) {
  const note = await readLine<Note>(notes, index, signal)
  if (note.id !== quote.id) throw Error('译注版本不一致')
  const { author, cn, title, work } = books[note.book]
  return (
    <article className="zitat-sheet">
      <div className="zitat-heading" lang="de">
        Zitat des Tages
      </div>
      <blockquote lang="de">{quote.de}</blockquote>
      <p className="zitat-zh">{note.zh}</p>
      <div className="zitat-credit">
        <span lang="de">{author}</span>
        <span>{cn}</span>
      </div>
      <div className="zitat-sky" aria-hidden="true">
        <svg viewBox="0 0 108 36" width="108" height="36">
          <path d="M35 36a19 19 0 0 1 38 0" fill="var(--sun)" />
          <path
            d="M23 36a31 31 0 0 1 62 0"
            stroke="var(--sun)"
            strokeDasharray="1 3"
            fill="none"
          />
          <path
            d="M10 14q6-1 10 4 2-6 10-8-6 4-9 11zM76 10q4-2 8 1 2-5 10-6-6 2-9 8z"
            fill="currentColor"
          />
        </svg>
      </div>
      <div className="zitat-gloss">
        <b lang="de">{note.term}</b>
        <small>
          {note.theme} · {note.level}
        </small>
      </div>
      <p>{note.tip}</p>
      <a
        href={`https://www.gutenberg.org/cache/epub/${note.book}/pg${note.book}.txt#:~:text=${encodeURIComponent(quote.de.split('\n')[0]!.slice(0, 40).trim())}`}
        target="_blank"
        rel="noreferrer"
      >
        <span>
          <cite lang="de">{title}</cite>
          <br />《{work}》 · {note.where} · 第 {note.line} 行
        </span>
        <span aria-hidden="true">↗</span>
        <span className="sr-only">在新窗口查看原文</span>
      </a>
    </article>
  )
}
