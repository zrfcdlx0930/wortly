import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { previewEntries, publishedLexicon } from '../src/domain/lexicon/catalog'
import { buildQuestion } from '../src/domain/learning/questions'
import { auditQuestions } from '../src/domain/lexicon/release-audit'
import { partOfSpeechLabel } from '../src/features/lexicon/labels'

const byLemma = (lemma: string) =>
  previewEntries.find((entry) => entry.lemma === lemma)!
describe('07.5用户教学范围反馈不等于正式语言或发布批准', () => {
  it('四词不生成复数题，罕见形式不进入候选卡数据，原始记录仍可追溯', () => {
    const evidence = JSON.parse(
      readFileSync(
        'docs/content-review/changes-phase075-feedback.json',
        'utf8',
      ),
    )
    const questions = auditQuestions(previewEntries)
    for (const lemma of ['Wasser', 'Milch', 'Musik', 'Sport']) {
      const entry = byLemma(lemma)
      expect(entry.partOfSpeech).toBe('noun')
      if (entry.partOfSpeech !== 'noun') throw Error('测试要求名词')
      expect(entry.grammar.plural).toMatchObject({
        state: 'not-applicable',
      })
      expect(entry.grammar.plural).not.toHaveProperty('candidate')
      expect(entry.grammar.pluralDisplayNote).toContain('通常不用复数')
      expect(() => buildQuestion(entry, 'plural', previewEntries, 0)).toThrow()
      expect(
        questions.pairs.some(
          (pair) => pair.entryId === entry.id && pair.dimension === 'plural',
        ),
      ).toBe(false)
      expect(
        evidence.internalPluralEvidence.some(
          (item: { entryId: string }) => item.entryId === entry.id,
        ),
      ).toBe(true)
    }
    expect(
      evidence.internalPluralEvidence.find(
        (item: { lemma: string }) => item.lemma === 'Wasser',
      ).originalGrammar.plural.candidate,
    ).toContain('Wässer')
    expect(
      evidence.internalPluralEvidence.find(
        (item: { lemma: string }) => item.lemma === 'Sport',
      ).originalGrammar.plural,
    ).not.toHaveProperty('candidate')
    expect(JSON.stringify(previewEntries)).not.toMatch(
      /Wässer|Milche|Milchen|Musiken|Sporte/,
    )
  })
  it('形容词与本例状语功能区分，原德语例句不变', () => {
    for (const [lemma, sentence] of [
      ['früh', 'Ich komme früh.'],
      ['spät', 'Der Bus kommt spät.'],
    ]) {
      const entry = byLemma(lemma)
      expect(entry.partOfSpeech).toBe('adjective')
      expect(partOfSpeechLabel(entry)).toBe('形容词（本例作状语）')
      expect(entry.examples[0]!.de).toBe(sentence)
    }
    expect(partOfSpeechLabel(byLemma('gut'))).toBe('形容词')
  })
  it('自然译文保留长幼及关系歧义，介词双例句与格教学不变', () => {
    expect(byLemma('Bruder').examples[0]!.zh).toBe('我哥哥（或弟弟）住在波恩。')
    expect(byLemma('Schwester').examples[0]!.zh).toBe(
      '我姐姐（或妹妹）正在学德语。',
    )
    expect(byLemma('morgen').examples[0]!.zh).toBe('我哥哥（或弟弟）明天来。')
    expect(JSON.stringify(byLemma('Freund').grammar)).toContain('男朋友')
    expect(JSON.stringify(byLemma('Freundin').grammar)).toContain('女朋友')
    expect(byLemma('in').examples).toHaveLength(2)
    expect(JSON.stringify(byLemma('Name').grammar)).toContain('单数其他格')
    const answer = byLemma('antworten')
    if (
      answer.partOfSpeech !== 'verb' ||
      answer.grammar.usage.state !== 'provided'
    )
      throw Error('用法应已填写')
    expect(answer.grammar.usage.value).toContain('本例dem Lehrer为第三格')
    expect(answer.grammar.usage.value).toContain(
      'auf eine Frage antworten（auf＋第四格）',
    )
    expect(byLemma('gern').meaningsZh[0]).toBe('喜欢（做某事）')
    expect(JSON.stringify(byLemma('gern').grammar)).toContain('gerne')
  })
  it('本次真实负责人决定使80词发布，未把07.5旧反馈当本次批准', () => {
    expect(previewEntries.slice(0, 80)).toHaveLength(80)
    expect(
      previewEntries
        .slice(0, 80)
        .every(
          (entry) =>
            entry.review.status === 'published' &&
            entry.review.pendingChecks.length === 0,
        ),
    ).toBe(true)
    expect(publishedLexicon).toHaveLength(200)
    expect(
      JSON.parse(readFileSync('src/content/lexicon/human-reviews.json', 'utf8'))
        .records,
    ).toHaveLength(400)
  })
})
