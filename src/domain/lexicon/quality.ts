import { themes } from '../themes.ts'
import type { LexiconEntry } from './schema.ts'

// 集合要求独立于单词Schema，隔离测试夹具不需要伪造80词。
export function collectionProblems(entries: readonly LexiconEntry[]): string[] {
  const errors: string[] = []
  if (entries.length !== 80) errors.push(`总量应为80，实际${entries.length}`)
  for (const theme of themes) {
    const count = entries.filter((entry) => entry.themeId === theme.id).length
    if (count !== 10) errors.push(`${theme.id}应为10词，实际${count}`)
  }
  for (const entry of entries)
    if (entry.cefr !== 'A1') errors.push(`${entry.id}：集合仅接受A1候选标签`)
  return errors
}

export function riskNotes(entry: LexiconEntry): string[] {
  const notes: string[] = []
  if (entry.partOfSpeech === 'noun') {
    if (entry.grammar.plural.state !== 'provided')
      notes.push('复数未确定：义项、是否通常不用复数、特殊形式及展示边界')
    if (
      [
        'Brot',
        'Kaffee',
        'Tee',
        'Name',
        'Uhr',
        'Freund',
        'Freundin',
        'Mann',
        'Frau',
      ].includes(entry.lemma)
    )
      notes.push('可数/物质义、词形或语境歧义需重点核对')
  }
  if (entry.partOfSpeech === 'verb')
    notes.push('逐人称核对现在时、例句搭配和宾语格，勿套用规则')
  if (entry.partOfSpeech === 'preposition')
    notes.push('核对支配格与例句义项；双格不能简化成移动即第四格')
  if (entry.partOfSpeech === 'adverb')
    notes.push('核对副词义项与同形名词/形容词区别')
  return notes
}
