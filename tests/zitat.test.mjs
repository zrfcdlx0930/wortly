// @vitest-environment node
import { readFileSync } from 'node:fs'
import { test, expect } from 'vitest'
import { size, dailyIndex, readLine } from '../src/features/zitat/edition'
import audit from '../docs/zitat/audit.json'
import books from '../src/content/zitat/books.json'
const read = (kind) =>
  readFileSync('src/content/zitat/zitat-' + kind + '.txt', 'utf8')
    .trim()
    .split('\n')
    .map(JSON.parse)
const quotes = read('lines')
test('原文、译注和逐条核验记录一一对应，出处和保护期可复查', () => {
  const notes = read('notes')
  expect(size).toBeGreaterThanOrEqual(30)
  expect(quotes).toHaveLength(size)
  expect(notes).toHaveLength(size)
  expect(new Set(quotes.map((q) => q.id)).size).toBe(size)
  expect(new Set(quotes.map((q) => q.de)).size).toBe(size)
  expect(audit.matches).toHaveLength(size)
  for (const [i, { id, de, by }] of quotes.entries()) {
    const { book, line, where, level, term, tip, theme, zh } = notes[i]
    expect(notes[i].id).toBe(id)
    expect(audit.matches.find((m) => m.id === id)).toMatchObject({
      book: String(book),
      from: line,
      where,
    })
    expect(audit.books[book]).toMatchObject(books[book])
    expect(audit.books[book].DE).toBeLessThanOrEqual(2026)
    expect(audit.books[book].CN).toBeLessThanOrEqual(2026)
    expect(books[book].author.endsWith(by)).toBe(true)
    expect(level).toMatch(/^[ABC][12]$/)
    for (const text of [de, where, theme, term, tip, zh])
      expect(text.trim()).toBeTruthy()
  }
})
test('跨月、跨年、闰日、夏令时日期连续，整轮不重复，向前日期可回溯', () => {
  for (const start of [
    '2024-02-27',
    '2026-12-17',
    '2027-03-25',
    '2027-10-29',
    '2099-12-31',
    '2100-02-27',
  ]) {
    const day = (n) =>
      new Date(Date.parse(start) + n * 86400000).toISOString().slice(0, 10)
    const sequence = Array.from({ length: size }, (_, i) => dailyIndex(day(i)))
    expect(new Set(sequence).size).toBe(size)
    expect(dailyIndex(day(size))).toBe(sequence[0])
    expect(dailyIndex(day(0))).toBe(sequence[0])
  }
  expect(dailyIndex('2026-12-19')).toBe(0)
})
test('只解析选中的 UTF-8 行，忽略其他行无效内容，处理无尾换行与越界', async () => {
  const url =
    'data:text/plain,' +
    encodeURIComponent('错\r\n{"text":"Grüße，文字"}\r\n错\n42')
  const signal = new AbortController().signal
  expect(await readLine(url, 1, signal)).toEqual({ text: 'Grüße，文字' })
  expect(await readLine(url, 3, signal)).toBe(42)
  await expect(readLine(url, 4, signal)).rejects.toThrow()
})
