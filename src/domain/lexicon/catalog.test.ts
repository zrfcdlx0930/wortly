import { describe, expect, it } from 'vitest'
import {
  catalog,
  countsForTheme,
  entriesForTheme,
  findEntry,
  previewEntries,
  publishedLexicon,
} from './catalog'
import { themeIds, themes } from '../themes'

describe('阶段02真实候选集合', () => {
  it('恰好10条A1候选且全为AI草稿，正式集合为空', () => {
    expect(catalog.ok).toBe(true)
    expect(previewEntries).toHaveLength(10)
    expect(
      previewEntries.every(
        (entry) => entry.cefr === 'A1' && entry.review.status === 'draft',
      ),
    ).toBe(true)
    expect(publishedLexicon).toEqual([])
    expect(new Set(previewEntries.map((entry) => entry.partOfSpeech))).toEqual(
      new Set(['noun', 'verb', 'adjective', 'preposition']),
    )
  })
  it('稳定8主题，真实筛选和数量一致，空主题保持空', () => {
    expect(themes.map((theme) => theme.id)).toEqual([...themeIds])
    expect(entriesForTheme('food').map((entry) => entry.lemma)).toEqual([
      'Apfel',
      'Wasser',
    ])
    expect(countsForTheme('food')).toEqual({ candidates: 2, published: 0 })
    expect(countsForTheme('family')).toEqual({ candidates: 0, published: 0 })
    expect(
      themeIds.reduce((sum, id) => sum + countsForTheme(id).candidates, 0),
    ).toBe(10)
  })
  it('按ID读取，未知ID返回未找到而非猜测替代', () => {
    expect(findEntry('wl-0005')?.lemma).toBe('lernen')
    expect(findEntry('unknown')).toBeUndefined()
  })
})
