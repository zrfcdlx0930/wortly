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
import { collectionProblems } from './quality'

describe('阶段05真实候选集合', () => {
  it('恰好80条A1候选且全为AI草稿，正式集合为空', () => {
    expect(catalog.ok).toBe(true)
    expect(previewEntries).toHaveLength(80)
    expect(collectionProblems(previewEntries)).toEqual([])
    expect(
      previewEntries.every(
        (entry) => entry.cefr === 'A1' && entry.review.status === 'draft',
      ),
    ).toBe(true)
    expect(publishedLexicon).toEqual([])
    expect(new Set(previewEntries.map((entry) => entry.partOfSpeech))).toEqual(
      new Set(['noun', 'verb', 'adjective', 'preposition', 'adverb']),
    )
  })
  it('稳定8主题，每主题10词，真实筛选和数量一致', () => {
    expect(themes.map((theme) => theme.id)).toEqual([...themeIds])
    expect(
      entriesForTheme('food')
        .slice(0, 2)
        .map((entry) => entry.lemma),
    ).toEqual(['Apfel', 'Wasser'])
    for (const id of themeIds)
      expect(countsForTheme(id)).toEqual({ candidates: 10, published: 0 })
    expect(
      themeIds.reduce((sum, id) => sum + countsForTheme(id).candidates, 0),
    ).toBe(80)
  })
  it('按ID读取，未知ID返回未找到而非猜测替代', () => {
    expect(findEntry('wl-0005')?.lemma).toBe('lernen')
    expect(findEntry('unknown')).toBeUndefined()
  })
  it('数量、主题缺口和非A1标签分别报告', () => {
    expect(collectionProblems(previewEntries.slice(1)).join(' ')).toContain(
      '总量',
    )
    expect(
      collectionProblems(
        previewEntries.map((entry, index) =>
          index ? entry : { ...entry, themeId: 'family', cefr: 'A2' },
        ),
      ).join(' '),
    ).toContain('A1')
  })
  it('初审修订只改变指定译文和展示，Wasser原始待核复数保留', () => {
    expect(findEntry('wl-0001')?.examples[0]?.zh).toBe('苹果在桌子上。')
    const water = findEntry('wl-0004')!
    expect(water.partOfSpeech).toBe('noun')
    if (water.partOfSpeech !== 'noun') throw new Error('Wasser应为名词')
    expect(water.grammar.pluralDisplayNote).toBe('日常表示『水』时通常不用复数')
    expect(water.grammar.plural).toEqual({
      state: 'pending-verification',
      candidate: 'Wässer（特定义项/专业语境）',
      reason:
        '日常物质义通常不用复数，但不能据此宣称完全无复数；义项范围及 Wässer 的展示方式待人工确认。',
    })
    expect(findEntry('wl-0001')?.contentVersion).toBe('0.1.1')
    expect(water.contentVersion).toBe('0.1.1')
    expect(
      previewEntries.every((entry) => entry.review.status === 'draft'),
    ).toBe(true)
    expect(publishedLexicon).toEqual([])
  })
})
