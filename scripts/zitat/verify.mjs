import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import books from '../../src/content/zitat/books.json' with { type: 'json' }

const read = (name) =>
  fs
    .readFileSync('src/content/zitat/zitat-' + name + '.txt', 'utf8')
    .trim()
    .split('\n')
    .map(JSON.parse)
const quotes = read('lines'),
  notes = read('notes')
const report = { checkedAt: new Date(), books: {}, matches: [] }
const fresh = process.argv.includes('--download')
for (const [id, book] of Object.entries(books)) {
  const source =
    'https://www.gutenberg.org/cache/epub/' + id + '/pg' + id + '.txt'
  const catalog = 'https://www.gutenberg.org/ebooks/' + id
  const get = (url, ext) => {
    const path = '.competition-local/' + id + '.' + ext
    if (fresh)
      execFileSync('curl.exe', ['-fsSL', '--retry', '2', url, '-o', path], {
        windowsHide: true,
      })
    return fs.readFileSync(path, 'utf8')
  }
  const text = get(source, 'txt'),
    meta = get(catalog, 'html')
  const creator = meta.match(/itemprop="creator">([^<]+)/)?.[1]
  if (
    !creator?.includes(book.author.split(' ').at(-1)) ||
    !creator.endsWith('-' + book.died) ||
    !meta.includes('Public domain in the USA.') ||
    !text.includes('Language: German') ||
    book.died + 70 >= new Date().getFullYear()
  )
    throw Error(catalog)
  report.books[id] = {
    ...book,
    creator,
    source,
    catalog,
    sha256: createHash('sha256').update(text).digest('hex'),
    rights: 'Public domain in the USA.',
    DE: book.died + 71,
    CN: book.died + 51,
  }
  const rows = text.split(/\r?\n/)
  for (const { id: key, line, where } of notes.filter(
    (note) => note.book === Number(id),
  )) {
    const { de } = quotes.find((q) => q.id === key)
    let s = ''
    for (let i = line - 1; i < line + 5; i++) {
      s += (s ? ' ' : '') + rows[i].trim()
      const offset = s.indexOf(de.replaceAll('\n', ' '))
      if (offset >= 0 && offset < rows[line - 1].trim().length) {
        report.matches.push({ id: key, book: id, where, from: line, to: i + 1 })
        break
      }
    }
    if (!report.matches.some((m) => m.id === key))
      console.error(key, rows.slice(line - 2, line + 2))
  }
}
if (report.matches.length !== quotes.length) throw Error('逐字核对未通过')
console.log(report.matches.length, '条均匹配')
fs.writeFileSync(
  'docs/zitat/audit.json',
  JSON.stringify(report, null, 2) + '\n',
)
