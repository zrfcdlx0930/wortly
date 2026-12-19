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
  return { note, book: books[note.book] }
}
