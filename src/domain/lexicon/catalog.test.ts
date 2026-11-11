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

describe('V2.1候选扩充与既有发布集合', () => {
  it('200条结构有效，原80条已发布，新增120条待人工确认', () => {
    expect(catalog.ok).toBe(true)
    expect(previewEntries).toHaveLength(200)
    expect(collectionProblems(previewEntries)).toEqual([])
    expect(previewEntries.every((entry) => entry.cefr === 'A1')).toBe(true)
    expect(publishedLexicon).toHaveLength(80)
    expect(
      previewEntries.filter((entry) => entry.review.status === 'draft'),
    ).toHaveLength(120)
    expect(new Set(previewEntries.map((entry) => entry.partOfSpeech))).toEqual(
      new Set(['noun', 'verb', 'adjective', 'preposition', 'adverb']),
    )
  })
  it('稳定8主题，原发布词每主题10词，候选按真实数量计数', () => {
    expect(themes.map((theme) => theme.id)).toEqual([...themeIds])
    expect(
      entriesForTheme('food')
        .slice(0, 2)
        .map((entry) => entry.lemma),
    ).toEqual(['Apfel', 'Wasser'])
    for (const id of themeIds)
      expect(countsForTheme(id)).toEqual({
        candidates: entriesForTheme(id).length - 10,
        published: 10,
      })
    expect(
      themeIds.reduce((sum, id) => sum + countsForTheme(id).published, 0),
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
  it('初审译文保持，后续方案A令Wasser特殊复数退出卡片数据且不升级待核状态', () => {
    expect(findEntry('wl-0001')?.examples[0]?.zh).toBe('苹果在桌子上。')
    const water = findEntry('wl-0004')!
    expect(water.partOfSpeech).toBe('noun')
    if (water.partOfSpeech !== 'noun') throw new Error('Wasser应为名词')
    expect(water.grammar.pluralDisplayNote).toBe('日常表示『水』时通常不用复数')
    expect(water.grammar.plural.state).toBe('not-applicable')
    expect(water.grammar.plural).not.toHaveProperty('candidate')
    expect(findEntry('wl-0001')?.contentVersion).toBe('0.1.1')
    expect(water.contentVersion).toBe('0.1.3')
    expect(
      previewEntries
        .slice(0, 80)
        .every((entry) => entry.review.status === 'published'),
    ).toBe(true)
    expect(publishedLexicon).toHaveLength(80)
  })
})
